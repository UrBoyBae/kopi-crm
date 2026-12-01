import { store } from './store.js'

export const STAGES = ['Prospek', 'Kualifikasi', 'Penawaran', 'Negosiasi', 'Menang', 'Kalah']
export const OPEN_STAGES = ['Prospek', 'Kualifikasi', 'Penawaran', 'Negosiasi']
export const SEGMENTS = ['Kafe', 'Hotel', 'Restoran', 'Retail', 'Kantor']
export const STATUSES = ['Aktif', 'Prospek', 'Nonaktif']
export const STAGE_PROB = { Prospek: 0.1, Kualifikasi: 0.25, Penawaran: 0.5, Negosiasi: 0.75 }

const iso = (d) => d.toISOString().slice(0, 10)
const monthStart = (offset = 0) => {
  const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + offset); return iso(d)
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const sum = (rows, f = (r) => r.value) => rows.reduce((s, r) => s + Number(f(r) || 0), 0)
const byName = (a, b) => a.name.localeCompare(b.name, 'id')
const isOpen = (d) => OPEN_STAGES.includes(d.stage)
const won = () => store.deals.filter((d) => d.stage === 'Menang')
const wonSince = (months) => { const from = monthStart(-(months - 1)); return won().filter((d) => d.closed_at >= from) }
const index = (rows) => Object.fromEntries(rows.map((r) => [r.id, r]))

/* ---------- Dashboard ---------- */
export function getKpis(months = 12) {
  const thisM = monthStart(0), lastM = monthStart(-1), nextM = monthStart(1)
  const between = (from, to) => won().filter((d) => d.closed_at >= from && d.closed_at < to)
  const cur = between(thisM, nextM), prev = between(lastM, thisM)
  const open = store.deals.filter(isOpen)
  const from = monthStart(-(months - 1))
  const closed = store.deals.filter((d) => d.closed_at && d.closed_at >= from)
  const w = closed.filter((d) => d.stage === 'Menang').length
  const l = closed.filter((d) => d.stage === 'Kalah').length
  const prevSum = sum(prev)
  return {
    revenue: sum(cur), revenueDeals: cur.length,
    revenueDelta: prevSum ? ((sum(cur) - prevSum) / prevSum) * 100 : 0,
    pipeline: sum(open), pipelineDeals: open.length,
    winRate: w + l ? (w / (w + l)) * 100 : 0, wonCount: w, lostCount: l,
    activeCustomers: store.customers.filter((c) => c.status === 'Aktif').length,
    totalCustomers: store.customers.length,
  }
}

export function getMonthlyRevenue() {
  const map = {}
  for (const d of wonSince(12)) {
    const ym = d.closed_at.slice(0, 7)
    map[ym] = map[ym] || { revenue: 0, deals: 0 }
    map[ym].revenue += Number(d.value); map[ym].deals += 1
  }
  const out = []
  for (let i = -11; i <= 0; i++) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + i)
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    out.push({ month: MONTHS[d.getMonth()], ym, revenue: map[ym]?.revenue || 0, deals: map[ym]?.deals || 0 })
  }
  return out
}

export function getFunnel() {
  return STAGES.map((stage) => {
    const rows = store.deals.filter((d) => d.stage === stage)
    return { stage, n: rows.length, value: sum(rows) }
  })
}

export function getRevenueByProduct(months = 12) {
  const deals = wonSince(months)
  return store.products
    .map((p) => ({ name: p.name, category: p.category, revenue: sum(deals.filter((d) => d.product_id === p.id)) }))
    .sort((a, b) => b.revenue - a.revenue)
}

export function getRevenueBySegment(months = 12) {
  const cust = index(store.customers)
  const acc = {}
  for (const d of wonSince(months)) {
    const seg = cust[d.customer_id]?.segment
    if (seg) acc[seg] = (acc[seg] || 0) + Number(d.value)
  }
  return Object.entries(acc).map(([name, revenue]) => ({ name, revenue })).sort((a, b) => b.revenue - a.revenue)
}

export function getLeaderboard() {
  const deals12 = wonSince(12)
  return store.reps.map((r) => {
    const mine = deals12.filter((d) => d.rep_id === r.id)
    return {
      id: r.id, name: r.name, region: r.region, color: r.color, target: Number(r.annual_target),
      won: sum(mine), wonCount: mine.length,
      open: sum(store.deals.filter((d) => d.rep_id === r.id && isOpen(d))),
    }
  }).sort((a, b) => b.won - a.won)
}

export function getTopCustomers(limit = 5, months = 12) {
  const cust = index(store.customers)
  const acc = {}
  for (const d of wonSince(months)) {
    acc[d.customer_id] = acc[d.customer_id] || { revenue: 0, deals: 0 }
    acc[d.customer_id].revenue += Number(d.value); acc[d.customer_id].deals += 1
  }
  return Object.entries(acc)
    .map(([id, v]) => ({ id: Number(id), name: cust[id]?.name, segment: cust[id]?.segment, city: cust[id]?.city, ...v }))
    .filter((c) => c.name)
    .sort((a, b) => b.revenue - a.revenue).slice(0, limit)
}

export function getRecentWins(limit = 6) {
  const reps = index(store.reps)
  return won()
    .sort((a, b) => (b.closed_at || '').localeCompare(a.closed_at || '') || b.id - a.id)
    .slice(0, limit)
    .map((d) => ({ id: d.id, title: d.title, value: Number(d.value), closed_at: d.closed_at, rep: reps[d.rep_id]?.name || '-', color: reps[d.rep_id]?.color }))
}

/* ---------- Data acuan ---------- */
export const getReps = () => [...store.reps].sort(byName)
export const getProducts = () => [...store.products].sort(byName)

/* ---------- Pelanggan ---------- */
export function getCustomers() {
  return [...store.customers].sort(byName).map((c) => {
    const mine = store.deals.filter((d) => d.customer_id === c.id)
    return { ...c, revenue: sum(mine.filter((d) => d.stage === 'Menang')), dealCount: mine.length }
  })
}

/* ---------- Deal ---------- */
export function getDeals() {
  const cust = index(store.customers), reps = index(store.reps), prods = index(store.products)
  return [...store.deals]
    .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '') || b.id - a.id)
    .map((d) => ({
      ...d, value: Number(d.value),
      customer: cust[d.customer_id]?.name || '-', rep: reps[d.rep_id]?.name || '-',
      repColor: reps[d.rep_id]?.color, product: prods[d.product_id]?.name || '-',
    }))
}

/* ---------- Analisis & Prediksi ---------- */
export function getForecast() {
  const open = getFunnel().filter((f) => OPEN_STAGES.includes(f.stage))
  const weighted = open.map((f) => ({ ...f, prob: STAGE_PROB[f.stage], weighted: f.value * STAGE_PROB[f.stage] }))
  const weightedTotal = weighted.reduce((s, f) => s + f.weighted, 0)

  // Regresi linier sederhana pada pendapatan bulanan (bulan berjalan belum penuh, jadi tidak dipakai)
  const hist = getMonthlyRevenue()
  const base = hist.slice(0, -1)
  const n = base.length
  const xs = base.map((_, i) => i), ys = base.map((m) => m.revenue)
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n
  const slope = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0)
  const intercept = my - slope * mx

  const chart = hist.map((m, i) => ({ month: m.month, revenue: m.revenue, forecast: i === hist.length - 2 ? m.revenue : null }))
  const proj = []
  for (let k = 1; k <= 3; k++) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + k)
    const v = Math.max(0, Math.round(intercept + slope * (n - 1 + k + 1)))
    proj.push({ month: MONTHS[d.getMonth()], revenue: null, forecast: v })
  }
  return { weighted, weightedTotal, chart: [...chart, ...proj], next3: proj.reduce((s, p) => s + p.forecast, 0), slope }
}

export function getOverdueDeals() {
  const today = iso(new Date())
  const cust = index(store.customers), reps = index(store.reps)
  const dayMs = 864e5
  return store.deals
    .filter((d) => isOpen(d) && d.expected_close && d.expected_close < today)
    .map((d) => ({
      id: d.id, title: d.title, value: Number(d.value), stage: d.stage, expected_close: d.expected_close,
      customer: cust[d.customer_id]?.name, rep: reps[d.rep_id]?.name || '-', color: reps[d.rep_id]?.color,
      daysLate: Math.round((new Date(today) - new Date(d.expected_close)) / dayMs),
    }))
    .sort((a, b) => b.value - a.value)
}

export function getChurnRisk() {
  const d = new Date(); d.setDate(d.getDate() - 90)
  const limit = iso(d)
  return store.customers
    .filter((c) => c.status === 'Aktif')
    .map((c) => {
      const mine = store.deals.filter((x) => x.customer_id === c.id)
      const wins = mine.filter((x) => x.stage === 'Menang')
      const lastWon = wins.reduce((m, x) => (x.closed_at && x.closed_at > m ? x.closed_at : m), '') || null
      return { id: c.id, name: c.name, segment: c.segment, city: c.city, lastWon, lifetime: sum(wins), openDeals: mine.filter(isOpen).length }
    })
    .filter((c) => !c.lastWon || c.lastWon < limit)
    .sort((a, b) => b.lifetime - a.lifetime)
}
