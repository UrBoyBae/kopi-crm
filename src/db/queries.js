import { all, one, run } from './database.js'

export const STAGES = ['Prospek', 'Kualifikasi', 'Penawaran', 'Negosiasi', 'Menang', 'Kalah']
export const OPEN_STAGES = ['Prospek', 'Kualifikasi', 'Penawaran', 'Negosiasi']
export const SEGMENTS = ['Kafe', 'Hotel', 'Restoran', 'Retail', 'Kantor']
export const STATUSES = ['Aktif', 'Prospek', 'Nonaktif']

const iso = (d) => d.toISOString().slice(0, 10)
const monthStart = (offset = 0) => {
  const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + offset); return iso(d)
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

/* ---------- Dashboard ---------- */
export function getKpis(months = 12) {
  const thisM = monthStart(0), lastM = monthStart(-1), nextM = monthStart(1)
  const sumWon = (from, to) =>
    one(`SELECT COALESCE(SUM(value),0) AS v, COUNT(*) AS n FROM deals WHERE stage='Menang' AND closed_at >= ? AND closed_at < ?`, [from, to])
  const cur = sumWon(thisM, nextM), prev = sumWon(lastM, thisM)
  const pipeline = one(`SELECT COALESCE(SUM(value),0) AS v, COUNT(*) AS n FROM deals WHERE stage IN ('Prospek','Kualifikasi','Penawaran','Negosiasi')`)
  const wl = one(`SELECT SUM(stage='Menang') AS w, SUM(stage='Kalah') AS l FROM deals WHERE closed_at >= ?`, [monthStart(-(months - 1))])
  const cust = one(`SELECT COUNT(*) AS n FROM customers WHERE status='Aktif'`)
  const totalCust = one(`SELECT COUNT(*) AS n FROM customers`)
  const delta = prev.v ? ((cur.v - prev.v) / prev.v) * 100 : 0
  const winRate = wl.w + wl.l ? (wl.w / (wl.w + wl.l)) * 100 : 0
  return {
    revenue: cur.v, revenueDeals: cur.n, revenueDelta: delta,
    pipeline: pipeline.v, pipelineDeals: pipeline.n,
    winRate, wonCount: wl.w || 0, lostCount: wl.l || 0,
    activeCustomers: cust.n, totalCustomers: totalCust.n,
  }
}

export function getMonthlyRevenue() {
  const start = monthStart(-11)
  const rows = all(
    `SELECT substr(closed_at,1,7) AS ym, SUM(value) AS revenue, COUNT(*) AS deals
     FROM deals WHERE stage='Menang' AND closed_at >= ? GROUP BY ym`, [start])
  const map = Object.fromEntries(rows.map((r) => [r.ym, r]))
  const out = []
  for (let i = -11; i <= 0; i++) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + i)
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    out.push({ month: MONTHS[d.getMonth()], ym, revenue: map[ym]?.revenue || 0, deals: map[ym]?.deals || 0 })
  }
  return out
}

export function getFunnel() {
  const rows = all(`SELECT stage, COUNT(*) AS n, COALESCE(SUM(value),0) AS value FROM deals GROUP BY stage`)
  const map = Object.fromEntries(rows.map((r) => [r.stage, r]))
  return STAGES.map((s) => ({ stage: s, n: map[s]?.n || 0, value: map[s]?.value || 0 }))
}

export function getRevenueByProduct(months = 12) {
  return all(
    `SELECT p.name, p.category, COALESCE(SUM(d.value),0) AS revenue
     FROM products p LEFT JOIN deals d ON d.product_id=p.id AND d.stage='Menang' AND d.closed_at >= ?
     GROUP BY p.id ORDER BY revenue DESC`, [monthStart(-(months - 1))])
}

export function getRevenueBySegment(months = 12) {
  return all(
    `SELECT c.segment AS name, COALESCE(SUM(d.value),0) AS revenue
     FROM deals d JOIN customers c ON c.id=d.customer_id
     WHERE d.stage='Menang' AND d.closed_at >= ? GROUP BY c.segment ORDER BY revenue DESC`, [monthStart(-(months - 1))])
}

export function getLeaderboard() {
  return all(
    `SELECT r.id, r.name, r.region, r.color, r.annual_target AS target,
            COALESCE(SUM(CASE WHEN d.stage='Menang' AND d.closed_at >= ? THEN d.value END),0) AS won,
            SUM(CASE WHEN d.stage='Menang' AND d.closed_at >= ? THEN 1 ELSE 0 END) AS wonCount,
            COALESCE(SUM(CASE WHEN d.stage IN ('Prospek','Kualifikasi','Penawaran','Negosiasi') THEN d.value END),0) AS open
     FROM sales_reps r LEFT JOIN deals d ON d.rep_id=r.id
     GROUP BY r.id ORDER BY won DESC`, [monthStart(-11), monthStart(-11)])
}

export function getTopCustomers(limit = 5, months = 12) {
  return all(
    `SELECT c.id, c.name, c.segment, c.city, SUM(d.value) AS revenue, COUNT(*) AS deals
     FROM deals d JOIN customers c ON c.id=d.customer_id
     WHERE d.stage='Menang' AND d.closed_at >= ? GROUP BY c.id ORDER BY revenue DESC LIMIT ?`, [monthStart(-(months - 1)), limit])
}

export function getRecentWins(limit = 6) {
  return all(
    `SELECT d.id, d.title, d.value, d.closed_at, r.name AS rep, r.color
     FROM deals d JOIN sales_reps r ON r.id=d.rep_id
     WHERE d.stage='Menang' ORDER BY d.closed_at DESC, d.id DESC LIMIT ?`, [limit])
}

/* ---------- Lookups ---------- */
export const getReps = () => all('SELECT * FROM sales_reps ORDER BY name')
export const getProducts = () => all('SELECT * FROM products ORDER BY name')

/* ---------- Customers ---------- */
export function getCustomers() {
  return all(
    `SELECT c.*, COALESCE(SUM(CASE WHEN d.stage='Menang' THEN d.value END),0) AS revenue,
            COUNT(d.id) AS dealCount
     FROM customers c LEFT JOIN deals d ON d.customer_id=c.id
     GROUP BY c.id ORDER BY c.name`)
}
export function saveCustomer(c) {
  const f = [c.name, c.segment, c.city, c.contact, c.email, c.phone, c.status]
  if (c.id) run('UPDATE customers SET name=?, segment=?, city=?, contact=?, email=?, phone=?, status=? WHERE id=?', [...f, c.id])
  else run('INSERT INTO customers (name, segment, city, contact, email, phone, status, created_at) VALUES (?,?,?,?,?,?,?,?)', [...f, iso(new Date())])
}
export const deleteCustomer = (id) => run('DELETE FROM customers WHERE id=?', [id])

/* ---------- Deals ---------- */
export function getDeals() {
  return all(
    `SELECT d.*, c.name AS customer, r.name AS rep, r.color AS repColor, p.name AS product
     FROM deals d JOIN customers c ON c.id=d.customer_id
     JOIN sales_reps r ON r.id=d.rep_id JOIN products p ON p.id=d.product_id
     ORDER BY d.created_at DESC, d.id DESC`)
}
export function saveDeal(d) {
  const closed = d.stage === 'Menang' || d.stage === 'Kalah'
  const closedAt = closed ? d.closed_at || iso(new Date()) : null
  const f = [d.title, d.customer_id, d.rep_id, d.product_id, d.quantity, d.value, d.stage, d.expected_close || null, closedAt]
  if (d.id) run('UPDATE deals SET title=?, customer_id=?, rep_id=?, product_id=?, quantity=?, value=?, stage=?, expected_close=?, closed_at=? WHERE id=?', [...f, d.id])
  else run('INSERT INTO deals (title, customer_id, rep_id, product_id, quantity, value, stage, expected_close, closed_at, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)', [...f, iso(new Date())])
}
export function moveDeal(id, stage) {
  const closed = stage === 'Menang' || stage === 'Kalah'
  run('UPDATE deals SET stage=?, closed_at=? WHERE id=?', [stage, closed ? iso(new Date()) : null, id])
}
export const deleteDeal = (id) => run('DELETE FROM deals WHERE id=?', [id])

/* ---------- Analisis & Prediksi ---------- */
export const STAGE_PROB = { Prospek: 0.1, Kualifikasi: 0.25, Penawaran: 0.5, Negosiasi: 0.75 }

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
  return all(
    `SELECT d.id, d.title, d.value, d.stage, d.expected_close, c.name AS customer, r.name AS rep, r.color,
            CAST(julianday(?) - julianday(d.expected_close) AS INTEGER) AS daysLate
     FROM deals d JOIN customers c ON c.id=d.customer_id JOIN sales_reps r ON r.id=d.rep_id
     WHERE d.stage IN ('Prospek','Kualifikasi','Penawaran','Negosiasi') AND d.expected_close < ?
     ORDER BY d.value DESC`, [iso(new Date()), iso(new Date())])
}

export function getChurnRisk() {
  const d = new Date(); d.setDate(d.getDate() - 90)
  return all(
    `SELECT c.id, c.name, c.segment, c.city,
            MAX(CASE WHEN d.stage='Menang' THEN d.closed_at END) AS lastWon,
            COALESCE(SUM(CASE WHEN d.stage='Menang' THEN d.value END),0) AS lifetime,
            SUM(CASE WHEN d.stage IN ('Prospek','Kualifikasi','Penawaran','Negosiasi') THEN 1 ELSE 0 END) AS openDeals
     FROM customers c LEFT JOIN deals d ON d.customer_id=c.id
     WHERE c.status='Aktif'
     GROUP BY c.id
     HAVING lastWon IS NULL OR lastWon < ?
     ORDER BY lifetime DESC`, [iso(d)])
}
