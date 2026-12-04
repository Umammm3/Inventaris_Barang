@echo off
title SIM Inventaris - Server
cd /d "%~dp0"

echo ============================================================
echo   Sistem Informasi Manajemen Inventaris Barang
echo ============================================================
echo.
echo   Menjalankan server di: http://localhost:8000
echo   Akun demo: admin / admin123
echo.
echo   Tekan CTRL+C untuk menghentikan server.
echo ============================================================
echo.

where php >nul 2>nul
if errorlevel 1 (
  echo [ERROR] PHP tidak ditemukan di PATH.
  echo Silakan instal PHP 8+ lalu jalankan ulang file ini.
  echo.
  pause
  exit /b 1
)

start "" "http://localhost:8000/index.html"
php -S localhost:8000

pause
