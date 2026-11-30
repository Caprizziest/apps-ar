# AR Frontend (Angular 22)

Bagian ini adalah aplikasi web frontend untuk **Sistem Informasi Accounts Receivable (AR)**.

> **Dokumentasi Lengkap:**
> Silakan baca **[README.md utama](../README.md)** dan **[HANDOVER.md](../HANDOVER.md)** di folder root proyek untuk penjelasan fitur, struktur file, aturan bisnis, serta panduan serah terima secara menyeluruh.

---

## Cara Menjalankan Frontend (`http://localhost:4200`)

1. Pastikan **Node.js (v20+)** dan **npm** sudah terpasang.
2. Buka terminal di folder `ar-frontend` ini, lalu jalankan:

```bash
# 1. Instal paket dependensi
npm install

# 2. Jalankan development server
npm start
```

3. Buka **`http://localhost:4200/`** di browser.

> **Catatan Koneksi Backend:**
> Secara default, frontend akan menghubungi server Laravel (`ar-backend`) di `http://localhost:8000/api`. Pastikan server `ar-backend` juga sedang berjalan agar setiap perubahan data tersimpan ke database.

---

## Perintah Penting Lainnya

* **Build untuk Produksi (`dist/`):**
  ```bash
  npm run build
  ```
* **Menjalankan Unit Test (Vitest):**
  ```bash
  npm test
  ```
