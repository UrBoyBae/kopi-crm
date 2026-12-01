import { X, TrendingUp, TrendingDown } from 'lucide-react'
import { initials } from '../format.js'

export function Modal({ title, onClose, children, footer }) {
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
       <div className="modal-scroll">
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Tutup"><X size={18} /></button>
        </div>
        {children}
        {footer && <div className="modal-foot">{footer}</div>}
       </div>
      </div>
    </div>
  )
}

export function Field({ label, full, children }) {
  return (
    <div className={`field ${full ? 'full' : ''}`}>
      <label>{label}</label>
      {children}
    </div>
  )
}

export function Avatar({ name, color = '#0e6b5c' }) {
  return <div className="avatar" style={{ background: color }}>{initials(name)}</div>
}

export function Delta({ value }) {
  const up = value >= 0
  const Icon = up ? TrendingUp : TrendingDown
  return (
    <span className={`pill ${up ? 'up' : 'down'}`}>
      <Icon size={13} /> {up ? '+' : ''}{value.toFixed(1)}%
    </span>
  )
}

export function KpiCard({ icon: Icon, tone, label, value, note }) {
  const tones = {
    brand: ['var(--brand-soft)', 'var(--brand)'],
    amber: ['var(--accent-soft)', '#c98410'],
    blue: ['#e4eefb', 'var(--blue)'],
    plum: ['#efe7f8', 'var(--plum)'],
  }
  const [bg, fg] = tones[tone]
  return (
    <div className="card kpi">
      <div className="kpi-top">
        <span>{label}</span>
        <span className="kpi-ico" style={{ background: bg, color: fg }}><Icon size={19} /></span>
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-note">{note}</div>
    </div>
  )
}

export function ChartTip({ active, payload, label, format }) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tip">
      <b>{label ?? payload[0].name}</b>
      {payload.map((p) => (
        <div key={p.dataKey || p.name} style={{ color: 'var(--ink-2)' }}>{format ? format(p.value) : p.value}</div>
      ))}
    </div>
  )
}

export const STAGE_COLOR = {
  Prospek: '#9bb0ad', Kualifikasi: '#3b7ddd', Penawaran: '#8a5cc2',
  Negosiasi: '#f2a93b', Menang: '#1d8a5b', Kalah: '#cf4b45',
}
export const SEGMENT_PILL = { Kafe: 'brand', Hotel: 'blue', Restoran: 'amber', Retail: 'plum', Kantor: 'neutral' }
export const STATUS_PILL = { Aktif: 'up', Prospek: 'amber', Nonaktif: 'neutral' }
