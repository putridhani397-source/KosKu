<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once "../config/koneksi.php";

function kirimJson($success, $message, $data = null, $code = 200) {
    http_response_code($code);

    echo json_encode([
        "success" => $success,
        "message" => $message,
        "payment" => $data
    ]);

    exit;
}

// Memastikan pengguna adalah penyewa
if (
    !isset($_SESSION["id_user"]) ||
    ($_SESSION["role"] ?? "") !== "penyewa"
) {
    kirimJson(false, "Silakan login sebagai penyewa.", null, 401);
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    kirimJson(false, "Metode request tidak diizinkan.", null, 405);
}

$id_pemesanan = (int) ($_POST["id_pemesanan"] ?? 0);
$metode = trim($_POST["metode"] ?? "");
$id_user = (int) $_SESSION["id_user"];

if (
    $id_pemesanan <= 0 ||
    !in_array($metode, ["transfer_bank", "e_wallet", "qris"], true)
) {
    kirimJson(false, "Data pembayaran tidak valid.", null, 400);
}

// Validasi file
if (!isset($_FILES["bukti"]) || $_FILES["bukti"]["error"] !== UPLOAD_ERR_OK) {
    kirimJson(false, "Silakan pilih bukti pembayaran.", null, 400);
}

$file = $_FILES["bukti"];

if ($file["size"] > 2 * 1024 * 1024) {
    kirimJson(false, "Ukuran file maksimal 2 MB.", null, 400);
}

$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mime = finfo_file($finfo, $file["tmp_name"]);
finfo_close($finfo);

$allowed = [
    "image/jpeg" => "jpg",
    "image/png" => "png"
];

if (!isset($allowed[$mime])) {
    kirimJson(false, "Bukti harus berupa gambar JPG atau PNG.", null, 400);
}

// Menyiapkan folder penyimpanan
$folder = "../uploads/pembayaran/";

if (!is_dir($folder) && !mkdir($folder, 0755, true)) {
    kirimJson(false, "Folder penyimpanan gagal dibuat.", null, 500);
}

$nama_file = "bukti_" . bin2hex(random_bytes(12)) . "." . $allowed[$mime];
$tujuan = $folder . $nama_file;
$file_tersimpan = false;

try {
    mysqli_begin_transaction($conn);

    // Memastikan pemesanan milik pengguna yang sedang login
    $stmt = mysqli_prepare(
        $conn,
        "SELECT status
         FROM pemesanan
         WHERE id_pemesanan = ? AND id_user = ?
         FOR UPDATE"
    );

    mysqli_stmt_bind_param($stmt, "ii", $id_pemesanan, $id_user);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_bind_result($stmt, $status_pemesanan);

    if (!mysqli_stmt_fetch($stmt)) {
        mysqli_stmt_close($stmt);
        throw new Exception("Data pemesanan tidak ditemukan.");
    }

    mysqli_stmt_close($stmt);

    if ($status_pemesanan !== "menunggu_bayar") {
        throw new Exception("Pemesanan tidak dalam status menunggu pembayaran.");
    }

    if (!move_uploaded_file($file["tmp_name"], $tujuan)) {
        throw new Exception("Gagal menyimpan file bukti pembayaran.");
    }

    $file_tersimpan = true;

    // Menyimpan pembayaran atau memperbarui pembayaran yang ditolak
    $stmt = mysqli_prepare(
        $conn,
        "INSERT INTO pembayaran
        (id_pemesanan, metode, bukti_file, status, tanggal_bayar)
        VALUES (?, ?, ?, 'menunggu', NOW())
        ON DUPLICATE KEY UPDATE
            metode = VALUES(metode),
            bukti_file = VALUES(bukti_file),
            status = 'menunggu',
            catatan = NULL,
            tanggal_bayar = NOW()"
    );

    mysqli_stmt_bind_param(
        $stmt,
        "iss",
        $id_pemesanan,
        $metode,
        $nama_file
    );

    if (!mysqli_stmt_execute($stmt)) {
        mysqli_stmt_close($stmt);
        throw new Exception("Gagal menyimpan data pembayaran.");
    }

    mysqli_stmt_close($stmt);

    // Mengubah status pemesanan
    $stmt = mysqli_prepare(
        $conn,
        "UPDATE pemesanan
         SET status = 'menunggu_verifikasi'
         WHERE id_pemesanan = ? AND id_user = ?"
    );

    mysqli_stmt_bind_param($stmt, "ii", $id_pemesanan, $id_user);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);

    mysqli_commit($conn);

    kirimJson(true, "Bukti pembayaran berhasil dikirim.", [
        "id_pemesanan" => $id_pemesanan,
        "metode" => $metode,
        "bukti_file" => $nama_file,
        "status" => "menunggu"
    ]);

} catch (Throwable $e) {
    mysqli_rollback($conn);

    if ($file_tersimpan && file_exists($tujuan)) {
        unlink($tujuan);
    }

    kirimJson(false, $e->getMessage(), null, 400);
}

mysqli_close($conn);
