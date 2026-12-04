<?php
/**
 * Seed data bawaan aplikasi.
 *
 * File ini disimpan di dalam folder api/ dan di-bundle bersama Vercel Function.
 * Bila endpoint-nya diakses langsung, file ini tidak menghasilkan output apa pun
 * sehingga isi seed (termasuk hash password) tidak bocor.
 * Dipakai sebagai data awal ketika filesystem server read-only (mis. Vercel)
 * atau ketika folder data/ belum ada.
 *
 * Dibuat otomatis oleh tools/build-seed.php.
 */

return array (
  'barang' => 
  array (
    0 => 
    array (
      'id' => 'b5',
      'kode' => 'BRG-005',
      'nama' => 'Kertas HVS A4 70gsm',
      'kategori_id' => 'k3',
      'supplier_id' => 's4',
      'lokasi_id' => 'l2',
      'satuan' => 'Rim',
      'harga' => 52000,
      'stok' => 120,
      'stok_minimum' => 40,
      'deskripsi' => 'Kertas HVS A4 70gsm isi 500 lembar per rim.',
    ),
    1 => 
    array (
      'id' => 'b6',
      'kode' => 'BRG-006',
      'nama' => 'Pulpen Standard AE7',
      'kategori_id' => 'k3',
      'supplier_id' => 's4',
      'lokasi_id' => 'l2',
      'satuan' => 'Box',
      'harga' => 35000,
      'stok' => 25,
      'stok_minimum' => 10,
      'deskripsi' => 'Pulpen hitam isi 12 pcs per box.',
    ),
    2 => 
    array (
      'id' => 'b7',
      'kode' => 'BRG-007',
      'nama' => 'Map Plastik Bening',
      'kategori_id' => 'k3',
      'supplier_id' => 's4',
      'lokasi_id' => 'l2',
      'satuan' => 'Pack',
      'harga' => 18000,
      'stok' => 3,
      'stok_minimum' => 12,
      'deskripsi' => 'Map plastik bening isi 50 lembar per pack.',
    ),
    3 => 
    array (
      'id' => 'b8',
      'kode' => 'BRG-008',
      'nama' => 'Router Mikrotik RB750Gr3',
      'kategori_id' => 'k4',
      'supplier_id' => 's3',
      'lokasi_id' => 'l3',
      'satuan' => 'Unit',
      'harga' => 1250000,
      'stok' => 6,
      'stok_minimum' => 4,
      'deskripsi' => 'Router gigabit 5 port untuk kebutuhan jaringan kantor.',
    ),
    4 => 
    array (
      'id' => 'b9',
      'kode' => 'BRG-009',
      'nama' => 'Switch TP-Link 24 Port',
      'kategori_id' => 'k4',
      'supplier_id' => 's3',
      'lokasi_id' => 'l3',
      'satuan' => 'Unit',
      'harga' => 1750000,
      'stok' => 0,
      'stok_minimum' => 3,
      'deskripsi' => 'Switch gigabit 24 port unmanaged.',
    ),
    5 => 
    array (
      'id' => 'b10',
      'kode' => 'BRG-010',
      'nama' => 'Kabel UTP Cat6 305m',
      'kategori_id' => 'k4',
      'supplier_id' => 's2',
      'lokasi_id' => 'l1',
      'satuan' => 'Roll',
      'harga' => 1850000,
      'stok' => 9,
      'stok_minimum' => 3,
      'deskripsi' => 'Kabel jaringan UTP Cat6 panjang 305 meter per roll.',
    ),
    6 => 
    array (
      'id' => 'b11',
      'kode' => 'BRG-011',
      'nama' => 'Meja Kerja Minimalis',
      'kategori_id' => 'k5',
      'supplier_id' => 's2',
      'lokasi_id' => 'l1',
      'satuan' => 'Unit',
      'harga' => 1650000,
      'stok' => 7,
      'stok_minimum' => 3,
      'deskripsi' => 'Meja kerja kayu 120x60cm dengan laci.',
    ),
    7 => 
    array (
      'id' => 'b12',
      'kode' => 'BRG-012',
      'nama' => 'Kursi Ergonomis Mesh',
      'kategori_id' => 'k5',
      'supplier_id' => 's2',
      'lokasi_id' => 'l4',
      'satuan' => 'Unit',
      'harga' => 1450000,
      'stok' => 4,
      'stok_minimum' => 6,
      'deskripsi' => 'Kursi kantor ergonomis dengan sandaran mesh.',
    ),
    8 => 
    array (
      'id' => 'b13',
      'kode' => 'BRG-013',
      'nama' => 'Lemari Arsip Besi',
      'kategori_id' => 'k5',
      'supplier_id' => 's2',
      'lokasi_id' => 'l1',
      'satuan' => 'Unit',
      'harga' => 2350000,
      'stok' => 5,
      'stok_minimum' => 2,
      'deskripsi' => 'Lemari arsip besi 4 pintu dengan kunci.',
    ),
    9 => 
    array (
      'id' => 'b14',
      'kode' => 'BRG-014',
      'nama' => 'Sabun Cuci Tangan Galon',
      'kategori_id' => 'k6',
      'supplier_id' => 's6',
      'lokasi_id' => 'l2',
      'satuan' => 'Galon',
      'harga' => 45000,
      'stok' => 14,
      'stok_minimum' => 8,
      'deskripsi' => 'Sabun cuci tangan cair isi 5 liter per galon.',
    ),
    10 => 
    array (
      'id' => 'b15',
      'kode' => 'BRG-015',
      'nama' => 'Tissue Gulung',
      'kategori_id' => 'k6',
      'supplier_id' => 's6',
      'lokasi_id' => 'l2',
      'satuan' => 'Dus',
      'harga' => 95000,
      'stok' => 2,
      'stok_minimum' => 10,
      'deskripsi' => 'Tissue gulung isi 10 roll per dus.',
    ),
    11 => 
    array (
      'id' => 'b16',
      'kode' => 'BRG-016',
      'nama' => 'Proyektor Epson EB-X06',
      'kategori_id' => 'k1',
      'supplier_id' => 's5',
      'lokasi_id' => 'l1',
      'satuan' => 'Unit',
      'harga' => 6850000,
      'stok' => 3,
      'stok_minimum' => 2,
      'deskripsi' => 'Proyektor XGA 3600 lumens untuk presentasi.',
    ),
    12 => 
    array (
      'id' => 'b17',
      'kode' => 'BRG-017',
      'nama' => 'Printer Canon PIXMA G3010',
      'kategori_id' => 'k1',
      'supplier_id' => 's5',
      'lokasi_id' => 'l1',
      'satuan' => 'Unit',
      'harga' => 3150000,
      'stok' => 1,
      'stok_minimum' => 3,
      'deskripsi' => 'Printer inkjet all-in-one dengan tangki tinta.',
    ),
    13 => 
    array (
      'id' => 'b18',
      'kode' => 'BRG-018',
      'nama' => 'Stabilizer Listrik 1000VA',
      'kategori_id' => 'k1',
      'supplier_id' => 's1',
      'lokasi_id' => 'l4',
      'satuan' => 'Unit',
      'harga' => 675000,
      'stok' => 11,
      'stok_minimum' => 5,
      'deskripsi' => 'Stabilizer tegangan listrik 1000VA.',
    ),
  ),
  'kategori' => 
  array (
    0 => 
    array (
      'id' => 'k1',
      'kode' => 'KTG-001',
      'nama' => 'Elektronik',
      'deskripsi' => 'Perangkat elektronik kantor dan perangkat keras komputer.',
    ),
    1 => 
    array (
      'id' => 'k2',
      'kode' => 'KTG-002',
      'nama' => 'Aksesoris Komputer',
      'deskripsi' => 'Peripheral dan aksesoris pendukung komputer.',
    ),
    2 => 
    array (
      'id' => 'k3',
      'kode' => 'KTG-003',
      'nama' => 'Alat Tulis Kantor',
      'deskripsi' => 'Kebutuhan alat tulis dan perlengkapan administrasi.',
    ),
    3 => 
    array (
      'id' => 'k4',
      'kode' => 'KTG-004',
      'nama' => 'Peralatan Jaringan',
      'deskripsi' => 'Perangkat jaringan, kabel, dan infrastruktur IT.',
    ),
    4 => 
    array (
      'id' => 'k5',
      'kode' => 'KTG-005',
      'nama' => 'Furniture',
      'deskripsi' => 'Meja, kursi, lemari, dan perabot kantor.',
    ),
    5 => 
    array (
      'id' => 'k6',
      'kode' => 'KTG-006',
      'nama' => 'Perlengkapan Kebersihan',
      'deskripsi' => 'Kebutuhan kebersihan dan sanitasi kantor.',
    ),
  ),
  'supplier' => 
  array (
    0 => 
    array (
      'id' => 's1',
      'kode' => 'SUP-001',
      'nama' => 'PT Sinar Elektronik',
      'kontak' => 'Budi Santoso',
      'telepon' => '021-5566771',
      'email' => 'sales@sinarelektronik.co.id',
      'alamat' => 'Jl. Mangga Dua Raya No. 45, Jakarta Utara',
      'status' => 'Aktif',
    ),
    1 => 
    array (
      'id' => 's2',
      'kode' => 'SUP-002',
      'nama' => 'CV Maju Jaya',
      'kontak' => 'Rina Wijaya',
      'telepon' => '022-4455882',
      'email' => 'rina@majujaya.co.id',
      'alamat' => 'Jl. Asia Afrika No. 88, Bandung',
      'status' => 'Aktif',
    ),
    2 => 
    array (
      'id' => 's3',
      'kode' => 'SUP-003',
      'nama' => 'PT Teknologi Nusantara',
      'kontak' => 'Andi Pratama',
      'telepon' => '021-7788993',
      'email' => 'andi@teknusantara.co.id',
      'alamat' => 'Jl. Gatot Subroto Kav. 12, Jakarta Selatan',
      'status' => 'Aktif',
    ),
    3 => 
    array (
      'id' => 's4',
      'kode' => 'SUP-004',
      'nama' => 'Toko Sumber Makmur',
      'kontak' => 'Siti Aminah',
      'telepon' => '031-3322114',
      'email' => 'sumbermakmur@gmail.com',
      'alamat' => 'Jl. Pahlawan No. 17, Surabaya',
      'status' => 'Aktif',
    ),
    4 => 
    array (
      'id' => 's5',
      'kode' => 'SUP-005',
      'nama' => 'PT Global Office',
      'kontak' => 'Hendra Kusuma',
      'telepon' => '021-9911225',
      'email' => 'hendra@globaloffice.co.id',
      'alamat' => 'Jl. Sudirman No. 90, Jakarta Pusat',
      'status' => 'Aktif',
    ),
    5 => 
    array (
      'id' => 's6',
      'kode' => 'SUP-006',
      'nama' => 'CV Bersih Sentosa',
      'kontak' => 'Dewi Lestari',
      'telepon' => '024-6655446',
      'email' => 'bersihsentosa@gmail.com',
      'alamat' => 'Jl. Pandanaran No. 21, Semarang',
      'status' => 'Nonaktif',
    ),
  ),
  'lokasi' => 
  array (
    0 => 
    array (
      'id' => 'l1',
      'kode' => 'GDG-001',
      'nama' => 'Gudang Utama',
      'alamat' => 'Jl. Merdeka No. 123, Jakarta Pusat',
      'kapasitas' => 1500,
      'keterangan' => 'Gudang penyimpanan utama lantai dasar.',
    ),
    1 => 
    array (
      'id' => 'l2',
      'kode' => 'GDG-002',
      'nama' => 'Gudang Cabang',
      'alamat' => 'Jl. Raya Bekasi No. 45, Jakarta Timur',
      'kapasitas' => 800,
      'keterangan' => 'Gudang cabang untuk distribusi wilayah timur.',
    ),
    2 => 
    array (
      'id' => 'l3',
      'kode' => 'RNG-001',
      'nama' => 'Ruang Server',
      'alamat' => 'Lantai 3, Gedung A',
      'kapasitas' => 120,
      'keterangan' => 'Penyimpanan perangkat jaringan dan server.',
    ),
    3 => 
    array (
      'id' => 'l4',
      'kode' => 'GDG-003',
      'nama' => 'Gudang Lantai 2',
      'alamat' => 'Lantai 2, Gedung A',
      'kapasitas' => 600,
      'keterangan' => 'Penyimpanan aksesoris dan furniture.',
    ),
  ),
  'transaksi' => 
  array (
    0 => 
    array (
      'id' => 't1',
      'no_transaksi' => 'TRX-20261129-001',
      'tipe' => 'masuk',
      'barang_id' => 'b5',
      'jumlah' => 50,
      'stok_sebelum' => 70,
      'stok_sesudah' => 120,
      'tanggal' => '2026-11-29 09:15:00',
      'keterangan' => 'Pembelian kertas HVS dari Toko Sumber Makmur',
      'user' => 'Administrator',
    ),
    1 => 
    array (
      'id' => 't2',
      'no_transaksi' => 'TRX-20261129-002',
      'tipe' => 'keluar',
      'barang_id' => 'b1',
      'jumlah' => 2,
      'stok_sebelum' => 20,
      'stok_sesudah' => 18,
      'tanggal' => '2026-11-29 10:40:00',
      'keterangan' => 'Pengadaan laptop untuk divisi keuangan',
      'user' => 'Staff Gudang',
    ),
    2 => 
    array (
      'id' => 't3',
      'no_transaksi' => 'TRX-20261130-001',
      'tipe' => 'masuk',
      'barang_id' => 'b3',
      'jumlah' => 20,
      'stok_sebelum' => 14,
      'stok_sesudah' => 34,
      'tanggal' => '2026-11-30 08:30:00',
      'keterangan' => 'Restock keyboard mechanical',
      'user' => 'Staff Gudang',
    ),
    3 => 
    array (
      'id' => 't4',
      'no_transaksi' => 'TRX-20261130-002',
      'tipe' => 'keluar',
      'barang_id' => 'b4',
      'jumlah' => 6,
      'stok_sebelum' => 14,
      'stok_sesudah' => 8,
      'tanggal' => '2026-11-30 11:05:00',
      'keterangan' => 'Permintaan mouse untuk divisi marketing',
      'user' => 'Staff Gudang',
    ),
    4 => 
    array (
      'id' => 't5',
      'no_transaksi' => 'TRX-20261130-003',
      'tipe' => 'masuk',
      'barang_id' => 'b10',
      'jumlah' => 5,
      'stok_sebelum' => 4,
      'stok_sesudah' => 9,
      'tanggal' => '2026-11-30 14:20:00',
      'keterangan' => 'Pembelian kabel UTP Cat6',
      'user' => 'Administrator',
    ),
    5 => 
    array (
      'id' => 't6',
      'no_transaksi' => 'TRX-20261201-001',
      'tipe' => 'keluar',
      'barang_id' => 'b5',
      'jumlah' => 30,
      'stok_sebelum' => 120,
      'stok_sesudah' => 90,
      'tanggal' => '2026-12-01 09:00:00',
      'keterangan' => 'Distribusi kertas ke cabang',
      'user' => 'Staff Gudang',
    ),
    6 => 
    array (
      'id' => 't7',
      'no_transaksi' => 'TRX-20261201-002',
      'tipe' => 'masuk',
      'barang_id' => 'b14',
      'jumlah' => 10,
      'stok_sebelum' => 9,
      'stok_sesudah' => 19,
      'tanggal' => '2026-12-01 10:15:00',
      'keterangan' => 'Restock sabun cuci tangan',
      'user' => 'Staff Gudang',
    ),
    7 => 
    array (
      'id' => 't8',
      'no_transaksi' => 'TRX-20261201-003',
      'tipe' => 'keluar',
      'barang_id' => 'b6',
      'jumlah' => 5,
      'stok_sebelum' => 30,
      'stok_sesudah' => 25,
      'tanggal' => '2026-12-01 13:45:00',
      'keterangan' => 'Permintaan ATK divisi HRD',
      'user' => 'Staff Gudang',
    ),
    8 => 
    array (
      'id' => 't9',
      'no_transaksi' => 'TRX-20261202-001',
      'tipe' => 'masuk',
      'barang_id' => 'b1',
      'jumlah' => 8,
      'stok_sebelum' => 10,
      'stok_sesudah' => 18,
      'tanggal' => '2026-12-02 08:50:00',
      'keterangan' => 'Pembelian laptop ThinkPad batch baru',
      'user' => 'Administrator',
    ),
    9 => 
    array (
      'id' => 't10',
      'no_transaksi' => 'TRX-20261202-002',
      'tipe' => 'keluar',
      'barang_id' => 'b2',
      'jumlah' => 2,
      'stok_sebelum' => 14,
      'stok_sesudah' => 12,
      'tanggal' => '2026-12-02 10:30:00',
      'keterangan' => 'Pengadaan monitor untuk ruang rapat',
      'user' => 'Staff Gudang',
    ),
    10 => 
    array (
      'id' => 't11',
      'no_transaksi' => 'TRX-20261202-003',
      'tipe' => 'penyesuaian',
      'barang_id' => 'b9',
      'jumlah' => -2,
      'stok_sebelum' => 2,
      'stok_sesudah' => 0,
      'tanggal' => '2026-12-02 15:10:00',
      'keterangan' => 'Barang rusak, dikurangi dari stok',
      'user' => 'Manager Operasional',
    ),
    11 => 
    array (
      'id' => 't12',
      'no_transaksi' => 'TRX-20261203-001',
      'tipe' => 'keluar',
      'barang_id' => 'b11',
      'jumlah' => 3,
      'stok_sebelum' => 10,
      'stok_sesudah' => 7,
      'tanggal' => '2026-12-03 09:25:00',
      'keterangan' => 'Pengadaan meja kerja untuk divisi baru',
      'user' => 'Staff Gudang',
    ),
    12 => 
    array (
      'id' => 't13',
      'no_transaksi' => 'TRX-20261203-002',
      'tipe' => 'masuk',
      'barang_id' => 'b13',
      'jumlah' => 2,
      'stok_sebelum' => 3,
      'stok_sesudah' => 5,
      'tanggal' => '2026-12-03 11:40:00',
      'keterangan' => 'Pembelian lemari arsip besi',
      'user' => 'Administrator',
    ),
    13 => 
    array (
      'id' => 't14',
      'no_transaksi' => 'TRX-20261203-003',
      'tipe' => 'keluar',
      'barang_id' => 'b15',
      'jumlah' => 12,
      'stok_sebelum' => 14,
      'stok_sesudah' => 2,
      'tanggal' => '2026-12-03 14:00:00',
      'keterangan' => 'Pemakaian tissue gulung seluruh gedung',
      'user' => 'Staff Gudang',
    ),
    14 => 
    array (
      'id' => 't15',
      'no_transaksi' => 'TRX-20261204-001',
      'tipe' => 'masuk',
      'barang_id' => 'b16',
      'jumlah' => 2,
      'stok_sebelum' => 1,
      'stok_sesudah' => 3,
      'tanggal' => '2026-12-04 08:35:00',
      'keterangan' => 'Pembelian proyektor Epson',
      'user' => 'Administrator',
    ),
    15 => 
    array (
      'id' => 't16',
      'no_transaksi' => 'TRX-20261204-002',
      'tipe' => 'keluar',
      'barang_id' => 'b7',
      'jumlah' => 9,
      'stok_sebelum' => 12,
      'stok_sesudah' => 3,
      'tanggal' => '2026-12-04 10:20:00',
      'keterangan' => 'Permintaan map plastik untuk dokumen',
      'user' => 'Staff Gudang',
    ),
    16 => 
    array (
      'id' => 't17',
      'no_transaksi' => 'TRX-20261204-003',
      'tipe' => 'keluar',
      'barang_id' => 'b12',
      'jumlah' => 4,
      'stok_sebelum' => 8,
      'stok_sesudah' => 4,
      'tanggal' => '2026-12-04 13:50:00',
      'keterangan' => 'Pengadaan kursi ergonomis ruang direksi',
      'user' => 'Staff Gudang',
    ),
    17 => 
    array (
      'id' => 't18',
      'no_transaksi' => 'TRX-20261205-001',
      'tipe' => 'masuk',
      'barang_id' => 'b8',
      'jumlah' => 4,
      'stok_sebelum' => 2,
      'stok_sesudah' => 6,
      'tanggal' => '2026-12-05 08:10:00',
      'keterangan' => 'Restock router Mikrotik',
      'user' => 'Administrator',
    ),
    18 => 
    array (
      'id' => 't19',
      'no_transaksi' => 'TRX-20261205-002',
      'tipe' => 'keluar',
      'barang_id' => 'b17',
      'jumlah' => 2,
      'stok_sebelum' => 3,
      'stok_sesudah' => 1,
      'tanggal' => '2026-12-05 09:30:00',
      'keterangan' => 'Pengadaan printer untuk front office',
      'user' => 'Staff Gudang',
    ),
    19 => 
    array (
      'id' => 't20',
      'no_transaksi' => 'TRX-20261205-003',
      'tipe' => 'masuk',
      'barang_id' => 'b18',
      'jumlah' => 6,
      'stok_sebelum' => 5,
      'stok_sesudah' => 11,
      'tanggal' => '2026-12-05 10:45:00',
      'keterangan' => 'Pembelian stabilizer listrik',
      'user' => 'Staff Gudang',
    ),
    20 => 
    array (
      'id' => 't21',
      'no_transaksi' => 'TRX-20261205-004',
      'tipe' => 'keluar',
      'barang_id' => 'b3',
      'jumlah' => 10,
      'stok_sebelum' => 44,
      'stok_sesudah' => 34,
      'tanggal' => '2026-12-05 13:15:00',
      'keterangan' => 'Distribusi keyboard ke ruang kerja baru',
      'user' => 'Staff Gudang',
    ),
  ),
  'users' => 
  array (
    0 => 
    array (
      'id' => 'u1',
      'nama' => 'Administrator',
      'username' => 'admin',
      'email' => 'admin@nusantarajaya.co.id',
      'password' => '$2y$10$ie5zBB0drTScnTsJzxNDfO2MeScvgAlkP8N4vprwxExXKPNOITLce',
      'role' => 'Administrator',
      'status' => 'Aktif',
    ),
    1 => 
    array (
      'id' => 'u2',
      'nama' => 'Staff Gudang',
      'username' => 'staff',
      'email' => 'staff@nusantarajaya.co.id',
      'password' => '$2y$10$JOW.z34KGWIs2bNtXnRbWe94ivw3LXc5XpLJqCpF1bFgtzqJTq3NW',
      'role' => 'Staff',
      'status' => 'Aktif',
    ),
    2 => 
    array (
      'id' => 'u3',
      'nama' => 'Manager Operasional',
      'username' => 'manager',
      'email' => 'manager@nusantarajaya.co.id',
      'password' => '$2y$10$w3HL6g6bANVWnVZKt5kIB.gzYNZH2HBNuqoyXzSkE5me7UA9htb86',
      'role' => 'Manager',
      'status' => 'Aktif',
    ),
  ),
  'pengaturan' => 
  array (
    'nama_instansi' => 'PT Nusantara Jaya',
    'nama_sistem' => 'Sistem Informasi Manajemen Inventaris',
    'alamat' => 'Jl. Merdeka No. 123, Jakarta Pusat',
    'telepon' => '(021) 555-0123',
    'email' => 'admin@nusantarajaya.co.id',
    'mata_uang' => 'Rp',
    'stok_minimum_default' => 5,
    'footer' => '© 2026 PT Nusantara Jaya. Seluruh hak cipta dilindungi.',
  ),
);
