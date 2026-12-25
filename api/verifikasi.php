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

// Hanya admin yang boleh memverifikasi pembayaran
if (
    !isset($_SESSION["id_user"]) ||
    !isset($_SESSION["role"]) ||
    $_SESSION["role"] !== "admin"
) {
    kirimJson(false, "Akses ditolak. Silakan login sebagai admin.", 403);
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    kirimJson(false, "Metode request tidak diizinkan.", 405);
}

$input = json_decode(file_get_contents("php://input"), true);

$id = (int)($input["id"] ?? 0);
$terima = $input["terima"] ?? null;

if ($id <= 0 || !in_array($terima, [0, 1], true)) {
    kirimJson(false, "Data verifikasi tidak valid.", 400);
}

mysqli_begin_transaction($conn);

try {
    // Mengunci data pemesanan selama proses verifikasi
    $stmt = mysqli_prepare(
        $conn,
        "SELECT id_kamar, status
         FROM pemesanan
         WHERE id_pemesanan = ?
         FOR UPDATE"
    );

    mysqli_stmt_bind_param($stmt, "i", $id);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_bind_result($stmt, $id_kamar, $status);

    if (!mysqli_stmt_fetch($stmt)) {
        mysqli_stmt_close($stmt);
        throw new Exception("Data pemesanan tidak ditemukan.");
    }

    mysqli_stmt_close($stmt);

    if ($status !== "menunggu_verifikasi") {
        throw new Exception("Pemesanan tidak sedang menunggu verifikasi.");
    }

    if ($terima === 1) {
        $status_pemesanan = "aktif";
        $status_pembayaran = "terverifikasi";
        $catatan = "";
    } else {
        $status_pemesanan = "menunggu_bayar";
        $status_pembayaran = "ditolak";
        $catatan = "Bukti pembayaran tidak valid, silakan unggah ulang.";
    }

    // Memperbarui status pembayaran
    $stmt = mysqli_prepare(
        $conn,
        "UPDATE pembayaran
         SET status = ?, catatan = ?
         WHERE id_pemesanan = ?"
    );

    mysqli_stmt_bind_param(
        $stmt,
        "ssi",
        $status_pembayaran,
        $catatan,
        $id
    );

    mysqli_stmt_execute($stmt);

    if (mysqli_stmt_affected_rows($stmt) < 1) {
        mysqli_stmt_close($stmt);
        throw new Exception("Data pembayaran tidak ditemukan.");
    }

    mysqli_stmt_close($stmt);

    // Memperbarui status pemesanan
    $stmt = mysqli_prepare(
        $conn,
        "UPDATE pemesanan
         SET status = ?
         WHERE id_pemesanan = ?"
    );

    mysqli_stmt_bind_param($stmt, "si", $status_pemesanan, $id);
    mysqli_stmt_execute($stmt);
    mysqli_stmt_close($stmt);

    if ($terima === 1) {
        $status_kamar = "terisi";

        $stmt = mysqli_prepare(
            $conn,
            "UPDATE kamar
             SET status = ?
             WHERE id_kamar = ?"
        );

        mysqli_stmt_bind_param(
            $stmt,
            "si",
            $status_kamar,
            $id_kamar
        );

        mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);
    }

    mysqli_commit($conn);

    kirimJson(
        true,
        $terima === 1
            ? "Pembayaran diterima dan sewa berhasil diaktifkan."
            : "Pembayaran ditolak. Penyewa dapat mengunggah ulang bukti."
    );

} catch (Throwable $e) {
    mysqli_rollback($conn);
    kirimJson(false, $e->getMessage(), 400);
}

mysqli_close($conn);
?>
