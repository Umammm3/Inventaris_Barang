# Sistem Informasi Manajemen Inventaris Barang

Aplikasi web manajemen inventaris barang untuk **PT Nusantara Jaya**. Dibangun dengan
HTML, CSS/Bootstrap, JavaScript, serta **AJAX (Fetch API) + JSON** dan backend PHP
sebagai penyedia data.

Desain antarmuka mengikuti wireframe pada folder **`Desain UI/`** (14 halaman).

---

## ✨ Fitur Aplikasi

| Halaman | Fungsi |
|---|---|
| **Login** | Autentikasi pengguna (cookie bertanda tangan, password ter-hash bcrypt) |
| **Dashboard** | Statistik inventaris, grafik tren masuk/keluar, distribusi stok, stok kritis |
| **Data Barang** | CRUD barang + pencarian & filter (kategori, lokasi, status) |
| **Kategori Barang** | CRUD kategori + jumlah barang per kategori |
| **Data Supplier** | CRUD supplier + status aktif/nonaktif |
| **Lokasi Gudang** | CRUD lokasi penyimpanan |
| **Barang Masuk / Keluar** | Catat transaksi, stok diperbarui otomatis + validasi stok |
| **Stock Opname** | Cocokkan stok sistem vs fisik, hitung selisih otomatis |
| **Penyesuaian Stok** | Koreksi stok (rusak/hilang/selisih) dengan riwayat |
| **Riwayat Transaksi** | Log semua pergerakan stok + filter server-side (tipe, tanggal, kata kunci) |
| **Laporan Inventaris** | Laporan nilai persediaan & mutasi, siap **cetak** & **ekspor CSV** |
| **Notifikasi** | Peringatan stok habis/menipis & info sistem |
| **Manajemen Pengguna** | CRUD akun + peran & status |
| **Pengaturan** | Identitas instansi & preferensi sistem |

Seluruh fitur **tampil, tambah, ubah, hapus, cari, dan filter** tersedia.

---

## 🚀 Cara Menjalankan

> Aplikasi membutuhkan **PHP 8+** karena data disajikan lewat endpoint AJAX/JSON.

### Cara cepat (Windows)
Klik dua kali **`start.bat`**. Server akan berjalan di `http://localhost:8000`
dan browser terbuka otomatis.

### Cara manual
```bash
# dari dalam folder proyek
php -S localhost:8000
```
Lalu buka: **http://localhost:8000/index.html**

> ⚠️ Jangan membuka `index.html` langsung lewat `file://` — AJAX ke `api/index.php`
> memerlukan web server.

> 📦 Folder `data/` dibuat otomatis dari seed `api/_seed.php` saat pertama kali
> dijalankan, jadi tidak perlu menyiapkan file JSON manual.

---

## ☁️ Deploy ke Vercel

Tidak perlu build step dan tidak perlu menjalankan `start.bat`.

1. Import repo ini di **Vercel** (Add New → Project → pilih repo GitHub).
2. Framework Preset: **Other**; Build Command dan Output Directory dibiarkan kosong.
3. Klik **Deploy**. Runtime PHP (`vercel-php`) diambil otomatis dari `vercel.json`.

Opsional, atur di **Project Settings → Environment Variables**:

| Variabel | Fungsi |
|---|---|
| `APP_SECRET` | Kunci acak panjang untuk menandatangani cookie login (disarankan untuk produksi). |
| `SIM_DATA_DIR` | Path storage eksternal/persisten bila tersedia. |

> ⚠️ **Penting:** filesystem Vercel hanya dapat ditulis di `/tmp` dan bersifat
> sementara. Tanpa database/storage eksternal, perubahan data dapat kembali ke
> data seed saat function melakukan cold start. Untuk kebutuhan demo tugas ini
> sudah cukup; untuk produksi gunakan database (mis. Neon/Upstash) atau storage
> persisten lain melalui `SIM_DATA_DIR`.

Data awal deployment diambil dari `api/_seed.php` dan **tidak** disajikan sebagai
file statis, sehingga `/data/users.json` tidak dapat diakses publik. Jika data
master berubah dan ingin dijadikan data awal, jalankan:

```bash
php tools/build-seed.php
```

lalu commit `api/_seed.php`.

---

## 👤 Akun Demo

| Username | Password | Peran |
|---|---|---|
| `admin` | `admin123` | Administrator |
| `staff` | `staff123` | Staff |
| `manager` | `manager123` | Manager |

---

## 🗂️ Struktur Folder

```
PW1-Projek/
├── index.html                # Halaman login
├── app.html                  # Aplikasi utama (SPA)
├── start.bat                 # Menjalankan server lokal (Windows)
├── vercel.json               # Konfigurasi deploy Vercel (PHP runtime)
├── .vercelignore             # File yang tidak diunggah ke Vercel
├── tools/
│   └── build-seed.php        # Regenerasi api/_seed.php dari data/*.json
├── README.md
├── Desain UI/                # Wireframe (referensi desain)
├── api/
│   ├── index.php             # REST-like JSON API + autentikasi
│   └── _seed.php             # Seed data bawaan (di-bundle, bukan file statis)
├── data/                     # "Database" JSON lokal (dibuat otomatis, tidak di-commit)
└── assets/
    ├── css/app.css           # Design system
    ├── js/
    │   ├── api.js            # Client AJAX (Fetch) + JSON
    │   ├── ui.js             # Helper UI (toast, modal, format, validasi)
    │   ├── login.js          # Logika halaman login
    │   └── app.js            # Router SPA + seluruh view
    ├── favicon.svg
    └── vendor/               # Bootstrap, Bootstrap Icons, Chart.js (lokal)
```

---

## ✅ Pemetaan terhadap Ketentuan Tugas

### 2. Implementasi Pemrograman Web
- **HTML untuk struktur** → `index.html`, `app.html`, template view di `assets/js/app.js`.
- **CSS + Bootstrap untuk tampilan** → `assets/css/app.css` + Bootstrap 5.3 (lokal di `assets/vendor`).
- **JavaScript untuk interaksi** → `assets/js/app.js`, `ui.js`, `login.js`.
- **AJAX untuk komunikasi asynchronous** → `assets/js/api.js` menggunakan `fetch()` ke `api/index.php`.
- **JSON sebagai format pertukaran data** → request/response API & penyimpanan `data/*.json`.

### 3. Penerapan Logika dan Algoritma
- **Percabangan (if/else)** → validasi form, status stok, penentuan warna/badge
  (contoh: `status_stok()` di `api/index.php`, `statusBadge()` di `assets/js/ui.js`).
- **Perulangan (for/while/foreach)** → agregasi dashboard, filter laporan,
  perhitungan tren 7 hari (`for ($i = 6; ...)` di `api/index.php`), `map`/`forEach` di JS.
- **Fungsi (function)** → `respond()`, `read_json()`, `enrich_barang()`, `next_code()`,
  `fmtRupiah()`, `showModal()`, dan seluruh view.
- **Validasi data** → validasi server (field wajib, keunikan kode/username, email,
  stok tidak negatif, stok tidak cukup) + validasi klien sebelum submit.
- **Algoritma sesuai permasalahan**:
  - Penomoran kode otomatis (`next_code`).
  - Perhitungan stok masuk/keluar (`stok_sebelum` → `stok_sesudah`).
  - Stock opname menghitung selisih fisik vs sistem.
  - Perhitungan nilai inventaris (`stok × harga`) dan ringkasan laporan.
  - Pengurutan stok kritis & notifikasi berdasarkan tingkat keparahan.

### 4. Fitur Aplikasi
- Menampilkan data ✔️
- Menambahkan data ✔️
- Mengubah data ✔️
- Menghapus data ✔️ (dengan proteksi relasi & akun)
- Pencarian & filter data ✔️
- **Minimal satu fitur AJAX + JSON nyata** ✔️ — **semua** operasi data memakai
  AJAX `fetch()` dan bertukar **JSON** dengan `api/index.php`.

---

## 🔌 Contoh Endpoint AJAX + JSON

| Aksi | Endpoint | Metode |
|---|---|---|
| Login | `api/index.php?action=login` | `POST` (JSON) |
| List barang | `api/index.php?action=list&entity=barang` | `GET` |
| Simpan barang | `api/index.php?action=save&entity=barang` | `POST` (JSON) |
| Hapus barang | `api/index.php?action=delete&entity=barang` | `POST` (JSON) |
| Transaksi masuk/keluar | `api/index.php?action=transaksi_save` | `POST` (JSON) |
| Stock opname | `api/index.php?action=opname_save` | `POST` (JSON) |
| Riwayat + filter | `api/index.php?action=riwayat&tipe=keluar&dari=...` | `GET` |
| Dashboard | `api/index.php?action=dashboard` | `GET` |
| Laporan | `api/index.php?action=laporan&kategori_id=...` | `GET` |
| Notifikasi | `api/index.php?action=notifikasi` | `GET` |

Contoh respons JSON:
```json
{
  "success": true,
  "message": "Data barang berhasil ditambahkan.",
  "data": { "id": "b1a2b3c4", "kode": "BRG-019", "nama": "Barang Baru", "stok": 10 }
}
```

---

## 🔐 Catatan Keamanan
- Password disimpan dengan `password_hash()` (bcrypt) dan diverifikasi
  dengan `password_verify()`.
- Endpoint data dilindungi cookie login bertanda tangan (stateless); sesi berakhir → diarahkan ke halaman login.
- `APP_SECRET` dapat diatur di environment Vercel untuk kunci tanda tangan cookie.
- Folder `data/` tidak di-commit/deploy; seed disimpan di dalam function (`api/_seed.php`).
- Semua output data di-escape di sisi klien untuk mencegah XSS.
- Penghapusan data master dicegah bila masih direferensikan oleh barang.

---

## 🧰 Teknologi
- HTML5, CSS3, Bootstrap 5.3, Bootstrap Icons
- JavaScript (ES6+, Fetch API / AJAX)
- Chart.js (grafik dashboard)
- PHP 8 (JSON API + cookie auth)
- Penyimpanan data berbasis file JSON (tanpa database)
