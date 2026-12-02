# DOKUMEN SERAH TERIMA PROYEK (HANDOVER DOCUMENT)
**Aplikasi Accounts Receivable (AR) — Pencatatan & Laporan Piutang**

---

## Daftar Isi
1. [Status Proyek Saat Ini](#1-status-proyek-saat-ini)
2. [Gambaran Umum Sistem](#2-gambaran-umum-sistem)
3. [Susunan Folder & File Penting](#3-susunan-folder--file-penting)
4. [Daftar Fitur & Aturan Perhitungan yang Sudah Jalan](#4-daftar-fitur--aturan-perhitungan-yang-sudah-jalan)
5. [Peran Pengguna (Role)](#5-peran-pengguna-role)
6. [Struktur Tabel Database (11 Tabel)](#6-struktur-tabel-database-11-tabel)
7. [Daftar Endpoint API Backend (24 Endpoint)](#7-daftar-endpoint-api-backend-24-endpoint)
8. [Data Sampel Bawaan untuk Demo & Uji Coba](#8-data-sampel-bawaan-untuk-demo--uji-coba)
9. [Hal-Hal yang Perlu Ditanyakan ke Tim Finance (Karena Belum Ada Wawancara User)](#9-hal-hal-yang-perlu-ditanyakan-ke-tim-finance-karena-belum-ada-wawancara-user)
10. [Yang Harus Dibereskan Sebelum Dipakai Produksi (Go-Live)](#10-yang-harus-dibereskan-sebelum-dipakai-produksi-go-live)
11. [Cara Menjalankan Aplikasi & Testing](#11-cara-menjalankan-aplikasi--testing)

---

## 1. Status Proyek Saat Ini

Proyek ini dibuat berdasarkan **riset mandiri** dan mengacu pada **contoh laporan piutang yang sudah ada (Kartu Piutang & Laporan Mutasi Piutang Galesong Group)**. Sampai dokumen ini ditulis, **belum pernah dilakukan wawancara langsung atau uji coba bersama pengguna (tim Finance / Accounting)**.

Oleh karena itu, status penyelesaian proyek dibagi menjadi dua sisi:

| Sisi Penilaian | Persentase | Penjelasan Singkat |
| :--- | :---: | :--- |
| **1. Teknis Aplikasi (Kode & Fitur Dasar)** | **95%** | Tampilan web (`ar-frontend`), server API (`ar-backend`), database (11 tabel), data contoh (*seeder*), dan pengujian otomatis (*automated test*) sudah selesai dan bisa dijalankan dari awal sampai akhir. |
| **2. Kesesuaian dengan Aturan Kerja Riil di Lapangan** | **60%** | Alur standar piutang (Pelanggan $\rightarrow$ Invoice $\rightarrow$ Uang Muka/DP $\rightarrow$ Pembayaran $\rightarrow$ Verifikasi Audit $\rightarrow$ Laporan) sudah lengkap. Namun detail aturan internal kantor (seperti aturan pajak, cara hitung denda, format nomor surat, dan sambungan ke sistem hotel/akuntansi lain) masih berupa **perkiraan logis** yang harus dikonfirmasi ke tim Finance. |

**Kesimpulan posisi proyek:**
Aplikasi ini **sudah hidup dan bisa langsung dipakai untuk demo**. Tim yang melanjutkan proyek ini tidak perlu membuat aplikasi dari nol, melainkan cukup membawa aplikasi ini saat rapat bersama tim Finance untuk mencocokkan bagian mana yang sudah pas dan bagian mana yang perlu disesuaikan.

---

## 2. Gambaran Umum Sistem

Proyek ini terdiri dari dua bagian utama di dalam satu folder (`apps-ar`):

1. **Frontend (`ar-frontend`)**: Aplikasi web tampilan pengguna yang dibuat dengan **Angular 22** (berjalan di `http://localhost:4200`).
2. **Backend (`ar-backend`)**: Server API dan database yang dibuat dengan **Laravel 13 / PHP 8.3** (berjalan di `http://localhost:8000`).

### Cara Kerja Koneksi Frontend & Backend
* Saat web `ar-frontend` dibuka, aplikasi otomatis mengambil seluruh data dari backend Laravel melalui alamat `GET http://localhost:8000/api/bootstrap`.
* Setiap kali pengguna menambah, mengubah, atau menghapus data di layar, perubahan langsung tampil di layar dan dikirim ke database Laravel.
* **Fitur Cadangan Offline**: Jika server Laravel (`ar-backend`) sedang tidak dinyalakan, tampilan web Angular **tetap bisa dibuka dan dicoba** menggunakan data contoh yang tersimpan di memori browser (tetapi kalau halaman di-*refresh*, perubahan datanya kembali ke awal). Agar data tersimpan permanen di database, pastikan server `ar-backend` selalu dinyalakan.

### Alur Utama Proses Piutang (Flowchart)

![Alur Utama Proses Piutang](./docs/images/flowchart-alur-piutang.png)

### Siklus Status Invoice

![Siklus Status Invoice](./docs/images/flowchart-siklus-invoice.png)

---

## 3. Susunan Folder & File Penting

### 3.1 Bagian Backend (`ar-backend/`)
| Lokasi File | Fungsi File |
| :--- | :--- |
| `routes/api.php` | Daftar seluruh alamat URL API (24 endpoint). |
| `app/Support/ArService.php` | Tempat pengaturan tanggal acuan sistem (`TODAY = '2026-09-16'`), fungsi penentu status invoice otomatis, pembuat nomor urut (`CUST-XXX`, `INV-2026-XXXX`, `PAY-2026-XXXX`), dan pencatat log aktivitas. |
| `app/Support/ArTransformer.php` | Pengubah format data dari database Laravel agar sesuai dengan format JSON yang dibaca oleh Angular. |
| `app/Http/Controllers/Api/BootstrapController.php` | Mengirim semua data awal saat web pertama kali dibuka (`/api/bootstrap`) dan mengatur ganti *role* pengguna. |
| `app/Http/Controllers/Api/CustomerController.php` | Mengatur tambah, lihat, ubah, dan hapus data pelanggan. |
| `app/Http/Controllers/Api/InvoiceController.php` | Mengatur pembuatan invoice, hitung pajak/PPh/DP, jadwal cicilan, terbitkan invoice, batalkan invoice, cek jatuh tempo (*overdue*), serta bayar/hapus denda. |
| `app/Http/Controllers/Api/PaymentController.php` | Mengatur pencatatan pembayaran, pembagian pembayaran ke beberapa invoice, kelebihan bayar masuk ke DP, pembatalan (*rollback*) pembayaran, dan verifikasi Income Audit. |
| `app/Http/Controllers/Api/DpTransactionController.php` | Mengatur setoran Uang Muka (DP) baru dan pemotongan saldo DP ke tagihan invoice. |
| `app/Http/Controllers/Api/BankAccountController.php` | Mengatur daftar rekening bank milik perusahaan. |
| `app/Http/Controllers/Api/ReportController.php` | Menghitung angka untuk Dashboard, Laporan Umur Piutang (*Aging*), Laporan Mutasi Piutang, dan Kartu Piutang. |
| `app/Http/Controllers/Api/ActivityLogController.php` | Menampilkan riwayat aktivitas pengguna di sistem. |
| `database/migrations/2026_09_16_000001_create_ar_tables.php` | Cetakan pembuatan 10 tabel database utama piutang. |
| `database/seeders/DatabaseSeeder.php` | Data contoh awal (10 pelanggan, 22 invoice, 12 pembayaran, 3 rekening bank, 5 akun user). |
| `tests/Feature/ArApiTest.php` | Skrip pengujian otomatis (9 skenario tes) untuk memastikan tidak ada fitur backend yang rusak. |

### 3.2 Bagian Frontend (`ar-frontend/src/app/`)
| Lokasi File | Alamat Menu di Web | Fungsi Halaman / Komponen |
| :--- | :--- | :--- |
| `app.routes.ts` | — | Pengaturan alamat URL halaman di dalam web. |
| `core/models/ar.models.ts` | — | Daftar struktur data (Pelanggan, Invoice, Pembayaran, Laporan). |
| `core/services/ar-data.service.ts` | — | Pusat penyimpanan data di sisi web, rumus perhitungan, dan penghubung ke API Laravel. |
| `core/services/navigation.service.ts` | — | Pengatur pindah halaman, mode gelap (*Dark Mode*), pesan notifikasi (*toast*), dan panel *Action Inbox*. |
| `layout/components/topbar/topbar.component.ts` | *(Bar Atas)* | Tempat mengganti *role* pengguna (*Role Switcher*), membuka *Action Inbox*, dan tombol *Dark Mode*. |
| `layout/components/action-inbox-drawer/action-inbox-drawer.component.ts` | *(Panel Kanan)* | Daftar pengingat pekerjaan: invoice yang sudah lewat jatuh tempo, pembayaran yang belum diverifikasi FA, dan pelanggan yang dibekukan kreditnya (*Credit Hold*). |
| `features/dashboard/dashboard.component.ts` | `/dashboard` | Halaman utama ringkasan total piutang, total menunggak, uang masuk bulan ini, dan grafik. |
| `features/customers/pages/customer-list/customer-list.component.ts` | `/customers` | Halaman daftar semua pelanggan korporat. |
| `features/customers/pages/customer-detail/customer-detail.component.ts` | `/customers/detail` | Halaman rincian 1 pelanggan (berisi tab daftar invoice, riwayat pembayaran, mutasi DP, dan profil). |
| `features/invoices/pages/invoice-list/invoice-list.component.ts` | `/invoices` | Halaman daftar seluruh invoice lengkap dengan filter status dan pencarian. |
| `features/invoices/pages/invoice-form/invoice-form.component.ts` | `/invoices/create`, `/invoices/edit` | Halaman formulir pembuatan dan pengeditan invoice. |
| `features/invoices/pages/invoice-detail/invoice-detail.component.ts` | `/invoices/detail` | Halaman tampilan lembar invoice (bisa dicetak), jadwal cicilan, riwayat bayar, serta tombol Terbitkan / Batalkan. |
| `features/payments/pages/payment-list/payment-list.component.ts` | `/payments` | Halaman daftar pembayaran masuk dan tombol batalkan (*rollback*) pembayaran. |
| `features/payments/components/payment-form-modal/payment-form-modal.component.ts` | *(Pop-up Modal)* | Formulir input pembayaran, pembagian nominal ke beberapa invoice, dan unggah info bukti transfer. |
| `features/income-audit/pages/income-audit-list/income-audit-list.component.ts` | `/income-audit` | Halaman khusus tim Finance Audit (FA) untuk mencocokkan pembayaran dengan mutasi bank lalu menekan tombol Verifikasi. |
| `features/dp-management/pages/dp-list/dp-list.component.ts` | `/dp-management` | Halaman kelola Uang Muka (DP): lihat sisa DP per pelanggan, tambah setoran DP, dan potong DP untuk bayar invoice. |
| `features/reports/aging-report/aging-report.component.ts` | `/reports/aging` | Laporan Umur Piutang (*Aging Report*) per kelompok hari keterlambatan. |
| `features/reports/mutasi-piutang/mutasi-piutang.component.ts` | `/reports/mutasi` | Laporan Mutasi Piutang (rekapitulasi semua pelanggan & rincian keluar-masuk saldo per pelanggan). |
| `features/reports/kartu-piutang/kartu-piutang.component.ts` | `/reports/kartu-piutang` | Laporan Kartu Piutang Seimbang (kolom tagihan Debet di kiri, pembayaran Kredit di tengah, dan Denda di kanan). |
| `features/settings/bank-accounts/bank-accounts.component.ts` | `/settings/bank-accounts` | Pengaturan daftar rekening bank perusahaan. |
| `features/settings/activity-logs/activity-logs.component.ts` | `/settings/activity-logs` | Catatan riwayat siapa melakukan apa dan kapan di dalam aplikasi. |

---

## 4. Daftar Fitur & Aturan Perhitungan yang Sudah Jalan

### 4.1 Aturan Pelanggan (`/customers`)
* Setiap pelanggan punya kode unik (otomatis dibuat seperti `CUST-001` jika dikosongkan), Nama, PIC, Kontak, NIK (otomatis dibersihkan hanya angka 16 digit), NPWP, Batas Kredit (*Credit Limit*), Masa Jatuh Tempo (*Due Days*, misal 14 atau 30 hari), dan status (`active` atau `credit_hold`).
* **Larangan Hapus**: Pelanggan yang sudah pernah dibuatkan invoice **tidak bisa dihapus** agar riwayat laporan keuangan tidak rusak.

### 4.2 Aturan Status & Perhitungan Invoice (`/invoices`)
* **Rumus Hitung Tagihan**:
  * $\text{Subtotal} = \text{Jumlah semua baris item } (\text{Kuantitas} \times \text{Harga Satuan})$
  * $\text{Nominal PPN} = \text{Subtotal} \times (\text{Persen PPN} / 100)$
  * $\text{Nominal PPh 23} = \text{Subtotal} \times (\text{Persen PPh} / 100)$
  * $\text{Total Tagihan} = \text{Subtotal} + \text{Nominal PPN} - \text{Nominal PPh 23} - \text{Potongan DP} + \text{Tunggakan Lama (jika ada Rollover)}$
  * $\text{Sisa Tagihan (Balance Due)} = \text{Total Tagihan} - \text{Jumlah Sudah Dibayar (Amount Paid)}$
* **Perubahan Status Invoice Otomatis**:
  1. **`Draft`**: Invoice baru disimpan sementara. **Hanya pada status Draft ini invoice boleh diedit isinya atau dihapus permanen.**
  2. **`Issued`**: Invoice sudah resmi diterbitkan ke pelanggan, belum ada pembayaran, dan belum lewat tanggal jatuh tempo. (Syarat terbit: Subtotal harus lebih dari Rp 0).
  3. **`Partially Paid`**: Invoice sudah dibayar sebagian (cicilan), dan belum lewat tanggal jatuh tempo.
  4. **`Overdue`**: Tanggal jatuh tempo sudah terlewati (`due_date < hari ini`) dan tagihan belum lunas (baik belum dibayar sama sekali maupun baru dibayar sebagian).
  5. **`Paid`**: Jumlah yang dibayar sudah mencapai total tagihan (`amount_paid >= total`).
  6. **`Cancelled`**: Invoice dibatalkan. **Syarat batalkan invoice: belum boleh ada pembayaran sama sekali (`amount_paid == 0`) dan wajib mengisi alasan pembatalan.**

### 4.3 Aturan Pembayaran & Kelebihan Bayar (`/payments`)
* **Satu Pembayaran untuk Banyak Invoice**: Saat pelanggan mentransfer sejumlah uang, staf AR bisa membagi uang tersebut untuk melunasi beberapa invoice sekaligus. Sistem otomatis mencatat itu pembayaran ke-berapa (`timesPaid`) pada masing-masing invoice.
* **Kelebihan Bayar Otomatis Masuk ke Saldo DP**: Jika pelanggan mentransfer uang lebih besar daripada sisa tagihan invoice-nya, kelebihan uangnya otomatis disimpan ke **Saldo Uang Muka (DP)** pelanggan tersebut agar bisa dipakai memotong invoice berikutnya.
* **Pembatalan (*Rollback*) Pembayaran**: Jika terjadi salah input pembayaran dan data pembayaran dihapus, sistem otomatis mengembalikan sisa tagihan (`balance_due`) invoice seperti semula dan mengubah status invoice kembali (misalnya dari `Paid` kembali ke `Issued` atau `Overdue`).

### 4.4 Verifikasi Income Audit FA (`/income-audit`)
* Semua pembayaran yang baru diinput staf AR berstatus **`pending_fa`** (Menunggu Verifikasi).
* Staf Finance Audit (FA) memeriksa bukti transfer dan rekening koran bank, lalu menekan tombol **Verifikasi** sehingga statusnya berubah menjadi **`verified_fa`** lengkap dengan nama pemeriksa, jam verifikasi, dan catatan audit.

### 4.5 Kelola Uang Muka / DP (`/dp-management`)
* **Terima Setoran DP (`deposit`)**: Menambah saldo DP pelanggan dan otomatis tercatat juga di riwayat pembayaran sebagai transaksi DP.
* **Potong DP ke Invoice (`applied`)**: Mengambil saldo DP pelanggan yang tersedia untuk langsung mengurangi sisa tagihan pada invoice yang dipilih (tidak boleh melebihi sisa saldo DP maupun sisa tagihan invoice).

### 4.6 Tiga Laporan Piutang (`/reports/*`)
1. **Laporan Umur Piutang (*Aging Report* — `/reports/aging`)**:
   * Mengelompokkan sisa tagihan setiap pelanggan yang belum lunas berdasarkan berapa hari keterlambatannya dari tanggal jatuh tempo:
     * **Belum Jatuh Tempo (*Current*)**: $\le 0$ hari
     * **1 – 30 Hari**
     * **31 – 60 Hari**
     * **61 – 90 Hari**
     * **Lebih dari 90 Hari ($> 90$ Hari)**
   * Setiap baris pelanggan bisa diklik untuk melihat rincian invoice mana saja yang menyusun angka tersebut.
2. **Laporan Mutasi Piutang (`/reports/mutasi`)**:
   * **Tampilan Rekap**: Menampilkan daftar pelanggan beserta total tagihan baru (Debet), total pembayaran masuk (Kredit), dan saldo akhir pada periode tanggal yang dipilih.
   * **Tampilan Rincian per Pelanggan**: Mengurutkan seluruh transaksi tagihan dan pembayaran berdasarkan tanggal dari awal sampai akhir, lengkap dengan kolom **Saldo Berjalan** ($\text{Saldo Sebelumnya} + \text{Piutang} - \text{Terbayar}$) sesuai format laporan Mutasi Piutang Galesong.
3. **Kartu Piutang Seimbang & Denda (`/reports/kartu-piutang`)**:
   * Menampilkan tabel bersisian sesuai format Kartu Piutang Galesong:
     * **Bagian Kiri (Penagihan/Debet)**: Tgl Terbit, No. Invoice, No. Bukti Jurnal (`FN...`), Keterangan, Nominal Tagihan, Tgl Jatuh Tempo.
     * **Bagian Tengah (Pembayaran/Kredit)**: Tgl Bayar, No. Bukti Jurnal (`BD...`), Keterangan, Nominal Dibayar, Diskon, Saldo Piutang, Umur Piutang (hari).
     * **Bagian Kanan (Denda)**: Nominal Denda keterlambatan, rincian Pembayaran Denda, serta rincian Penghapusan Denda (*Waiver* dengan Nomor Memo).
   * Tersedia tombol langsung di tabel untuk mencatat **Bayar Denda** maupun **Hapus Denda**.

---

## 5. Peran Pengguna (Role)

Di pojok kanan atas aplikasi terdapat menu **Role Switcher** untuk mencoba tampilan dari sudut pandang 4 jabatan berbeda:

| Username di Database | Role | Nama Tampilan | Hak Akses di Aplikasi |
| :--- | :---: | :--- | :--- |
| `admin.ar` | **`Admin`** | System Administrator | Bisa mengakses dan mengubah seluruh menu tanpa batasan. |
| `manager.ar` | **`Manager`** | Siti Rahayu (Manager Keuangan) | Mengawasi laporan, membatalkan invoice, menyetujui penghapusan denda, dan mengubah status kredit pelanggan. |
| `finance.ar` / `audit.fa` | **`User`** | Budi Santoso (Staf AR) / Rina Hartati (FA) | Pekerjaan operasional harian: input invoice, input pembayaran, kelola DP, dan verifikasi Income Audit. |
| `viewer.ar` | **`Viewer`** | Executive Viewer (Read Only) | Hanya bisa melihat data dan laporan (tombol tambah, ubah, dan hapus disembunyikan/dikunci). |

---

## 6. Struktur Tabel Database (11 Tabel)

### Entity Relationship Diagram (ERD)

![ERD Aplikasi Accounts Receivable](./docs/images/erd-database.png)

Seluruh tabel dibuat melalui file `ar-backend/database/migrations/`:

| No | Nama Tabel | Isi Data Utama | Aturan Kunci & Relasi Penting |
| :-: | :--- | :--- | :--- |
| 1 | `users` | Akun pengguna (`username`, `full_name`, `email`, `password`, `role`). | `username` unik. |
| 2 | `bank_accounts` | Rekening bank perusahaan (`bank_name`, `account_number`, `account_holder`, `is_default`). | Kombinasi nama bank + nomor rekening tidak boleh kembar. |
| 3 | `customers` | Data pelanggan (`code`, `name`, `nik`, `npwp`, `credit_limit`, `due_days`, `status`, `dp_balance`). | `code` unik (misal `CUST-001`). |
| 4 | `invoices` | Data utama invoice (`invoice_number`, `journal_number`, `customer_id`, tanggal, nilai pajak/PPh/DP/total, status, info batal). | Terhubung ke `customers`. Pelanggan tidak bisa dihapus jika punya data di tabel ini. |
| 5 | `invoice_details` | Rincian baris barang/jasa di dalam invoice (`description`, `item_type`, `quantity`, `unit_price`, `line_total`). | Ikut terhapus otomatis jika invoice Draft-nya dihapus. |
| 6 | `invoice_installments` | Jadwal angsuran/cicilan per invoice (`installment_number`, `due_date`, `amount`, `status`). | Terhubung ke `invoices`. |
| 7 | `invoice_penalties` | Data denda per invoice (`penalty_amount`, `paid_amount`, `waived_amount`, `waiver_memo_number`, `balance_due`). | Terhubung ke `invoices`. |
| 8 | `payments` | Data pembayaran masuk (`payment_number`, `journal_number`, `kwitansi_number`, `customer_id`, `bank_account_id`, `amount`, `method`, `audit_status`, info lampiran). | Rekening bank tidak bisa dihapus jika sudah pernah dipakai di tabel ini. |
| 9 | `payment_allocations` | Tabel penghubung yang mencatat berapa rupiah dari suatu pembayaran dialokasikan ke invoice mana saja (`allocated_amount`, `times_paid`). | Menghubungkan `payments` dengan `invoices`. |
| 10 | `customer_dp_transactions` | Riwayat keluar-masuk saldo Uang Muka pelanggan (`type`: `'deposit'` atau `'applied'`, `amount`, `balance_after`). | Terhubung ke `customers`, `payments`, dan `invoices`. |
| 11 | `activity_logs` | Catatan riwayat aktivitas pengguna (`user_name`, `user_role`, `type`, `description`, `amount`, `reference_id`, `logged_at`). | Menyimpan jejak audit seluruh perubahan data. |

---

## 7. Daftar Endpoint API Backend (24 Endpoint)

Alamat dasar API: `http://localhost:8000/api`

| Kategori | Method & URL Endpoint | Kegunaan |
| :--- | :--- | :--- |
| **Data Awal & Role** | `GET /api/bootstrap` | Mengambil semua data sekaligus saat aplikasi web pertama kali dibuka. |
| | `GET /api/auth/me` | Melihat data user yang sedang aktif. |
| | `POST /api/auth/switch-role` | Mengganti role aktif (kirim `{ "role": "Admin" | "Manager" | "User" | "Viewer" }`). |
| **Pelanggan** | `GET /api/customers` | Mengambil daftar semua pelanggan. |
| | `GET /api/customers/{id}` | Mengambil detail 1 pelanggan. |
| | `POST /api/customers` | Menambah pelanggan baru. |
| | `PUT /api/customers/{id}` | Mengubah data pelanggan atau status `credit_hold`. |
| | `DELETE /api/customers/{id}` | Menghapus pelanggan (gagal dengan kode `422` jika pelanggan sudah punya invoice). |
| **Invoice** | `GET /api/invoices` | Mengambil daftar semua invoice beserta baris item, cicilan, dan denda. |
| | `GET /api/invoices/{id}` | Mengambil detail 1 invoice. |
| | `POST /api/invoices` | Membuat invoice baru (bisa disimpan sebagai `Draft` atau langsung `Issued`). |
| | `PUT /api/invoices/{id}` | Mengubah isi invoice (hanya bisa jika statusnya masih `Draft`). |
| | `DELETE /api/invoices/{id}` | Menghapus invoice (hanya bisa jika statusnya masih `Draft`). |
| | `POST /api/invoices/{id}/issue` | Menerbitkan invoice dari `Draft` menjadi `Issued`. |
| | `POST /api/invoices/{id}/cancel` | Membatalkan invoice (wajib kirim `{ "reason": "..." }` dan belum ada pembayaran). |
| | `POST /api/invoices/{id}/penalty/pay` | Mencatat pembayaran denda keterlambatan pada Kartu Piutang. |
| | `POST /api/invoices/{id}/penalty/waive` | Mencatat penghapusan denda (*waiver*) beserta nomor memo pada Kartu Piutang. |
| | `POST /api/invoices/detect-overdue` | Memeriksa semua invoice aktif dan mengubah statusnya menjadi `Overdue` jika lewat jatuh tempo. |
| **Pembayaran & Audit** | `GET /api/payments` | Mengambil daftar semua pembayaran beserta rincian alokasinya. |
| | `POST /api/payments` | Mencatat pembayaran baru, memotong sisa tagihan invoice, dan menyimpan kelebihan bayar ke DP. |
| | `DELETE /api/payments/{id}` | Membatalkan (*rollback*) pembayaran dan mengembalikan saldo tagihan invoice. |
| | `POST /api/payments/{id}/verify-audit` | Menandai pembayaran sudah diverifikasi oleh Income Audit FA (`verified_fa`). |
| **Uang Muka (DP)** | `GET /api/dp-transactions` | Mengambil riwayat mutasi Uang Muka (DP). |
| | `POST /api/dp-transactions/deposit` | Mencatat setoran Uang Muka (DP) baru dari pelanggan. |
| | `POST /api/dp-transactions/apply` | Memotong saldo DP pelanggan untuk mengurangi tagihan invoice tertentu. |
| **Rekening Bank** | `GET / POST / PUT / DELETE /api/bank-accounts` | Mengelola daftar rekening bank (penghapusan ditolak `422` jika rekening sudah dipakai transaksi pembayaran). |
| **Laporan** | `GET /api/reports/dashboard-metrics` | Mengambil angka ringkasan KPI untuk halaman Dashboard. |
| | `GET /api/reports/aging` | Mengambil data tabel Laporan Umur Piutang (*Aging Report*). |
| | `GET /api/reports/mutasi-piutang` | Mengambil data rekap Laporan Mutasi Piutang semua pelanggan. |
| | `GET /api/reports/mutasi-piutang/{customerId}` | Mengambil rincian mutasi keluar-masuk piutang untuk 1 pelanggan. |
| | `GET /api/reports/kartu-piutang/{customerId}` | Mengambil baris laporan Kartu Piutang Seimbang & Denda untuk 1 pelanggan. |
| **Log Aktivitas** | `GET /api/activity-logs` | Mengambil 200 catatan aktivitas terbaru. |

---

## 8. Data Sampel Bawaan
Database sudah diisi dengan data contoh (`DatabaseSeeder.php`) yang dirancang khusus agar semua fitur bisa langsung dicoba:

* **`CUST-001` — PT Telekomunikasi Nusantara Tbk**: Punya saldo DP Rp 10.000.000, 1 invoice lunas (`INV-2026-0001`), dan 1 invoice dengan skema cicilan 2x (`INV-2026-0002`). Cocok untuk demo **Pemotongan DP** dan **Pelunasan Cicilan**.
* **`CUST-003` — CV Surya Perkasa Mandiri**: Contoh pelanggan yang berstatus **`credit_hold`** karena punya 2 invoice yang menunggak puluhan hari (`INV-2026-0004` & `INV-2026-0005`). Cocok untuk demo **Aging Report** dan **Penagihan Tunggakan**.
* **`CUST-006` — PT Digital Kreasi Media**: Memiliki invoice berstatus **`Draft`** (`INV-2026-0008`). Cocok untuk demo **Edit Invoice Draft**, **Hapus Draft**, atau **Terbitkan Invoice**.
* **`CUST-007` — PT Medika Nusantara Sejahtera**: Pelanggan baru yang **belum punya invoice sama sekali**. Disiapkan khusus jika ingin mencoba fitur **Hapus Pelanggan** (karena pelanggan lain yang sudah punya invoice akan ditolak jika dihapus).
* **`CUST-008` — PT. SINAR GALESONG MANDIRI**: Berisi data sesuai contoh laporan **Kartu Piutang Galesong Group** (`008/INV/SGP-FNC/08-2026` yang sudah lunas dan `008/INV/SGP-FNC/09-2026` yang menunggak dengan denda Rp 50.000). Buka menu **Kartu Piutang** dan pilih pelanggan ini untuk melihat hasilnya.
* **`CUST-009` — PT BINTANG TIMUR UTAMA**: Berisi 13 transaksi invoice (`ARP260104063` s/d `ARP260202019`) dan pembayaran sesuai contoh laporan **Mutasi Piutang Galesong Group**. Buka menu **Mutasi Piutang** dan klik pelanggan ini untuk melihat rincian *running balance*-nya.

---

## 9. Hal-Hal yang Perlu Ditanyakan ke Tim Finance (Karena Belum Ada Wawancara User)

Saat tim penerus melakukan rapat atau wawancara dengan pengguna riil (staf Finance, Accounting, atau Front Office), gunakan daftar pertanyaan ini untuk mencocokkan aplikasi dengan aturan kantor yang sebenarnya:

1. **Asal Data**
   * *Kondisi aplikasi sekarang:* Staf AR mengetik sendiri invoice di aplikasi.
   * *Pertanyaan ke user:* Apakah di lapangan tagihan tamu/korporat ditarik otomatis dari sistem hotel (PMS seperti PowerPro) dan kasir restoran (POS F&B), atau diimpor lewat file Excel, atau memang diketik ulang oleh staf AR?
2. **Aturan Pajak**
   * *Kondisi aplikasi sekarang:* Invoice menghitung tambahan PPN (%) dan langsung memotong PPh 23 (%) dari nilai tagihan awal.
   * *Pertanyaan ke user:* Untuk tagihan kamar dan acara hotel, apakah pajaknya menggunakan Pajak Daerah (PB1 10%) + *Service Charge* (10%)? Lalu untuk PPh 23 (2%), apakah sudah langsung dipotong di lembar invoice awal, atau baru dipotong saat pelanggan membayar sambil menyerahkan **Bukti Potong PPh 23**?
3. **Cara Hitung Denda Keterlambatan**
   * *Kondisi aplikasi sekarang:* Invoice yang lewat jatuh tempo memiliki denda (contoh Rp 50.000) yang bisa dibayar atau dihapus dengan nomor memo.
   * *Pertanyaan ke user:* Bagaimana rumus hitung denda yang sebenarnya? Apakah sekian persen per hari/bulan dari sisa tagihan, atau nominal tetap, dan siapa atasan yang wajib menyetujui penghapusan denda?
4. **Format Nomor Surat & Sambungan ke Pembukuan Akuntansi (General Ledger)**
   * *Kondisi aplikasi sekarang:* Aplikasi membuat nomor urut otomatis (`INV-2026-XXXX`, `PAY-2026-XXXX`, jurnal `FN...` / `BD...`).
   * *Pertanyaan ke user:* Bagaimana aturan penomoran resmi untuk Invoice, Kwitansi, dan Memo di tiap unit bisnis Galesong? Apakah aplikasi AR ini harus otomatis mengirim jurnal pembukuan ke aplikasi Accounting utama (GL)?
5. **Aturan Batas Kredit (*Credit Limit*)**
   * *Kondisi aplikasi sekarang:* Jika pelanggan berstatus *Credit Hold* atau melebihi batas kredit, sistem memberi tanda peringatan merah, tetapi masih mengizinkan pembuatan invoice.
   * *Pertanyaan ke user:* Apakah sistem harus **mengunci total** (menolak pembuatan invoice baru) jika piutang pelanggan sudah melewati *Credit Limit*, atau boleh lanjut dengan persetujuan Manager?
6. **Aturan Verifikasi Income Audit FA**
   * *Kondisi aplikasi sekarang:* Begitu staf AR menginput pembayaran (`pending_fa`), sisa tagihan invoice langsung berkurang. Staf FA kemudian memverifikasi (`verified_fa`).
   * *Pertanyaan ke user:* Apakah tagihan invoice boleh langsung berkurang saat pembayaran baru diinput staf AR, atau harus menunggu sampai diverifikasi oleh staf FA? Bagaimana jika staf FA menolak pembayaran tersebut karena uangnya belum masuk ke rekening bank?
7. **Format Cetakan Kertas Resmi (Print Out)**
   * *Pertanyaan ke user:* Minta contoh fisik lembaran **Invoice**, **Kwitansi**, dan **Surat Penagihan (Collection Letter)** yang resmi dipakai kantor saat ini untuk disesuaikan tata letak cetakannya (kop surat, posisi tanda tangan, dan catatan kaki).

---

## 10. Yang Harus Dibereskan Sebelum Dipakai Produksi

Jika aplikasi ini sudah disetujui oleh tim Finance dan akan dipasang di server kantor (*production*), ada **5 hal teknis** yang harus diselesaikan oleh programmer:

1. **Ubah Tanggal Acuan Statis (`2026-09-16`) Menjadi Tanggal Hari Ini**:
   * Saat ini tanggal sistem dikunci di `'2026-09-16'` agar data contoh tahun 2026 tampil pas saat didemokan.
   * *Lokasi yang harus diubah:*
     * `ar-backend/app/Support/ArService.php` baris 18 (`public const TODAY = '2026-09-16';` $\rightarrow$ ganti agar memakai tanggal hari ini `now()->toDateString()`).
     * `ar-frontend/src/app/core/services/ar-data.service.ts` baris 32 (`readonly today = '2026-09-16';` $\rightarrow$ ambil dari data `/api/bootstrap`).
2. **Pasang Sistem Login & Password Sungguhan**:
   * Saat ini aplikasi belum memakai halaman Login (siapa saja bisa mengganti *role* lewat tombol di pojok kanan atas untuk keperluan demo).
   * *Tindakan:* Aktifkan sistem login Laravel Sanctum, buat halaman Login di Angular, dan kunci semua API agar hanya bisa diakses oleh pengguna yang sudah login sesuai jabatannya.
3. **Pindahkan Alamat URL API ke File Konfigurasi (`environment.ts`)**:
   * Di file `ar-frontend/src/app/core/services/ar-data.service.ts` baris 28, alamat API masih tertulis `http://localhost:8000/api`. Pindahkan ke `environment.ts` agar mudah diganti ke alamat domain server kantor.
4. **Aktifkan Upload File Bukti Transfer ke Server**:
   * Saat ini ketika pengguna melampirkan file bukti transfer di form pembayaran, sistem baru menyimpan nama dan ukuran filenya saja di database.
   * *Tindakan:* Tambahkan proses simpan file gambar/PDF ke folder `storage` Laravel agar bukti transfernya bisa dibuka kembali dari komputer lain.
5. **Kosongkan Data Contoh di Kode Frontend**:
   * Setelah terhubung ke server produksi, hapus data contoh bawaan di dalam file `ar-data.service.ts` agar aplikasi murni menampilkan data dari database server.

---

## 11. Cara Menjalankan Aplikasi & Testing

### 11.1 Persiapan Software di Komputer
Pastikan di komputer sudah terpasang:
* **PHP minimal versi 8.3** dan **Composer**
* **Node.js minimal versi 20** dan **npm**

### 11.2 Menyalakan Server Backend (`ar-backend`)
Buka terminal / PowerShell, lalu jalankan perintah ini satu per satu:

```bash
cd ar-backend

# 1. Unduh semua paket pendukung Laravel
composer install

# 2. Buat file konfigurasi .env dan kunci aplikasi
cp .env.example .env
php artisan key:generate

# 3. Buat tabel database beserta isi data contohnya
php artisan migrate:fresh --seed

# 4. Nyalakan server backend di port 8000
php artisan serve --port=8000
```

**Cara menjalankan pengetesan otomatis (Automated Test) di Backend:**
```bash
cd ar-backend
php artisan test
```
*(Akan menjalankan 9 skenario pengujian otomatis dan memastikan semuanya berstatus **PASSED**).*

### 11.3 Menyalakan Web Frontend (`ar-frontend`)
Buka jendela terminal baru (biarkan terminal backend tetap menyala), lalu jalankan:

```bash
cd ar-frontend

# 1. Unduh semua paket pendukung Angular
npm install

# 2. Nyalakan web frontend di port 4200
npm start
```

Buka browser dan kunjungi **`http://localhost:4200/`**.

### 11.4 Solusi Jika Menemui Kendala (Troubleshooting)
* **Data yang baru diinput hilang lagi saat browser di-refresh (F5):**
  Artinya server `ar-backend` belum menyala. Pastikan perintah `php artisan serve --port=8000` sedang berjalan di terminal.
* **Ingin mengembalikan seluruh data ke kondisi awal (reset data demo):**
  Masuk ke terminal `ar-backend`, jalankan `php artisan migrate:fresh --seed`, lalu *refresh* browser Anda.
