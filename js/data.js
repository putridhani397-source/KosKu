/* Data awal (simulasi database), disimpan di localStorage */
const DEFAULT_KOS_IMG = 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80';

const SEED = {
  me: null,
  users: [
    { id: 1, nama: 'Admin KosKu', email: 'admin@kosku.id', no_hp: '081200000001', pw: 'admin123', role: 'admin', status: 'aktif' },
    { id: 2, nama: 'Budi Santoso', email: 'budi@mail.com', no_hp: '081200000002', pw: 'budi123', role: 'penyewa', status: 'aktif' }
  ],
  kos: [
    {
      id: 1,
      nama: 'Kos Melati Putri',
      alamat: 'Jl. Veteran No. 12, Kartoharjo, Madiun',
      mapQuery: 'Jl. Veteran, Kartoharjo, Kota Madiun',
      tipe: 'putri',
      fasilitas: 'Wi-Fi 50 Mbps, dapur bersama, kulkas, parkir motor kanopi',
      aturan: 'Jam malam 22.00 WIB, tamu lawan jenis dilarang masuk area kamar',
      foto: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80',
      status: 'aktif'
    },
    {
      id: 2,
      nama: 'Kos Mawar Putra',
      alamat: 'Jl. Diponegoro No. 5, Oro-oro Ombo, Madiun',
      mapQuery: 'Jl. Diponegoro, Oro-oro Ombo, Kota Madiun',
      tipe: 'putra',
      fasilitas: 'Wi-Fi, ruang santai TV, CCTV 24 jam, parkir motor luas',
      aturan: 'Dilarang merokok di dalam kamar, jaga ketenangan malam hari',
      foto: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80',
      status: 'aktif'
    },
    {
      id: 3,
      nama: 'Kos Harmoni Campur',
      alamat: 'Jl. Pahlawan No. 21, Madiun Lor, Madiun',
      mapQuery: 'Jl. Pahlawan, Madiun Lor, Kota Madiun',
      tipe: 'campur',
      fasilitas: 'Wi-Fi cepat, area jemur & laundry, parkir mobil & motor',
      aturan: 'Tamu wajib melapor penjaga kos dan meninggalkan identitas',
      foto: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
      status: 'aktif'
    }
  ],
  rooms: [
    { id: 1, kos: 1, no: 'A01', tipe: 'Standar', ukuran: '3x3 m', fas: 'Kasur, lemari, meja belajar', harga: 600000, status: 'tersedia' },
    { id: 2, kos: 1, no: 'A02', tipe: 'AC + KM dalam', ukuran: '3x4 m', fas: 'AC, kasur, lemari, kamar mandi dalam', harga: 1000000, status: 'terisi' },
    { id: 3, kos: 1, no: 'A03', tipe: 'Standar', ukuran: '3x3 m', fas: 'Kasur, lemari, meja belajar', harga: 600000, status: 'tersedia' },
    { id: 4, kos: 2, no: 'B01', tipe: 'Standar', ukuran: '3x3 m', fas: 'Kasur, lemari, kipas angin', harga: 550000, status: 'tersedia' },
    { id: 5, kos: 2, no: 'B02', tipe: 'AC', ukuran: '3x4 m', fas: 'AC, kasur, lemari', harga: 850000, status: 'perawatan' },
    { id: 6, kos: 3, no: 'C01', tipe: 'Standar', ukuran: '3x3 m', fas: 'Kasur, lemari, meja', harga: 700000, status: 'tersedia' },
    { id: 7, kos: 3, no: 'C02', tipe: 'AC + KM dalam', ukuran: '4x4 m', fas: 'AC, kasur, lemari, kamar mandi dalam', harga: 1200000, status: 'dipesan' }
  ],
  bookings: [
    { id: 1, kode: 'SWA-20261001-001', user: 2, room: 2, mulai: '2026-10-01', durasi: 6, selesai: '2027-04-01', total: 6000000, status: 'aktif', dibuat: '2026-09-28', pay: { metode: 'transfer_bank', file: 'bukti1.jpg', status: 'terverifikasi', note: '' } },
    { id: 2, kode: 'SWA-20261030-002', user: 2, room: 7, mulai: '2026-11-05', durasi: 3, selesai: '2027-02-05', total: 3600000, status: 'menunggu_verifikasi', dibuat: '2026-10-30', pay: { metode: 'qris', file: 'bukti2.png', status: 'menunggu', note: '' } }
  ]
};

const DB = JSON.parse(localStorage.getItem('kosku_db_v3') || 'null') || structuredClone(SEED);

const save = () => localStorage.setItem('kosku_db_v3', JSON.stringify(DB));

// Mengambil data kos dan kamar dari database MySQL melalui API
const DB_READY = fetch('api/kos.php')
  .then(response => {
    if (!response.ok) {
      throw new Error('Gagal menghubungi server');
    }

    return response.json();
  })
  .then(data => {
    if (!data.success) {
      throw new Error(data.message || 'Gagal mengambil data kos');
    }

    DB.kos = data.kos;
    DB.rooms = data.rooms;

    console.log('Data kos berhasil dimuat dari MySQL');
    console.log('Jumlah kos:', DB.kos.length);
    console.log('Jumlah kamar:', DB.rooms.length);
  })
  .catch(error => {
    console.error('Kesalahan mengambil data:', error);
    throw error;
});
