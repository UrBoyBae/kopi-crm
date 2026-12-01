import { Database, AlertTriangle } from 'lucide-react'

export default function Setup({ error }) {
  return (
    <div className="setup">
      <div className="card setup-card">
        <div className="kpi-ico" style={{ background: error ? 'var(--danger-soft)' : 'var(--brand-soft)', color: error ? 'var(--danger)' : 'var(--brand)' }}>
          {error ? <AlertTriangle size={20} /> : <Database size={20} />}
        </div>
        <h1>{error ? 'Database belum bisa diakses' : 'Hubungkan database Supabase'}</h1>
        {error ? (
          <>
            <p>Pesan dari server: <code>{error}</code></p>
            <p>Cek berurutan:</p>
            <ol>
              <li>Jika pesan berisi <code>Failed to fetch</code>: <code>VITE_SUPABASE_URL</code> salah. Gunakan <b>Project URL</b> (https://xxxx.supabase.co), tanpa tanda kutip dan tanpa tambahan <code>/rest/v1</code>.</li>
              <li>Jika berisi <code>Could not find the table</code> atau <code>relation ... does not exist</code>: jalankan <b>database/schema.sql</b> di SQL Editor Supabase.</li>
              <li>Jika berisi <code>row-level security</code> atau <code>permission denied</code>: bagian kebijakan di akhir schema.sql belum ikut dijalankan. Jalankan ulang seluruh file.</li>
              <li>Jika berisi <code>Invalid API key</code>: salin ulang <b>anon public key</b> (atau publishable key) dari Project Settings → API.</li>
            </ol>
            <p>Setelah memperbaiki, muat ulang halaman ini. Jika baru mengubah Environment Variables di Vercel, lakukan <b>Redeploy</b>.</p>
          </>
        ) : (
          <>
            <p>Aplikasi ini menyimpan data di Supabase (PostgreSQL) agar sama di semua perangkat. Ikuti langkah berikut:</p>
            <ol>
              <li>Buat project gratis di <b>supabase.com</b>.</li>
              <li>Buka <b>SQL Editor</b>, tempel isi file <code>database/schema.sql</code>, lalu klik <b>Run</b>.</li>
              <li>Buka <b>Project Settings → API</b>, salin <b>Project URL</b> dan <b>anon public key</b>.</li>
              <li>Isi di file <code>.env</code> (lokal) atau <b>Environment Variables</b> di Vercel: <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code>.</li>
              <li>Jalankan ulang atau <b>Redeploy</b>. Data contoh terisi otomatis saat pertama dibuka.</li>
            </ol>
          </>
        )}
      </div>
    </div>
  )
}
