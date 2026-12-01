import { LayoutDashboard, Users, Handshake, Trophy, Coffee, RotateCcw, Sparkles } from 'lucide-react'

const ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'deals', label: 'Pipeline Penjualan', icon: Handshake },
  { id: 'customers', label: 'Pelanggan', icon: Users },
  { id: 'insights', label: 'Analisis & Prediksi', icon: Sparkles },
  { id: 'team', label: 'Tim Sales', icon: Trophy },
]

import { dbHost } from '../db/supabase.js'

export default function Sidebar({ page, onNavigate, onReset }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><Coffee size={22} /></div>
        <div>
          <div className="brand-name">Kopi Nusantara</div>
          <div className="brand-sub">CRM Penjualan</div>
        </div>
      </div>
      <nav className="nav" aria-label="Menu utama">
        {ITEMS.map(({ id, label, icon: Icon }) => (
          <button key={id} className={page === id ? 'active' : ''} onClick={() => onNavigate(id)} aria-current={page === id ? 'page' : undefined}>
            <Icon size={19} /> {label}
          </button>
        ))}
      </nav>
      <div className="sidebar-foot">
        <p>Data tersimpan di database cloud sehingga sama di semua perangkat.{dbHost && <><br /><b style={{ wordBreak: 'break-all' }}>Terhubung: {dbHost}</b></>}</p>
        <button className="btn sm" onClick={onReset}><RotateCcw size={14} /> Reset data contoh</button>
      </div>
    </aside>
  )
}
