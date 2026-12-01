import { useEffect, useState, useCallback } from 'react'
import { isConfigured } from './db/supabase.js'
import { initData, loadData, resetData } from './db/data.js'
import Sidebar from './components/Sidebar.jsx'
import Setup from './components/Setup.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Customers from './pages/Customers.jsx'
import Deals from './pages/Deals.jsx'
import Team from './pages/Team.jsx'
import Insights from './pages/Insights.jsx'

const TITLES = {
  dashboard: ['Ringkasan penjualan', 'Pantau pendapatan, pipeline, dan performa tim Anda.'],
  deals: ['Pipeline penjualan', 'Seret kartu deal untuk memindahkan tahapnya.'],
  customers: ['Pelanggan', 'Kelola kafe, hotel, restoran, dan mitra Anda.'],
  insights: ['Analisis & prediksi', 'Proyeksi pendapatan dan rekomendasi tindakan untuk tim sales.'],
  team: ['Tim sales', 'Pencapaian setiap sales terhadap target tahunan.'],
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(() => location.hash.slice(1) || 'dashboard')
  const [version, setVersion] = useState(0)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (!isConfigured) return
    initData().then(() => setReady(true)).catch((e) => setError(e.message || String(e)))
  }, [])
  useEffect(() => { location.hash = page }, [page])
  useEffect(() => {
    const onHash = () => { const h = location.hash.slice(1); if (TITLES[h]) setPage(h) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const refresh = useCallback(async () => { await loadData(); setVersion((v) => v + 1) }, [])
  const toast = useCallback((text) => { setMsg(text); setTimeout(() => setMsg(''), 2600) }, [])

  // Ambil data terbaru saat tab/aplikasi dibuka kembali (mis. setelah perangkat lain mengubah data)
  useEffect(() => {
    if (!ready) return
    const onVisible = () => { if (document.visibilityState === 'visible') refresh().catch(() => {}) }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)
    return () => { document.removeEventListener('visibilitychange', onVisible); window.removeEventListener('focus', onVisible) }
  }, [ready, refresh])

  const reset = async () => {
    if (!confirm('Kembalikan semua data ke contoh awal? Seluruh data di database (untuk semua pengguna) akan diganti.')) return
    try { await resetData(); setVersion((v) => v + 1); toast('Data contoh dipulihkan') }
    catch (e) { toast('Gagal reset: ' + e.message) }
  }

  if (!isConfigured) return <Setup />
  if (error) return <Setup error={error} />
  if (!ready) return <div className="loading">Memuat data…</div>
  const [title, sub] = TITLES[page] || TITLES.dashboard
  const props = { version, onChange: refresh, toast }

  return (
    <div className="app">
      <Sidebar page={page} onNavigate={setPage} onReset={reset} />
      <main className="main">
        <header className="topbar">
          <div><h1>{title}</h1><p>{sub}</p></div>
          <span style={{ color: 'var(--muted)', fontWeight: 600 }}>
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </header>
        {page === 'dashboard' && <Dashboard {...props} />}
        {page === 'deals' && <Deals {...props} />}
        {page === 'customers' && <Customers {...props} />}
        {page === 'insights' && <Insights {...props} onNavigate={setPage} />}
        {page === 'team' && <Team {...props} />}
      </main>
      {msg && <div className="toast" role="status">{msg}</div>}
    </div>
  )
}
