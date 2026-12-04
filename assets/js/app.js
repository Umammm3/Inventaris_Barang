/* =====================================================================
   SIM Inventaris - Main application (SPA)
   ===================================================================== */

/* ------------------------------ State -------------------------------- */
const state = {
  user: null,
  settings: {},
  notif: { total: 0, danger: 0, warning: 0 },
  cache: { kategori: null, supplier: null, lokasi: null }
};
let charts = [];

const MENU = [
  { section: 'Menu Utama', items: [
    { route: 'dashboard', label: 'Dashboard', icon: 'grid-1x2' }
  ]},
  { section: 'Data Master', items: [
    { route: 'barang', label: 'Data Barang', icon: 'box-seam' },
    { route: 'kategori', label: 'Kategori Barang', icon: 'tags' },
    { route: 'supplier', label: 'Data Supplier', icon: 'truck' },
    { route: 'lokasi', label: 'Lokasi Gudang', icon: 'geo-alt' }
  ]},
  { section: 'Transaksi', items: [
    { route: 'transaksi', label: 'Barang Masuk / Keluar', icon: 'arrow-left-right' },
    { route: 'opname', label: 'Stock Opname', icon: 'clipboard-check' },
    { route: 'penyesuaian', label: 'Penyesuaian Stok', icon: 'sliders' },
    { route: 'riwayat', label: 'Riwayat Transaksi', icon: 'clock-history' }
  ]},
  { section: 'Laporan & Sistem', items: [
    { route: 'laporan', label: 'Laporan Inventaris', icon: 'file-earmark-bar-graph' },
    { route: 'notifikasi', label: 'Notifikasi', icon: 'bell', badge: true },
    { route: 'pengguna', label: 'Manajemen Pengguna', icon: 'people' },
    { route: 'pengaturan', label: 'Pengaturan', icon: 'gear' }
  ]}
];

const routes = {
  dashboard:   { title: 'Dashboard', sub: 'Ringkasan kondisi inventaris', render: viewDashboard },
  barang:      { title: 'Data Barang', sub: 'Kelola data master barang', render: viewBarang },
  kategori:    { title: 'Kategori Barang', sub: 'Kelompok jenis barang', render: viewKategori },
  supplier:    { title: 'Data Supplier', sub: 'Data pemasok barang', render: viewSupplier },
  lokasi:      { title: 'Lokasi Gudang', sub: 'Lokasi penyimpanan barang', render: viewLokasi },
  transaksi:   { title: 'Barang Masuk / Keluar', sub: 'Catat transaksi & perbarui stok', render: viewTransaksi },
  opname:      { title: 'Stock Opname', sub: 'Cocokkan stok sistem & fisik', render: viewOpname },
  penyesuaian: { title: 'Penyesuaian Stok', sub: 'Koreksi jumlah stok barang', render: viewPenyesuaian },
  riwayat:     { title: 'Riwayat Transaksi', sub: 'Seluruh catatan pergerakan stok', render: viewRiwayat },
  laporan:     { title: 'Laporan Inventaris', sub: 'Laporan nilai & mutasi persediaan', render: viewLaporan },
  notifikasi:  { title: 'Notifikasi', sub: 'Pemberitahuan penting stok barang', render: viewNotifikasi },
  pengguna:    { title: 'Manajemen Pengguna', sub: 'Kelola akun pengguna sistem', render: viewPengguna },
  pengaturan:  { title: 'Pengaturan', sub: 'Konfigurasi sistem inventaris', render: viewPengaturan }
};

/* ------------------------------ Boot --------------------------------- */
document.addEventListener('DOMContentLoaded', boot);

async function boot() {
  try {
    const me = await API.me();
    if (!me.authenticated) { window.location.href = 'index.html'; return; }
    state.user = me.user;
  } catch (err) {
    window.location.href = 'index.html';
    return;
  }

  renderSidebar();
  setupUserUI();
  updateDateChip();
  bindGlobalEvents();

  try {
    const s = await API.get('settings');
    state.settings = s.data || {};
    applySettings();
  } catch (e) { /* abaikan */ }

  await refreshNotifBadge();

  if (!location.hash) { location.hash = '#/dashboard'; }
  await navigate();

  try {
    const flash = sessionStorage.getItem('loginFlash');
    if (flash) { sessionStorage.removeItem('loginFlash'); toast(flash, 'success'); }
  } catch (e) {}
}

function renderSidebar() {
  const nav = document.getElementById('sidebarNav');
  let html = '';
  MENU.forEach(function (group) {
    html += '<div class="nav-section">' + esc(group.section) + '</div>';
    group.items.forEach(function (item) {
      const badge = item.badge
        ? '<span class="nav-badge d-none" id="navNotifBadge">0</span>'
        : '';
      html += '<a class="nav-link-custom" data-route="' + item.route + '" href="#/' + item.route + '">' +
        '<i class="bi bi-' + item.icon + '"></i><span>' + esc(item.label) + '</span>' + badge + '</a>';
    });
  });
  nav.innerHTML = html;
}

function setupUserUI() {
  const u = state.user || {};
  const initial = (u.nama || 'U').charAt(0).toUpperCase();
  setText('sideName', u.nama || '-');
  setText('sideRole', u.role || '-');
  setText('sideAvatar', initial);
  setText('avatarInitial', initial);
  setText('menuName', u.nama || '-');
  setText('menuEmail', u.email || '-');
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function applySettings() {
  const s = state.settings || {};
  if (s.nama_instansi) setText('brandInstansi', s.nama_instansi);
}

function updateDateChip() {
  const el = document.querySelector('#dateChip span');
  if (!el) return;
  const hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const d = new Date();
  el.textContent = hari[d.getDay()] + ', ' + d.getDate() + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear();
}

function bindGlobalEvents() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');

  document.getElementById('sidebarToggle').addEventListener('click', function () {
    sidebar.classList.add('open');
    backdrop.classList.add('show');
  });
  backdrop.addEventListener('click', closeSidebar);
  document.getElementById('logoutBtn').addEventListener('click', doLogout);

  // Tutup sidebar saat menu diklik (mobile)
  document.getElementById('sidebarNav').addEventListener('click', function (e) {
    if (e.target.closest('.nav-link-custom')) closeSidebar();
  });
}

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (sidebar) sidebar.classList.remove('open');
  if (backdrop) backdrop.classList.remove('show');
}

async function doLogout() {
  const ok = await confirmDialog({
    title: 'Keluar dari Sistem',
    message: 'Apakah Anda yakin ingin keluar?',
    confirmText: 'Keluar',
    variant: 'danger'
  });
  if (!ok) return;
  try { await API.logout(); } catch (e) {}
  window.location.href = 'index.html';
}

/* ----------------------------- Router -------------------------------- */
async function navigate() {
  const parsed = parseHash();
  const route = parsed.route;
  const cfg = routes[route];

  document.querySelectorAll('.nav-link-custom').forEach(function (a) {
    a.classList.toggle('active', a.dataset.route === route);
  });
  setText('pageTitle', cfg.title);
  setText('pageSub', cfg.sub);
  document.title = cfg.title + ' — SIM Inventaris';
  closeSidebar();

  destroyCharts();
  const content = document.getElementById('content');
  content.innerHTML = loadingHtml();
  window.scrollTo({ top: 0 });

  try {
    await cfg.render(content, parsed.params);
  } catch (err) {
    if (err && err.status === 401) { handleAuthError(); return; }
    content.innerHTML = errorHtml(err && err.message);
  }
}

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const parts = raw.split('?');
  const path = parts[0] || 'dashboard';
  const params = {};
  if (parts[1]) {
    new URLSearchParams(parts[1]).forEach(function (v, k) { params[k] = v; });
  }
  return { route: routes[path] ? path : 'dashboard', params: params };
}

async function refreshView() { await navigate(); }

function handleAuthError() { window.location.href = 'index.html'; }

window.addEventListener('hashchange', function () { navigate(); });

/* ------------------------- Shared data utils ------------------------- */
async function loadLookups(force) {
  if (!force && state.cache.kategori) return state.cache;
  const res = await Promise.all([API.list('kategori'), API.list('supplier'), API.list('lokasi')]);
  state.cache.kategori = res[0].data;
  state.cache.supplier = res[1].data;
  state.cache.lokasi = res[2].data;
  return state.cache;
}

async function refreshNotifBadge() {
  try {
    const res = await API.get('notifikasi');
    state.notif = res.ringkasan;
    const n = res.ringkasan.total;
    const badge = document.getElementById('notifBadge');
    const navBadge = document.getElementById('navNotifBadge');
    if (badge) {
      badge.textContent = n > 99 ? '99+' : n;
      badge.classList.toggle('d-none', n === 0);
    }
    if (navBadge) {
      navBadge.textContent = n;
      navBadge.classList.toggle('d-none', n === 0);
    }
  } catch (e) { /* abaikan */ }
}

async function doDelete(entity, id, label) {
  const ok = await confirmDialog({
    title: 'Hapus Data',
    message: 'Yakin ingin menghapus <b>' + esc(label) + '</b>?<br>Tindakan ini tidak dapat dibatalkan.',
    confirmText: 'Hapus',
    variant: 'danger'
  });
  if (!ok) return;
  try {
    await API.remove(entity, id);
    toast('Data berhasil dihapus.', 'success');
    state.cache = { kategori: null, supplier: null, lokasi: null };
    await refreshView();
  } catch (err) {
    if (err.status === 401) return handleAuthError();
    toast(err.message || 'Gagal menghapus data.', 'danger');
  }
}

function showFormError(box, err) {
  if (!box) return;
  box.innerHTML = renderErrors(err);
  box.classList.remove('d-none');
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* --------------------------- Dashboard ------------------------------- */
function statCard(label, value, icon, color, sub) {
  return '<div class="col-sm-6 col-xl-3"><div class="card card-elevated stat-card h-100">' +
    '<div class="card-body d-flex align-items-start gap-3">' +
      '<div class="stat-icon bg-' + color + '-soft"><i class="bi bi-' + icon + '"></i></div>' +
      '<div class="min-w-0">' +
        '<div class="stat-label">' + esc(label) + '</div>' +
        '<div class="stat-value text-truncate" title="' + esc(value) + '">' + esc(value) + '</div>' +
        '<div class="stat-sub">' + esc(sub || '') + '</div>' +
      '</div>' +
    '</div></div></div>';
}

function miniStat(label, value, icon, color) {
  return '<div class="col-6 col-md-3"><div class="card card-elevated h-100"><div class="card-body d-flex align-items-center gap-2 py-3">' +
    '<div class="stat-icon bg-' + color + '-soft" style="width:40px;height:40px;font-size:1rem"><i class="bi bi-' + icon + '"></i></div>' +
    '<div class="min-w-0"><div class="stat-label">' + esc(label) + '</div>' +
    '<div class="fw-bold text-truncate">' + esc(value) + '</div></div></div></div></div>';
}

function destroyCharts() {
  charts.forEach(function (c) { try { c.destroy(); } catch (e) {} });
  charts = [];
}

async function viewDashboard(container) {
  const dash = await API.get('dashboard');
  const s = dash.statistik;

  const rowsTerbaru = (dash.transaksi_terbaru || []).map(function (t) {
    const sign = t.tipe === 'masuk' ? '+' : (t.tipe === 'keluar' ? '-' : (t.jumlah > 0 ? '+' : ''));
    const cls = t.tipe === 'masuk' ? 'text-success' : (t.tipe === 'keluar' ? 'text-danger' : 'text-info');
    return '<tr>' +
      '<td>' + tipeBadge(t.tipe) + '</td>' +
      '<td><div class="cell-title">' + esc(t.barang_nama) + '</div><div class="cell-sub">' + esc(t.no_transaksi) + '</div></td>' +
      '<td class="fw-semibold ' + cls + '">' + sign + fmtNum(Math.abs(t.jumlah)) + '</td>' +
      '<td class="text-muted small">' + fmtDateTime(t.tanggal) + '</td>' +
    '</tr>';
  }).join('');

  const rowsKritis = (dash.stok_kritis || []).map(function (b) {
    const color = b.status === 'Habis' ? 'danger' : 'warning';
    return '<div class="d-flex align-items-center gap-3 py-2 border-bottom">' +
      '<div class="stat-icon bg-' + color + '-soft" style="width:38px;height:38px;font-size:.95rem"><i class="bi bi-box"></i></div>' +
      '<div class="min-w-0 flex-grow-1">' +
        '<div class="cell-title text-truncate">' + esc(b.nama) + '</div>' +
        '<div class="cell-sub">' + esc(b.kode) + ' • ' + esc(b.lokasi_nama) + '</div>' +
      '</div>' +
      '<div class="text-end">' +
        '<div class="fw-bold text-' + color + '">' + fmtNum(b.stok) + '</div>' +
        '<div class="cell-sub">min ' + fmtNum(b.stok_minimum) + '</div>' +
      '</div>' +
    '</div>';
  }).join('');

  container.innerHTML =
    pageHeader('Dashboard', 'Ringkasan kondisi inventaris barang secara real-time',
      '<button class="btn btn-primary" data-goto="transaksi"><i class="bi bi-plus-lg me-1"></i>Transaksi Baru</button>' +
      '<button class="btn btn-outline-secondary" data-goto="laporan"><i class="bi bi-file-earmark-text me-1"></i>Laporan</button>') +
    '<div class="row g-3 mb-3">' +
      statCard('Total Barang', fmtNum(s.total_barang), 'box-seam', 'primary', 'Jenis barang terdaftar') +
      statCard('Nilai Inventaris', fmtRupiah(s.total_nilai), 'cash-stack', 'success', 'Total nilai persediaan') +
      statCard('Stok Menipis', fmtNum(s.stok_menipis), 'exclamation-triangle', 'warning', 'Perlu segera restock') +
      statCard('Stok Habis', fmtNum(s.stok_habis), 'exclamation-octagon', 'danger', 'Tidak ada persediaan') +
    '</div>' +
    '<div class="mini-strip mb-3">' +
      '<div class="ms-item"><div class="ms-icon bg-primary-soft"><i class="bi bi-tags"></i></div><div>Kategori<b class="ms-value"> ' + fmtNum(s.total_kategori) + '</b></div></div>' +
      '<div class="ms-item"><div class="ms-icon bg-info-soft"><i class="bi bi-truck"></i></div><div>Supplier<b class="ms-value"> ' + fmtNum(s.total_supplier) + '</b></div></div>' +
      '<div class="ms-item"><div class="ms-icon bg-warning-soft"><i class="bi bi-geo-alt"></i></div><div>Lokasi<b class="ms-value"> ' + fmtNum(s.total_lokasi) + '</b></div></div>' +
      '<div class="ms-item"><div class="ms-icon bg-success-soft"><i class="bi bi-boxes"></i></div><div>Total Stok<b class="ms-value"> ' + fmtNum(s.total_stok) + '</b></div></div>' +
      '<div class="ms-item"><div class="ms-icon bg-secondary-soft"><i class="bi bi-activity"></i></div><div>Transaksi Hari Ini<b class="ms-value"> ' + fmtNum(s.transaksi_hari_ini) + '</b></div></div>' +
    '</div>' +
    '<div class="row g-3">' +
      '<div class="col-xl-8"><div class="card card-elevated h-100"><div class="card-body">' +
        '<div class="d-flex justify-content-between align-items-start mb-3">' +
          '<div><h6 class="section-title">Tren Barang Masuk &amp; Keluar</h6><p class="section-sub">7 hari terakhir</p></div>' +
          '<a href="#/riwayat" class="small fw-semibold">Lihat semua</a>' +
        '</div>' +
        '<div class="chart-box"><canvas id="chartTren"></canvas></div>' +
      '</div></div></div>' +
      '<div class="col-xl-4"><div class="card card-elevated h-100"><div class="card-body">' +
        '<div class="mb-3"><h6 class="section-title">Distribusi Stok</h6><p class="section-sub">Berdasarkan kategori</p></div>' +
        '<div class="chart-box sm"><canvas id="chartKategori"></canvas></div>' +
      '</div></div></div>' +
    '</div>' +
    '<div class="row g-3 mt-1">' +
      '<div class="col-xl-7"><div class="card card-elevated h-100"><div class="card-body pb-0">' +
        '<div class="d-flex justify-content-between align-items-center mb-2">' +
          '<h6 class="section-title">Transaksi Terbaru</h6>' +
          '<a href="#/riwayat" class="small fw-semibold">Riwayat</a>' +
        '</div>' +
        '<div class="table-responsive"><table class="table table-modern align-middle">' +
          '<thead><tr><th>Tipe</th><th>Barang</th><th>Jumlah</th><th>Tanggal</th></tr></thead>' +
          '<tbody>' + (rowsTerbaru || '<tr><td colspan="4"><div class="empty-state py-4"><p>Belum ada transaksi.</p></div></td></tr>') + '</tbody>' +
        '</table></div>' +
      '</div></div></div>' +
      '<div class="col-xl-5"><div class="card card-elevated h-100"><div class="card-body">' +
        '<div class="d-flex justify-content-between align-items-center mb-2">' +
          '<h6 class="section-title">Stok Kritis</h6>' +
          '<a href="#/barang" class="small fw-semibold">Data barang</a>' +
        '</div>' +
        (rowsKritis || '<div class="empty-state py-4"><div class="es-icon" style="width:52px;height:52px;font-size:1.3rem"><i class="bi bi-check2-circle"></i></div><p>Semua stok aman.</p></div>') +
      '</div></div></div>' +
    '</div>';

  container.querySelectorAll('[data-goto]').forEach(function (b) {
    b.addEventListener('click', function () { location.hash = '#/' + b.dataset.goto; });
  });

  renderTrenChart(dash.chart_tren);
  renderKategoriChart(dash.chart_kategori);
}

function renderTrenChart(data) {
  const ctx = document.getElementById('chartTren');
  if (!ctx || typeof Chart === 'undefined') return;
  const chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.labels,
      datasets: [
        { label: 'Masuk', data: data.masuk, backgroundColor: 'rgba(95,127,92,.9)', borderRadius: 6, maxBarThickness: 24 },
        { label: 'Keluar', data: data.keluar, backgroundColor: 'rgba(225,29,72,.8)', borderRadius: 6, maxBarThickness: 24 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 16 } } },
      scales: {
        y: { beginAtZero: true, grid: { color: '#e9efe6' }, ticks: { precision: 0 } },
        x: { grid: { display: false } }
      }
    }
  });
  charts.push(chart);
}

function renderKategoriChart(data) {
  const ctx = document.getElementById('chartKategori');
  if (!ctx || typeof Chart === 'undefined') return;
  const palette = ['#5f7f5c', '#9caf88', '#0e7490', '#d97706', '#e11d48', '#14b8a6', '#7c3aed', '#84cc16'];
  const chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: data.labels,
      datasets: [{ data: data.stok, backgroundColor: palette, borderWidth: 0, hoverOffset: 6 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '66%',
      plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8, padding: 12, font: { size: 11 } } } }
    }
  });
  charts.push(chart);
}

/* ----------------------------- Data Barang --------------------------- */
async function viewBarang(container) {
  const look = await loadLookups();
  const res = await API.list('barang');
  const rows = res.data;

  container.innerHTML =
    pageHeader('Data Barang', 'Kelola seluruh data master barang inventaris',
      '<button class="btn btn-primary" id="btnAddBarang"><i class="bi bi-plus-lg me-1"></i>Tambah Barang</button>') +
    '<div class="card card-elevated"><div class="card-body">' +
      '<div class="row g-2 mb-3 align-items-center">' +
        '<div class="col-lg-4"><div class="input-group"><span class="input-group-text bg-white"><i class="bi bi-search"></i></span>' +
          '<input id="fSearch" class="form-control" placeholder="Cari kode atau nama barang..."></div></div>' +
        '<div class="col-6 col-lg-2"><select id="fKategori" class="form-select">' + optionFilter(look.kategori, '', 'Semua Kategori') + '</select></div>' +
        '<div class="col-6 col-lg-2"><select id="fLokasi" class="form-select">' + optionFilter(look.lokasi, '', 'Semua Lokasi') + '</select></div>' +
        '<div class="col-6 col-lg-2"><select id="fStatus" class="form-select"><option value="">Semua Status</option><option>Aman</option><option>Menipis</option><option>Habis</option></select></div>' +
        '<div class="col-6 col-lg-2 text-lg-end"><span id="countInfo" class="text-muted small"></span></div>' +
      '</div>' +
      '<div id="tableWrap"></div>' +
    '</div></div>';

  const search = container.querySelector('#fSearch');
  const fKategori = container.querySelector('#fKategori');
  const fLokasi = container.querySelector('#fLokasi');
  const fStatus = container.querySelector('#fStatus');
  const tableWrap = container.querySelector('#tableWrap');
  const countInfo = container.querySelector('#countInfo');

  function renderRows() {
    const q = search.value.toLowerCase().trim();
    const kat = fKategori.value;
    const lok = fLokasi.value;
    const st = fStatus.value;

    const filtered = rows.filter(function (b) {
      const matchQ = !q || (b.kode + ' ' + b.nama + ' ' + (b.deskripsi || '')).toLowerCase().indexOf(q) !== -1;
      const matchK = !kat || b.kategori_id === kat;
      const matchL = !lok || b.lokasi_id === lok;
      const matchS = !st || b.status === st;
      return matchQ && matchK && matchL && matchS;
    });

    countInfo.textContent = 'Menampilkan ' + filtered.length + ' dari ' + rows.length + ' barang';

    if (!filtered.length) {
      tableWrap.innerHTML = emptyState('search', 'Barang tidak ditemukan', 'Coba ubah kata kunci atau filter pencarian.');
      return;
    }

    const body = filtered.map(function (b) {
      return '<tr>' +
        '<td><span class="fw-semibold">' + esc(b.kode) + '</span></td>' +
        '<td><div class="cell-title">' + esc(b.nama) + '</div><div class="cell-sub">' + esc(b.deskripsi || '-') + '</div></td>' +
        '<td>' + esc(b.kategori_nama) + '</td>' +
        '<td><div class="cell-sub"><i class="bi bi-geo-alt me-1"></i>' + esc(b.lokasi_nama) + '</div><div class="cell-sub">' + esc(b.supplier_nama) + '</div></td>' +
        '<td class="text-end">' + fmtRupiah(b.harga) + '</td>' +
        '<td class="text-center"><span class="fw-bold">' + fmtNum(b.stok) + '</span> <span class="cell-sub">' + esc(b.satuan) + '</span>' +
          '<div class="cell-sub">min ' + fmtNum(b.stok_minimum) + '</div></td>' +
        '<td>' + statusBadge(b.status) + '</td>' +
        '<td class="text-end"><div class="d-inline-flex gap-1">' +
          '<button class="btn-action" data-action="edit" data-id="' + b.id + '" title="Edit"><i class="bi bi-pencil"></i></button>' +
          '<button class="btn-action danger" data-action="delete" data-id="' + b.id + '" title="Hapus"><i class="bi bi-trash"></i></button>' +
        '</div></td>' +
      '</tr>';
    }).join('');

    tableWrap.innerHTML = '<div class="table-responsive"><table class="table table-modern align-middle">' +
      '<thead><tr><th>Kode</th><th>Nama Barang</th><th>Kategori</th><th>Lokasi / Supplier</th><th class="text-end">Harga</th><th class="text-center">Stok</th><th>Status</th><th class="text-end">Aksi</th></tr></thead>' +
      '<tbody>' + body + '</tbody></table></div>';
  }

  function findRow(id) { return rows.filter(function (b) { return b.id === id; })[0]; }

  tableWrap.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const item = findRow(btn.dataset.id);
    if (!item) return;
    if (btn.dataset.action === 'edit') openBarangModal(item);
    if (btn.dataset.action === 'delete') doDelete('barang', item.id, item.nama);
  });

  [search, fKategori, fLokasi, fStatus].forEach(function (el) {
    el.addEventListener(el === search ? 'input' : 'change', renderRows);
  });
  container.querySelector('#btnAddBarang').addEventListener('click', function () { openBarangModal(null); });

  renderRows();
}

function openBarangModal(item) {
  const look = state.cache;
  const bodyHtml =
    '<div class="row g-3">' +
      '<div class="col-md-4"><label class="form-label">Kode Barang</label>' +
        '<input name="kode" class="form-control" value="' + esc(item ? item.kode : '') + '" placeholder="Otomatis">' +
        '<div class="form-text" style="font-size:.72rem">Kosongkan untuk kode otomatis.</div></div>' +
      '<div class="col-md-8"><label class="form-label">Nama Barang <span class="text-danger">*</span></label>' +
        '<input name="nama" class="form-control" value="' + esc(item ? item.nama : '') + '"></div>' +
      '<div class="col-md-6"><label class="form-label">Kategori <span class="text-danger">*</span></label>' +
        '<select name="kategori_id" class="form-select">' + optionList(look.kategori, item ? item.kategori_id : '', 'Pilih kategori') + '</select></div>' +
      '<div class="col-md-6"><label class="form-label">Supplier <span class="text-danger">*</span></label>' +
        '<select name="supplier_id" class="form-select">' + optionList(look.supplier, item ? item.supplier_id : '', 'Pilih supplier') + '</select></div>' +
      '<div class="col-md-6"><label class="form-label">Lokasi Gudang <span class="text-danger">*</span></label>' +
        '<select name="lokasi_id" class="form-select">' + optionList(look.lokasi, item ? item.lokasi_id : '', 'Pilih lokasi') + '</select></div>' +
      '<div class="col-md-6"><label class="form-label">Satuan <span class="text-danger">*</span></label>' +
        '<input name="satuan" class="form-control" value="' + esc(item ? item.satuan : 'Unit') + '" placeholder="Unit / Pcs / Box"></div>' +
      '<div class="col-md-4"><label class="form-label">Harga (Rp)</label>' +
        '<input name="harga" type="number" min="0" class="form-control" value="' + (item ? Number(item.harga) : 0) + '"></div>' +
      '<div class="col-md-4"><label class="form-label">Stok Saat Ini</label>' +
        '<input name="stok" type="number" min="0" class="form-control" value="' + (item ? Number(item.stok) : 0) + '"></div>' +
      '<div class="col-md-4"><label class="form-label">Stok Minimum</label>' +
        '<input name="stok_minimum" type="number" min="0" class="form-control" value="' + (item ? Number(item.stok_minimum) : 0) + '"></div>' +
      '<div class="col-12"><label class="form-label">Deskripsi</label>' +
        '<textarea name="deskripsi" class="form-control" rows="2">' + esc(item ? item.deskripsi : '') + '</textarea></div>' +
    '</div>' +
    (item ? '<div class="alert alert-warning small mt-3 mb-0 py-2"><i class="bi bi-info-circle me-1"></i>Untuk menjaga riwayat stok, perubahan jumlah stok sebaiknya melalui menu <b>Penyesuaian Stok</b>.</div>' : '');

  showModal({
    title: item ? 'Edit Barang' : 'Tambah Barang',
    size: 'lg',
    submitLabel: item ? 'Perbarui' : 'Simpan',
    bodyHtml: bodyHtml,
    onSubmit: async function (form) {
      const v = formValues(form);
      if (!v.nama.trim()) throw { message: 'Nama barang wajib diisi.', data: { errors: { nama: 'Nama barang wajib diisi.' } } };
      if (!v.kategori_id || !v.supplier_id || !v.lokasi_id) {
        throw { message: 'Kategori, supplier, dan lokasi wajib dipilih.', data: { errors: { kategori_id: 'Kategori, supplier, dan lokasi wajib dipilih.' } } };
      }
      await API.save('barang', {
        id: item ? item.id : undefined,
        kode: v.kode.trim(),
        nama: v.nama.trim(),
        kategori_id: v.kategori_id,
        supplier_id: v.supplier_id,
        lokasi_id: v.lokasi_id,
        satuan: v.satuan.trim() || 'Unit',
        harga: Number(v.harga) || 0,
        stok: Number(v.stok) || 0,
        stok_minimum: Number(v.stok_minimum) || 0,
        deskripsi: v.deskripsi.trim()
      });
      toast(item ? 'Data barang berhasil diperbarui.' : 'Barang baru berhasil ditambahkan.', 'success');
      await refreshView();
    }
  });
}

/* ----------------------------- Kategori ------------------------------ */
async function viewKategori(container) {
  const results = await Promise.all([API.list('kategori'), API.list('barang')]);
  const rows = results[0].data;
  const barang = results[1].data;
  const counts = {};
  barang.forEach(function (b) { counts[b.kategori_id] = (counts[b.kategori_id] || 0) + 1; });

  container.innerHTML =
    pageHeader('Kategori Barang', 'Kelompok jenis barang inventaris',
      '<button class="btn btn-primary" id="btnAdd"><i class="bi bi-plus-lg me-1"></i>Tambah Kategori</button>') +
    '<div class="card card-elevated"><div class="card-body">' +
      '<div class="table-responsive"><table class="table table-modern align-middle">' +
        '<thead><tr><th>Kode</th><th>Nama Kategori</th><th>Deskripsi</th><th class="text-center">Jumlah Barang</th><th class="text-end">Aksi</th></tr></thead>' +
        '<tbody>' + (rows.map(function (k) {
          return '<tr>' +
            '<td class="fw-semibold">' + esc(k.kode) + '</td>' +
            '<td class="cell-title">' + esc(k.nama) + '</td>' +
            '<td class="text-muted">' + esc(k.deskripsi || '-') + '</td>' +
            '<td class="text-center"><span class="badge-soft primary">' + fmtNum(counts[k.id] || 0) + ' barang</span></td>' +
            '<td class="text-end"><div class="d-inline-flex gap-1">' +
              '<button class="btn-action" data-action="edit" data-id="' + k.id + '"><i class="bi bi-pencil"></i></button>' +
              '<button class="btn-action danger" data-action="delete" data-id="' + k.id + '"><i class="bi bi-trash"></i></button>' +
            '</div></td></tr>';
        }).join('') || '<tr><td colspan="5">' + emptyState('tags', 'Belum ada kategori', 'Tambahkan kategori pertama.') + '</td></tr>') +
        '</tbody></table></div>' +
    '</div></div>';

  function findRow(id) { return rows.filter(function (r) { return r.id === id; })[0]; }

  container.querySelector('.table-modern').addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const item = findRow(btn.dataset.id);
    if (!item) return;
    if (btn.dataset.action === 'edit') openKategoriModal(item);
    if (btn.dataset.action === 'delete') doDelete('kategori', item.id, item.nama);
  });
  container.querySelector('#btnAdd').addEventListener('click', function () { openKategoriModal(null); });
}

function openKategoriModal(item) {
  showModal({
    title: item ? 'Edit Kategori' : 'Tambah Kategori',
    size: 'md',
    submitLabel: item ? 'Perbarui' : 'Simpan',
    bodyHtml:
      '<div class="row g-3">' +
        '<div class="col-md-5"><label class="form-label">Kode</label>' +
          '<input name="kode" class="form-control" value="' + esc(item ? item.kode : '') + '" placeholder="Otomatis"></div>' +
        '<div class="col-md-7"><label class="form-label">Nama Kategori <span class="text-danger">*</span></label>' +
          '<input name="nama" class="form-control" value="' + esc(item ? item.nama : '') + '"></div>' +
        '<div class="col-12"><label class="form-label">Deskripsi</label>' +
          '<textarea name="deskripsi" class="form-control" rows="3">' + esc(item ? item.deskripsi : '') + '</textarea></div>' +
      '</div>',
    onSubmit: async function (form) {
      const v = formValues(form);
      if (!v.nama.trim()) throw { message: 'Nama kategori wajib diisi.', data: { errors: { nama: 'Nama kategori wajib diisi.' } } };
      await API.save('kategori', { id: item ? item.id : undefined, kode: v.kode.trim(), nama: v.nama.trim(), deskripsi: v.deskripsi.trim() });
      toast(item ? 'Kategori berhasil diperbarui.' : 'Kategori berhasil ditambahkan.', 'success');
      state.cache.kategori = null;
      await refreshView();
    }
  });
}

/* ----------------------------- Supplier ------------------------------ */
async function viewSupplier(container) {
  const res = await API.list('supplier');
  const rows = res.data;

  container.innerHTML =
    pageHeader('Data Supplier', 'Kelola data pemasok barang inventaris',
      '<button class="btn btn-primary" id="btnAdd"><i class="bi bi-plus-lg me-1"></i>Tambah Supplier</button>') +
    '<div class="card card-elevated"><div class="card-body">' +
      '<div class="table-responsive"><table class="table table-modern align-middle">' +
        '<thead><tr><th>Kode</th><th>Supplier</th><th>Kontak</th><th>Telepon</th><th>Status</th><th class="text-end">Aksi</th></tr></thead>' +
        '<tbody>' + (rows.map(function (s) {
          return '<tr>' +
            '<td class="fw-semibold">' + esc(s.kode) + '</td>' +
            '<td><div class="cell-title">' + esc(s.nama) + '</div><div class="cell-sub">' + esc(s.email || '-') + '</div></td>' +
            '<td><div class="cell-title">' + esc(s.kontak || '-') + '</div><div class="cell-sub">' + esc(s.alamat || '-') + '</div></td>' +
            '<td>' + esc(s.telepon || '-') + '</td>' +
            '<td>' + statusAktifBadge(s.status) + '</td>' +
            '<td class="text-end"><div class="d-inline-flex gap-1">' +
              '<button class="btn-action" data-action="edit" data-id="' + s.id + '"><i class="bi bi-pencil"></i></button>' +
              '<button class="btn-action danger" data-action="delete" data-id="' + s.id + '"><i class="bi bi-trash"></i></button>' +
            '</div></td></tr>';
        }).join('') || '<tr><td colspan="6">' + emptyState('truck', 'Belum ada supplier', 'Tambahkan supplier pertama.') + '</td></tr>') +
        '</tbody></table></div>' +
    '</div></div>';

  function findRow(id) { return rows.filter(function (r) { return r.id === id; })[0]; }
  container.querySelector('.table-modern').addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const item = findRow(btn.dataset.id);
    if (!item) return;
    if (btn.dataset.action === 'edit') openSupplierModal(item);
    if (btn.dataset.action === 'delete') doDelete('supplier', item.id, item.nama);
  });
  container.querySelector('#btnAdd').addEventListener('click', function () { openSupplierModal(null); });
}

function openSupplierModal(item) {
  showModal({
    title: item ? 'Edit Supplier' : 'Tambah Supplier',
    size: 'lg',
    submitLabel: item ? 'Perbarui' : 'Simpan',
    bodyHtml:
      '<div class="row g-3">' +
        '<div class="col-md-4"><label class="form-label">Kode</label><input name="kode" class="form-control" value="' + esc(item ? item.kode : '') + '" placeholder="Otomatis"></div>' +
        '<div class="col-md-8"><label class="form-label">Nama Supplier <span class="text-danger">*</span></label><input name="nama" class="form-control" value="' + esc(item ? item.nama : '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label">Nama Kontak</label><input name="kontak" class="form-control" value="' + esc(item ? item.kontak : '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label">Telepon</label><input name="telepon" class="form-control" value="' + esc(item ? item.telepon : '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label">Email</label><input name="email" type="email" class="form-control" value="' + esc(item ? item.email : '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label">Status</label><select name="status" class="form-select">' +
          '<option' + (!item || item.status === 'Aktif' ? ' selected' : '') + '>Aktif</option>' +
          '<option' + (item && item.status === 'Nonaktif' ? ' selected' : '') + '>Nonaktif</option></select></div>' +
        '<div class="col-12"><label class="form-label">Alamat</label><textarea name="alamat" class="form-control" rows="2">' + esc(item ? item.alamat : '') + '</textarea></div>' +
      '</div>',
    onSubmit: async function (form) {
      const v = formValues(form);
      if (!v.nama.trim()) throw { message: 'Nama supplier wajib diisi.', data: { errors: { nama: 'Nama supplier wajib diisi.' } } };
      await API.save('supplier', {
        id: item ? item.id : undefined, kode: v.kode.trim(), nama: v.nama.trim(), kontak: v.kontak.trim(),
        telepon: v.telepon.trim(), email: v.email.trim(), alamat: v.alamat.trim(), status: v.status
      });
      toast(item ? 'Data supplier berhasil diperbarui.' : 'Supplier berhasil ditambahkan.', 'success');
      state.cache.supplier = null;
      await refreshView();
    }
  });
}

/* ------------------------------ Lokasi ------------------------------- */
async function viewLokasi(container) {
  const results = await Promise.all([API.list('lokasi'), API.list('barang')]);
  const rows = results[0].data;
  const barang = results[1].data;
  const counts = {};
  barang.forEach(function (b) { counts[b.lokasi_id] = (counts[b.lokasi_id] || 0) + 1; });

  container.innerHTML =
    pageHeader('Lokasi Gudang', 'Kelola lokasi penyimpanan barang',
      '<button class="btn btn-primary" id="btnAdd"><i class="bi bi-plus-lg me-1"></i>Tambah Lokasi</button>') +
    '<div class="row g-3">' + (rows.map(function (l) {
      return '<div class="col-md-6 col-xl-4"><div class="card card-elevated location-card h-100"><div class="card-body">' +
        '<div class="d-flex justify-content-between align-items-start mb-3">' +
          '<div class="loc-icon"><i class="bi bi-geo-alt"></i></div>' +
          '<div class="d-inline-flex gap-1">' +
            '<button class="btn-action" data-action="edit" data-id="' + l.id + '"><i class="bi bi-pencil"></i></button>' +
            '<button class="btn-action danger" data-action="delete" data-id="' + l.id + '"><i class="bi bi-trash"></i></button>' +
          '</div>' +
        '</div>' +
        '<div class="cell-sub mb-1">' + esc(l.kode) + '</div>' +
        '<h6 class="fw-bold mb-1">' + esc(l.nama) + '</h6>' +
        '<p class="cell-sub mb-3"><i class="bi bi-pin-map me-1"></i>' + esc(l.alamat || '-') + '</p>' +
        '<div class="d-flex justify-content-between align-items-center mb-1">' +
          '<span class="cell-sub">Jenis barang</span><span class="fw-semibold small">' + fmtNum(counts[l.id] || 0) + ' item</span>' +
        '</div>' +
        '<div class="d-flex justify-content-between align-items-center">' +
          '<span class="cell-sub">Kapasitas</span><span class="fw-semibold small">' + fmtNum(l.kapasitas) + '</span>' +
        '</div>' +
        (l.keterangan ? '<div class="alert alert-light border small mt-3 mb-0 py-2 text-muted" style="font-size:.74rem">' + esc(l.keterangan) + '</div>' : '') +
      '</div></div></div>';
    }).join('') || '<div class="col-12">' + emptyState('geo-alt', 'Belum ada lokasi', 'Tambahkan lokasi gudang pertama.') + '</div>') + '</div>';

  function findRow(id) { return rows.filter(function (r) { return r.id === id; })[0]; }
  container.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const item = findRow(btn.dataset.id);
    if (!item) return;
    if (btn.dataset.action === 'edit') openLokasiModal(item);
    if (btn.dataset.action === 'delete') doDelete('lokasi', item.id, item.nama);
  });
  container.querySelector('#btnAdd').addEventListener('click', function () { openLokasiModal(null); });
}

function openLokasiModal(item) {
  showModal({
    title: item ? 'Edit Lokasi' : 'Tambah Lokasi',
    size: 'lg',
    submitLabel: item ? 'Perbarui' : 'Simpan',
    bodyHtml:
      '<div class="row g-3">' +
        '<div class="col-md-4"><label class="form-label">Kode</label><input name="kode" class="form-control" value="' + esc(item ? item.kode : '') + '" placeholder="Otomatis"></div>' +
        '<div class="col-md-8"><label class="form-label">Nama Lokasi <span class="text-danger">*</span></label><input name="nama" class="form-control" value="' + esc(item ? item.nama : '') + '"></div>' +
        '<div class="col-md-8"><label class="form-label">Alamat</label><input name="alamat" class="form-control" value="' + esc(item ? item.alamat : '') + '"></div>' +
        '<div class="col-md-4"><label class="form-label">Kapasitas</label><input name="kapasitas" type="number" min="0" class="form-control" value="' + (item ? Number(item.kapasitas) : 0) + '"></div>' +
        '<div class="col-12"><label class="form-label">Keterangan</label><textarea name="keterangan" class="form-control" rows="2">' + esc(item ? item.keterangan : '') + '</textarea></div>' +
      '</div>',
    onSubmit: async function (form) {
      const v = formValues(form);
      if (!v.nama.trim()) throw { message: 'Nama lokasi wajib diisi.', data: { errors: { nama: 'Nama lokasi wajib diisi.' } } };
      await API.save('lokasi', {
        id: item ? item.id : undefined, kode: v.kode.trim(), nama: v.nama.trim(),
        alamat: v.alamat.trim(), kapasitas: Number(v.kapasitas) || 0, keterangan: v.keterangan.trim()
      });
      toast(item ? 'Lokasi berhasil diperbarui.' : 'Lokasi berhasil ditambahkan.', 'success');
      state.cache.lokasi = null;
      await refreshView();
    }
  });
}

/* ---------------------- Barang Masuk / Keluar ------------------------ */
async function viewTransaksi(container) {
  const results = await Promise.all([API.list('barang'), API.get('riwayat', { tipe: 'semua' })]);
  const list = results[0].data;
  const recent = results[1].data.filter(function (t) { return t.tipe === 'masuk' || t.tipe === 'keluar'; }).slice(0, 8);
  const map = {};
  list.forEach(function (b) { map[b.id] = b; });

  const options = list.map(function (b) {
    return '<option value="' + esc(b.id) + '">' + esc(b.kode) + ' — ' + esc(b.nama) + ' (stok ' + b.stok + ' ' + esc(b.satuan) + ')</option>';
  }).join('');

  const recentRows = recent.map(function (t) {
    const sign = t.tipe === 'masuk' ? '+' : '-';
    const cls = t.tipe === 'masuk' ? 'text-success' : 'text-danger';
    return '<tr>' +
      '<td>' + tipeBadge(t.tipe) + '</td>' +
      '<td><div class="cell-title">' + esc(t.barang_nama) + '</div><div class="cell-sub">' + esc(t.no_transaksi) + '</div></td>' +
      '<td class="fw-semibold ' + cls + '">' + sign + fmtNum(Math.abs(t.jumlah)) + '</td>' +
      '<td class="cell-sub">' + fmtDateTime(t.tanggal) + '</td>' +
    '</tr>';
  }).join('');

  container.innerHTML =
    pageHeader('Barang Masuk / Keluar', 'Catat transaksi dan perbarui stok secara otomatis') +
    '<div class="row g-3">' +
      '<div class="col-xl-5"><div class="card card-elevated"><div class="card-body">' +
        '<h6 class="section-title mb-3"><i class="bi bi-arrow-left-right me-1 text-primary"></i>Form Transaksi</h6>' +
        '<form id="trxForm" novalidate>' +
          '<div class="segmented mb-3">' +
            '<input type="radio" class="btn-check" name="tipe" id="tm" value="masuk" checked>' +
            '<label class="btn btn-outline-success" for="tm"><i class="bi bi-box-arrow-in-down me-1"></i>Barang Masuk</label>' +
            '<input type="radio" class="btn-check" name="tipe" id="tk" value="keluar">' +
            '<label class="btn btn-outline-danger" for="tk"><i class="bi bi-box-arrow-up me-1"></i>Barang Keluar</label>' +
          '</div>' +
          '<div class="mb-3"><label class="form-label">Barang <span class="text-danger">*</span></label>' +
            '<select name="barang_id" id="trxBarang" class="form-select">' + options + '</select></div>' +
          '<div class="row g-3">' +
            '<div class="col-6"><label class="form-label">Jumlah <span class="text-danger">*</span></label>' +
              '<input name="jumlah" type="number" min="1" class="form-control" placeholder="0"></div>' +
            '<div class="col-6"><label class="form-label">Tanggal</label>' +
              '<input name="tanggal" type="datetime-local" class="form-control" value="' + nowLocalInput() + '"></div>' +
          '</div>' +
          '<div class="alert alert-info py-2 small mt-3 mb-3" id="stokInfo"></div>' +
          '<div class="mb-3"><label class="form-label">Keterangan</label>' +
            '<textarea name="keterangan" class="form-control" rows="2" placeholder="Catatan transaksi (opsional)"></textarea></div>' +
          '<div class="alert alert-danger d-none form-error py-2 small"></div>' +
          '<button type="submit" class="btn btn-primary w-100"><i class="bi bi-save me-1"></i>Simpan Transaksi</button>' +
        '</form>' +
      '</div></div></div>' +
      '<div class="col-xl-7"><div class="card card-elevated h-100"><div class="card-body">' +
        '<div class="d-flex justify-content-between align-items-center mb-2">' +
          '<h6 class="section-title">Transaksi Masuk / Keluar Terbaru</h6>' +
          '<a href="#/riwayat" class="small fw-semibold">Lihat semua</a>' +
        '</div>' +
        '<div class="table-responsive"><table class="table table-modern align-middle">' +
          '<thead><tr><th>Tipe</th><th>Barang</th><th>Jumlah</th><th>Tanggal</th></tr></thead>' +
          '<tbody>' + (recentRows || '<tr><td colspan="4">' + emptyState('arrow-left-right', 'Belum ada transaksi', 'Transaksi baru akan tampil di sini.') + '</td></tr>') + '</tbody>' +
        '</table></div>' +
      '</div></div></div>' +
    '</div>';

  const form = container.querySelector('#trxForm');
  const sel = container.querySelector('#trxBarang');
  const info = container.querySelector('#stokInfo');
  const errBox = form.querySelector('.form-error');

  function updateInfo() {
    const b = map[sel.value];
    if (!b) { info.innerHTML = 'Pilih barang untuk melihat stok.'; return; }
    info.innerHTML = '<i class="bi bi-box-seam me-1"></i>Stok tersedia: <b>' + fmtNum(b.stok) + ' ' + esc(b.satuan) +
      '</b> &middot; Stok minimum: ' + fmtNum(b.stok_minimum) + ' &middot; Lokasi: ' + esc(b.lokasi_nama);
  }
  sel.addEventListener('change', updateInfo);
  updateInfo();

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    errBox.classList.add('d-none');
    const v = formValues(form);
    const tipe = form.querySelector('input[name=tipe]:checked').value;
    const jumlah = Number(v.jumlah);

    if (!v.barang_id) { showFormError(errBox, { message: 'Pilih barang terlebih dahulu.' }); return; }
    if (!jumlah || jumlah <= 0) { showFormError(errBox, { message: 'Jumlah harus lebih dari 0.' }); return; }
    const b = map[v.barang_id];
    if (tipe === 'keluar' && b && jumlah > Number(b.stok)) {
      showFormError(errBox, { message: 'Stok tidak mencukupi. Stok tersedia: ' + b.stok + '.' });
      return;
    }

    const btn = form.querySelector('button[type=submit]');
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Menyimpan...';
    try {
      const res = await API.post('transaksi_save', {
        tipe: tipe, barang_id: v.barang_id, jumlah: jumlah, tanggal: v.tanggal, keterangan: v.keterangan
      });
      toast(res.message, 'success');
      await refreshView();
    } catch (err) {
      if (err.status === 401) return handleAuthError();
      showFormError(errBox, err);
    } finally {
      btn.disabled = false;
      btn.innerHTML = original;
    }
  });
}

/* ---------------------------- Stock Opname --------------------------- */
async function viewOpname(container) {
  const res = await API.list('barang');
  const rows = res.data;

  const body = rows.map(function (b) {
    return '<tr data-id="' + b.id + '" data-nama="' + esc(b.nama) + '" data-kode="' + esc(b.kode) + '" data-stok="' + b.stok + '">' +
      '<td class="fw-semibold">' + esc(b.kode) + '</td>' +
      '<td><div class="cell-title">' + esc(b.nama) + '</div><div class="cell-sub">' + esc(b.kategori_nama) + '</div></td>' +
      '<td class="cell-sub">' + esc(b.lokasi_nama) + '</td>' +
      '<td class="text-end fw-semibold">' + fmtNum(b.stok) + ' <span class="cell-sub">' + esc(b.satuan) + '</span></td>' +
      '<td><input type="number" min="0" class="form-control form-control-sm op-input" placeholder="' + b.stok + '"></td>' +
      '<td class="text-end op-selisih fw-semibold text-muted">-</td>' +
    '</tr>';
  }).join('');

  container.innerHTML =
    pageHeader('Stock Opname', 'Cocokkan stok sistem dengan hasil perhitungan fisik') +
    '<div class="card card-elevated"><div class="card-body">' +
      '<div class="alert alert-info d-flex gap-2 small"><i class="bi bi-info-circle fs-5"></i>' +
        '<div>Masukkan jumlah stok fisik hasil hitung pada kolom <b>Stok Fisik</b>. Selisih dihitung otomatis dan stok sistem akan disesuaikan saat disimpan.</div></div>' +
      '<div class="row g-2 mb-3">' +
        '<div class="col-md-5"><div class="input-group"><span class="input-group-text bg-white"><i class="bi bi-search"></i></span>' +
          '<input id="opSearch" class="form-control" placeholder="Cari barang..."></div></div>' +
        '<div class="col-md-4"><input id="opKet" class="form-control" value="Stock opname ' + todayStr() + '" placeholder="Keterangan opname"></div>' +
        '<div class="col-md-3"><button id="opSave" class="btn btn-primary w-100"><i class="bi bi-check2-square me-1"></i>Simpan Opname</button></div>' +
      '</div>' +
      '<div class="table-responsive"><table class="table table-modern align-middle" id="opTable">' +
        '<thead><tr><th>Kode</th><th>Nama Barang</th><th>Lokasi</th><th class="text-end">Stok Sistem</th><th style="width:150px">Stok Fisik</th><th class="text-end">Selisih</th></tr></thead>' +
        '<tbody>' + body + '</tbody></table></div>' +
    '</div></div>';

  const table = container.querySelector('#opTable');

  table.querySelectorAll('.op-input').forEach(function (inp) {
    inp.addEventListener('input', function () {
      const tr = inp.closest('tr');
      const sistem = Number(tr.dataset.stok);
      const cell = tr.querySelector('.op-selisih');
      if (inp.value === '') {
        cell.textContent = '-';
        cell.className = 'text-end op-selisih fw-semibold text-muted';
        return;
      }
      const diff = Number(inp.value) - sistem;
      cell.textContent = (diff > 0 ? '+' : '') + diff;
      cell.className = 'text-end op-selisih fw-semibold ' + (diff === 0 ? 'text-muted' : (diff > 0 ? 'text-success' : 'text-danger'));
    });
  });

  container.querySelector('#opSearch').addEventListener('input', function (e) {
    const q = e.target.value.toLowerCase();
    table.querySelectorAll('tbody tr').forEach(function (tr) {
      const match = tr.dataset.nama.toLowerCase().indexOf(q) !== -1 || tr.dataset.kode.toLowerCase().indexOf(q) !== -1;
      tr.style.display = match ? '' : 'none';
    });
  });

  container.querySelector('#opSave').addEventListener('click', async function () {
    const items = [];
    table.querySelectorAll('tbody tr').forEach(function (tr) {
      const inp = tr.querySelector('.op-input');
      if (inp.value !== '') {
        items.push({ barang_id: tr.dataset.id, stok_fisik: Number(inp.value) });
      }
    });
    if (!items.length) { toast('Isi minimal satu kolom stok fisik untuk disimpan.', 'warning'); return; }

    const ok = await confirmDialog({
      title: 'Simpan Stock Opname',
      message: 'Sistem akan menyesuaikan stok berdasarkan ' + items.length + ' barang yang diperiksa. Lanjutkan?',
      confirmText: 'Simpan',
      variant: 'primary'
    });
    if (!ok) return;

    const btn = container.querySelector('#opSave');
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Memproses...';
    try {
      const res2 = await API.post('opname_save', { items: items, keterangan: container.querySelector('#opKet').value });
      toast(res2.message, 'success');
      await refreshView();
    } catch (err) {
      if (err.status === 401) return handleAuthError();
      toast(err.message || 'Gagal menyimpan stock opname.', 'danger');
    } finally {
      btn.disabled = false;
      btn.innerHTML = original;
    }
  });
}

/* -------------------------- Penyesuaian Stok ------------------------- */
async function viewPenyesuaian(container) {
  const results = await Promise.all([API.list('barang'), API.get('riwayat', { tipe: 'penyesuaian' })]);
  const list = results[0].data;
  const recent = results[1].data.slice(0, 8);
  const map = {};
  list.forEach(function (b) { map[b.id] = b; });

  const options = list.map(function (b) {
    return '<option value="' + esc(b.id) + '">' + esc(b.kode) + ' — ' + esc(b.nama) + '</option>';
  }).join('');

  const recentRows = recent.map(function (t) {
    const cls = t.jumlah > 0 ? 'text-success' : 'text-danger';
    return '<tr>' +
      '<td><div class="cell-title">' + esc(t.barang_nama) + '</div><div class="cell-sub">' + esc(t.no_transaksi) + '</div></td>' +
      '<td class="fw-semibold ' + cls + '">' + (t.jumlah > 0 ? '+' : '') + fmtNum(t.jumlah) + '</td>' +
      '<td class="cell-sub">' + fmtNum(t.stok_sebelum) + ' → ' + fmtNum(t.stok_sesudah) + '</td>' +
      '<td class="cell-sub">' + fmtDateTime(t.tanggal) + '</td>' +
      '<td class="cell-sub">' + esc(t.keterangan || '-') + '</td>' +
    '</tr>';
  }).join('');

  container.innerHTML =
    pageHeader('Penyesuaian Stok', 'Koreksi jumlah stok karena barang rusak, hilang, atau selisih') +
    '<div class="row g-3">' +
      '<div class="col-xl-5"><div class="card card-elevated"><div class="card-body">' +
        '<h6 class="section-title mb-3"><i class="bi bi-sliders me-1 text-primary"></i>Form Penyesuaian</h6>' +
        '<form id="adjForm" novalidate>' +
          '<div class="mb-3"><label class="form-label">Barang <span class="text-danger">*</span></label>' +
            '<select name="barang_id" id="adjBarang" class="form-select">' + options + '</select></div>' +
          '<div class="row g-3">' +
            '<div class="col-6"><label class="form-label">Stok Saat Ini</label>' +
              '<input id="adjCurrent" class="form-control" value="0" readonly style="background:#f6f9f4"></div>' +
            '<div class="col-6"><label class="form-label">Stok Baru <span class="text-danger">*</span></label>' +
              '<input name="stok_baru" id="adjNew" type="number" min="0" class="form-control" placeholder="0"></div>' +
          '</div>' +
          '<div class="alert alert-secondary py-2 small mt-3 mb-3" id="adjDiff">Pilih barang dan masukkan stok baru.</div>' +
          '<div class="mb-3"><label class="form-label">Alasan Penyesuaian <span class="text-danger">*</span></label>' +
            '<textarea name="keterangan" class="form-control" rows="2" placeholder="Contoh: barang rusak / hilang / koreksi"></textarea></div>' +
          '<div class="alert alert-danger d-none form-error py-2 small"></div>' +
          '<button type="submit" class="btn btn-primary w-100"><i class="bi bi-save me-1"></i>Simpan Penyesuaian</button>' +
        '</form>' +
      '</div></div></div>' +
      '<div class="col-xl-7"><div class="card card-elevated h-100"><div class="card-body">' +
        '<div class="d-flex justify-content-between align-items-center mb-2">' +
          '<h6 class="section-title">Riwayat Penyesuaian</h6><a href="#/riwayat" class="small fw-semibold">Lihat semua</a>' +
        '</div>' +
        '<div class="table-responsive"><table class="table table-modern align-middle">' +
          '<thead><tr><th>Barang</th><th>Selisih</th><th>Stok</th><th>Tanggal</th><th>Alasan</th></tr></thead>' +
          '<tbody>' + (recentRows || '<tr><td colspan="5">' + emptyState('sliders', 'Belum ada penyesuaian', 'Riwayat penyesuaian akan tampil di sini.') + '</td></tr>') + '</tbody>' +
        '</table></div>' +
      '</div></div></div>' +
    '</div>';

  const form = container.querySelector('#adjForm');
  const sel = container.querySelector('#adjBarang');
  const currentInput = container.querySelector('#adjCurrent');
  const newInput = container.querySelector('#adjNew');
  const diffBox = container.querySelector('#adjDiff');
  const errBox = form.querySelector('.form-error');

  function updatePreview() {
    const b = map[sel.value];
    const current = b ? Number(b.stok) : 0;
    currentInput.value = current;
    if (newInput.value === '') {
      diffBox.className = 'alert alert-secondary py-2 small mt-3 mb-3';
      diffBox.innerHTML = 'Stok saat ini: <b>' + fmtNum(current) + ' ' + esc(b ? b.satuan : '') + '</b>. Masukkan stok baru.';
      return;
    }
    const diff = Number(newInput.value) - current;
    const cls = diff === 0 ? 'alert-secondary' : (diff > 0 ? 'alert-success' : 'alert-danger');
    diffBox.className = 'alert ' + cls + ' py-2 small mt-3 mb-3';
    diffBox.innerHTML = 'Selisih: <b>' + (diff > 0 ? '+' : '') + fmtNum(diff) + '</b> &middot; Stok ' +
      fmtNum(current) + ' → ' + fmtNum(Number(newInput.value)) + ' ' + esc(b ? b.satuan : '');
  }
  sel.addEventListener('change', updatePreview);
  newInput.addEventListener('input', updatePreview);
  updatePreview();

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    errBox.classList.add('d-none');
    const v = formValues(form);
    const b = map[v.barang_id];
    if (!b) { showFormError(errBox, { message: 'Pilih barang terlebih dahulu.' }); return; }
    if (v.stok_baru === '') { showFormError(errBox, { message: 'Stok baru wajib diisi.' }); return; }
    if (Number(v.stok_baru) < 0) { showFormError(errBox, { message: 'Stok baru tidak boleh negatif.' }); return; }
    if (Number(v.stok_baru) === Number(b.stok)) { showFormError(errBox, { message: 'Stok baru sama dengan stok saat ini.' }); return; }
    if (!v.keterangan.trim()) { showFormError(errBox, { message: 'Alasan penyesuaian wajib diisi.' }); return; }

    const btn = form.querySelector('button[type=submit]');
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Menyimpan...';
    try {
      const res = await API.post('penyesuaian_save', { barang_id: v.barang_id, stok_baru: Number(v.stok_baru), keterangan: v.keterangan });
      toast(res.message, 'success');
      await refreshView();
    } catch (err) {
      if (err.status === 401) return handleAuthError();
      showFormError(errBox, err);
    } finally {
      btn.disabled = false;
      btn.innerHTML = original;
    }
  });
}

/* --------------------------- Riwayat Transaksi ----------------------- */
async function viewRiwayat(container) {
  container.innerHTML =
    pageHeader('Riwayat Transaksi', 'Seluruh catatan pergerakan stok barang',
      '<button class="btn btn-outline-secondary" id="btnRefresh"><i class="bi bi-arrow-clockwise me-1"></i>Muat Ulang</button>') +
    '<div class="card card-elevated mb-3"><div class="card-body">' +
      '<div class="row g-2 align-items-end">' +
        '<div class="col-lg-3"><label class="form-label">Jenis Transaksi</label>' +
          '<select id="rTipe" class="form-select"><option value="semua">Semua Transaksi</option><option value="masuk">Barang Masuk</option><option value="keluar">Barang Keluar</option><option value="penyesuaian">Penyesuaian</option></select></div>' +
        '<div class="col-6 col-lg-2"><label class="form-label">Dari</label><input type="date" id="rDari" class="form-control"></div>' +
        '<div class="col-6 col-lg-2"><label class="form-label">Sampai</label><input type="date" id="rSampai" class="form-control"></div>' +
        '<div class="col-lg-3"><label class="form-label">Cari</label><input id="rQ" class="form-control" placeholder="No / barang / keterangan"></div>' +
        '<div class="col-lg-2"><button id="rReset" class="btn btn-outline-secondary w-100"><i class="bi bi-x-circle me-1"></i>Reset</button></div>' +
      '</div>' +
    '</div></div>' +
    '<div class="card card-elevated"><div class="card-body"><div id="riwayatWrap"></div></div></div>';

  const wrap = container.querySelector('#riwayatWrap');
  const fTipe = container.querySelector('#rTipe');
  const fDari = container.querySelector('#rDari');
  const fSampai = container.querySelector('#rSampai');
  const fQ = container.querySelector('#rQ');

  async function load() {
    wrap.innerHTML = loadingHtml('Memuat riwayat...');
    try {
      const res = await API.get('riwayat', { tipe: fTipe.value || 'semua', dari: fDari.value, sampai: fSampai.value, q: fQ.value });
      const rows = res.data;
      if (!rows.length) {
        wrap.innerHTML = emptyState('clock-history', 'Tidak ada transaksi', 'Tidak ditemukan transaksi sesuai filter.');
        return;
      }
      const body = rows.map(function (t) {
        const sign = t.tipe === 'masuk' ? '+' : (t.tipe === 'penyesuaian' ? (t.jumlah > 0 ? '+' : '') : '-');
        const cls = t.tipe === 'masuk' ? 'text-success' : (t.tipe === 'keluar' ? 'text-danger' : 'text-info');
        return '<tr>' +
          '<td><div class="cell-title">' + esc(t.no_transaksi) + '</div><div class="cell-sub">' + fmtDateTime(t.tanggal) + '</div></td>' +
          '<td>' + tipeBadge(t.tipe) + '</td>' +
          '<td><div class="cell-title">' + esc(t.barang_nama) + '</div><div class="cell-sub">' + esc(t.barang_kode) + '</div></td>' +
          '<td class="fw-semibold ' + cls + '">' + sign + fmtNum(Math.abs(t.jumlah)) + ' <span class="cell-sub">' + esc(t.satuan) + '</span></td>' +
          '<td class="cell-sub">' + fmtNum(t.stok_sebelum) + ' → ' + fmtNum(t.stok_sesudah) + '</td>' +
          '<td class="cell-sub">' + esc(t.user || '-') + '</td>' +
          '<td class="cell-sub">' + esc(t.keterangan || '-') + '</td>' +
        '</tr>';
      }).join('');
      wrap.innerHTML = '<div class="table-responsive"><table class="table table-modern align-middle">' +
        '<thead><tr><th>No. Transaksi</th><th>Tipe</th><th>Barang</th><th>Jumlah</th><th>Perubahan Stok</th><th>Petugas</th><th>Keterangan</th></tr></thead>' +
        '<tbody>' + body + '</tbody></table></div>';
    } catch (err) {
      if (err.status === 401) return handleAuthError();
      wrap.innerHTML = errorHtml(err.message);
    }
  }

  const debounced = debounce(load, 350);
  fTipe.addEventListener('change', load);
  fDari.addEventListener('change', load);
  fSampai.addEventListener('change', load);
  fQ.addEventListener('input', debounced);
  container.querySelector('#rReset').addEventListener('click', function () {
    fTipe.value = 'semua'; fDari.value = ''; fSampai.value = ''; fQ.value = '';
    load();
  });
  container.querySelector('#btnRefresh').addEventListener('click', load);

  await load();
}

/* --------------------------- Laporan Inventaris ---------------------- */
async function viewLaporan(container) {
  const look = await loadLookups();

  container.innerHTML =
    pageHeader('Laporan Inventaris', 'Laporan nilai persediaan dan mutasi barang',
      '<button class="btn btn-outline-secondary" id="btnPrint"><i class="bi bi-printer me-1"></i>Cetak</button>' +
      '<button class="btn btn-outline-success" id="btnExport"><i class="bi bi-filetype-csv me-1"></i>Ekspor CSV</button>') +
    '<div class="card card-elevated mb-3 no-print"><div class="card-body">' +
      '<div class="row g-2 align-items-end">' +
        '<div class="col-md-3"><label class="form-label">Dari Tanggal</label><input type="date" id="lapDari" class="form-control"></div>' +
        '<div class="col-md-3"><label class="form-label">Sampai Tanggal</label><input type="date" id="lapSampai" class="form-control"></div>' +
        '<div class="col-md-4"><label class="form-label">Kategori</label><select id="lapKategori" class="form-select">' + optionFilter(look.kategori, '', 'Semua Kategori') + '</select></div>' +
        '<div class="col-md-2"><button id="lapApply" class="btn btn-primary w-100"><i class="bi bi-funnel me-1"></i>Tampilkan</button></div>' +
      '</div>' +
    '</div></div>' +
    '<div id="lapResult"></div>';

  const result = container.querySelector('#lapResult');
  const fDari = container.querySelector('#lapDari');
  const fSampai = container.querySelector('#lapSampai');
  const fKategori = container.querySelector('#lapKategori');
  let current = null;
  let currentParams = {};

  async function load() {
    currentParams = { dari: fDari.value, sampai: fSampai.value, kategori_id: fKategori.value };
    result.innerHTML = loadingHtml('Menyusun laporan...');
    try {
      const res = await API.get('laporan', currentParams);
      current = res;
      renderLaporan(res, currentParams);
    } catch (err) {
      if (err.status === 401) return handleAuthError();
      result.innerHTML = errorHtml(err.message);
    }
  }

  function renderLaporan(res, params) {
    const s = res.ringkasan;
    const periode = (params.dari || params.sampai)
      ? (params.dari ? fmtDate(params.dari) : 'Awal') + ' s/d ' + (params.sampai ? fmtDate(params.sampai) : 'Sekarang')
      : 'Seluruh periode';

    const headers = '<th>No</th><th>Kode</th><th>Nama Barang</th><th>Kategori</th><th class="text-center">Stok</th><th class="text-center">Masuk</th><th class="text-center">Keluar</th><th class="text-end">Harga</th><th class="text-end">Nilai</th><th>Status</th>';
    const body = res.data.map(function (b, i) {
      return '<tr>' +
        '<td class="cell-sub">' + (i + 1) + '</td>' +
        '<td class="fw-semibold">' + esc(b.kode) + '</td>' +
        '<td><div class="cell-title">' + esc(b.nama) + '</div><div class="cell-sub">' + esc(b.lokasi_nama) + '</div></td>' +
        '<td>' + esc(b.kategori_nama) + '</td>' +
        '<td class="text-center">' + fmtNum(b.stok) + ' <span class="cell-sub">' + esc(b.satuan) + '</span></td>' +
        '<td class="text-center text-success fw-semibold">' + (b.masuk ? '+' + fmtNum(b.masuk) : '-') + '</td>' +
        '<td class="text-center text-danger fw-semibold">' + (b.keluar ? '-' + fmtNum(b.keluar) : '-') + '</td>' +
        '<td class="text-end">' + fmtRupiah(b.harga) + '</td>' +
        '<td class="text-end fw-semibold">' + fmtRupiah(b.nilai) + '</td>' +
        '<td>' + statusBadge(b.status) + '</td>' +
      '</tr>';
    }).join('');

    result.innerHTML =
      '<div class="print-header">' +
        '<h4 class="fw-bold mb-0">' + esc(state.settings.nama_instansi || 'PT Nusantara Jaya') + '</h4>' +
        '<div class="text-muted small">' + esc(state.settings.alamat || '') + '</div>' +
        '<hr class="my-2">' +
        '<div class="fw-semibold">Laporan Inventaris Barang</div>' +
        '<div class="small text-muted">Periode: ' + esc(periode) + ' &middot; Dicetak: ' + new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' }) + '</div>' +
      '</div>' +
      '<div class="row g-3 mb-3">' +
        miniStat('Jumlah Barang', fmtNum(s.jumlah_barang), 'box-seam', 'primary') +
        miniStat('Total Stok', fmtNum(s.total_stok), 'boxes', 'info') +
        miniStat('Total Masuk', fmtNum(s.total_masuk), 'box-arrow-in-down', 'success') +
        miniStat('Total Keluar', fmtNum(s.total_keluar), 'box-arrow-up', 'danger') +
      '</div>' +
      '<div class="card card-elevated mb-3"><div class="card-body py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">' +
        '<div><div class="stat-label">Total Nilai Inventaris</div><div class="fs-4 fw-bold">' + fmtRupiah(s.total_nilai) + '</div></div>' +
        '<div class="text-muted small text-end">Periode mutasi: ' + esc(periode) + '</div>' +
      '</div></div>' +
      '<div class="card card-elevated"><div class="card-body pb-0">' +
        '<div class="table-responsive"><table class="table table-modern align-middle">' +
          '<thead><tr>' + headers + '</tr></thead>' +
          '<tbody>' + (body || '<tr><td colspan="10">' + emptyState('file-earmark-bar-graph', 'Tidak ada data', 'Tidak ada barang pada filter ini.') + '</td></tr>') + '</tbody>' +
        '</table></div>' +
      '</div></div>';
  }

  container.querySelector('#lapApply').addEventListener('click', load);
  [fKategori, fDari, fSampai].forEach(function (el) { el.addEventListener('change', load); });

  container.querySelector('#btnPrint').addEventListener('click', function () {
    if (!current) { toast('Tampilkan laporan terlebih dahulu.', 'warning'); return; }
    window.print();
  });

  container.querySelector('#btnExport').addEventListener('click', function () {
    if (!current) { toast('Tampilkan laporan terlebih dahulu.', 'warning'); return; }
    const rows = current.data.map(function (b, i) {
      return [i + 1, b.kode, b.nama, b.kategori_nama, b.satuan, b.stok, b.masuk, b.keluar, b.harga, b.nilai, b.status];
    });
    exportCsv('laporan-inventaris-' + todayStr() + '.csv',
      ['No', 'Kode', 'Nama Barang', 'Kategori', 'Satuan', 'Stok', 'Masuk', 'Keluar', 'Harga', 'Nilai', 'Status'], rows);
    toast('Laporan berhasil diekspor ke CSV.', 'success');
  });

  await load();
}

function exportCsv(filename, headers, rows) {
  const lines = [headers.join(';')];
  rows.forEach(function (r) {
    lines.push(r.map(function (c) {
      return '"' + String(c === null || c === undefined ? '' : c).replace(/"/g, '""') + '"';
    }).join(';'));
  });
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
}

/* ----------------------------- Notifikasi ---------------------------- */
async function viewNotifikasi(container) {
  const res = await API.get('notifikasi');
  const list = res.data;

  container.innerHTML =
    pageHeader('Notifikasi', 'Pemberitahuan penting terkait stok dan aktivitas inventaris',
      '<button class="btn btn-outline-secondary" id="btnReload"><i class="bi bi-arrow-clockwise me-1"></i>Muat Ulang</button>' +
      '<button class="btn btn-primary" id="btnReadAll"><i class="bi bi-check2-all me-1"></i>Tandai Dibaca</button>') +
    '<div class="row g-3 mb-3">' +
      miniStat('Stok Habis', fmtNum(res.ringkasan.danger), 'exclamation-octagon', 'danger') +
      miniStat('Stok Menipis', fmtNum(res.ringkasan.warning), 'exclamation-triangle', 'warning') +
      miniStat('Total Notifikasi', fmtNum(res.ringkasan.total), 'bell', 'primary') +
      miniStat('Status Sistem', 'Normal', 'check2-circle', 'success') +
    '</div>' +
    '<div class="d-flex flex-column gap-2" id="notifList">' +
      (list.map(function (n) {
        return '<div class="notif-item ' + n.tipe + '">' +
          '<div class="notif-icon"><i class="bi ' + n.icon + '"></i></div>' +
          '<div class="flex-grow-1 min-w-0">' +
            '<div class="d-flex justify-content-between align-items-start gap-2">' +
              '<div class="fw-bold">' + esc(n.judul) + '</div>' +
              '<div class="cell-sub text-nowrap">' + fmtDateTime(n.waktu) + '</div>' +
            '</div>' +
            '<div class="text-muted small mt-1">' + esc(n.pesan) + '</div>' +
          '</div>' +
        '</div>';
      }).join('') || emptyState('bell-slash', 'Tidak ada notifikasi', 'Semua kondisi inventaris dalam keadaan baik.')) +
    '</div>';

  container.querySelector('#btnReload').addEventListener('click', async function () {
    await refreshNotifBadge();
    await refreshView();
    toast('Notifikasi diperbarui.', 'info');
  });

  container.querySelector('#btnReadAll').addEventListener('click', function () {
    const badge = document.getElementById('notifBadge');
    const navBadge = document.getElementById('navNotifBadge');
    if (badge) badge.classList.add('d-none');
    if (navBadge) navBadge.classList.add('d-none');
    toast('Semua notifikasi ditandai telah dibaca.', 'success');
  });
}

/* --------------------------- Manajemen Pengguna ---------------------- */
async function viewPengguna(container) {
  const res = await API.list('users');
  const rows = res.data;
  const me = state.user || {};

  container.innerHTML =
    pageHeader('Manajemen Pengguna', 'Kelola akun pengguna dan hak akses sistem',
      '<button class="btn btn-primary" id="btnAdd"><i class="bi bi-person-plus me-1"></i>Tambah Pengguna</button>') +
    '<div class="card card-elevated"><div class="card-body">' +
      '<div class="table-responsive"><table class="table table-modern align-middle">' +
        '<thead><tr><th>Nama</th><th>Username</th><th>Email</th><th>Peran</th><th>Status</th><th class="text-end">Aksi</th></tr></thead>' +
        '<tbody>' + (rows.map(function (u) {
          const isMe = u.id === me.id;
          return '<tr>' +
            '<td><div class="d-flex align-items-center gap-2">' +
              '<div class="avatar" style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#a3c4a0,#5f7f5c);color:#fff;display:grid;place-items:center;font-weight:700;font-size:.8rem">' + esc((u.nama || 'U').charAt(0).toUpperCase()) + '</div>' +
              '<div><div class="cell-title">' + esc(u.nama) + (isMe ? ' <span class="badge-soft primary">Anda</span>' : '') + '</div></div></div></td>' +
            '<td class="fw-semibold">' + esc(u.username) + '</td>' +
            '<td class="cell-sub">' + esc(u.email || '-') + '</td>' +
            '<td>' + roleBadge(u.role) + '</td>' +
            '<td>' + statusAktifBadge(u.status) + '</td>' +
            '<td class="text-end"><div class="d-inline-flex gap-1">' +
              '<button class="btn-action" data-action="edit" data-id="' + u.id + '"><i class="bi bi-pencil"></i></button>' +
              '<button class="btn-action danger" data-action="delete" data-id="' + u.id + '"><i class="bi bi-trash"></i></button>' +
            '</div></td></tr>';
        }).join('')) +
        '</tbody></table></div>' +
    '</div></div>';

  function findRow(id) { return rows.filter(function (r) { return r.id === id; })[0]; }
  container.querySelector('.table-modern').addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const item = findRow(btn.dataset.id);
    if (!item) return;
    if (btn.dataset.action === 'edit') openUserModal(item);
    if (btn.dataset.action === 'delete') doDelete('users', item.id, item.nama);
  });
  container.querySelector('#btnAdd').addEventListener('click', function () { openUserModal(null); });
}

function openUserModal(item) {
  showModal({
    title: item ? 'Edit Pengguna' : 'Tambah Pengguna',
    size: 'lg',
    submitLabel: item ? 'Perbarui' : 'Simpan',
    bodyHtml:
      '<div class="row g-3">' +
        '<div class="col-md-6"><label class="form-label">Nama Lengkap <span class="text-danger">*</span></label><input name="nama" class="form-control" value="' + esc(item ? item.nama : '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label">Username <span class="text-danger">*</span></label><input name="username" class="form-control" value="' + esc(item ? item.username : '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label">Email</label><input name="email" type="email" class="form-control" value="' + esc(item ? item.email : '') + '"></div>' +
        '<div class="col-md-6"><label class="form-label">Peran</label><select name="role" class="form-select">' +
          ['Administrator', 'Manager', 'Staff'].map(function (r) {
            return '<option' + (item && item.role === r ? ' selected' : '') + '>' + r + '</option>';
          }).join('') + '</select></div>' +
        '<div class="col-md-6"><label class="form-label">Status</label><select name="status" class="form-select">' +
          '<option' + (!item || item.status === 'Aktif' ? ' selected' : '') + '>Aktif</option>' +
          '<option' + (item && item.status === 'Nonaktif' ? ' selected' : '') + '>Nonaktif</option></select></div>' +
        '<div class="col-md-6"><label class="form-label">Password ' + (item ? '' : '<span class="text-danger">*</span>') + '</label>' +
          '<input name="password" type="password" class="form-control" placeholder="' + (item ? 'Kosongkan jika tidak diubah' : 'Minimal 6 karakter') + '">' +
          '<div class="form-text" style="font-size:.72rem">' + (item ? 'Isi hanya jika ingin mengganti password.' : 'Minimal 6 karakter.') + '</div></div>' +
      '</div>',
    onSubmit: async function (form) {
      const v = formValues(form);
      if (!v.nama.trim()) throw { message: 'Nama wajib diisi.', data: { errors: { nama: 'Nama wajib diisi.' } } };
      if (!v.username.trim()) throw { message: 'Username wajib diisi.', data: { errors: { username: 'Username wajib diisi.' } } };
      if (!item && !v.password) throw { message: 'Password wajib diisi.', data: { errors: { password: 'Password wajib diisi.' } } };
      if (v.password && v.password.length < 6) throw { message: 'Password minimal 6 karakter.', data: { errors: { password: 'Password minimal 6 karakter.' } } };
      await API.save('users', {
        id: item ? item.id : undefined, nama: v.nama.trim(), username: v.username.trim(),
        email: v.email.trim(), role: v.role, status: v.status, password: v.password
      });
      toast(item ? 'Data pengguna berhasil diperbarui.' : 'Pengguna berhasil ditambahkan.', 'success');
      await refreshView();
    }
  });
}

/* ------------------------------ Pengaturan --------------------------- */
async function viewPengaturan(container) {
  const res = await API.get('settings');
  const s = res.data || {};
  const u = state.user || {};

  container.innerHTML =
    pageHeader('Pengaturan', 'Konfigurasi identitas dan preferensi sistem') +
    '<div class="row g-3">' +
      '<div class="col-xl-8"><div class="card card-elevated"><div class="card-body">' +
        '<h6 class="section-title mb-3"><i class="bi bi-building me-1 text-primary"></i>Identitas Instansi</h6>' +
        '<form id="setForm" novalidate>' +
          '<div class="row g-3">' +
            '<div class="col-md-6"><label class="form-label">Nama Instansi</label><input name="nama_instansi" class="form-control" value="' + esc(s.nama_instansi || '') + '"></div>' +
            '<div class="col-md-6"><label class="form-label">Nama Sistem</label><input name="nama_sistem" class="form-control" value="' + esc(s.nama_sistem || '') + '"></div>' +
            '<div class="col-md-6"><label class="form-label">Telepon</label><input name="telepon" class="form-control" value="' + esc(s.telepon || '') + '"></div>' +
            '<div class="col-md-6"><label class="form-label">Email</label><input name="email" type="email" class="form-control" value="' + esc(s.email || '') + '"></div>' +
            '<div class="col-12"><label class="form-label">Alamat</label><input name="alamat" class="form-control" value="' + esc(s.alamat || '') + '"></div>' +
            '<div class="col-md-4"><label class="form-label">Mata Uang</label><input name="mata_uang" class="form-control" value="' + esc(s.mata_uang || 'Rp') + '"></div>' +
            '<div class="col-md-4"><label class="form-label">Stok Minimum Default</label><input name="stok_minimum_default" type="number" min="0" class="form-control" value="' + Number(s.stok_minimum_default || 0) + '"></div>' +
            '<div class="col-md-4"><label class="form-label">Footer</label><input name="footer" class="form-control" value="' + esc(s.footer || '') + '"></div>' +
          '</div>' +
          '<div class="alert alert-danger d-none form-error py-2 small mt-3"></div>' +
          '<div class="mt-3"><button type="submit" class="btn btn-primary"><i class="bi bi-save me-1"></i>Simpan Pengaturan</button></div>' +
        '</form>' +
      '</div></div></div>' +
      '<div class="col-xl-4"><div class="card card-elevated mb-3"><div class="card-body">' +
        '<h6 class="section-title mb-3"><i class="bi bi-person-badge me-1 text-primary"></i>Akun Aktif</h6>' +
        '<div class="d-flex align-items-center gap-3 mb-3">' +
          '<div class="avatar" style="width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,#a3c4a0,#5f7f5c);color:#fff;display:grid;place-items:center;font-weight:700;font-size:1.1rem">' + esc((u.nama || 'U').charAt(0).toUpperCase()) + '</div>' +
          '<div class="min-w-0"><div class="fw-bold text-truncate">' + esc(u.nama || '-') + '</div><div class="cell-sub">' + esc(u.email || '-') + '</div></div>' +
        '</div>' +
        '<div class="d-flex justify-content-between border-top pt-2 mb-1"><span class="cell-sub">Username</span><span class="small fw-semibold">' + esc(u.username || '-') + '</span></div>' +
        '<div class="d-flex justify-content-between mb-1"><span class="cell-sub">Peran</span>' + roleBadge(u.role) + '</div>' +
      '</div></div>' +
      '<div class="card card-elevated"><div class="card-body">' +
        '<h6 class="section-title mb-3"><i class="bi bi-info-circle me-1 text-primary"></i>Tentang Aplikasi</h6>' +
        '<div class="d-flex justify-content-between mb-1"><span class="cell-sub">Aplikasi</span><span class="small fw-semibold">SIM Inventaris</span></div>' +
        '<div class="d-flex justify-content-between mb-1"><span class="cell-sub">Versi</span><span class="small fw-semibold">1.0.0</span></div>' +
        '<div class="d-flex justify-content-between mb-1"><span class="cell-sub">Teknologi</span><span class="small fw-semibold">HTML, CSS, JS, AJAX, JSON</span></div>' +
        '<div class="d-flex justify-content-between"><span class="cell-sub">Backend</span><span class="small fw-semibold">PHP 8 + JSON</span></div>' +
      '</div></div></div>' +
    '</div>';

  const form = container.querySelector('#setForm');
  const errBox = form.querySelector('.form-error');
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    errBox.classList.add('d-none');
    const v = formValues(form);
    const btn = form.querySelector('button[type=submit]');
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Menyimpan...';
    try {
      const res2 = await API.post('save_settings', v);
      state.settings = res2.data;
      applySettings();
      toast('Pengaturan berhasil disimpan.', 'success');
      await refreshView();
    } catch (err) {
      if (err.status === 401) return handleAuthError();
      showFormError(errBox, err);
    } finally {
      btn.disabled = false;
      btn.innerHTML = original;
    }
  });
}
