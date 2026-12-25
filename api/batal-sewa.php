<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");
require_once "../config/koneksi.php";

function kirimJson($success, $message, $code = 200) {
    http_response_code($code);
    echo json_encode([
        "success" => $success,
        "message" => $message
    ]);
    exit;
}

// Hanya penyewa yang boleh membatalkan pesanannya sendiri
if (
    !isset($_SESSION["id_user"]) ||
    !isset($_SESSION["role"]) ||
    $_SESSION["role"] !== "penyewa"
) {
    kirimJson(false, "Akses ditolak. Silakan login sebagai penyewa.", 403);
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    kirimJson(false, "Metode tidak diizinkan.", 405);
}

$input = json_decode(file_get_contents("php://input"), true);
$id = (int) ($input["id"] ?? 0);
$id_user = (int) $_SESSION["id_user"];

if ($id <= 0) {
    kirimJson(false, "ID pemesanan tidak valid.", 400);
}

mysqli_begin_transaction($conn);

try {
    // Memastikan pemesanan milik penyewa yang sedang login
    $stmt = mysqli_prepare(
        $conn,
        "SELECT id_kamar, status
         FROM pemesanan
         WHERE id_pemesanan = ? AND id_user = ?
         FOR UPDATE"
    );

    mysqli_stmt_bind_param($stmt, "ii", $id, $id_user);
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);
    $booking = mysqli_fetch_assoc($result);
    mysqli_stmt_close($stmt);

    if (!$booking) {
        throw new Exception("Data pemesanan tidak ditemukan.");
    }

    if ($booking["status"] !== "menunggu_bayar") {
        throw new Exception("Pemesanan ini tidak dapat dibatalkan.");
    }

    $id_kamar = (int) $booking["id_kamar"];

    // Mengubah status pemesanan
    $stmt = mysqli_prepare(
        $conn,
        "UPDATE pemesanan
         SET status = 'dibatalkan'
         WHERE id_pemesanan = ? AND id_user = ?"
    );

    mysqli_stmt_bind_param($stmt, "ii", $id, $id_user);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);

    // Mengembalikan kamar menjadi tersedia
    $stmt = mysqli_prepare(
        $conn,
        "UPDATE kamar
         SET status = 'tersedia'
         WHERE id_kamar = ?"
    );

    mysqli_stmt_bind_param($stmt, "i", $id_kamar);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);

    mysqli_commit($conn);

    kirimJson(true, "Pengajuan sewa berhasil dibatalkan.");

} catch (Throwable $e) {
    mysqli_rollback($conn);
    kirimJson(false, $e->getMessage(), 400);
}

mysqli_close($conn);
?>
