<?php

$host = "localhost";
$username = "root";
$password = "";
$database = "db_kosku";

// Koneksi ke MySQL
$conn = mysqli_connect(
    $host,
    $username,
    $password,
    $database
);

// Memeriksa koneksi
if (!$conn) {
    die("Koneksi database gagal: " . mysqli_connect_error());
}

mysqli_set_charset($conn, "utf8mb4");

?>
