<?php
session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once "../config/koneksi.php";

function responseJson($success, $message, $data = null, $code = 200) {
    http_response_code($code);

    echo json_encode([
        "success" => $success,
        "message" => $message,
        "user" => $data
    ]);

    exit;
}

// Login hanya menerima metode POST
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    responseJson(false, "Metode request tidak diizinkan.", null, 405);
}

// Membaca data JSON dari JavaScript
$input = json_decode(file_get_contents("php://input"), true);

$email = trim($input["email"] ?? $_POST["email"] ?? "");
$password = $input["password"] ?? $_POST["password"] ?? "";

if ($email === "" || $password === "") {
    responseJson(false, "Email dan kata sandi wajib diisi.", null, 400);
}

// Mencari pengguna berdasarkan email
$stmt = mysqli_prepare(
    $conn,
    "SELECT id_user, nama, email, no_hp, password, role, status
     FROM users
     WHERE email = ?
     LIMIT 1"
);

if (!$stmt) {
    responseJson(false, "Terjadi kesalahan pada database.", null, 500);
}

mysqli_stmt_bind_param($stmt, "s", $email);
mysqli_stmt_execute($stmt);

mysqli_stmt_bind_result(
    $stmt,
    $id_user,
    $nama,
    $email_db,
    $no_hp,
    $password_hash,
    $role,
    $status
);

if (!mysqli_stmt_fetch($stmt)) {
    mysqli_stmt_close($stmt);
    responseJson(false, "Email atau kata sandi salah.", null, 401);
}

mysqli_stmt_close($stmt);

// Memeriksa kata sandi
if (!password_verify($password, $password_hash)) {
    responseJson(false, "Email atau kata sandi salah.", null, 401);
}

// Memeriksa status akun
if ($status !== "aktif") {
    responseJson(false, "Akun Anda sedang dinonaktifkan.", null, 403);
}

// Memastikan role valid
if (!in_array($role, ["admin", "penyewa"], true)) {
    responseJson(false, "Role akun tidak valid.", null, 403);
}

// Membuat session baru
session_regenerate_id(true);

$_SESSION["id_user"] = $id_user;
$_SESSION["nama"] = $nama;
$_SESSION["email"] = $email_db;
$_SESSION["role"] = $role;

// Mengirim data pengguna tanpa password
responseJson(true, "Login berhasil.", [
    "id" => $id_user,
    "nama" => $nama,
    "email" => $email_db,
    "no_hp" => $no_hp,
    "role" => $role,
    "status" => $status
]);

mysqli_close($conn);
