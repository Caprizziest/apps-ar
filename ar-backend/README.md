# AR Backend API (Laravel 13)

Bagian ini adalah server REST API dan pengelola database untuk **Sistem Informasi Accounts Receivable (AR)**.

> **Dokumentasi Lengkap:**
> Silakan baca **[README.md utama](../README.md)** dan **[HANDOVER.md](../HANDOVER.md)** di folder root proyek untuk daftar lengkap 11 tabel database, 24 endpoint API, aturan perhitungan piutang, serta panduan serah terima secara menyeluruh.

---

## Cara Menjalankan Backend (`http://localhost:8000`)

1. Pastikan **PHP 8.3+** dan **Composer** sudah terpasang.
2. Buka terminal di folder `ar-backend` ini, lalu jalankan:

```bash
# 1. Instal paket dependensi PHP
composer install

# 2. Salin konfigurasi environment & buat application key
cp .env.example .env
php artisan key:generate

# 3. Buat tabel database beserta data sampel (Seeder)
php artisan migrate:fresh --seed

# 4. Jalankan server API di port 8000
php artisan serve --port=8000
```

Server API akan aktif di **`http://localhost:8000/api`**.

---

## Pengujian Otomatis (Automated Tests)

Untuk menjalankan seluruh skenario pengujian fitur API (`tests/Feature/ArApiTest.php`):

```bash
php artisan test
```
