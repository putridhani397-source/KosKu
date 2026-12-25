<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once "../config/koneksi.php";

function kirimJson($success, $message, $data = null, $code = 200) {
    http_response_code($code);

    echo json_encode([
        "success" => $success,
        "message" => $message,
        "booking" => $data
    ]);

    exit;
}

// Memastikan pengguna adalah penyewa yang sudah login
if (
    !isset($_SESSION["id_user"]) ||
    ($_SESSION["role"] ?? "") !== "penyewa"
) {
    kirimJson(false, "Silakan login sebagai penyewa.", null, 401);
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    kirimJson(false, "Metode request tidak diizinkan.", null, 405);
}

$input = json_decode(file_get_contents("php://input"), true);

$id_kamar = (int) ($input["id_kamar"] ?? 0);
$tanggal_mulai = trim($input["mulai"] ?? "");
$durasi = (int) ($input["durasi"] ?? 0);
$id_user = (int) $_SESSION["id_user"];

// Validasi input
$tanggal = DateTime::createFromFormat("!Y-m-d", $tanggal_mulai);

if (
    $id_kamar <= 0 ||
    !$tanggal ||
    $tanggal->format("Y-m-d") !== $tanggal_mulai ||
    $tanggal_mulai < date("Y-m-d") ||
    !in_array($durasi, [1, 3, 6, 12], true)
) {
    kirimJson(false, "Data pengajuan sewa tidak valid.", null, 400);
}

// Memulai transaksi database
mysqli_begin_transaction($conn);

try {
    // Mengunci data kamar agar tidak dipesan bersamaan
    $stmt = mysqli_prepare(
        $conn,
        "SELECT harga, status
         FROM kamar
         WHERE id_kamar = ?
         FOR UPDATE"
    );

    mysqli_stmt_bind_param($stmt, "i", $id_kamar);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_bind_result($stmt, $harga, $status_kamar);

    if (!mysqli_stmt_fetch($stmt)) {
        mysqli_stmt_close($stmt);
        throw new Exception("Kamar tidak ditemukan.");
    }

    mysqli_stmt_close($stmt);

    if ($status_kamar !== "tersedia") {
        throw new Exception("Maaf, kamar sudah tidak tersedia.");
    }

    // Menghitung total dan tanggal selesai berdasarkan database
    $total = $harga * $durasi;

    $tanggal_selesai = clone $tanggal;
    $tanggal_selesai->modify("+{$durasi} months");

    $selesai = $tanggal_selesai->format("Y-m-d");

    $kode = "SWA-" .
        date("Ymd") . "-" .
        strtoupper(bin2hex(random_bytes(3)));

    // Menyimpan pemesanan
    $stmt = mysqli_prepare(
        $conn,
        "INSERT INTO pemesanan
        (kode, id_user, id_kamar, tanggal_mulai,
         durasi, tanggal_selesai, total, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'menunggu_bayar')"
    );

    mysqli_stmt_bind_param(
        $stmt,
        "siisisi",
        $kode,
        $id_user,
        $id_kamar,
        $tanggal_mulai,
        $durasi,
        $selesai,
        $total
    );

    if (!mysqli_stmt_execute($stmt)) {
        mysqli_stmt_close($stmt);
        throw new Exception("Gagal menyimpan pemesanan.");
    }

    $id_pemesanan = mysqli_insert_id($conn);
    mysqli_stmt_close($stmt);

    // Mengubah status kamar menjadi dipesan
    $stmt = mysqli_prepare(
        $conn,
        "UPDATE kamar
         SET status = 'dipesan'
         WHERE id_kamar = ?"
    );

    mysqli_stmt_bind_param($stmt, "i", $id_kamar);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);

    mysqli_commit($conn);

    kirimJson(true, "Pengajuan sewa berhasil dibuat.", [
        "id" => $id_pemesanan,
        "kode" => $kode,
        "user" => $id_user,
        "room" => $id_kamar,
        "mulai" => $tanggal_mulai,
        "durasi" => $durasi,
        "selesai" => $selesai,
        "total" => $total,
        "status" => "menunggu_bayar"
    ]);

} catch (Throwable $e) {
    mysqli_rollback($conn);

    kirimJson(false, $e->getMessage(), null, 400);
}

mysqli_close($conn);
