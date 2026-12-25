-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 24 Des 2026 pada 14.29
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_kosku`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `kamar`
--

CREATE TABLE `kamar` (
  `id_kamar` int(10) UNSIGNED NOT NULL,
  `id_kos` int(10) UNSIGNED NOT NULL,
  `nomor_kamar` varchar(30) NOT NULL,
  `tipe` varchar(100) DEFAULT NULL,
  `ukuran` varchar(50) DEFAULT NULL,
  `fasilitas` text DEFAULT NULL,
  `harga` decimal(12,2) NOT NULL,
  `status` enum('tersedia','terisi','dipesan','perawatan') NOT NULL DEFAULT 'tersedia',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `kamar`
--

INSERT INTO `kamar` (`id_kamar`, `id_kos`, `nomor_kamar`, `tipe`, `ukuran`, `fasilitas`, `harga`, `status`, `created_at`) VALUES
(1, 1, 'A01', 'Standar', '3x3 m', 'Kasur, lemari, meja belajar', 600000.00, 'tersedia', '2026-12-17 15:14:40'),
(2, 1, 'A02', 'AC + KM dalam', '3x4 m', 'AC, kasur, lemari, kamar mandi dalam', 1000000.00, 'terisi', '2026-12-17 15:14:40'),
(3, 1, 'A03', 'Standar', '3x3 m', 'Kasur, lemari, meja belajar', 600000.00, 'tersedia', '2026-12-17 15:14:40'),
(4, 2, 'B01', 'Standar', '3x3 m', 'Kasur, lemari, kipas angin', 550000.00, 'tersedia', '2026-12-17 15:14:40'),
(5, 2, 'B02', 'AC', '3x4 m', 'AC, kasur, lemari', 850000.00, 'perawatan', '2026-12-17 15:14:40'),
(6, 3, 'C01', 'Standar', '3x3 m', 'Kasur, lemari, meja', 700000.00, 'tersedia', '2026-12-17 15:14:40'),
(7, 3, 'C02', 'AC + KM dalam', '4x4 m', 'AC, kasur, lemari, kamar mandi dalam', 1200000.00, 'dipesan', '2026-12-17 15:14:40');

-- --------------------------------------------------------

--
-- Struktur dari tabel `kos`
--

CREATE TABLE `kos` (
  `id_kos` int(10) UNSIGNED NOT NULL,
  `nama` varchar(150) NOT NULL,
  `alamat` text NOT NULL,
  `map_query` text DEFAULT NULL,
  `tipe` enum('putra','putri','campur') NOT NULL,
  `fasilitas` text DEFAULT NULL,
  `aturan` text DEFAULT NULL,
  `foto` varchar(255) DEFAULT NULL,
  `status` enum('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `kos`
--

INSERT INTO `kos` (`id_kos`, `nama`, `alamat`, `map_query`, `tipe`, `fasilitas`, `aturan`, `foto`, `status`, `created_at`) VALUES
(1, 'Kos Melati ', 'Jl. Veteran No. 12, Kartoharjo, Madiun', 'Jl. Veteran, Kartoharjo, Kota Madiun', 'putri', 'Wi-Fi 50 Mbps, dapur bersama, kulkas, parkir motor kanopi', 'Jam malam 22.00 WIB, tamu lawan jenis dilarang masuk area kamar', 'images/kos-putri.jpg', 'aktif', '2026-12-17 15:12:52'),
(2, 'Kos Kairi', 'Jl. Diponegoro No. 5, Oro-oro Ombo, Madiun', 'Jl. Diponegoro, Oro-oro Ombo, Kota Madiun', 'putra', 'Wi-Fi, ruang santai TV, CCTV 24 jam, parkir motor luas', 'Dilarang merokok di dalam kamar, jaga ketenangan malam hari', 'images/kos-putra.jpg', 'aktif', '2026-12-17 15:12:52'),
(3, 'Kos Harmoni ', 'Jl. Pahlawan No. 21, Madiun Lor, Madiun', 'Jl. Pahlawan, Madiun Lor, Kota Madiun', 'campur', 'Wi-Fi cepat, area jemur & laundry, parkir mobil & motor', 'Tamu wajib melapor penjaga kos dan meninggalkan identitas', 'images/kos-campur.jpg', 'aktif', '2026-12-17 15:12:52');

-- --------------------------------------------------------

--
-- Struktur dari tabel `pembayaran`
--

CREATE TABLE `pembayaran` (
  `id_pembayaran` int(10) UNSIGNED NOT NULL,
  `id_pemesanan` int(10) UNSIGNED NOT NULL,
  `metode` varchar(50) DEFAULT NULL,
  `bukti_file` varchar(255) DEFAULT NULL,
  `status` enum('menunggu','terverifikasi','ditolak') NOT NULL DEFAULT 'menunggu',
  `catatan` text DEFAULT NULL,
  `tanggal_bayar` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `pembayaran`
--

INSERT INTO `pembayaran` (`id_pembayaran`, `id_pemesanan`, `metode`, `bukti_file`, `status`, `catatan`, `tanggal_bayar`, `created_at`) VALUES
(1, 2, 'transfer_bank', NULL, 'terverifikasi', 'Data pembayaran contoh; bukti asli tidak disertakan.', '2026-12-19 15:44:34', '2026-12-19 08:44:34'),
(2, 3, 'transfer_bank', NULL, 'terverifikasi', 'Data pembayaran contoh; bukti asli tidak disertakan.', '2026-12-19 22:22:11', '2026-12-19 15:22:11');

-- --------------------------------------------------------

--
-- Struktur dari tabel `pemesanan`
--

CREATE TABLE `pemesanan` (
  `id_pemesanan` int(10) UNSIGNED NOT NULL,
  `kode` varchar(30) NOT NULL,
  `id_user` int(10) UNSIGNED NOT NULL,
  `id_kamar` int(10) UNSIGNED NOT NULL,
  `tanggal_mulai` date NOT NULL,
  `durasi` int(11) NOT NULL,
  `tanggal_selesai` date NOT NULL,
  `total` decimal(12,2) NOT NULL,
  `status` enum('menunggu_bayar','menunggu_verifikasi','aktif','selesai','ditolak','dibatalkan') NOT NULL DEFAULT 'menunggu_bayar',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `pemesanan`
--

INSERT INTO `pemesanan` (`id_pemesanan`, `kode`, `id_user`, `id_kamar`, `tanggal_mulai`, `durasi`, `tanggal_selesai`, `total`, `status`, `created_at`) VALUES
(1, 'SWA-20261219-194D54', 2, 1, '2026-12-19', 1, '2027-01-19', 600000.00, 'dibatalkan', '2026-12-19 08:14:01'),
(2, 'SWA-20261219-2F6205', 2, 3, '2026-12-19', 1, '2027-01-19', 600000.00, 'selesai', '2026-12-19 08:37:05'),
(3, 'SWA-20261219-65A00B', 2, 1, '2026-12-28', 1, '2027-01-28', 600000.00, 'selesai', '2026-12-19 14:55:26');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id_user` int(10) UNSIGNED NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `no_hp` varchar(20) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','penyewa') NOT NULL DEFAULT 'penyewa',
  `status` enum('aktif','nonaktif') NOT NULL DEFAULT 'aktif',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id_user`, `nama`, `email`, `no_hp`, `password`, `role`, `status`, `created_at`) VALUES
(1, 'Admin KosKu', 'adminkosku@gmail.com', '080000000001', '$2y$12$vd.jn1yWQVXaym1SEIDjk.idvefYQntSNFPvHQjUfifyz7UjrbNpi', 'admin', 'aktif', '2026-12-19 07:16:54'),
(2, 'Putri', 'putri@gmail.com', '080000000002', '$2y$12$4pRAoUXgxQQvafCS7v4pJu.cIfne8yA5hGAeSVhIlBdqLGPkz2C/a', 'penyewa', 'aktif', '2026-12-19 07:16:54');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `kamar`
--
ALTER TABLE `kamar`
  ADD PRIMARY KEY (`id_kamar`),
  ADD KEY `fk_kamar_kos` (`id_kos`);

--
-- Indeks untuk tabel `kos`
--
ALTER TABLE `kos`
  ADD PRIMARY KEY (`id_kos`);

--
-- Indeks untuk tabel `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD PRIMARY KEY (`id_pembayaran`),
  ADD UNIQUE KEY `id_pemesanan` (`id_pemesanan`);

--
-- Indeks untuk tabel `pemesanan`
--
ALTER TABLE `pemesanan`
  ADD PRIMARY KEY (`id_pemesanan`),
  ADD UNIQUE KEY `kode` (`kode`),
  ADD KEY `fk_pemesanan_user` (`id_user`),
  ADD KEY `fk_pemesanan_kamar` (`id_kamar`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id_user`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `kamar`
--
ALTER TABLE `kamar`
  MODIFY `id_kamar` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT untuk tabel `kos`
--
ALTER TABLE `kos`
  MODIFY `id_kos` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `pembayaran`
--
ALTER TABLE `pembayaran`
  MODIFY `id_pembayaran` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `pemesanan`
--
ALTER TABLE `pemesanan`
  MODIFY `id_pemesanan` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id_user` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `kamar`
--
ALTER TABLE `kamar`
  ADD CONSTRAINT `fk_kamar_kos` FOREIGN KEY (`id_kos`) REFERENCES `kos` (`id_kos`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `pembayaran`
--
ALTER TABLE `pembayaran`
  ADD CONSTRAINT `fk_pembayaran_pemesanan` FOREIGN KEY (`id_pemesanan`) REFERENCES `pemesanan` (`id_pemesanan`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `pemesanan`
--
ALTER TABLE `pemesanan`
  ADD CONSTRAINT `fk_pemesanan_kamar` FOREIGN KEY (`id_kamar`) REFERENCES `kamar` (`id_kamar`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_pemesanan_user` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
