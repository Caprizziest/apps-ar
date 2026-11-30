# Sistem Informasi Accounts Receivable (AR) — Hospitality & Corporate Billing

Repositori ini berisi aplikasi **Accounts Receivable (AR)** berbasis web untuk pengelolaan piutang usaha perhotelan dan korporat (*City Ledger*, *Banquet & Events*, serta penagihan kontrak).

> **Dokumen Serah Terima Lengkap:**
> Untuk penjelasan mendalam mengenai arsitektur, aturan bisnis, katalog REST API, daftar asumsi bisnis yang perlu divalidasi dengan pengguna (*Gap Analysis*), serta *checklist* menuju produksi, silakan baca **[HANDOVER.md](./HANDOVER.md)**.

---

## Struktur Proyek

* **`ar-frontend/`** — Aplikasi Frontend menggunakan **Angular 22** (Standalone Components, Angular Signals, Light/Dark Mode, Accessible UI).
* **`ar-backend/`** — Server REST API menggunakan **Laravel 13** (PHP 8.3+, Eloquent ORM, SQLite/MySQL, PHPUnit Feature Tests).
* **`HANDOVER.md`** — Dokumen serah terima teknis & fungsional proyek.

---

## Cara Cepat Menjalankan Proyek (Quick Start)

### 1. Jalankan Backend API (`http://localhost:8000`)

```bash
cd ar-backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve --port=8000
```

Jalankan pengujian otomatis backend:
```bash
cd ar-backend
php artisan test
```

### 2. Jalankan Frontend Web (`http://localhost:4200`)

Buka terminal baru:
```bash
cd ar-frontend
npm install
npm start
```

Buka **`http://localhost:4200`** di browser.

---

## Fitur Utama yang Tersedia

1. **Dashboard & Action Inbox**: Ringkasan KPI piutang berjalan, jatuh tempo, penerimaan bulan berjalan, dan deteksi otomatis faktur *overdue*.
2. **Master Pelanggan**: Pengelolaan data pelanggan korporat, NIK, NPWP, *Credit Limit*, *Term of Payment (Due Days)*, status *Credit Hold*, dan proteksi larangan hapus pelanggan bertransaksi.
3. **Siklus Faktur (Invoice Lifecycle)**: Pembuatan *Draft*, perhitungan otomatis PPN, PPh 23, pemotongan DP, jadwal cicilan (*installments*), penerbitan (*Issue*), dan pembatalan (*Cancel*).
4. **Pembayaran & Alokasi Multi-Invoice**: Pencatatan pembayaran ke satu atau beberapa invoice sekaligus, alokasi otomatis kelebihan bayar (*overpayment*) ke saldo DP pelanggan, dan *rollback* pembayaran.
5. **Income Audit (Verifikasi Fisik FA)**: Rekonsiliasi dan verifikasi pembayaran oleh tim Finance & Accounting (`pending_fa` $\rightarrow$ `verified_fa`).
6. **Manajemen Saldo Uang Muka (DP Ledger)**: Pencatatan setoran deposit uang muka dan pemotongan saldo DP langsung ke invoice.
7. **Laporan Piutang Lengkap**:
   * **Aging Report Matrix** (*Current*, `1-30`, `31-60`, `61-90`, `>90` hari).
   * **Laporan Mutasi Piutang** (Rekapitulasi per pelanggan & rincian kronologis *running balance*).
   * **Kartu Piutang Seimbang & Denda** (T-Account Debet/Kredit berdampingan beserta pencatatan pembayaran denda dan *waiver* / penghapusan denda).
8. **Pengaturan & Audit Trail**: Master rekening bank hotel dan *Activity Logs*.
