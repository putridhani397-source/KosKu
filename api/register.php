<?php
header("Content-Type: application/json; charset=UTF-8");

require_once "../config/koneksi.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Metode request tidak diizinkan."
    ]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Data pendaftaran tidak valid."
    ]);
    exit;
}

// Mengambil dan membersihkan data
$nama = trim($data["nama"] ?? "");
$email = strtolower(trim($data["email"] ?? ""));
$no_hp = trim($data["hp"] ?? "");
$password = $data["pw"] ?? "";

// Validasi data
if ($nama === "" || $email === "" || $no_hp === "" || $password === "") {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Semua data wajib diisi."
    ]);
    exit;
}

if (strlen($nama) < 3 || strlen($nama) > 100) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Nama harus terdiri dari 3 sampai 100 karakter."
    ]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Format email tidak valid."
    ]);
    exit;
}

if (!preg_match("/^08[0-9]{8,12}$/", $no_hp)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Format nomor HP tidak valid."
    ]);
    exit;
}

if (strlen($password) < 6) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Kata sandi minimal 6 karakter."
    ]);
    exit;
}

// Memeriksa email atau nomor HP yang sudah terdaftar
$stmt = mysqli_prepare(
    $conn,
    "SELECT id_user FROM users WHERE email = ? OR no_hp = ? LIMIT 1"
);

mysqli_stmt_bind_param($stmt, "ss", $email, $no_hp);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

if (mysqli_num_rows($result) > 0) {
    http_response_code(409);
    echo json_encode([
        "success" => false,
        "message" => "Email atau nomor HP sudah terdaftar."
    ]);
    exit;
}

mysqli_stmt_close($stmt);

// Mengamankan password
$password_hash = password_hash($password, PASSWORD_DEFAULT);

// Role ditentukan server, bukan dari input pengguna
$role = "penyewa";
$status = "aktif";

// Menyimpan pengguna ke database
$stmt = mysqli_prepare(
    $conn,
    "INSERT INTO users (nama, email, no_hp, password, role, status)
     VALUES (?, ?, ?, ?, ?, ?)"
);

mysqli_stmt_bind_param(
    $stmt,
    "ssssss",
    $nama,
    $email,
    $no_hp,
    $password_hash,
    $role,
    $status
);

if (mysqli_stmt_execute($stmt)) {
    http_response_code(201);

    echo json_encode([
        "success" => true,
        "message" => "Registrasi berhasil. Silakan login."
    ]);
} else {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Registrasi gagal. Silakan coba kembali."
    ]);
}

mysqli_stmt_close($stmt);
mysqli_close($conn);
