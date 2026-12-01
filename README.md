# Kopi Nusantara CRM

Dashboard Business Intelligence berbentuk **CRM** untuk distributor kopi B2B (fiktif).
Dibuat dengan **React + Vite**, **SQLite (sql.js)**, dan **Recharts**. Tema terang (light mode).

## Fitur
- **Dashboard**: KPI pendapatan, nilai pipeline, win rate, pelanggan aktif; grafik tren 12 bulan, corong penjualan, pendapatan per produk & segmen, pelanggan terbaik, pencapaian target sales.
- **Pipeline Penjualan**: papan kanban, seret & lepas kartu antar tahap, tambah/ubah/hapus deal.
- **Pelanggan**: tabel dengan pencarian, filter segmen & status, tambah/ubah/hapus.
- **Analisis & Prediksi**: pipeline tertimbang, proyeksi pendapatan 3 bulan (regresi linier), deal yang melewati target closing, dan pelanggan berisiko berhenti (90 hari tanpa order).
- **Filter periode** (3/6/12 bulan) di dashboard dan **ekspor CSV** untuk pelanggan dan deal.
- **Tim Sales**: pencapaian terhadap target tahunan.

## Database
Skema ada di `database/schema.sql` (tabel `sales_reps`, `products`, `customers`, `deals`).
Saat pertama dibuka, aplikasi membuat database SQLite di browser, mengisinya dengan data contoh
(`src/db/seed.js`), lalu menyimpannya ke `localStorage`. Semua grafik dihitung dengan query SQL
(`src/db/queries.js`). Tombol **Reset data contoh** di sidebar mengembalikan data awal.

Karena database berjalan di browser, tidak perlu server atau environment variable, dan datanya
bersifat per-pengguna. Untuk data bersama, skema yang sama bisa dipakai di PostgreSQL (Supabase/Neon).

## Menjalankan lokal
```bash
npm install
npm run dev
```

## Deploy ke Vercel
1. Upload folder ini ke GitHub (atau jalankan `npx vercel` dari folder ini).
2. Di Vercel: **Add New Project** → pilih repo → Framework otomatis terdeteksi **Vite**.
3. Klik **Deploy**. Tidak ada pengaturan tambahan (`vercel.json` sudah disertakan).
