<?php
header("Content-Type: application/json; charset=UTF-8");

require_once "../config/koneksi.php";

// Mengambil data kos
$queryKos = mysqli_query($conn, "
    SELECT
        id_kos AS id,
        nama,
        alamat,
        map_query AS mapQuery,
        tipe,
        fasilitas,
        aturan,
        foto,
        status
    FROM kos
    ORDER BY id_kos ASC
");

// Mengambil data kamar
$queryKamar = mysqli_query($conn, "
    SELECT
        id_kamar AS id,
        id_kos AS kos,
        nomor_kamar AS no,
        tipe,
        ukuran,
        fasilitas AS fas,
        harga,
        status
    FROM kamar
    ORDER BY id_kamar ASC
");

// Memeriksa hasil query
if (!$queryKos || !$queryKamar) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Gagal mengambil data kos dan kamar."
    ]);

    exit;
}

// Menyimpan hasil query ke array
$dataKos = [];
$dataKamar = [];

while ($row = mysqli_fetch_assoc($queryKos)) {
    $row["id"] = (int) $row["id"];

    $dataKos[] = $row;
}

while ($row = mysqli_fetch_assoc($queryKamar)) {
    $row["id"] = (int) $row["id"];
    $row["kos"] = (int) $row["kos"];
    $row["harga"] = (float) $row["harga"];

    $dataKamar[] = $row;
}

// Mengirim data dalam format JSON
echo json_encode([
    "success" => true,
    "kos" => $dataKos,
    "rooms" => $dataKamar
], JSON_UNESCAPED_UNICODE);
