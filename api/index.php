<?php
/**
 * Sistem Informasi Manajemen Inventaris Barang
 * REST-like JSON API (single endpoint router)
 *
 * Semua komunikasi data dilakukan secara asynchronous melalui AJAX (fetch)
 * dan pertukaran datanya menggunakan format JSON.
 */

declare(strict_types=1);

date_default_timezone_set('Asia/Jakarta');

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/* ------------------------------------------------------------------ */
/* Penyimpanan data                                                   */
/* ------------------------------------------------------------------ */

/*
 * Serverless (Vercel) hanya menyediakan filesystem read-only kecuali
 * direktori temporer, sehingga data disimpan di /tmp dan diisi dari seed
 * bawaan (api/_seed.php). Di lokal, data tetap ditulis ke folder data/.
 * SIM_DATA_DIR dapat diisi bila ingin memakai storage persisten.
 */
$__seedPath = __DIR__ . '/_seed.php';
$GLOBALS['SEED_DATA'] = is_file($__seedPath) ? (require $__seedPath) : [];

function is_serverless(): bool
{
    return getenv('VERCEL') !== false
        || isset($_SERVER['VERCEL'])
        || getenv('AWS_LAMBDA_FUNCTION_NAME') !== false;
}

function data_dir(): string
{
    static $dir = null;
    if ($dir !== null) {
        return $dir;
    }

    $env = getenv('SIM_DATA_DIR');
    if ($env === false || $env === '') {
        $env = (string) ($_SERVER['SIM_DATA_DIR'] ?? '');
    }

    if ($env !== '') {
        $dir = rtrim($env, '/\\') . DIRECTORY_SEPARATOR;
    } else {
        $local = __DIR__ . '/../data/';
        $useLocal = !is_serverless();
        if ($useLocal) {
            if (!is_dir($local)) {
                @mkdir($local, 0775, true);
            }
            $useLocal = is_dir($local) && is_writable($local);
        }
        $dir = $useLocal
            ? $local
            : rtrim(sys_get_temp_dir(), '/\\') . DIRECTORY_SEPARATOR . 'sim-inventaris-data' . DIRECTORY_SEPARATOR;
    }

    if (!is_dir($dir)) {
        @mkdir($dir, 0775, true);
    }
    return $dir;
}

function seed_data(string $name): ?array
{
    $seed = $GLOBALS['SEED_DATA'] ?? [];
    return isset($seed[$name]) && is_array($seed[$name]) ? $seed[$name] : null;
}

/* ------------------------------------------------------------------ */
/* Utility                                                            */
/* ------------------------------------------------------------------ */

function respond($data, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    exit;
}

function fail(string $message, int $code = 400, array $extra = []): void
{
    respond(array_merge(['success' => false, 'message' => $message], $extra), $code);
}

function read_json(string $name, $default = [])
{
    $path = data_dir() . $name . '.json';
    if (is_file($path)) {
        $raw = file_get_contents($path);
        if ($raw !== false && trim($raw) !== '') {
            $decoded = json_decode($raw, true);
            if ($decoded !== null) {
                return $decoded;
            }
        }
    }
    $seed = seed_data($name);
    return $seed !== null ? $seed : $default;
}

function write_json(string $name, $data): void
{
    $dir = data_dir();
    if (!is_dir($dir)) {
        @mkdir($dir, 0775, true);
    }
    $path = $dir . $name . '.json';
    $tmp  = $path . '.tmp';
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    if ($json === false) {
        fail('Gagal mengubah data ke format JSON.', 500);
    }
    if (file_put_contents($tmp, $json, LOCK_EX) === false) {
        fail('Gagal menyimpan data. Periksa izin folder data.', 500);
    }
    if (!rename($tmp, $path)) {
        @unlink($tmp);
        fail('Gagal menyimpan data.', 500);
    }
}

function body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function uid(string $prefix): string
{
    return $prefix . bin2hex(random_bytes(4));
}

function now(): string
{
    return date('Y-m-d H:i:s');
}

function normalize_datetime(string $value): string
{
    $value = trim($value);
    if ($value === '') {
        return now();
    }
    $value = str_replace('T', ' ', $value);
    $ts = strtotime($value);
    return $ts === false ? now() : date('Y-m-d H:i:s', $ts);
}

function next_code(string $prefix, array $rows): string
{
    $max = 0;
    foreach ($rows as $row) {
        if (isset($row['kode']) && preg_match('/^' . preg_quote($prefix, '/') . '-(\d+)$/', (string) $row['kode'], $m)) {
            $max = max($max, (int) $m[1]);
        }
    }
    return sprintf('%s-%03d', $prefix, $max + 1);
}

function exists_id(array $rows, string $id): bool
{
    foreach ($rows as $row) {
        if (($row['id'] ?? null) === $id) {
            return true;
        }
    }
    return false;
}

function find_row(array $rows, string $id): ?array
{
    foreach ($rows as $row) {
        if (($row['id'] ?? null) === $id) {
            return $row;
        }
    }
    return null;
}

/* ------------------------------------------------------------------ */
/* Autentikasi: cookie bertanda tangan (stateless, cocok serverless)  */
/* ------------------------------------------------------------------ */

function app_secret(): string
{
    $secret = getenv('APP_SECRET');
    if ($secret === false || $secret === '') {
        $secret = (string) ($_SERVER['APP_SECRET'] ?? '');
    }
    if ($secret === '') {
        $secret = 'sim-inventaris-demo-7f3c9a1e5b2d4c6f8a0e';
    }
    return $secret;
}

function b64url_encode(string $value): string
{
    return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
}

function b64url_decode(string $value): string
{
    $pad = strlen($value) % 4;
    if ($pad > 0) {
        $value .= str_repeat('=', 4 - $pad);
    }
    $decoded = base64_decode(strtr($value, '-_', '+/'), true);
    return $decoded === false ? '' : $decoded;
}

function auth_cookie_name(): string
{
    return 'sim_auth';
}

function cookie_options(int $expires): array
{
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    return [
        'expires'  => $expires,
        'path'     => '/',
        'secure'   => $https,
        'httponly' => true,
        'samesite' => 'Lax',
    ];
}

function set_auth_cookie(array $user): void
{
    $expires = time() + 60 * 60 * 8;
    $payload = b64url_encode(json_encode(['u' => $user, 'exp' => $expires], JSON_UNESCAPED_UNICODE));
    $sig = b64url_encode(hash_hmac('sha256', $payload, app_secret(), true));
    setcookie(auth_cookie_name(), $payload . '.' . $sig, cookie_options($expires));
}

function clear_auth_cookie(): void
{
    setcookie(auth_cookie_name(), '', cookie_options(time() - 3600));
}

function current_user(): ?array
{
    $raw = (string) ($_COOKIE[auth_cookie_name()] ?? '');
    if ($raw === '' || strpos($raw, '.') === false) {
        return null;
    }
    [$payload, $sig] = explode('.', $raw, 2);
    $expected = b64url_encode(hash_hmac('sha256', $payload, app_secret(), true));
    if (!hash_equals($expected, $sig)) {
        return null;
    }
    $data = json_decode(b64url_decode($payload), true);
    if (!is_array($data) || empty($data['u']) || (int) ($data['exp'] ?? 0) < time()) {
        return null;
    }
    return is_array($data['u']) ? $data['u'] : null;
}

function require_auth(): void
{
    if (!current_user()) {
        fail('Sesi login telah berakhir. Silakan login kembali.', 401);
    }
}

function status_stok(int $stok, int $minimum): string
{
    if ($stok <= 0) {
        return 'Habis';
    }
    if ($stok <= $minimum) {
        return 'Menipis';
    }
    return 'Aman';
}

/* ------------------------------------------------------------------ */
/* Enrichment helpers                                                 */
/* ------------------------------------------------------------------ */

function maps_by_id(array $rows): array
{
    $map = [];
    foreach ($rows as $row) {
        $map[$row['id']] = $row;
    }
    return $map;
}

function enrich_barang(array $barang, array $kategoriMap, array $supplierMap, array $lokasiMap): array
{
    $stok = (int) ($barang['stok'] ?? 0);
    $minimum = (int) ($barang['stok_minimum'] ?? 0);
    $harga = (float) ($barang['harga'] ?? 0);
    $barang['harga'] = $harga;
    $barang['stok'] = $stok;
    $barang['stok_minimum'] = $minimum;
    $barang['nilai'] = $stok * $harga;
    $barang['kategori_nama'] = $kategoriMap[$barang['kategori_id'] ?? '']['nama'] ?? '-';
    $barang['supplier_nama'] = $supplierMap[$barang['supplier_id'] ?? '']['nama'] ?? '-';
    $barang['lokasi_nama'] = $lokasiMap[$barang['lokasi_id'] ?? '']['nama'] ?? '-';
    $barang['status'] = status_stok($stok, $minimum);
    return $barang;
}

function enrich_transaksi(array $trx, array $barangMap): array
{
    $b = $barangMap[$trx['barang_id'] ?? ''] ?? null;
    $trx['barang_nama'] = $b['nama'] ?? '(Barang dihapus)';
    $trx['barang_kode'] = $b['kode'] ?? '-';
    $trx['satuan'] = $b['satuan'] ?? '';
    return $trx;
}

/* ------------------------------------------------------------------ */
/* Routing                                                            */
/* ------------------------------------------------------------------ */

$action = isset($_GET['action']) ? (string) $_GET['action'] : '';

/* -------------------- Public: authentication ---------------------- */

if ($action === 'login') {
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
        fail('Metode tidak diizinkan.', 405);
    }
    $data = body();
    $username = strtolower(trim((string) ($data['username'] ?? '')));
    $password = (string) ($data['password'] ?? '');

    $errors = [];
    if ($username === '') {
        $errors['username'] = 'Username wajib diisi.';
    }
    if ($password === '') {
        $errors['password'] = 'Password wajib diisi.';
    }
    if ($errors) {
        fail('Username dan password wajib diisi.', 422, ['errors' => $errors]);
    }

    $users = read_json('users');
    $found = null;
    foreach ($users as $user) {
        if (strtolower((string) ($user['username'] ?? '')) === $username) {
            $found = $user;
            break;
        }
    }

    if ($found === null || !password_verify($password, (string) ($found['password'] ?? ''))) {
        fail('Username atau password salah.', 401);
    }
    if (($found['status'] ?? 'Aktif') !== 'Aktif') {
        fail('Akun Anda sedang tidak aktif. Hubungi administrator.', 403);
    }

    $user = [
        'id'       => $found['id'],
        'nama'     => $found['nama'],
        'username' => $found['username'],
        'email'    => $found['email'] ?? '',
        'role'     => $found['role'] ?? 'Staff',
    ];
    set_auth_cookie($user);

    respond([
        'success' => true,
        'message' => 'Login berhasil. Selamat datang, ' . $found['nama'] . '!',
        'user'    => $user,
    ]);
}

if ($action === 'logout') {
    clear_auth_cookie();
    respond(['success' => true, 'message' => 'Anda telah keluar dari sistem.']);
}

if ($action === 'me') {
    $user = current_user();
    respond([
        'success'       => true,
        'authenticated' => $user !== null,
        'user'          => $user,
    ]);
}

/* -------------------- Protected endpoints ------------------------- */

require_auth();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

switch ($action) {

    /* ---------------- LIST ---------------- */
    case 'list': {
        $entity = (string) ($_GET['entity'] ?? '');

        switch ($entity) {
            case 'barang': {
                $kategoriMap = maps_by_id(read_json('kategori'));
                $supplierMap = maps_by_id(read_json('supplier'));
                $lokasiMap   = maps_by_id(read_json('lokasi'));
                $rows = array_map(
                    fn($b) => enrich_barang($b, $kategoriMap, $supplierMap, $lokasiMap),
                    read_json('barang')
                );
                respond(['success' => true, 'data' => array_values($rows)]);
            }

            case 'kategori':
                respond(['success' => true, 'data' => array_values(read_json('kategori'))]);

            case 'supplier':
                respond(['success' => true, 'data' => array_values(read_json('supplier'))]);

            case 'lokasi':
                respond(['success' => true, 'data' => array_values(read_json('lokasi'))]);

            case 'users': {
                $rows = array_map(function ($u) {
                    unset($u['password']);
                    return $u;
                }, read_json('users'));
                respond(['success' => true, 'data' => array_values($rows)]);
            }

            default:
                fail('Entitas tidak dikenal.', 404);
        }
    }

    /* ---------------- SAVE (create / update) ---------------- */
    case 'save': {
        if ($method !== 'POST') {
            fail('Metode tidak diizinkan.', 405);
        }
        $entity = (string) ($_GET['entity'] ?? '');
        $input  = body();
        $id     = trim((string) ($input['id'] ?? ''));
        $isUpdate = $id !== '';

        switch ($entity) {

            /* ---------- BARANG ---------- */
            case 'barang': {
                $rows     = read_json('barang');
                $kategori = read_json('kategori');
                $supplier = read_json('supplier');
                $lokasi   = read_json('lokasi');

                $kode         = trim((string) ($input['kode'] ?? ''));
                $nama         = trim((string) ($input['nama'] ?? ''));
                $kategori_id  = trim((string) ($input['kategori_id'] ?? ''));
                $supplier_id  = trim((string) ($input['supplier_id'] ?? ''));
                $lokasi_id    = trim((string) ($input['lokasi_id'] ?? ''));
                $satuan       = trim((string) ($input['satuan'] ?? '')) ?: 'Unit';
                $harga        = (float) ($input['harga'] ?? 0);
                $stok         = (int) ($input['stok'] ?? 0);
                $stok_minimum = (int) ($input['stok_minimum'] ?? 0);
                $deskripsi    = trim((string) ($input['deskripsi'] ?? ''));

                if (!$isUpdate && $kode === '') {
                    $kode = next_code('BRG', $rows);
                }

                $errors = [];
                if ($nama === '') {
                    $errors['nama'] = 'Nama barang wajib diisi.';
                }
                foreach ($rows as $r) {
                    if ((string) ($r['kode'] ?? '') === $kode && ($r['id'] ?? '') !== $id) {
                        $errors['kode'] = 'Kode barang sudah digunakan.';
                        break;
                    }
                }
                if (!exists_id($kategori, $kategori_id)) {
                    $errors['kategori_id'] = 'Kategori wajib dipilih.';
                }
                if (!exists_id($supplier, $supplier_id)) {
                    $errors['supplier_id'] = 'Supplier wajib dipilih.';
                }
                if (!exists_id($lokasi, $lokasi_id)) {
                    $errors['lokasi_id'] = 'Lokasi wajib dipilih.';
                }
                if ($harga < 0) {
                    $errors['harga'] = 'Harga tidak boleh negatif.';
                }
                if ($stok < 0) {
                    $errors['stok'] = 'Stok tidak boleh negatif.';
                }
                if ($stok_minimum < 0) {
                    $errors['stok_minimum'] = 'Stok minimum tidak boleh negatif.';
                }
                if ($errors) {
                    fail('Data belum lengkap atau tidak valid.', 422, ['errors' => $errors]);
                }

                $record = [
                    'kode'         => $kode,
                    'nama'         => $nama,
                    'kategori_id'  => $kategori_id,
                    'supplier_id'  => $supplier_id,
                    'lokasi_id'    => $lokasi_id,
                    'satuan'       => $satuan,
                    'harga'        => $harga,
                    'stok'         => $stok,
                    'stok_minimum' => $stok_minimum,
                    'deskripsi'    => $deskripsi,
                ];

                if ($isUpdate) {
                    $found = false;
                    foreach ($rows as &$r) {
                        if (($r['id'] ?? '') === $id) {
                            $r = array_merge($r, $record);
                            $found = true;
                            $saved = $r;
                            break;
                        }
                    }
                    unset($r);
                    if (!$found) {
                        fail('Data barang tidak ditemukan.', 404);
                    }
                } else {
                    $record['id'] = uid('b');
                    $rows[] = $record;
                    $saved = $record;
                }

                write_json('barang', array_values($rows));
                respond([
                    'success' => true,
                    'message' => $isUpdate ? 'Data barang berhasil diperbarui.' : 'Data barang berhasil ditambahkan.',
                    'data'    => $saved,
                ]);
            }

            /* ---------- KATEGORI ---------- */
            case 'kategori': {
                $rows = read_json('kategori');
                $kode = trim((string) ($input['kode'] ?? ''));
                $nama = trim((string) ($input['nama'] ?? ''));
                $deskripsi = trim((string) ($input['deskripsi'] ?? ''));

                if (!$isUpdate && $kode === '') {
                    $kode = next_code('KTG', $rows);
                }

                $errors = [];
                if ($nama === '') {
                    $errors['nama'] = 'Nama kategori wajib diisi.';
                }
                foreach ($rows as $r) {
                    if ((string) ($r['kode'] ?? '') === $kode && ($r['id'] ?? '') !== $id) {
                        $errors['kode'] = 'Kode kategori sudah digunakan.';
                        break;
                    }
                }
                if ($errors) {
                    fail('Data belum lengkap atau tidak valid.', 422, ['errors' => $errors]);
                }

                $record = ['kode' => $kode, 'nama' => $nama, 'deskripsi' => $deskripsi];

                if ($isUpdate) {
                    $found = false;
                    foreach ($rows as &$r) {
                        if (($r['id'] ?? '') === $id) {
                            $r = array_merge($r, $record);
                            $found = true;
                            $saved = $r;
                            break;
                        }
                    }
                    unset($r);
                    if (!$found) {
                        fail('Kategori tidak ditemukan.', 404);
                    }
                } else {
                    $record['id'] = uid('k');
                    $rows[] = $record;
                    $saved = $record;
                }

                write_json('kategori', array_values($rows));
                respond([
                    'success' => true,
                    'message' => $isUpdate ? 'Kategori berhasil diperbarui.' : 'Kategori berhasil ditambahkan.',
                    'data'    => $saved,
                ]);
            }

            /* ---------- SUPPLIER ---------- */
            case 'supplier': {
                $rows = read_json('supplier');
                $kode = trim((string) ($input['kode'] ?? ''));
                $nama = trim((string) ($input['nama'] ?? ''));
                $kontak = trim((string) ($input['kontak'] ?? ''));
                $telepon = trim((string) ($input['telepon'] ?? ''));
                $email = trim((string) ($input['email'] ?? ''));
                $alamat = trim((string) ($input['alamat'] ?? ''));
                $status = trim((string) ($input['status'] ?? 'Aktif'));

                if (!$isUpdate && $kode === '') {
                    $kode = next_code('SUP', $rows);
                }
                if (!in_array($status, ['Aktif', 'Nonaktif'], true)) {
                    $status = 'Aktif';
                }

                $errors = [];
                if ($nama === '') {
                    $errors['nama'] = 'Nama supplier wajib diisi.';
                }
                foreach ($rows as $r) {
                    if ((string) ($r['kode'] ?? '') === $kode && ($r['id'] ?? '') !== $id) {
                        $errors['kode'] = 'Kode supplier sudah digunakan.';
                        break;
                    }
                }
                if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    $errors['email'] = 'Format email tidak valid.';
                }
                if ($errors) {
                    fail('Data belum lengkap atau tidak valid.', 422, ['errors' => $errors]);
                }

                $record = [
                    'kode' => $kode, 'nama' => $nama, 'kontak' => $kontak,
                    'telepon' => $telepon, 'email' => $email, 'alamat' => $alamat, 'status' => $status,
                ];

                if ($isUpdate) {
                    $found = false;
                    foreach ($rows as &$r) {
                        if (($r['id'] ?? '') === $id) {
                            $r = array_merge($r, $record);
                            $found = true;
                            $saved = $r;
                            break;
                        }
                    }
                    unset($r);
                    if (!$found) {
                        fail('Supplier tidak ditemukan.', 404);
                    }
                } else {
                    $record['id'] = uid('s');
                    $rows[] = $record;
                    $saved = $record;
                }

                write_json('supplier', array_values($rows));
                respond([
                    'success' => true,
                    'message' => $isUpdate ? 'Data supplier berhasil diperbarui.' : 'Supplier berhasil ditambahkan.',
                    'data'    => $saved,
                ]);
            }

            /* ---------- LOKASI ---------- */
            case 'lokasi': {
                $rows = read_json('lokasi');
                $kode = trim((string) ($input['kode'] ?? ''));
                $nama = trim((string) ($input['nama'] ?? ''));
                $alamat = trim((string) ($input['alamat'] ?? ''));
                $kapasitas = (int) ($input['kapasitas'] ?? 0);
                $keterangan = trim((string) ($input['keterangan'] ?? ''));

                if (!$isUpdate && $kode === '') {
                    $kode = next_code('GDG', $rows);
                }

                $errors = [];
                if ($nama === '') {
                    $errors['nama'] = 'Nama lokasi wajib diisi.';
                }
                foreach ($rows as $r) {
                    if ((string) ($r['kode'] ?? '') === $kode && ($r['id'] ?? '') !== $id) {
                        $errors['kode'] = 'Kode lokasi sudah digunakan.';
                        break;
                    }
                }
                if ($kapasitas < 0) {
                    $errors['kapasitas'] = 'Kapasitas tidak boleh negatif.';
                }
                if ($errors) {
                    fail('Data belum lengkap atau tidak valid.', 422, ['errors' => $errors]);
                }

                $record = [
                    'kode' => $kode, 'nama' => $nama, 'alamat' => $alamat,
                    'kapasitas' => $kapasitas, 'keterangan' => $keterangan,
                ];

                if ($isUpdate) {
                    $found = false;
                    foreach ($rows as &$r) {
                        if (($r['id'] ?? '') === $id) {
                            $r = array_merge($r, $record);
                            $found = true;
                            $saved = $r;
                            break;
                        }
                    }
                    unset($r);
                    if (!$found) {
                        fail('Lokasi tidak ditemukan.', 404);
                    }
                } else {
                    $record['id'] = uid('l');
                    $rows[] = $record;
                    $saved = $record;
                }

                write_json('lokasi', array_values($rows));
                respond([
                    'success' => true,
                    'message' => $isUpdate ? 'Lokasi berhasil diperbarui.' : 'Lokasi berhasil ditambahkan.',
                    'data'    => $saved,
                ]);
            }

            /* ---------- USERS ---------- */
            case 'users': {
                $rows = read_json('users');
                $nama = trim((string) ($input['nama'] ?? ''));
                $username = strtolower(trim((string) ($input['username'] ?? '')));
                $email = trim((string) ($input['email'] ?? ''));
                $role = trim((string) ($input['role'] ?? 'Staff'));
                $status = trim((string) ($input['status'] ?? 'Aktif'));
                $password = (string) ($input['password'] ?? '');

                if (!in_array($role, ['Administrator', 'Manager', 'Staff'], true)) {
                    $role = 'Staff';
                }
                if (!in_array($status, ['Aktif', 'Nonaktif'], true)) {
                    $status = 'Aktif';
                }

                $errors = [];
                if ($nama === '') {
                    $errors['nama'] = 'Nama lengkap wajib diisi.';
                }
                if ($username === '') {
                    $errors['username'] = 'Username wajib diisi.';
                } elseif (!preg_match('/^[a-z0-9_.]{3,30}$/', $username)) {
                    $errors['username'] = 'Username 3-30 karakter (huruf, angka, titik, underscore).';
                }
                foreach ($rows as $r) {
                    if (strtolower((string) ($r['username'] ?? '')) === $username && ($r['id'] ?? '') !== $id) {
                        $errors['username'] = 'Username sudah digunakan.';
                        break;
                    }
                }
                if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
                    $errors['email'] = 'Format email tidak valid.';
                }
                if (!$isUpdate && $password === '') {
                    $errors['password'] = 'Password wajib diisi untuk akun baru.';
                }
                if ($password !== '' && strlen($password) < 6) {
                    $errors['password'] = 'Password minimal 6 karakter.';
                }
                if ($errors) {
                    fail('Data belum lengkap atau tidak valid.', 422, ['errors' => $errors]);
                }

                $record = [
                    'nama' => $nama, 'username' => $username, 'email' => $email,
                    'role' => $role, 'status' => $status,
                ];

                if ($isUpdate) {
                    $found = false;
                    foreach ($rows as &$r) {
                        if (($r['id'] ?? '') === $id) {
                            $r = array_merge($r, $record);
                            if ($password !== '') {
                                $r['password'] = password_hash($password, PASSWORD_DEFAULT);
                            }
                            $found = true;
                            $saved = $r;
                            break;
                        }
                    }
                    unset($r);
                    if (!$found) {
                        fail('Pengguna tidak ditemukan.', 404);
                    }
                } else {
                    $record['id'] = uid('u');
                    $record['password'] = password_hash($password, PASSWORD_DEFAULT);
                    $rows[] = $record;
                    $saved = $record;
                }

                write_json('users', array_values($rows));
                unset($saved['password']);
                respond([
                    'success' => true,
                    'message' => $isUpdate ? 'Data pengguna berhasil diperbarui.' : 'Pengguna berhasil ditambahkan.',
                    'data'    => $saved,
                ]);
            }

            default:
                fail('Entitas tidak dikenal.', 404);
        }
    }

    /* ---------------- DELETE ---------------- */
    case 'delete': {
        if ($method !== 'POST') {
            fail('Metode tidak diizinkan.', 405);
        }
        $entity = (string) ($_GET['entity'] ?? '');
        $input  = body();
        $id     = trim((string) ($input['id'] ?? ''));
        if ($id === '') {
            fail('ID data wajib dikirim.', 422);
        }

        $rows = read_json($entity);
        if (!in_array($entity, ['barang', 'kategori', 'supplier', 'lokasi', 'users'], true)) {
            fail('Entitas tidak dikenal.', 404);
        }

        $target = find_row($rows, $id);
        if ($target === null) {
            fail('Data tidak ditemukan.', 404);
        }

        // Validasi relasi & keamanan akun
        if ($entity === 'kategori' || $entity === 'supplier' || $entity === 'lokasi') {
            $field = $entity === 'kategori' ? 'kategori_id' : ($entity === 'supplier' ? 'supplier_id' : 'lokasi_id');
            $dipakai = 0;
            foreach (read_json('barang') as $b) {
                if (($b[$field] ?? '') === $id) {
                    $dipakai++;
                }
            }
            if ($dipakai > 0) {
                fail('Data tidak dapat dihapus karena masih digunakan oleh ' . $dipakai . ' barang.', 409);
            }
        }

        if ($entity === 'users') {
            $me = current_user();
            if (($me['id'] ?? '') === $id) {
                fail('Anda tidak dapat menghapus akun yang sedang digunakan.', 409);
            }
            $adminCount = 0;
            foreach ($rows as $r) {
                if (($r['role'] ?? '') === 'Administrator' && ($r['status'] ?? '') === 'Aktif') {
                    $adminCount++;
                }
            }
            if (($target['role'] ?? '') === 'Administrator' && ($target['status'] ?? '') === 'Aktif' && $adminCount <= 1) {
                fail('Minimal harus ada satu akun Administrator aktif.', 409);
            }
        }

        $filtered = array_values(array_filter($rows, fn($r) => ($r['id'] ?? '') !== $id));
        write_json($entity, $filtered);

        respond(['success' => true, 'message' => 'Data berhasil dihapus.']);
    }

    /* ---------------- TRANSAKSI (barang masuk / keluar) ---------------- */
    case 'transaksi_save': {
        if ($method !== 'POST') {
            fail('Metode tidak diizinkan.', 405);
        }
        $input = body();
        $tipe = trim((string) ($input['tipe'] ?? ''));
        $barang_id = trim((string) ($input['barang_id'] ?? ''));
        $jumlah = (int) ($input['jumlah'] ?? 0);
        $tanggal = normalize_datetime((string) ($input['tanggal'] ?? ''));
        $keterangan = trim((string) ($input['keterangan'] ?? ''));

        $errors = [];
        if (!in_array($tipe, ['masuk', 'keluar'], true)) {
            $errors['tipe'] = 'Jenis transaksi tidak valid.';
        }
        $barangList = read_json('barang');
        $barang = find_row($barangList, $barang_id);
        if ($barang === null) {
            $errors['barang_id'] = 'Barang wajib dipilih.';
        }
        if ($jumlah <= 0) {
            $errors['jumlah'] = 'Jumlah harus lebih dari 0.';
        }
        if ($barang !== null && $tipe === 'keluar' && $jumlah > (int) ($barang['stok'] ?? 0)) {
            $errors['jumlah'] = 'Stok tidak mencukupi. Stok tersedia: ' . (int) ($barang['stok'] ?? 0) . '.';
        }
        if ($errors) {
            fail('Transaksi tidak valid.', 422, ['errors' => $errors]);
        }

        $stokSebelum = (int) $barang['stok'];
        $stokSesudah = $tipe === 'masuk' ? $stokSebelum + $jumlah : $stokSebelum - $jumlah;

        // Update stok barang
        foreach ($barangList as &$b) {
            if (($b['id'] ?? '') === $barang_id) {
                $b['stok'] = $stokSesudah;
                break;
            }
        }
        unset($b);
        write_json('barang', array_values($barangList));

        $trxRows = read_json('transaksi');
        $trx = [
            'id'            => uid('t'),
            'no_transaksi'  => 'TRX-' . date('Ymd', strtotime($tanggal)) . '-' . str_pad((string) (count($trxRows) + 1), 3, '0', STR_PAD_LEFT),
            'tipe'          => $tipe,
            'barang_id'     => $barang_id,
            'jumlah'        => $jumlah,
            'stok_sebelum'  => $stokSebelum,
            'stok_sesudah'  => $stokSesudah,
            'tanggal'       => $tanggal,
            'keterangan'    => $keterangan,
            'user'          => current_user()['nama'] ?? 'Sistem',
        ];
        $trxRows[] = $trx;
        write_json('transaksi', array_values($trxRows));

        respond([
            'success' => true,
            'message' => 'Transaksi barang ' . $tipe . ' berhasil dicatat. Stok ' . $barang['nama'] . ' kini ' . $stokSesudah . '.',
            'data'    => $trx,
        ]);
    }

    /* ---------------- PENYESUAIAN STOK ---------------- */
    case 'penyesuaian_save': {
        if ($method !== 'POST') {
            fail('Metode tidak diizinkan.', 405);
        }
        $input = body();
        $barang_id = trim((string) ($input['barang_id'] ?? ''));
        $stokBaru = (int) ($input['stok_baru'] ?? -1);
        $keterangan = trim((string) ($input['keterangan'] ?? ''));

        $barangList = read_json('barang');
        $barang = find_row($barangList, $barang_id);

        $errors = [];
        if ($barang === null) {
            $errors['barang_id'] = 'Barang wajib dipilih.';
        }
        if ($stokBaru < 0) {
            $errors['stok_baru'] = 'Stok baru tidak boleh negatif.';
        }
        if ($keterangan === '') {
            $errors['keterangan'] = 'Alasan penyesuaian wajib diisi.';
        }
        if ($errors) {
            fail('Data penyesuaian tidak valid.', 422, ['errors' => $errors]);
        }

        $stokSebelum = (int) $barang['stok'];
        if ($stokBaru === $stokSebelum) {
            fail('Stok baru sama dengan stok saat ini. Tidak ada perubahan.', 422, [
                'errors' => ['stok_baru' => 'Stok baru sama dengan stok saat ini.'],
            ]);
        }
        $selisih = $stokBaru - $stokSebelum;

        foreach ($barangList as &$b) {
            if (($b['id'] ?? '') === $barang_id) {
                $b['stok'] = $stokBaru;
                break;
            }
        }
        unset($b);
        write_json('barang', array_values($barangList));

        $trxRows = read_json('transaksi');
        $trx = [
            'id'            => uid('t'),
            'no_transaksi'  => 'ADJ-' . date('Ymd') . '-' . str_pad((string) (count($trxRows) + 1), 3, '0', STR_PAD_LEFT),
            'tipe'          => 'penyesuaian',
            'barang_id'     => $barang_id,
            'jumlah'        => $selisih,
            'stok_sebelum'  => $stokSebelum,
            'stok_sesudah'  => $stokBaru,
            'tanggal'       => now(),
            'keterangan'    => $keterangan,
            'user'          => current_user()['nama'] ?? 'Sistem',
        ];
        $trxRows[] = $trx;
        write_json('transaksi', array_values($trxRows));

        respond([
            'success' => true,
            'message' => 'Penyesuaian stok berhasil. Stok ' . $barang['nama'] . ' menjadi ' . $stokBaru . '.',
            'data'    => $trx,
        ]);
    }

    /* ---------------- STOCK OPNAME ---------------- */
    case 'opname_save': {
        if ($method !== 'POST') {
            fail('Metode tidak diizinkan.', 405);
        }
        $input = body();
        $items = $input['items'] ?? [];
        $keterangan = trim((string) ($input['keterangan'] ?? '')) ?: 'Stock opname';

        if (!is_array($items) || count($items) === 0) {
            fail('Tidak ada item yang diperiksa.', 422);
        }

        $barangList = read_json('barang');
        $trxRows = read_json('transaksi');
        $adjusted = [];
        $checked = 0;

        foreach ($items as $item) {
            $bid = trim((string) ($item['barang_id'] ?? ''));
            if (!isset($item['stok_fisik']) || $item['stok_fisik'] === '') {
                continue;
            }
            $stokFisik = (int) $item['stok_fisik'];
            if ($stokFisik < 0) {
                continue;
            }
            $checked++;

            foreach ($barangList as &$b) {
                if (($b['id'] ?? '') === $bid) {
                    $stokSistem = (int) $b['stok'];
                    $selisih = $stokFisik - $stokSistem;
                    if ($selisih !== 0) {
                        $b['stok'] = $stokFisik;
                        $trxRows[] = [
                            'id'           => uid('t'),
                            'no_transaksi' => 'OPN-' . date('Ymd') . '-' . str_pad((string) (count($trxRows) + 1), 3, '0', STR_PAD_LEFT),
                            'tipe'         => 'penyesuaian',
                            'barang_id'    => $bid,
                            'jumlah'       => $selisih,
                            'stok_sebelum' => $stokSistem,
                            'stok_sesudah' => $stokFisik,
                            'tanggal'      => now(),
                            'keterangan'   => $keterangan,
                            'user'         => current_user()['nama'] ?? 'Sistem',
                        ];
                        $adjusted[] = [
                            'barang_id' => $bid,
                            'nama'      => $b['nama'],
                            'sistem'    => $stokSistem,
                            'fisik'     => $stokFisik,
                            'selisih'   => $selisih,
                        ];
                    }
                    break;
                }
            }
            unset($b);
        }

        write_json('barang', array_values($barangList));
        write_json('transaksi', array_values($trxRows));

        respond([
            'success'  => true,
            'message'  => 'Stock opname selesai. ' . $checked . ' barang diperiksa, ' . count($adjusted) . ' barang disesuaikan.',
            'checked'  => $checked,
            'adjusted' => $adjusted,
        ]);
    }

    /* ---------------- RIWAYAT TRANSAKSI ---------------- */
    case 'riwayat': {
        $barangMap = maps_by_id(read_json('barang'));
        $rows = array_map(fn($t) => enrich_transaksi($t, $barangMap), read_json('transaksi'));

        $tipe = trim((string) ($_GET['tipe'] ?? ''));
        $dari = trim((string) ($_GET['dari'] ?? ''));
        $sampai = trim((string) ($_GET['sampai'] ?? ''));
        $q = strtolower(trim((string) ($_GET['q'] ?? '')));

        $filtered = [];
        foreach ($rows as $r) {
            if ($tipe !== '' && $tipe !== 'semua' && ($r['tipe'] ?? '') !== $tipe) {
                continue;
            }
            $tanggal = substr((string) ($r['tanggal'] ?? ''), 0, 10);
            if ($dari !== '' && $tanggal < $dari) {
                continue;
            }
            if ($sampai !== '' && $tanggal > $sampai) {
                continue;
            }
            if ($q !== '') {
                $haystack = strtolower(($r['no_transaksi'] ?? '') . ' ' . ($r['barang_nama'] ?? '') . ' ' . ($r['keterangan'] ?? '') . ' ' . ($r['user'] ?? ''));
                if (strpos($haystack, $q) === false) {
                    continue;
                }
            }
            $filtered[] = $r;
        }

        usort($filtered, fn($a, $b) => strcmp((string) $b['tanggal'], (string) $a['tanggal']));

        respond(['success' => true, 'data' => array_values($filtered)]);
    }

    /* ---------------- DASHBOARD ---------------- */
    case 'dashboard': {
        $barangRaw = read_json('barang');
        $kategori = read_json('kategori');
        $supplier = read_json('supplier');
        $lokasi = read_json('lokasi');
        $transaksi = read_json('transaksi');

        $kategoriMap = maps_by_id($kategori);
        $supplierMap = maps_by_id($supplier);
        $lokasiMap = maps_by_id($lokasi);
        $barangMap = maps_by_id($barangRaw);

        $barang = array_map(fn($b) => enrich_barang($b, $kategoriMap, $supplierMap, $lokasiMap), $barangRaw);

        $totalStok = 0;
        $totalNilai = 0.0;
        $menipis = 0;
        $habis = 0;
        foreach ($barang as $b) {
            $totalStok += (int) $b['stok'];
            $totalNilai += (float) $b['nilai'];
            if ($b['status'] === 'Menipis') {
                $menipis++;
            } elseif ($b['status'] === 'Habis') {
                $habis++;
            }
        }

        // Tren 7 hari terakhir
        $labels = [];
        $masukData = [];
        $keluarData = [];
        for ($i = 6; $i >= 0; $i--) {
            $day = date('Y-m-d', strtotime('-' . $i . ' days'));
            $labels[] = date('d M', strtotime($day));
            $masuk = 0;
            $keluar = 0;
            foreach ($transaksi as $t) {
                if (substr((string) $t['tanggal'], 0, 10) !== $day) {
                    continue;
                }
                if (($t['tipe'] ?? '') === 'masuk') {
                    $masuk += (int) $t['jumlah'];
                } elseif (($t['tipe'] ?? '') === 'keluar') {
                    $keluar += abs((int) $t['jumlah']);
                }
            }
            $masukData[] = $masuk;
            $keluarData[] = $keluar;
        }

        // Distribusi stok per kategori
        $katLabels = [];
        $katStok = [];
        $katNilai = [];
        foreach ($kategori as $k) {
            $katLabels[] = $k['nama'];
            $s = 0;
            $n = 0.0;
            foreach ($barang as $b) {
                if (($b['kategori_id'] ?? '') === $k['id']) {
                    $s += (int) $b['stok'];
                    $n += (float) $b['nilai'];
                }
            }
            $katStok[] = $s;
            $katNilai[] = round($n, 2);
        }

        // Transaksi terbaru
        $sorted = $transaksi;
        usort($sorted, fn($a, $b) => strcmp((string) $b['tanggal'], (string) $a['tanggal']));
        $terbaru = array_map(
            fn($t) => enrich_transaksi($t, $barangMap),
            array_slice($sorted, 0, 6)
        );

        // Stok kritis
        $kritis = array_values(array_filter($barang, fn($b) => $b['status'] !== 'Aman'));
        usort($kritis, function ($a, $b) {
            $ra = (int) $a['stok_minimum'] > 0 ? (int) $a['stok'] / (int) $a['stok_minimum'] : (int) $a['stok'];
            $rb = (int) $b['stok_minimum'] > 0 ? (int) $b['stok'] / (int) $b['stok_minimum'] : (int) $b['stok'];
            return $ra <=> $rb;
        });

        $hariIni = date('Y-m-d');
        $trxHariIni = 0;
        foreach ($transaksi as $t) {
            if (substr((string) $t['tanggal'], 0, 10) === $hariIni) {
                $trxHariIni++;
            }
        }

        respond([
            'success' => true,
            'statistik' => [
                'total_barang'     => count($barang),
                'total_kategori'   => count($kategori),
                'total_supplier'   => count($supplier),
                'total_lokasi'     => count($lokasi),
                'total_stok'       => $totalStok,
                'total_nilai'      => round($totalNilai, 2),
                'stok_menipis'     => $menipis,
                'stok_habis'       => $habis,
                'transaksi_hari_ini' => $trxHariIni,
            ],
            'chart_kategori' => [
                'labels' => $katLabels,
                'stok'   => $katStok,
                'nilai'  => $katNilai,
            ],
            'chart_tren' => [
                'labels' => $labels,
                'masuk'  => $masukData,
                'keluar' => $keluarData,
            ],
            'transaksi_terbaru' => $terbaru,
            'stok_kritis'       => array_slice($kritis, 0, 6),
        ]);
    }

    /* ---------------- LAPORAN INVENTARIS ---------------- */
    case 'laporan': {
        $barangRaw = read_json('barang');
        $kategori = read_json('kategori');
        $supplier = read_json('supplier');
        $lokasi = read_json('lokasi');
        $transaksi = read_json('transaksi');

        $kategoriMap = maps_by_id($kategori);
        $supplierMap = maps_by_id($supplier);
        $lokasiMap = maps_by_id($lokasi);

        $dari = trim((string) ($_GET['dari'] ?? ''));
        $sampai = trim((string) ($_GET['sampai'] ?? ''));
        $kategoriId = trim((string) ($_GET['kategori_id'] ?? ''));

        $rows = [];
        $totalNilai = 0.0;
        $totalStok = 0;
        $totalMasuk = 0;
        $totalKeluar = 0;

        foreach ($barangRaw as $b) {
            if ($kategoriId !== '' && ($b['kategori_id'] ?? '') !== $kategoriId) {
                continue;
            }
            $enriched = enrich_barang($b, $kategoriMap, $supplierMap, $lokasiMap);

            $masuk = 0;
            $keluar = 0;
            foreach ($transaksi as $t) {
                if (($t['barang_id'] ?? '') !== $b['id']) {
                    continue;
                }
                $tanggal = substr((string) ($t['tanggal'] ?? ''), 0, 10);
                if ($dari !== '' && $tanggal < $dari) {
                    continue;
                }
                if ($sampai !== '' && $tanggal > $sampai) {
                    continue;
                }
                if (($t['tipe'] ?? '') === 'masuk') {
                    $masuk += (int) $t['jumlah'];
                } elseif (($t['tipe'] ?? '') === 'keluar') {
                    $keluar += abs((int) $t['jumlah']);
                }
            }

            $enriched['masuk'] = $masuk;
            $enriched['keluar'] = $keluar;
            $rows[] = $enriched;

            $totalNilai += (float) $enriched['nilai'];
            $totalStok += (int) $enriched['stok'];
            $totalMasuk += $masuk;
            $totalKeluar += $keluar;
        }

        respond([
            'success' => true,
            'data'    => array_values($rows),
            'ringkasan' => [
                'jumlah_barang' => count($rows),
                'total_stok'    => $totalStok,
                'total_nilai'   => round($totalNilai, 2),
                'total_masuk'   => $totalMasuk,
                'total_keluar'  => $totalKeluar,
            ],
        ]);
    }

    /* ---------------- NOTIFIKASI ---------------- */
    case 'notifikasi': {
        $barangRaw = read_json('barang');
        $kategori = maps_by_id(read_json('kategori'));
        $supplierRaw = read_json('supplier');
        $lokasi = maps_by_id(read_json('lokasi'));
        $supplierMap = maps_by_id($supplierRaw);

        $list = [];

        foreach ($barangRaw as $b) {
            $stok = (int) ($b['stok'] ?? 0);
            $min = (int) ($b['stok_minimum'] ?? 0);
            $nama = $b['nama'] ?? 'Barang';
            if ($stok <= 0) {
                $list[] = [
                    'id'     => 'habis-' . $b['id'],
                    'tipe'   => 'danger',
                    'judul'  => 'Stok Habis',
                    'pesan'  => $nama . ' (' . ($b['kode'] ?? '') . ') telah habis. Segera lakukan pengadaan.',
                    'waktu'  => now(),
                    'icon'   => 'bi-exclamation-octagon',
                ];
            } elseif ($stok <= $min) {
                $list[] = [
                    'id'     => 'menipis-' . $b['id'],
                    'tipe'   => 'warning',
                    'judul'  => 'Stok Menipis',
                    'pesan'  => $nama . ' tersisa ' . $stok . ' ' . ($b['satuan'] ?? '') . ' (minimum ' . $min . ').',
                    'waktu'  => now(),
                    'icon'   => 'bi-exclamation-triangle',
                ];
            }
        }

        foreach ($supplierRaw as $s) {
            if (($s['status'] ?? '') === 'Nonaktif') {
                $list[] = [
                    'id'    => 'supplier-' . $s['id'],
                    'tipe'  => 'secondary',
                    'judul' => 'Supplier Nonaktif',
                    'pesan' => $s['nama'] . ' berstatus nonaktif. Periksa kembali data supplier.',
                    'waktu' => now(),
                    'icon'  => 'bi-truck',
                ];
            }
        }

        $hariIni = date('Y-m-d');
        $trxHariIni = 0;
        foreach (read_json('transaksi') as $t) {
            if (substr((string) $t['tanggal'], 0, 10) === $hariIni) {
                $trxHariIni++;
            }
        }
        if ($trxHariIni > 0) {
            $list[] = [
                'id'    => 'aktivitas-' . $hariIni,
                'tipe'  => 'info',
                'judul' => 'Aktivitas Hari Ini',
                'pesan' => 'Terdapat ' . $trxHariIni . ' transaksi inventaris tercatat hari ini.',
                'waktu' => now(),
                'icon'  => 'bi-activity',
            ];
        }

        $order = ['danger' => 0, 'warning' => 1, 'info' => 2, 'secondary' => 3];
        usort($list, fn($a, $b) => ($order[$a['tipe']] ?? 9) <=> ($order[$b['tipe']] ?? 9));

        respond([
            'success' => true,
            'data'    => $list,
            'ringkasan' => [
                'danger'  => count(array_filter($list, fn($x) => $x['tipe'] === 'danger')),
                'warning' => count(array_filter($list, fn($x) => $x['tipe'] === 'warning')),
                'total'   => count($list),
            ],
        ]);
    }

    /* ---------------- PENGATURAN ---------------- */
    case 'settings': {
        respond(['success' => true, 'data' => read_json('pengaturan', [])]);
    }

    case 'save_settings': {
        if ($method !== 'POST') {
            fail('Metode tidak diizinkan.', 405);
        }
        $input = body();
        $current = read_json('pengaturan', []);
        $allowed = ['nama_instansi', 'nama_sistem', 'alamat', 'telepon', 'email', 'mata_uang', 'stok_minimum_default', 'footer'];
        foreach ($allowed as $key) {
            if (array_key_exists($key, $input)) {
                if ($key === 'stok_minimum_default') {
                    $current[$key] = max(0, (int) $input[$key]);
                } else {
                    $current[$key] = trim((string) $input[$key]);
                }
            }
        }
        if (isset($current['email']) && $current['email'] !== '' && !filter_var($current['email'], FILTER_VALIDATE_EMAIL)) {
            fail('Format email instansi tidak valid.', 422, ['errors' => ['email' => 'Format email tidak valid.']]);
        }
        write_json('pengaturan', $current);
        respond(['success' => true, 'message' => 'Pengaturan berhasil disimpan.', 'data' => $current]);
    }

    default:
        fail('Aksi tidak dikenal.', 404);
}
