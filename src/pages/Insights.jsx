import { useMemo } from 'react'
import { ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Target, TrendingUp, AlarmClock, UserMinus } from 'lucide-react'
import { getForecast, getOverdueDeals, getChurnRisk } from '../db/queries.js'
import { rupiahShort, compact, dateId } from '../format.js'
import { KpiCard, ChartTip, Avatar, STAGE_COLOR } from '../components/ui.jsx'

export default function Insights({ version, onNavigate }) {
  const d = useMemo(() => ({ f: getForecast(), overdue: getOverdueDeals(), churn: getChurnRisk() }), [version])
  const overdueValue = d.overdue.reduce((s, x) => s + x.value, 0)
  const churnValue = d.churn.reduce((s, x) => s + x.lifetime, 0)

  return (
    <>
      <div className="grid kpis">
        <KpiCard icon={Target} tone="brand" label="Pipeline tertimbang" value={rupiahShort(d.f.weightedTotal)}
          note="Nilai deal dikali peluang tiap tahap" />
        <KpiCard icon={TrendingUp} tone="blue" label="Proyeksi 3 bulan ke depan" value={rupiahShort(d.f.next3)}
          note={d.f.slope >= 0 ? 'Tren pendapatan naik' : 'Tren pendapatan menurun'} />
        <KpiCard icon={AlarmClock} tone="amber" label="Deal melewati target" value={d.overdue.length}
          note={`${rupiahShort(overdueValue)} perlu ditindaklanjuti`} />
        <KpiCard icon={UserMinus} tone="plum" label="Pelanggan berisiko" value={d.churn.length}
          note={`Belum order 90 hari · ${rupiahShort(churnValue)} total belanja`} />
      </div>

      <div className="grid row-2">
        <section className="card">
          <div className="card-head">
            <div><h2>Proyeksi pendapatan</h2><p>Garis putus-putus adalah perkiraan 3 bulan ke depan berdasarkan tren regresi linier</p></div>
          </div>
          <div style={{ height: 290 }}>
            <ResponsiveContainer>
              <ComposedChart data={d.f.chart} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                <defs>
                  <linearGradient id="rev2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0e6b5c" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#0e6b5c" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#e2e9e7" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: '#6f8482', fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: '#6f8482', fontSize: 12 }} tickFormatter={compact} width={52} />
                <Tooltip content={<ChartTip format={rupiahShort} />} />
                <Area type="monotone" dataKey="revenue" stroke="#0e6b5c" strokeWidth={3} fill="url(#rev2)" connectNulls={false} />
                <Line type="monotone" dataKey="forecast" stroke="#f2a93b" strokeWidth={3} strokeDasharray="6 5" dot={{ r: 4, fill: '#f2a93b', stroke: '#fff', strokeWidth: 2 }} connectNulls />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <div className="card-head"><div><h2>Peluang per tahap</h2><p>Perkiraan nilai yang akan tertutup</p></div></div>
          <div className="list">
            {d.f.weighted.map((w) => (
              <div className="list-item" key={w.stage}>
                <span className="dot" style={{ background: STAGE_COLOR[w.stage] }} />
                <div className="grow"><div className="t">{w.stage}</div><div className="s">{w.n} deal · peluang {Math.round(w.prob * 100)}%</div></div>
                <div style={{ textAlign: 'right' }}>
                  <div className="amount">{rupiahShort(w.weighted)}</div>
                  <div className="s" style={{ color: 'var(--muted)', fontSize: 12 }}>dari {rupiahShort(w.value)}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <section className="card">
          <div className="card-head">
            <div><h2>Deal yang melewati target closing</h2><p>Hubungi pelanggan atau perbarui tanggal target</p></div>
            <button className="btn sm" onClick={() => onNavigate('deals')}>Buka pipeline</button>
          </div>
          {d.overdue.length ? (
            <div className="list">
              {d.overdue.slice(0, 6).map((x) => (
                <div className="list-item" key={x.id}>
                  <Avatar name={x.rep} color={x.color} />
                  <div className="grow"><div className="t">{x.title}</div><div className="s">{x.stage} · terlambat {x.daysLate} hari · {dateId(x.expected_close)}</div></div>
                  <span className="amount">{rupiahShort(x.value)}</span>
                </div>
              ))}
            </div>
          ) : <div className="empty"><strong>Semua deal sesuai jadwal</strong>Tidak ada deal yang melewati target closing.</div>}
        </section>

        <section className="card">
          <div className="card-head">
            <div><h2>Pelanggan berisiko berhenti</h2><p>Aktif, tetapi belum order dalam 90 hari terakhir</p></div>
            <button className="btn sm" onClick={() => onNavigate('customers')}>Buka pelanggan</button>
          </div>
          {d.churn.length ? (
            <div className="list">
              {d.churn.slice(0, 6).map((c) => (
                <div className="list-item" key={c.id}>
                  <Avatar name={c.name} />
                  <div className="grow">
                    <div className="t">{c.name}</div>
                    <div className="s">{c.lastWon ? `Order terakhir ${dateId(c.lastWon)}` : 'Belum pernah order'} · {c.openDeals ? `${c.openDeals} deal terbuka` : 'tanpa deal terbuka'}</div>
                  </div>
                  <span className={`pill ${c.openDeals ? 'neutral' : 'down'}`}>{c.openDeals ? 'Dipantau' : 'Hubungi'}</span>
                </div>
              ))}
            </div>
          ) : <div className="empty"><strong>Tidak ada pelanggan berisiko</strong>Semua pelanggan aktif sudah order dalam 90 hari terakhir.</div>}
        </section>
      </div>
    </>
  )
}
