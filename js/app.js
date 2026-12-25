const $ = s => document.querySelector(s);
const rp = n => 'Rp ' + Number(n).toLocaleString('id-ID');
const me = () => DB.users.find(u => u.id === DB.me);
const badge = s => `<span class="badge b-${s}">${s.replace('_', ' ')}</span>`;
const toast = t => {
  const e = $('#toast');
  e.textContent = t;
  e.className = 'on';
  setTimeout(() => e.className = '', 2400);
};
const go = h => location.hash = h;
const addM = (d, m) => {
  const x = new Date(d);
  x.setMonth(x.getMonth() + m);
  return x.toISOString().slice(0, 10);
};
const kosOf = id => DB.kos.find(k => k.id === id);
const roomOf = id => DB.rooms.find(r => r.id === id);
const minHarga = k => {
  const list = DB.rooms.filter(r => r.kos === k.id).map(r => r.harga);
  return list.length ? Math.min(...list) : 0;
};
const freeCount = k => DB.rooms.filter(r => r.kos === k.id && r.status === 'tersedia').length;

const need = role => {
  const u = me();
  if (!u) {
    toast('Silakan login dahulu');
    go('#/login');
    return false;
  }
  if (role && u.role !== role) {
    toast('Akses ditolak');
    go('#/');
    return false;
  }
  return true;
};

const table = (head, rows) => `
  <div class="scroll">
    <table class="tbl">
      <thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>
        ${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${head.length}" class="muted">Tidak ada data.</td></tr>`}
      </tbody>
    </table>
  </div>`;

const kosCard = k => `
  <div class="card">
    <div class="img-wrap">
      <img src="${k.foto || DEFAULT_KOS_IMG}" alt="${k.nama}" onerror="this.src='${DEFAULT_KOS_IMG}'">
      <div class="tipe-float">${badge(k.tipe)}</div>
    </div>
    <div class="body">
      <h3>${k.nama}</h3>
      <div class="muted">📍 ${k.alamat}</div>
      <div class="card-meta">
        <span>🛏️ <strong>${freeCount(k)}</strong> kamar tersedia</span>
      </div>
      <div class="card-footer">
        <div class="price-tag">${minHarga(k) ? rp(minHarga(k)) : 'Belum ada kamar'}<small>/bln</small></div>
        <a class="btn sm" href="#/kos/${k.id}">Detail & Lokasi</a>
      </div>
    </div>
  </div>`;

/* ---------- Navigasi & Dropdown Profil ---------- */
function renderMenu() {
  const u = me();
  const a = (h, t, cls = '') => `<a href="${h}" class="${cls}">${t}</a>`;

  if (!u) {
    $('#menu').innerHTML =
      a('#/', 'Beranda') +
      a('#/kos', 'Daftar Kos') +
      a('#/login', 'Login') +
      a('#/daftar', 'Daftar', 'nav-btn-daftar');
    return;
  }

  const inisial = u.nama.charAt(0).toUpperCase();
  const dropdownItems = u.role === 'admin'
    ? `
      <a href="#/admin">📊 Dashboard Admin</a>
      <a href="#/admin/kos">🏢 Kelola Kos</a>
      <a href="#/admin/kamar">🛏️ Kelola Kamar</a>
      <a href="#/admin/sewa">💳 Sewa & Pembayaran</a>
      <a href="#/admin/pengguna">👥 Pengguna</a>
      <a href="#/admin/laporan">📑 Laporan</a>
      <div class="dropdown-divider"></div>
      <a href="#/profil">⚙️ Profil Saya</a>
      <a href="#" class="logout-link" onclick="A.logout(event)">🚪 Logout</a>
    `
    : `
      <a href="#/profil">👤 Profil Saya</a>
      <a href="#/riwayat">🧾 Riwayat Sewa</a>
      <div class="dropdown-divider"></div>
      <a href="#" class="logout-link" onclick="A.logout(event)">🚪 Logout</a>
    `;

  $('#menu').innerHTML = `
    ${a('#/', 'Beranda')}
    ${a('#/kos', 'Daftar Kos')}
    <div class="profile-dropdown">
      <button type="button" class="profile-trigger" onclick="A.toggleDropdown(event)">
        <span class="avatar-circle">${inisial}</span>
        <span>${u.nama.split(' ')[0]}</span>
        <small>▼</small>
      </button>
      <div id="profileMenu" class="dropdown-menu">
        <div class="dropdown-header">
          <strong>${u.nama}</strong>
          <span>Akun ${u.role}</span>
        </div>
        ${dropdownItems}
      </div>
    </div>
  `;
}

document.addEventListener('click', e => {
  const menu = $('#profileMenu');
  if (menu && !e.target.closest('.profile-dropdown')) {
    menu.classList.remove('open');
  }
});

/* ---------- Halaman Publik ---------- */
const V = {};

V.home = () => {
  const aktifKos = DB.kos.filter(k => k.status === 'aktif');
  const totalTersedia = DB.rooms.filter(r => r.status === 'tersedia').length;

  return `
    <section class="hero">
      <span class="hero-badge">✨ Tersedia ${totalTersedia} kamar siap huni hari ini</span>
      <h1>Cari & Sewa Kamar Kos Nyaman Tanpa Ribet</h1>
      <p>Lihat foto asli bangunan & kamar, cek lokasi langsung lewat peta, dan ajukan sewa kamar kos secara online 24 jam.</p>
      <form class="hero-search" onsubmit="return A.cari(event)">
        <input name="q" placeholder="Ketik nama kos atau nama jalan...">
        <select name="tipe">
          <option value="">Semua Tipe Kos</option>
          <option value="putra">Kos Putra</option>
          <option value="putri">Kos Putri</option>
          <option value="campur">Kos Campur</option>
        </select>
        <button class="btn accent">Cari Kos</button>
      </form>
    </section>

    <section class="features-grid">
      <div class="feature-card">
        <span class="feature-icon">📍</span>
        <h3>Lokasi Peta Akurat</h3>
        <p>Setiap kos dilengkapi titik Google Maps agar kamu tahu jarak ke kampus atau tempat kerja.</p>
      </div>
      <div class="feature-card">
        <span class="feature-icon"><img src="icons/cek%20kamar%20real-time.png" alt="Cek Kamar Real-Time" class="feature-icon"></span>
        <h3>Cek Kamar Real-Time</h3>
        <p>Status kamar tersedia, dipesan, atau terisi selalu diperbarui langsung oleh pengelola.</p>
      </div>
      <div class="feature-card">
        <span class="feature-icon"><img src="icons/transaksi%20transparan.png" alt="Transaksi Transparan" class="feature-icon"></span>
        <h3>Transaksi Transparan</h3>
        <p>Rincian biaya sewa per bulan dan bukti pembayaran tercatat rapi di riwayat akunmu.</p>
      </div>
    </section>

    <section>
      <div class="section-header">
        <h2>Rekomendasi Kos Pilihan</h2>
        <a href="#/kos" class="btn sm gray">Lihat Semua Kos →</a>
      </div>
      <div class="grid">${aktifKos.map(kosCard).join('')}</div>
    </section>
  `;
};

V.kos = p => {
  const q = (p.get('q') || '').toLowerCase();
  const t = p.get('tipe') || '';
  const mx = +p.get('max') || 0;

  const list = DB.kos.filter(k =>
    k.status === 'aktif' &&
    (k.nama + k.alamat).toLowerCase().includes(q) &&
    (!t || k.tipe === t) &&
    (!mx || minHarga(k) <= mx)
  );

  return `
    <h2>Daftar Kos-kosan</h2>
    <form class="box form wide" onsubmit="return A.filter(event)">
      <label>Kata kunci
        <input name="q" placeholder="Nama kos / alamat..." value="${p.get('q') || ''}">
      </label>
      <label>Tipe Kos
        <select name="tipe">
          <option value="">Semua Tipe</option>
          ${['putra', 'putri', 'campur'].map(x => `<option value="${x}" ${t === x ? 'selected' : ''}>Kos ${x.charAt(0).toUpperCase() + x.slice(1)}</option>`).join('')}
        </select>
      </label>
      <label>Harga Maksimal (Rp)
        <input name="max" type="number" min="0" step="50000" placeholder="Contoh: 800000" value="${mx || ''}">
      </label>
      <button class="btn">Terapkan Filter</button>
    </form>
    <div class="grid">${list.map(kosCard).join('') || '<div class="box"><p class="muted">Maaf, tidak ada kos yang sesuai dengan filter pencarian Anda.</p></div>'}</div>
  `;
};

V.detail = id => {
  const k = kosOf(+id);
  if (!k) return '<div class="box"><p>Kos tidak ditemukan.</p></div>';

  const rs = DB.rooms.filter(r => r.kos === k.id);
  const queryMap = encodeURIComponent(k.mapQuery || k.alamat);
  const embedMapUrl = `https://maps.google.com/maps?q=${queryMap}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const externalMapUrl = `https://www.google.com/maps/search/?api=1&query=${queryMap}`;

  return `
    <div style="margin-bottom: 14px;">
      <a href="#/kos" class="muted">← Kembali ke Daftar Kos</a>
    </div>

    <div class="detail-layout">
      <div class="box" style="margin-bottom:0;">
        <div class="detail-banner">
          <img src="${k.foto || DEFAULT_KOS_IMG}" alt="${k.nama}" onerror="this.src='${DEFAULT_KOS_IMG}'">
        </div>
        <div class="row" style="justify-content: space-between; margin-bottom: 8px;">
          <h2 style="margin:0;">${k.nama}</h2>
          ${badge(k.tipe)}
        </div>
        <p class="muted" style="margin-bottom: 14px;">📍 ${k.alamat}</p>
        <div class="sum" style="margin-bottom:0;">
          <p style="margin-bottom: 8px;"><strong>Fasilitas Umum:</strong><br>${k.fasilitas}</p>
          <p><strong>Peraturan Kos:</strong><br>${k.aturan}</p>
        </div>
      </div>

      <div class="box" style="margin-bottom:0;">
        <div class="row" style="justify-content: space-between;">
          <h3 style="font-size: 16px;">🗺️ Lokasi di Peta</h3>
          <a href="${externalMapUrl}" target="_blank" rel="noopener" class="btn sm gray">Buka Google Maps ↗</a>
        </div>
        <p class="muted" style="margin-top: 6px; font-size: 13px;">Gunakan peta di bawah untuk memperbesar atau melihat rute menuju lokasi kos.</p>
        <div class="map-wrapper">
          <iframe src="${embedMapUrl}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Peta Lokasi ${k.nama}"></iframe>
        </div>
      </div>
    </div>

    <h2>Pilihan Kamar Tersedia</h2>
    ${table(
      ['No. Kamar', 'Tipe', 'Ukuran', 'Fasilitas Kamar', 'Harga / Bulan', 'Status', 'Aksi'],
      rs.map(r => [
        `<strong>${r.no}</strong>`,
        r.tipe,
        r.ukuran,
        r.fas,
        `<strong>${rp(r.harga)}</strong>`,
        badge(r.status),
        r.status === 'tersedia'
          ? `<a class="btn sm accent" href="#/sewa/${r.id}">Ajukan Sewa</a>`
          : '<span class="muted">Tidak tersedia</span>'
      ])
    )}
  `;
};

V.login = () => `
  <div class="box" style="max-width: 440px; margin: 10px auto;">
    <h2>Masuk ke KosKu</h2>
    <form class="form" onsubmit="return A.login(event)">
      <label>Email<input name="email" type="email" placeholder="nama@email.com" required></label>
      <label>Kata sandi<input name="pw" type="password" placeholder="Masukkan kata sandi" required></label>
      <button class="btn">Masuk</button>
    </form>
  </div>`;

V.daftar = () => `
  <div class="box" style="max-width: 460px; margin: 10px auto;">
    <h2>Daftar Akun Penyewa</h2>
    <form class="form" onsubmit="return A.daftar(event)">
      <label>Nama lengkap<input name="nama" required minlength="3" placeholder="Nama lengkap Anda"></label>
      <label>Email<input name="email" type="email" required placeholder="nama@email.com"></label>
      <label>Nomor HP / WhatsApp<input name="hp" required pattern="08[0-9]{8,12}" placeholder="08xxxxxxxxxx"></label>
      <label>Kata sandi<input name="pw" type="password" required minlength="6" placeholder="Minimal 6 karakter"></label>
      <label>Ulangi kata sandi<input name="pw2" type="password" required></label>
      <div class="err" id="err"></div>
      <button class="btn accent">Buat Akun</button>
    </form>
  </div>`;

/* ---------- Halaman Penyewa ---------- */
V.sewa = id => {
  if (!need('penyewa')) return '';
  const r = roomOf(+id), k = r && kosOf(r.kos);
  if (!r || r.status !== 'tersedia') return '<div class="box"><p>Kamar tidak tersedia.</p></div>';
  const today = new Date().toISOString().slice(0, 10);

  return `
    <div class="box" style="max-width: 540px; margin: 0 auto;">
      <h2>Form Pengajuan Sewa</h2>
      <div class="sum">
        <strong>${k.nama}</strong> – Kamar ${r.no} (${r.tipe})<br>
        Harga sewa: <strong>${rp(r.harga)}</strong> / bulan
      </div>
      <form class="form" onsubmit="return A.ajukan(event,${r.id})">
        <label>Tanggal mulai menghuni
          <input name="mulai" type="date" min="${today}" value="${today}" required>
        </label>
        <label>Durasi sewa (bulan)
          <select name="durasi" oninput="A.hitung(${r.harga})">
            ${[1, 3, 6, 12].map(n => `<option value="${n}">${n} Bulan</option>`).join('')}
          </select>
        </label>
        <div class="sum">Total biaya sewa: <strong id="total" style="font-size:18px; color:var(--primary);">${rp(r.harga)}</strong></div>
        <div class="row">
          <button class="btn accent">Lanjut ke Pembayaran</button>
          <a href="#/kos/${k.id}" class="btn gray">Batal</a>
        </div>
      </form>
    </div>`;
};

V.bayar = id => {
  if (!need('penyewa')) return '';

  const b = (window.RIWAYAT_SEWA || []).find(
    x => Number(x.id) === Number(id)
  );

  if (!b) {
    return '<div class="box"><p>Data pemesanan tidak ditemukan.</p></div>';
  }

  return `
    <div class="box" style="max-width: 560px; margin: 0 auto;">
      <h2>Konfirmasi & Pembayaran</h2>
      <div class="sum">
        <strong>${b.kode}</strong> ${badge(b.status)}<br>
        ${b.nama_kos} – Kamar ${b.nomor_kamar}<br>
        Periode: ${b.mulai} s.d. ${b.selesai} (${b.durasi} bulan)<br>
        Total tagihan: <strong>${rp(b.total)}</strong><br>
        <span class="muted">Batas waktu pembayaran: 24 jam setelah pengajuan.</span>
      </div>
      ${b.status === 'menunggu_bayar' ? `
        <form class="form" onsubmit="return A.bayar(event,${b.id})">
          <label>Metode pembayaran
            <select name="metode">
              <option value="transfer_bank">Transfer Bank (BCA / BRI / Mandiri)</option>
              <option value="e_wallet">E-Wallet (GoPay / OVO / DANA)</option>
              <option value="qris">QRIS</option>
            </select>
          </label>
          <label>Unggah bukti pembayaran (JPG/PNG/PDF, maks 2MB)
            <input name="file" type="file" accept="image/*,.pdf" required>
          </label>
          <div class="row">
            <button class="btn ok">Kirim Bukti Pembayaran</button>
            <a class="btn gray" href="#/riwayat/${b.id}">Bayar Nanti</a>
          </div>
        </form>` : `
          <p>Status Pembayaran: ${badge(b.pay?.status || 'menunggu')} ${b.pay?.note || ''}</p>
        `}
    </div>`;
};

V.riwayat = p => {
  if (!need('penyewa')) return '';

  const f = p.get('s') || '';

  const list = (window.RIWAYAT_SEWA || []).filter(
    b => !f || b.status === f
  );

  return `
    <h2>Riwayat Sewa Saya</h2>

    <form class="row" style="margin-bottom: 14px;" onsubmit="return A.fsewa(event)">
      <select name="s" style="max-width: 240px;">
        <option value="">Semua Status</option>
        ${['menunggu_bayar', 'menunggu_verifikasi', 'aktif', 'selesai', 'ditolak', 'dibatalkan'].map(s => `
          <option value="${s}" ${f === s ? 'selected' : ''}>
            ${s.replace('_', ' ')}
          </option>
        `).join('')}
      </select>

      <button class="btn sm">Filter</button>
    </form>

    ${table(
      ['Kode Sewa', 'Kos / Kamar', 'Periode', 'Total', 'Status', 'Aksi'],
      list.map(b => [
        `<strong>${b.kode}</strong>`,
        `${b.nama_kos} / Kamar ${b.nomor_kamar}`,
        `${b.mulai} → ${b.selesai}`,
        rp(b.total),
        badge(b.status),
        `<a class="btn sm" href="#/riwayat/${b.id}">Detail</a>`
      ])
    )}`;
};

V.dsewa = id => {
  if (!need('penyewa')) return '';

  const b = (window.RIWAYAT_SEWA || []).find(
    x => Number(x.id) === Number(id)
  );

  if (!b) {
    return '<div class="box"><p>Data sewa tidak ditemukan.</p></div>';
  }

  return `
    <div class="box" style="max-width: 600px; margin: 0 auto;">
      <div class="row" style="justify-content: space-between; margin-bottom: 12px;">
        <h2 style="margin:0;">Detail Sewa ${b.kode}</h2>
        ${badge(b.status)}
      </div>

      <div class="sum">
        <p><strong>Kos & Kamar:</strong> ${b.nama_kos} – Kamar ${b.nomor_kamar} (${b.tipe_kamar || '-'}, ${b.ukuran || '-'})</p>
        <p><strong>Periode Sewa:</strong> ${b.mulai} s.d. ${b.selesai} (${b.durasi} bulan)</p>
        <p><strong>Total Biaya:</strong> ${rp(b.total)}</p>
        <p><strong>Pembayaran:</strong> ${badge(b.pay?.status || 'menunggu')} ${b.pay?.metode ? '· ' + b.pay.metode + ' · ' + b.pay.file : '(belum ada bukti)'} ${b.pay?.note ? '· ' + b.pay.note : ''}</p>
      </div>

      <div class="row">
        ${b.status === 'menunggu_bayar' ? `<a class="btn ok" href="#/bayar/${b.id}">Bayar Sekarang</a> <button class="btn bad" onclick="A.batal(${b.id})">Batalkan Pengajuan</button>` : ''}
        <a class="btn gray" href="#/riwayat">Kembali</a>
      </div>
    </div>`;
};

V.profil = () => {
  if (!need()) return '';
  const u = me();

  return `
    <div class="box" style="max-width: 500px; margin: 0 auto;">
      <h2>Profil Saya</h2>
      <form class="form" onsubmit="return A.profil(event)">
        <label>Nama lengkap<input name="nama" value="${u.nama}" required></label>
        <label>Email (tidak dapat diubah)<input value="${u.email}" disabled></label>
        <label>Nomor HP<input name="hp" value="${u.no_hp}" required pattern="08[0-9]{8,12}"></label>
        <label>Kata sandi baru (kosongkan jika tidak diganti)<input name="pw" type="password" minlength="6"></label>
        <button class="btn">Simpan Perubahan</button>
      </form>
    </div>`;
};

/* ---------- Halaman Admin ---------- */
V.admin = () => {
  if (!need('admin')) return '';
  const tot = DB.rooms.length;
  const ter = DB.rooms.filter(r => r.status === 'terisi').length;
  const pend = DB.bookings.filter(b => b.status === 'menunggu_verifikasi');
  const soon = DB.bookings.filter(b => b.status === 'aktif');

  return `
    <h2>Dashboard Admin</h2>
    <div class="stats">
      <div class="stat"><span>Kamar Terisi</span><b>${ter}</b></div>
      <div class="stat"><span>Kamar Kosong</span><b>${DB.rooms.filter(r => r.status === 'tersedia').length}</b></div>
      <div class="stat"><span>Tingkat Hunian</span><b>${Math.round(ter / tot * 100)}%</b></div>
      <div class="stat"><span>Menunggu Verifikasi</span><b>${pend.length}</b></div>
    </div>

    <h3>Pembayaran Menunggu Verifikasi</h3>
    ${table(['Kode', 'Penyewa', 'Total', 'Aksi'], pend.map(b => [
      b.kode,
      DB.users.find(u => u.id === b.user).nama,
      rp(b.total),
      `<a class="btn sm accent" href="#/admin/sewa">Proses Verifikasi</a>`
    ]))}

    <h3 style="margin-top:24px;">Daftar Sewa Aktif</h3>
    ${table(['Kode', 'Kamar', 'Tanggal Berakhir'], soon.map(b => [
      b.kode,
      kosOf(roomOf(b.room).kos).nama + ' – ' + roomOf(b.room).no,
      b.selesai
    ]))}`;
};

V.akos = () => need('admin') ? `
  <h2>Kelola Kos</h2>
  <form class="box form wide" onsubmit="return A.addKos(event)">
    <label>Nama kos<input name="nama" placeholder="Contoh: Kos Anggrek" required></label>
    <label>Alamat lengkap<input name="alamat" placeholder="Jl. Contoh No. 10, Madiun" required></label>
    <label>Titik Lokasi Maps<input name="mapQuery" placeholder="Nama jalan / lokasi Google Maps" required></label>
    <label>Tipe<select name="tipe"><option value="putra">Putra</option><option value="putri">Putri</option><option value="campur">Campur</option></select></label>
    <label>Fasilitas umum<input name="fas" placeholder="Wi-Fi, parkir, dapur..." required></label>
    <label>Link Foto Kos (Opsional)<input name="foto" placeholder="https://... (kosongkan untuk foto default)"></label>
    <button class="btn accent">Tambah Kos</button>
  </form>
  ${table(['Foto', 'Nama Kos', 'Alamat', 'Tipe', 'Status', 'Aksi'], DB.kos.map(k => [
    `<img src="${k.foto || DEFAULT_KOS_IMG}" alt="${k.nama}" class="thumb-admin" onerror="this.src='${DEFAULT_KOS_IMG}'">`,
    `<strong>${k.nama}</strong>`,
    k.alamat,
    badge(k.tipe),
    badge(k.status),
    `<button class="btn sm gray" onclick="A.togKos(${k.id})">${k.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}</button>`
  ]))}` : '';

V.akamar = () => need('admin') ? `
  <h2>Kelola Data Kamar</h2>
  <form class="box form wide" onsubmit="return A.addRoom(event)">
    <label>Pilih Kos<select name="kos">${DB.kos.map(k => `<option value="${k.id}">${k.nama}</option>`).join('')}</select></label>
    <label>Nomor kamar<input name="no" placeholder="Contoh: A04" required></label>
    <label>Tipe kamar<input name="tipe" placeholder="Contoh: AC + KM Dalam" required></label>
    <label>Harga / bulan (Rp)<input name="harga" type="number" min="100000" step="50000" placeholder="750000" required></label>
    <button class="btn accent">Tambah Kamar</button>
  </form>
  ${table(['Kos', 'No. Kamar', 'Tipe', 'Harga', 'Status Kamar'], DB.rooms.map(r => [
    kosOf(r.kos).nama,
    `<strong>${r.no}</strong>`,
    r.tipe,
    rp(r.harga),
    `<select style="width:auto;" onchange="A.statRoom(${r.id},this.value)">${['tersedia', 'dipesan', 'terisi', 'perawatan'].map(s => `<option ${r.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>`
  ]))}` : '';

V.asewa = () => need('admin') ? `
  <h2>Kelola Sewa & Verifikasi Pembayaran</h2>
  ${table(
    ['Kode', 'Penyewa', 'Kamar', 'Bukti Bayar', 'Status', 'Aksi'],
    (window.ADMIN_SEWA || []).map(b => [
      `<strong>${b.kode}</strong>`,
      b.nama_penyewa,
      `${b.nama_kos} (${b.nomor_kamar})`,
      b.pay.file
        ? `${b.pay.metode || '-'}<br><small class="muted">${b.pay.file}</small>`
        : '-',
      badge(b.status),
      b.status === 'menunggu_verifikasi'
        ? `<button class="btn sm ok" onclick="A.verif(${b.id},1)">Terima</button>
           <button class="btn sm bad" onclick="A.verif(${b.id},0)">Tolak</button>`
        : b.status === 'aktif'
          ? `<button class="btn sm gray" onclick="A.akhiri(${b.id})">Akhiri Sewa</button>`
          : '-'
    ])
  )}` : '';

V.apengguna = () => need('admin') ? `
  <h2>Kelola Pengguna</h2>
  ${table(['Nama', 'Email', 'No. HP', 'Peran', 'Status', 'Aksi'], DB.users.map(u => [
    `<strong>${u.nama}</strong>`,
    u.email,
    u.no_hp,
    u.role,
    badge(u.status),
    u.role === 'admin' ? '<span class="muted">-</span>' : `<button class="btn sm gray" onclick="A.togUser(${u.id})">${u.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}</button>`
  ]))}` : '';

V.alaporan = p => {
  if (!need('admin')) return '';
  const m = p.get('m') || new Date().toISOString().slice(0, 7);
  const l = DB.bookings.filter(b => ['aktif', 'selesai'].includes(b.status) && b.dibuat.startsWith(m));
  const tot = l.reduce((s, b) => s + b.total, 0);

  return `
    <h2>Laporan Pendapatan Bulanan</h2>
    <form class="row" style="margin-bottom: 16px;" onsubmit="return A.fap(event)">
      <input type="month" name="m" value="${m}" style="width:auto;">
      <button class="btn sm">Tampilkan Laporan</button>
    </form>
    <div class="stats">
      <div class="stat"><span>Total Pendapatan</span><b>${rp(tot)}</b></div>
      <div class="stat"><span>Jumlah Transaksi</span><b>${l.length}</b></div>
      <div class="stat"><span>Tingkat Hunian Saat Ini</span><b>${Math.round(DB.rooms.filter(r => r.status === 'terisi').length / DB.rooms.length * 100)}%</b></div>
    </div>
    ${table(['Kode Sewa', 'Kamar', 'Tanggal Transaksi', 'Total'], l.map(b => [
      b.kode,
      kosOf(roomOf(b.room).kos).nama + ' – ' + roomOf(b.room).no,
      b.dibuat,
      `<strong>${rp(b.total)}</strong>`
    ]))}`;
};

/* ---------- Aksi (Event Handler) ---------- */
const fd = e => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.target));
};

const A = {
  toggleDropdown: e => {
    e.stopPropagation();
    $('#profileMenu').classList.toggle('open');
  },
  cari: e => {
    const d = fd(e);
    go(`#/kos?q=${encodeURIComponent(d.q)}&tipe=${encodeURIComponent(d.tipe)}`);
    return false;
  },
  filter: e => {
    const d = fd(e);
    go(`#/kos?q=${encodeURIComponent(d.q)}&tipe=${d.tipe}&max=${d.max}`);
    return false;
  },
  
login: async e => {
  e.preventDefault();

  const d = fd(e);

  try {
    const response = await fetch('api/login.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: d.email,
        password: d.pw
      })
    });

    const result = await response.json();

    if (!response.ok || !result.success || !result.user) {
      toast(result.message || 'Login gagal.');
      return false;
    }

    const u = result.user;

    const user = {
      id: Number(u.id),
      nama: u.nama,
      email: u.email,
      no_hp: u.no_hp,
      role: u.role,
      status: u.status
    };

    DB.users = DB.users.filter(
      x => Number(x.id) !== user.id && x.email !== user.email
    );

    DB.users.push(user);
    DB.me = user.id;
    save();

    toast('Selamat datang, ' + user.nama);

    go(user.role === 'admin' ? '#/admin' : '#/kos');

  } catch (error) {
    console.error(error);
    toast('Tidak dapat terhubung ke server.');
  }

  return false;
},
    
  logout: e => {
    if (e) e.preventDefault();
    DB.me = null;
    save();
    toast('Anda telah keluar dari akun');
    go('#/');
  },
  daftar: e => {
    const d = fd(e), er = $('#err');
    if (d.pw !== d.pw2) { er.textContent = 'Konfirmasi kata sandi tidak sama'; return false; }
    if (DB.users.some(u => u.email === d.email || u.no_hp === d.hp)) {
      er.textContent = 'Email atau nomor HP sudah terdaftar';
      return false;
    }
    DB.users.push({ id: Date.now(), nama: d.nama, email: d.email, no_hp: d.hp, pw: d.pw, role: 'penyewa', status: 'aktif' });
    save();
    toast('Registrasi berhasil, silakan login');
    go('#/login');
    return false;
  },
  hitung: h => {
    const n = +document.querySelector('[name=durasi]').value;
    $('#total').textContent = rp(h * n);
  },
  
ajukan: async (e, rid) => {
  const d = fd(e);
  const r = roomOf(rid);

  if (!r) {
    toast('Data kamar tidak ditemukan.');
    return false;
  }

  const n = Number(d.durasi);
  const total = r.harga * n;

  if (!confirm(
    `Konfirmasi pengajuan sewa:\n` +
    `Kamar ${r.no}\n` +
    `Mulai ${d.mulai} (${n} bulan)\n` +
    `Total ${rp(total)}\n\nLanjutkan?`
  )) {
    return false;
  }

  try {
    const response = await fetch('api/ajukan-sewa.php', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id_kamar: rid,
        mulai: d.mulai,
        durasi: n
      })
    });

    const data = await response.json();

    if (!data.success) {
      toast(data.message || 'Pengajuan sewa gagal.');
      return false;
    }

    const b = data.booking;

        // Menghindari bentrok ID dengan data demo
    DB.bookings = DB.bookings.filter(
    x => Number(x.id) !== Number(b.id)
    );

    // Menyimpan pemesanan baru
    DB.bookings.push({
      id: Number(b.id),
      kode: b.kode,
      user: Number(b.user),
      room: Number(b.room),
      mulai: b.mulai,
      durasi: Number(b.durasi),
      selesai: b.selesai,
      total: Number(b.total),
      status: b.status,
      dibuat: new Date().toISOString().slice(0, 10),
      pay: {}
    });

    r.status = 'dipesan';
    save();

    toast('Pengajuan berhasil disimpan ke database.');

    go('#/bayar/' + b.id);

  } catch (error) {
    console.error(error);
    toast('Tidak dapat terhubung ke server.');
  }

  return false;
},

bayar: async (e, id) => {
  e.preventDefault();

  const form = e.target;
  const d = fd(e);

  const b = (window.RIWAYAT_SEWA || []).find(
    x => Number(x.id) === Number(id)
  );

  const f = form.file.files[0];

  if (!b) {
    toast('Data pemesanan tidak ditemukan.');
    return false;
  }

  if (b.status !== 'menunggu_bayar') {
    toast('Pemesanan ini tidak dapat dibayar.');
    return false;
  }

  if (!f) {
    toast('Silakan pilih bukti pembayaran.');
    return false;
  }

  if (f.size > 2 * 1024 * 1024) {
    toast('Ukuran file maksimal 2 MB.');
    return false;
  }

  const dataForm = new FormData();
  dataForm.append('id_pemesanan', id);
  dataForm.append('metode', d.metode);
  dataForm.append('bukti', f);

  try {
    const response = await fetch('api/bayar.php', {
      method: 'POST',
      credentials: 'same-origin',
      body: dataForm
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      toast(data.message || 'Pembayaran gagal dikirim.');
      return false;
    }

    toast('Bukti pembayaran berhasil dikirim.');

    await route();

  } catch (error) {
    console.error(error);
    toast('Tidak dapat terhubung ke server.');
  }

  return false;
},

  batal: async id => {
    const b = (window.RIWAYAT_SEWA || []).find(
        x => Number(x.id) === Number(id)
    );

    if (!b) {
        toast('Data pemesanan tidak ditemukan');
        return;
    }

    if (!confirm('Batalkan pengajuan sewa ini?')) {
        return;
    }

    try {
        const response = await fetch('api/batal-sewa.php', {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: Number(id)
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            toast(data.message || 'Pembatalan gagal');
            return;
        }

        toast(data.message);
        await route();

    } catch (error) {
        console.error(error);
        toast('Tidak dapat menghubungi server.');
    }
  },
  fsewa: e => {
    const d = fd(e);
    go('#/riwayat?s=' + d.s);
    return false;
  },
  profil: e => {
    const d = fd(e), u = me();
    u.nama = d.nama;
    u.no_hp = d.hp;
    if (d.pw) u.pw = d.pw;
    save();
    renderMenu();
    toast('Profil berhasil diperbarui');
    return false;
  },
  addKos: e => {
    const d = fd(e);
    DB.kos.push({
      id: Date.now(),
      nama: d.nama,
      alamat: d.alamat,
      mapQuery: d.mapQuery || d.alamat,
      tipe: d.tipe,
      fasilitas: d.fas,
      aturan: 'Menjaga kebersihan dan ketertiban lingkungan kos',
      foto: d.foto.trim() || DEFAULT_KOS_IMG,
      status: 'aktif'
    });
    save();
    toast('Data kos berhasil ditambahkan');
    route();
    return false;
  },
  togKos: id => {
    const k = kosOf(id);
    k.status = k.status === 'aktif' ? 'nonaktif' : 'aktif';
    save();
    route();
  },
  addRoom: e => {
    const d = fd(e);
    DB.rooms.push({ id: Date.now(), kos: +d.kos, no: d.no, tipe: d.tipe, ukuran: '3x3 m', fas: 'Kasur, lemari', harga: +d.harga, status: 'tersedia' });
    save();
    toast('Kamar baru berhasil ditambahkan');
    route();
    return false;
  },
  statRoom: (id, s) => {
    roomOf(id).status = s;
    save();
    toast('Status kamar diperbarui');
  },
  
  verif: async (id, ok) => {
    const b = (window.ADMIN_SEWA || []).find(
        x => Number(x.id) === Number(id)
    );

    if (!b) {
        toast('Data pemesanan tidak ditemukan');
        return;
    }

    if (!confirm(ok
        ? 'Apakah kamu yakin ingin menerima pembayaran ini?'
        : 'Apakah kamu yakin ingin menolak pembayaran ini?'
    )) {
        return;
    }

    try {
        const response = await fetch('api/verifikasi.php', {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: Number(id),
                terima: Number(ok)
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            toast(data.message || 'Verifikasi gagal');
            return;
        }

        toast(data.message);
        await route();

    } catch (error) {
        console.error(error);
        toast('Tidak dapat menghubungi server.');
    }
  },
  
  akhiri: async id => {
    const b = (window.ADMIN_SEWA || []).find(
        x => Number(x.id) === Number(id)
    );

    if (!b) {
        toast('Data pemesanan tidak ditemukan');
        return;
    }

    if (!confirm('Apakah kamu yakin ingin mengakhiri masa sewa ini?')) {
        return;
    }

    try {
        const response = await fetch('api/akhiri-sewa.php', {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: Number(id)
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            toast(data.message || 'Gagal mengakhiri sewa');
            return;
        }

        toast(data.message);
        await route();

    } catch (error) {
        console.error(error);
        toast('Tidak dapat menghubungi server.');
    }
  },
  togUser: id => {
    const u = DB.users.find(x => x.id === id);
    u.status = u.status === 'aktif' ? 'nonaktif' : 'aktif';
    save();
    route();
  },
  fap: e => {
    const d = fd(e);
    go('#/admin/laporan?m=' + d.m);
    return false;
  }
};

/* ---------- Router ---------- */
async function route() {
    try {
        await DB_READY;
    } catch (error) {
        $('#app').innerHTML = `
            <div class="box">
                <h2>Data gagal dimuat</h2>
                <p class="muted">Silakan muat ulang halaman atau periksa koneksi database.</p>
            </div>
        `;
        renderMenu();
        return;
    }
  const [path, qs] = (location.hash.slice(1) || '/').split('?');
  const p = new URLSearchParams(qs || '');
  const s = path.split('/').filter(Boolean);
  const k = s.join('/');
  let html;

  // Mengambil data sewa langsung dari MySQL untuk halaman admin
  if (k === 'admin/sewa') {
      try {
          const response = await fetch('api/admin-sewa.php', {
              credentials: 'same-origin'
          });

          const data = await response.json();

          if (!response.ok || !data.success) {
              throw new Error(data.message || 'Gagal mengambil data sewa');
          }

          window.ADMIN_SEWA = data.sewa;

        } catch (error) {
          console.error(error);

          $('#app').innerHTML = `
              <div class="box">
                  <h2>Data sewa gagal dimuat</h2>
                  <p class="muted">${error.message}</p>
              </div>
          `;

          renderMenu();
          return;
        }
    }

  // Mengambil riwayat sewa langsung dari MySQL
  if (s[0] === 'riwayat' || s[0] === 'bayar') {
        try {
            const response = await fetch('api/riwayat.php', {
                credentials: 'same-origin'
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Gagal mengambil riwayat sewa');
            }
  
            window.RIWAYAT_SEWA = data.riwayat.map(b => ({
                id: Number(b.id_pemesanan),
                kode: b.kode,
                mulai: b.tanggal_mulai,
                durasi: Number(b.durasi),
                selesai: b.tanggal_selesai,
                total: Number(b.total),
                status: b.status,
                nama_kos: b.nama_kos,
                nomor_kamar: b.nomor_kamar,
                tipe_kamar: b.tipe_kamar,
                ukuran: b.ukuran,
                pay: {
                    metode: b.metode_pembayaran,
                    file: b.bukti_file,
                    status: b.status_pembayaran,
                    note: b.catatan
                }
            }));

        } catch (error) {
            console.error(error);

            $('#app').innerHTML = `
                <div class="box">
                    <h2>Riwayat sewa gagal dimuat</h2>
                    <p class="muted">${error.message}</p>
                </div>
            `;

          renderMenu();
          return;
        }
    }    

  if (k === '') html = V.home();
  else if (k === 'kos') html = V.kos(p);
  else if (s[0] === 'kos') html = V.detail(s[1]);
  else if (k === 'login') html = V.login();
  else if (k === 'daftar') html = V.daftar();
  else if (s[0] === 'sewa') html = V.sewa(s[1]);
  else if (s[0] === 'bayar') html = V.bayar(s[1]);
  else if (k === 'riwayat') html = V.riwayat(p);
  else if (s[0] === 'riwayat') html = V.dsewa(s[1]);
  else if (k === 'profil') html = V.profil();
  else if (k === 'admin') html = V.admin();
  else if (k === 'admin/kos') html = V.akos();
  else if (k === 'admin/kamar') html = V.akamar();
  else if (k === 'admin/sewa') html = V.asewa();
  else if (k === 'admin/pengguna') html = V.apengguna();
  else if (k === 'admin/laporan') html = V.alaporan(p);
  else html = '<div class="box"><p>Halaman tidak ditemukan.</p></div>';

  $('#app').innerHTML = html;
  renderMenu();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();