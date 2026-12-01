import { supabase } from './supabase.js'
import { generateSeed } from './seed.js'
import { store } from './store.js'

const iso = (d) => d.toISOString().slice(0, 10)
const ok = ({ data, error }) => {
  if (error) throw new Error(error.message)
  return data
}

async function fetchAll(table) {
  const rows = []
  for (let from = 0; ; from += 1000) {
    const data = ok(await supabase.from(table).select('*').range(from, from + 999))
    rows.push(...data)
    if (data.length < 1000) break
  }
  return rows
}

export async function loadData() {
  const [reps, products, customers, deals] = await Promise.all(
    ['sales_reps', 'products', 'customers', 'deals'].map(fetchAll))
  Object.assign(store, { reps, products, customers, deals })
}

async function seedData() {
  const s = generateSeed()
  const map = (rows) => Object.fromEntries(rows.map((r) => [r.name, r.id]))
  const reps = map(ok(await supabase.from('sales_reps').insert(s.reps).select('id,name')))
  const products = map(ok(await supabase.from('products').insert(s.products).select('id,name')))
  const customers = map(ok(await supabase.from('customers').insert(s.customers).select('id,name')))
  const deals = s.deals.map(({ customerName, repName, productName, ...d }) => ({
    ...d, customer_id: customers[customerName], rep_id: reps[repName], product_id: products[productName],
  }))
  ok(await supabase.from('deals').insert(deals))
}

/** Dipanggil saat aplikasi dibuka: memuat data, dan mengisi data contoh jika database masih kosong. */
async function clearAll() {
  for (const t of ['deals', 'customers', 'products', 'sales_reps']) {
    ok(await supabase.from(t).delete().gte('id', 0))
  }
}

export async function initData() {
  await loadData()
  const empty = !store.reps.length && !store.customers.length && !store.deals.length && !store.products.length
  if (empty) {
    try { await seedData() } catch (e) {
      await clearAll().catch(() => {}) // jangan tinggalkan data setengah terisi
      throw e
    }
    await loadData()
  }
}

export async function resetData() {
  await clearAll()
  await seedData()
  await loadData()
}

/* ---------- Pelanggan ---------- */
export async function saveCustomer(c) {
  const row = { name: c.name, segment: c.segment, city: c.city, contact: c.contact, email: c.email || null, phone: c.phone || null, status: c.status }
  if (c.id) ok(await supabase.from('customers').update(row).eq('id', c.id))
  else ok(await supabase.from('customers').insert({ ...row, created_at: iso(new Date()) }))
}
export async function deleteCustomer(id) {
  ok(await supabase.from('customers').delete().eq('id', id))
}

/* ---------- Deal ---------- */
export async function saveDeal(d) {
  const closed = d.stage === 'Menang' || d.stage === 'Kalah'
  const row = {
    title: d.title, customer_id: d.customer_id, rep_id: d.rep_id, product_id: d.product_id,
    quantity: d.quantity, value: d.value, stage: d.stage, expected_close: d.expected_close || null,
    closed_at: closed ? d.closed_at || iso(new Date()) : null,
  }
  if (d.id) ok(await supabase.from('deals').update(row).eq('id', d.id))
  else ok(await supabase.from('deals').insert({ ...row, created_at: iso(new Date()) }))
}
export async function moveDeal(id, stage) {
  const closed = stage === 'Menang' || stage === 'Kalah'
  ok(await supabase.from('deals').update({ stage, closed_at: closed ? iso(new Date()) : null }).eq('id', id))
}
export async function deleteDeal(id) {
  ok(await supabase.from('deals').delete().eq('id', id))
}
