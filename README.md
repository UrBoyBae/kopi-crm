# Kopi Nusantara CRM

Dashboard Business Intelligence berbentuk **CRM** untuk distributor kopi B2B (fiktif).
Dibuat dengan **React + Vite**, **Supabase (PostgreSQL)**, dan **Recharts**. Tema terang (light mode).

## Fitur
- **Dashboard**: KPI pendapatan, nilai pipeline, win rate, pelanggan aktif; grafik tren pendapatan, corong penjualan, pendapatan per produk & segmen, pelanggan terbaik, pencapaian target sales. Filter periode 3/6/12 bulan.
- **Pipeline Penjualan**: papan kanban, seret & lepas kartu antar tahap, tambah/ubah/hapus deal, ekspor CSV.
- **Pelanggan**: pencarian, filter segmen & status, tambah/ubah/hapus, ekspor CSV.
- **Analisis & Prediksi**: pipeline tertimbang, proyeksi pendapatan 3 bulan (regresi linier), deal yang melewati target closing, pelanggan berisiko berhenti (90 hari tanpa order).
- **Tim Sales**: pencapaian terhadap target tahunan.
- Dropdown dengan kolom pencarian di semua form.

## Database (Supabase / PostgreSQL)
Data disimpan di server, jadi **sama di semua HP dan perangkat**. Skema ada di `database/schema.sql`
(tabel `sales_reps`, `products`, `customers`, `deals`). Data contoh terisi otomatis saat aplikasi
pertama kali dibuka dan database masih kosong. Tombol **Reset data contoh** di sidebar mengganti
seluruh isi database dengan data contoh awal.

### Setup Supabase (sekali saja, gratis)
1. Daftar dan buat project di https://supabase.com
2. Buka **SQL Editor** → **New query**, tempel seluruh isi `database/schema.sql`, klik **Run**.
3. Buka **Project Settings → API**, salin **Project URL** dan **anon public key**.
4. Lokal: salin `.env.example` menjadi `.env` dan isi kedua nilai tersebut.

> Catatan keamanan: untuk keperluan tugas/demo, kebijakan akses mengizinkan siapa pun yang memiliki
> link aplikasi membaca dan mengubah data. Untuk penggunaan nyata, tambahkan Supabase Auth.

## Menjalankan lokal
```bash
npm install
npm run dev
```

## Deploy ke Vercel
1. Upload folder ini ke GitHub.
2. Di Vercel: **Add New Project** → pilih repo (framework Vite terdeteksi otomatis).
3. Buka **Environment Variables**, tambahkan:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Klik **Deploy**. (Jika variabel diisi setelah deploy, lakukan **Redeploy**.)
