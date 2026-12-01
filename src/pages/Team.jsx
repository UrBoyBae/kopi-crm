import { useMemo } from 'react'
import { getLeaderboard } from '../db/queries.js'
import { rupiahShort } from '../format.js'
import { Avatar } from '../components/ui.jsx'

export default function Team({ version }) {
  const reps = useMemo(() => getLeaderboard(), [version])
  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
      {reps.map((r, i) => {
        const pct = (r.won / r.target) * 100
        return (
          <section className="card" key={r.id}>
            <div className="list-item" style={{ border: 0, padding: 0 }}>
              <Avatar name={r.name} color={r.color} />
              <div className="grow"><div className="t">{r.name}</div><div className="s">{r.region}</div></div>
              <span className={`pill ${i === 0 ? 'amber' : 'neutral'}`}>#{i + 1}</span>
            </div>
            <div style={{ margin: '20px 0 6px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span className="kpi-value" style={{ fontSize: 22 }}>{rupiahShort(r.won)}</span>
              <span style={{ fontWeight: 700, color: pct >= 100 ? 'var(--ok)' : 'var(--ink-2)' }}>{pct.toFixed(0)}%</span>
            </div>
            <div className="progress"><span style={{ width: `${Math.min(pct, 100)}%`, background: r.color }} /></div>
            <p style={{ color: 'var(--muted)', fontSize: 12.5, marginTop: 6 }}>Target tahunan {rupiahShort(r.target)}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
              <div><div style={{ color: 'var(--muted)', fontSize: 12.5 }}>Deal menang</div><b>{r.wonCount}</b></div>
              <div><div style={{ color: 'var(--muted)', fontSize: 12.5 }}>Pipeline terbuka</div><b>{rupiahShort(r.open)}</b></div>
            </div>
          </section>
        )
      })}
    </div>
  )
}
