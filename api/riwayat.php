<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once "../config/koneksi.php";

// Memastikan pengguna sudah login sebagai penyewa
if (
    !isset($_SESSION["id_user"]) ||
    !isset($_SESSION["role"]) ||
    $_SESSION["role"] !== "penyewa"
) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Silakan login sebagai penyewa terlebih dahulu."
    ]);

    exit;
}

$id_user = (int) $_SESSION["id_user"];

// Mengambil riwayat sewa milik pengguna yang sedang login
$sql = "
    SELECT
        p.id_pemesanan,
        p.kode,
        p.tanggal_mulai,
        p.durasi,
        p.tanggal_selesai,
        p.total,
        p.status,
        k.nama AS nama_kos,
        km.nomor_kamar,
        km.tipe AS tipe_kamar,
        km.ukuran,
        b.metode AS metode_pembayaran,
        b.bukti_file,
        b.status AS status_pembayaran,
        b.catatan
    FROM pemesanan p
    INNER JOIN kamar km ON p.id_kamar = km.id_kamar
    INNER JOIN kos k ON km.id_kos = k.id_kos
    LEFT JOIN pembayaran b ON p.id_pemesanan = b.id_pemesanan
    WHERE p.id_user = ?
    ORDER BY p.id_pemesanan DESC
";

$stmt = mysqli_prepare($conn, $sql);

if (!$stmt) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Gagal menyiapkan query riwayat sewa."
    ]);

    exit;
}

mysqli_stmt_bind_param($stmt, "i", $id_user);
mysqli_stmt_execute($stmt);

$result = mysqli_stmt_get_result($stmt);

$riwayat = [];

while ($row = mysqli_fetch_assoc($result)) {
    $riwayat[] = $row;
}

echo json_encode([
    "success" => true,
    "riwayat" => $riwayat
]);

mysqli_stmt_close($stmt);
mysqli_close($conn);
