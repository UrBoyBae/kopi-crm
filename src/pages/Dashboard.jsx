import { useMemo, useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie } from 'recharts'
import { Wallet, Filter, Percent, Store } from 'lucide-react'
import { getKpis, getMonthlyRevenue, getFunnel, getRevenueByProduct, getRevenueBySegment, getLeaderboard, getTopCustomers, getRecentWins } from '../db/queries.js'
import { rupiahShort, compact, dateId } from '../format.js'
import { KpiCard, Delta, ChartTip, Avatar, STAGE_COLOR } from '../components/ui.jsx'

const SEG_COLORS = ['#0e6b5c', '#f2a93b', '#3b7ddd', '#8a5cc2', '#e5735b']

export default function Dashboard({ version }) {
  const [months, setMonths] = useState(12)
  const d = useMemo(() => ({
    kpi: getKpis(months), monthly: getMonthlyRevenue().slice(-months), funnel: getFunnel(), products: getRevenueByProduct(months),
    segments: getRevenueBySegment(months), reps: getLeaderboard(), top: getTopCustomers(5, months), wins: getRecentWins(5),
  }), [version, months])

  const yearRevenue = d.monthly.reduce((s, m) => s + m.revenue, 0)
  const maxFunnel = Math.max(...d.funnel.map((f) => f.value), 1)
  const monthName = new Date().toLocaleDateString('id-ID', { month: 'long' })

  return (
    <>
      <div className="segmented" role="group" aria-label="Periode data">
        {[3, 6, 12].map((m) => (
          <button key={m} className={months === m ? 'active' : ''} onClick={() => setMonths(m)} aria-pressed={months === m}>{m} bulan</button>
        ))}
      </div>
      <div className="grid kpis">
        <KpiCard icon={Wallet} tone="brand" label={`Pendapatan ${monthName}`} value={rupiahShort(d.kpi.revenue)}
          note={<><Delta value={d.kpi.revenueDelta} /> dari bulan lalu</>} />
        <KpiCard icon={Filter} tone="blue" label="Nilai pipeline terbuka" value={rupiahShort(d.kpi.pipeline)}
          note={`${d.kpi.pipelineDeals} deal sedang berjalan`} />
        <KpiCard icon={Percent} tone="amber" label={`Win rate ${months} bulan`} value={`${d.kpi.winRate.toFixed(0)}%`}
          note={`${d.kpi.wonCount} menang, ${d.kpi.lostCount} kalah`} />
        <KpiCard icon={Store} tone="plum" label="Pelanggan aktif" value={d.kpi.activeCustomers}
          note={`dari ${d.kpi.totalCustomers} pelanggan terdaftar`} />
      </div>

      <div className="grid row-2">
        <section className="card">
          <div className="card-head">
            <div>
              <h2>Pendapatan {months} bulan terakhir</h2>
              <p>Total {rupiahShort(yearRevenue)} dari deal yang berstatus menang</p>
            </div>
          </div>
          <div style={{ height: 290 }}>
            <ResponsiveContainer>
              <AreaChart data={d.monthly} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0e6b5c" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#0e6b5c" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#e2e9e7" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#6f8482', fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: '#6f8482', fontSize: 12 }} tickFormatter={compact} width={52} />
                <Tooltip content={<ChartTip format={rupiahShort} />} />
                <Area type="monotone" dataKey="revenue" stroke="#0e6b5c" strokeWidth={3} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div><h2>Corong penjualan</h2><p>Nilai deal di setiap tahap</p></div>
          </div>
          <div className="funnel">
            {d.funnel.map((f) => (
              <div className="funnel-row" key={f.stage}>
                <span className="funnel-label">{f.stage}</span>
                <div className="funnel-track">
                  <div className="funnel-bar" style={{ width: `${(f.value / maxFunnel) * 100}%`, background: STAGE_COLOR[f.stage] }} />
                </div>
                <span className="funnel-val">{rupiahShort(f.value)}<small>{f.n} deal</small></span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid row-3">
        <section className="card">
          <div className="card-head"><div><h2>Pendapatan per produk</h2><p>{months} bulan terakhir</p></div></div>
          <div style={{ height: 250 }}>
            <ResponsiveContainer>
              <BarChart data={d.products} layout="vertical" margin={{ left: 0, right: 8 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={118} tickLine={false} axisLine={false} tick={{ fill: '#3d5654', fontSize: 12 }} />
                <Tooltip cursor={{ fill: '#f4f7f6' }} content={<ChartTip format={rupiahShort} />} />
                <Bar dataKey="revenue" radius={[0, 8, 8, 0]} barSize={18}>
                  {d.products.map((_, i) => <Cell key={i} fill={i === 0 ? '#0e6b5c' : '#9fd0c6'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <div className="card-head"><div><h2>Segmen pelanggan</h2><p>Kontribusi pendapatan</p></div></div>
          <div style={{ height: 190 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={d.segments} dataKey="revenue" nameKey="name" innerRadius={52} outerRadius={82} paddingAngle={3} stroke="none">
                  {d.segments.map((_, i) => <Cell key={i} fill={SEG_COLORS[i % SEG_COLORS.length]} />)}
                </Pie>
                <Tooltip content={<ChartTip format={rupiahShort} />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', justifyContent: 'center', marginTop: 8 }}>
            {d.segments.map((s, i) => (
              <span key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--ink-2)' }}>
                <span className="dot" style={{ background: SEG_COLORS[i % SEG_COLORS.length] }} />{s.name}
              </span>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-head"><div><h2>Pelanggan terbaik</h2><p>Berdasarkan pendapatan {months} bulan</p></div></div>
          <div className="list">
            {d.top.map((c) => (
              <div className="list-item" key={c.id}>
                <Avatar name={c.name} color="#0e6b5c" />
                <div className="grow"><div className="t">{c.name}</div><div className="s">{c.segment} · {c.city}</div></div>
                <span className="amount">{rupiahShort(c.revenue)}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <section className="card">
          <div className="card-head"><div><h2>Pencapaian target sales</h2><p>Penjualan 12 bulan terhadap target tahunan</p></div></div>
          <div className="list">
            {d.reps.map((r) => {
              const pct = Math.min((r.won / r.target) * 100, 100)
              return (
                <div className="list-item" key={r.id}>
                  <Avatar name={r.name} color={r.color} />
                  <div className="grow">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span className="t">{r.name}</span>
                      <span style={{ fontWeight: 700 }}>{((r.won / r.target) * 100).toFixed(0)}%</span>
                    </div>
                    <div className="progress"><span style={{ width: `${pct}%`, background: r.color }} /></div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section className="card">
          <div className="card-head"><div><h2>Deal menang terbaru</h2><p>Transaksi yang baru ditutup</p></div></div>
          <div className="list">
            {d.wins.map((w) => (
              <div className="list-item" key={w.id}>
                <Avatar name={w.rep} color={w.color} />
                <div className="grow"><div className="t">{w.title}</div><div className="s">{w.rep} · {dateId(w.closed_at)}</div></div>
                <span className="amount">{rupiahShort(w.value)}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
