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
            <p>Pastikan <b>database/schema.sql</b> sudah dijalankan di Supabase (SQL Editor), lalu muat ulang halaman ini.</p>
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
