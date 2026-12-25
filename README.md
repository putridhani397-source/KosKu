# Pengumpulan UAS Pemrograman Web Dasar

## Identitas Mahasiswa

- Nama: Putri Ramadhani Pasyawati
- NIM: 2405101054
- Kelas: 5D
- Program Studi: Teknik Informatika
- Mata Kuliah: Pemrograman Web Dasar
- Tahun Akademik: 2026/2027

## Deskripsi Aplikasi

KosKu merupakan aplikasi website sistem informasi pencarian dan penyewaan kamar kos. Aplikasi ini dibuat untuk memudahkan pengguna dalam mencari informasi kos berdasarkan kategori kos putra, kos putri, dan kos campur.
Melalui aplikasi KosKu, pengguna dapat melihat informasi kos, memilih kamar, mengajukan penyewaan, serta mengunggah bukti pembayaran. Admin dapat mengelola data kos dan kamar, mengelola penyewaan, serta melakukan verifikasi pembayaran.

## Teknologi yang Digunakan

- Frontend: HTML, CSS, JavaScript
- Backend: PHP Native
- Database: MySQL
- Tools: Visual Studio Code, XAMPP, phpMyAdmin

## Fitur yang Diimplementasikan

1. Halaman beranda dan daftar kos.
2. Pencarian dan filter kos berdasarkan kategori.
3. Menampilkan informasi detail kos beserta foto dan lokasi.
4. Registrasi dan login pengguna.
5. Login admin.
6. Pengelolaan data kos oleh admin.
7. Pengelolaan data kamar oleh admin.
8. Pengajuan penyewaan kamar.
9. Unggah bukti pembayaran.
10. Verifikasi pembayaran oleh admin.
11. Pengelolaan dan pengakhiran masa sewa.
12. Riwayat penyewaan pengguna.

## Struktur Folder

KosKu/
│
├── api/
│   ├── admin-sewa.php
│   ├── ajukan-sewa.php
│   ├── akhiri-sewa.php
│   ├── batal-sewa.php
│   ├── bayar.php
│   ├── kos.php
│   ├── login.php
│   ├── register.php
│   ├── riwayat.php
│   └── verifikasi.php
│
├── config/
│   └── koneksi.example.php
│
├── css/
│   └── style.css
│
├── database/
│   └── db_kosku_demo.sql
│
├── icons/
│   ├── cek kamar real-time.png
│   ├── rumah.png
│   └── transaksi transparan.png
│
├── images/
│   ├── kos-campur.jpg
│   ├── kos-maharani.jpg
│   ├── kos-putra.jpg
│   └── kos-putri.jpg
│
├── js/
│   ├── app.js
│   └── data.js
│
├── screenshots/
│   ├── 01-beranda.png
│   ├── 02-rekomendasi-kos.png
│   ├── 03-daftar-kos.png
│   ├── 04-detail-kos-melati.png
│   ├── 05-login-pengguna.png
│   ├── 06-register-pengguna.png
│   ├── 07-dashboard-admin.png
│   ├── 08-kelola-kos.png
│   ├── 09-pemesanan-kos.png
│   ├── 10-pembayaran.png
│   ├── 11-riwayat-penyewaan.png
│   ├── 12-verifikasi-pembayaran.png
│   ├── 13-kelola-kamar.png
│   ├── 14-profil-pengguna.png
│   └── 15-pencarian-kos.png
│
├── uploads/
│   └── pembayaran/
│       └── .gitkeep
│
├── .gitignore
├── index.html
└── README.md

## Cara Instalasi dan Menjalankan Aplikasi

1. Clone repository GitHub KosKu ke laptop/komputer.
2. Pindahkan folder aplikasi ke direktori `C:\xampp\htdocs`.
3. Jalankan Apache dan MySQL melalui XAMPP.
4. Buat database dengan nama `db_kosku` melalui phpMyAdmin.
5. Import file `database/db_kosku_demo.sql` ke dalam database.
6. Salin file `config/koneksi.example.php` menjadi `config/koneksi.php`.
7. Sesuaikan konfigurasi database pada file `config/koneksi.php` jika diperlukan.
8. Buka browser dan akses `http://localhost/KosKu/`.

## Database

- DBMS: MySQL / MariaDB
- Versi Database: MariaDB 10.4.32
- Nama Database: `db_kosku`
- File Database: `database/db_kosku_demo.sql`

## Akun Demo

**Admin**
- Email: `adminkosku@gmail.com`
- Password: `admin123`

**Penyewa**
- Email: `putri@gmail.com`
- Password: `putri1234`

## Catatan Tambahan

Seluruh screenshot hasil implementasi aplikasi tersedia di dalam folder `screenshots/`.

## Referensi

Tidak ada.