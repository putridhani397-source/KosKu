<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once "../config/koneksi.php";

// Memastikan pengguna adalah admin
if (
    !isset($_SESSION["id_user"]) ||
    !isset($_SESSION["role"]) ||
    $_SESSION["role"] !== "admin"
) {
    http_response_code(403);
    echo json_encode([
        "success" => false,
        "message" => "Akses ditolak. Silakan login sebagai admin."
    ]);
    exit;
}

// Mengambil data pemesanan, penyewa, kamar, kos, dan pembayaran
$sql = "
    SELECT
        p.id_pemesanan AS id,
        p.kode,
        p.id_user AS user,
        p.id_kamar AS room,
        p.tanggal_mulai AS mulai,
        p.durasi,
        p.tanggal_selesai AS selesai,
        p.total,
        p.status,

        u.nama AS nama_penyewa,
        k.nama AS nama_kos,
        km.nomor_kamar,

        b.metode AS metode_pembayaran,
        b.bukti_file,
        b.status AS status_pembayaran,
        b.catatan

    FROM pemesanan p
    INNER JOIN users u ON p.id_user = u.id_user
    INNER JOIN kamar km ON p.id_kamar = km.id_kamar
    INNER JOIN kos k ON km.id_kos = k.id_kos
    LEFT JOIN pembayaran b ON p.id_pemesanan = b.id_pemesanan

    ORDER BY p.id_pemesanan DESC
";

$query = mysqli_query($conn, $sql);

if (!$query) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Gagal mengambil data sewa."
    ]);
    exit;
}

$sewa = [];

while ($row = mysqli_fetch_assoc($query)) {
    $sewa[] = [
        "id" => (int) $row["id"],
        "kode" => $row["kode"],
        "user" => (int) $row["user"],
        "room" => (int) $row["room"],
        "mulai" => $row["mulai"],
        "durasi" => (int) $row["durasi"],
        "selesai" => $row["selesai"],
        "total" => (int) $row["total"],
        "status" => $row["status"],

        "nama_penyewa" => $row["nama_penyewa"],
        "nama_kos" => $row["nama_kos"],
        "nomor_kamar" => $row["nomor_kamar"],

        "pay" => [
            "metode" => $row["metode_pembayaran"],
            "file" => $row["bukti_file"],
            "status" => $row["status_pembayaran"],
            "note" => $row["catatan"]
        ]
    ];
}

echo json_encode([
    "success" => true,
    "sewa" => $sewa
], JSON_UNESCAPED_UNICODE);

mysqli_close($conn);
?>
