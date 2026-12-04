<?php
/**
 * Memperbarui api/_seed.php dari file data/*.json terbaru.
 * Jalankan: php tools/build-seed.php
 */

$dir = __DIR__ . '/../data';
$names = ['barang', 'kategori', 'supplier', 'lokasi', 'transaksi', 'users', 'pengaturan'];

$out = [];
foreach ($names as $name) {
    $raw = @file_get_contents($dir . '/' . $name . '.json');
    $decoded = ($raw === false) ? null : json_decode($raw, true);
    $out[$name] = is_array($decoded) ? $decoded : [];
}

$header = "<?php\n"
    . "/**\n"
    . " * Seed data bawaan aplikasi.\n"
    . " *\n"
    . " * File ini disimpan di dalam folder api/ dan di-bundle bersama Vercel Function.\n"
    . " * Bila endpoint-nya diakses langsung, file ini tidak menghasilkan output apa pun\n"
    . " * sehingga isi seed (termasuk hash password) tidak bocor.\n"
    . " * Dipakai sebagai data awal ketika filesystem server read-only (mis. Vercel)\n"
    . " * atau ketika folder data/ belum ada.\n"
    . " *\n"
    . " * Dibuat otomatis oleh tools/build-seed.php.\n"
    . " */\n\n";

$code = $header . 'return ' . var_export($out, true) . ";\n";
file_put_contents(__DIR__ . '/../api/_seed.php', $code);
echo "api/_seed.php diperbarui (" . strlen($code) . " bytes)\n";
