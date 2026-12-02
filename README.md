# JRUEK

Platform digital makanan fermentasi daerah. JRUEK memudahkan pengguna menemukan, mengenal, dan membeli berbagai makanan fermentasi dari berbagai daerah di Indonesia melalui satu aplikasi web.

Demo: https://prak-popl.vercel.app

## Latar Belakang

Indonesia punya banyak makanan fermentasi yang menjadi bagian dari kekayaan kuliner daerah. Namun informasi dan akses untuk menemukan serta membeli produknya belum terpusat di satu platform digital.

## Fitur

**Pembeli**
- Landing page, daftar, dan login
- Jelajah produk, pencarian, filter, dan kategori
- Detail produk dan cerita makanan
- Jelajah berdasarkan daerah
- Keranjang belanja dan checkout
- Halaman Pesanan Saya
- Jruek AI, asisten rekomendasi makanan fermentasi

**Penjual**
- Dashboard penjual
- Tambah, edit, dan hapus produk
- Upload foto produk
- Profil penjual
- Kelola pesanan masuk dan ubah statusnya

**Sistem**
- Autentikasi dengan session dan proteksi halaman per peran (pembeli dan penjual)
- Custom logger di API login dan produk
- CI dengan GitHub Actions (build dan lint)
- Deployment otomatis ke Vercel

## Teknologi

| Bagian | Teknologi |
|---|---|
| Framework | Next.js |
| Database | PostgreSQL (di-host di Neon) |
| ORM | Prisma |
| Deployment | Vercel |
| CI/CD | GitHub Actions |
| Manajemen proyek | Jira (sprint dan user story) |

## Arsitektur Singkat

Aplikasi web (Vercel) → Prisma → PostgreSQL di Neon

- Backend berupa REST API dengan 15 endpoint
- Database memiliki 6 tabel dan 5 migrasi

## Cara Menjalankan di Lokal

1. Clone repository
   ```bash
   git clone https://github.com/naysyhl/JRUEK_KLP5_PrakPOPL.git
   cd JRUEK_KLP5_PrakPOPL
   ```
2. Install dependency
   ```bash
   npm install
   ```
3. Buat file `.env` dan isi koneksi database
   ```env
   DATABASE_URL="isi_connection_string_neon"
   ```
4. Jalankan migrasi database
   ```bash
   npx prisma migrate deploy
   ```
5. Jalankan aplikasi
   ```bash
   npm run dev
   ```
6. Buka http://localhost:3000

## Logging

Aplikasi memakai custom logger yang menulis log berformat JSON (waktu, level, pesan, dan data tambahan) ke console. Level yang tersedia: debug, info, warn, dan error. Data sensitif seperti password dan token otomatis disembunyikan. Log dapat dilihat di terminal saat development dan di Runtime Logs Vercel saat produksi.

## Pembagian Tugas Sprint 2 (UAS)

**Nayla Nabila Syahel**
- Setup Neon dan Prisma, tabel User dan Produk
- Backend daftar, login, session, dan proteksi halaman per peran
- Dashboard penjual (kelola produk) dan kelola pesanan masuk
- Custom logger
- Deployment ke Vercel

**Rahmatul Uliya**
- Perbaikan error lint dan penggantian data produk lokal dengan data dari API
- Keranjang, checkout, order success, dan halaman Pesanan Saya
- Halaman cerita, region, profil, bantuan, dan tentang
- Perbaikan layout dan gambar
- GitHub Actions
- Jruek AI

## Tim

Kelompok 3

| Nama | NIM |
|---|---|
| Rahmatul Uliya | 2408107010012 |
| Nayla Nabila Syahel | 2408107010005 |

Universitas Syiah Kuala, Praktikum POPL
