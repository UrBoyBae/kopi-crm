// Data contoh: distributor kopi B2B fiktif "Kopi Nusantara"
const mulberry32 = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const rnd = mulberry32(20260601)
const int = (min, max) => Math.floor(rnd() * (max - min + 1)) + min
const pick = (arr) => arr[Math.floor(rnd() * arr.length)]
const iso = (d) => d.toISOString().slice(0, 10)
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d }
const daysAhead = (n) => daysAgo(-n)

const REPS = [
  ['Aditya Pratama', 'Bandung & Jawa Barat', 600_000_000, '#0E6B5C'],
  ['Sari Wulandari', 'Jakarta', 450_000_000, '#F2A93B'],
  ['Budi Santoso', 'Jawa Tengah & DIY', 450_000_000, '#3B7DDD'],
  ['Maya Kusuma', 'Surabaya & Jawa Timur', 600_000_000, '#8A5CC2'],
  ['Rizky Hidayat', 'Bali & Nusa Tenggara', 400_000_000, '#E5735B'],
]

const PRODUCTS = [
  ['Arabika Gayo Natural', 'Biji Kopi', 'kg', 185_000],
  ['Arabika Kintamani Honey', 'Biji Kopi', 'kg', 210_000],
  ['Robusta Lampung', 'Biji Kopi', 'kg', 95_000],
  ['Toraja Sapan Washed', 'Biji Kopi', 'kg', 240_000],
  ['House Blend Espresso', 'Blend', 'kg', 150_000],
  ['Kapsul Espresso Nusantara', 'Kapsul', 'box', 120_000],
]

const CUSTOMERS = [
  ['Kafe Senja Braga', 'Kafe', 'Bandung'], ['Hotel Lembang Asri', 'Hotel', 'Bandung'],
  ['Warung Kopi Tarra', 'Kafe', 'Bandung'], ['Roti & Kopi Dago', 'Kafe', 'Bandung'],
  ['Resto Sawah Ciwidey', 'Restoran', 'Bandung'], ['Kopi Kenangan Sudirman', 'Kafe', 'Jakarta'],
  ['Hotel Cikini Grand', 'Hotel', 'Jakarta'], ['Menara Kopi Kuningan', 'Kantor', 'Jakarta'],
  ['Dapur Betawi Rasa', 'Restoran', 'Jakarta'], ['Toko Biji Menteng', 'Retail', 'Jakarta'],
  ['Kafe Malioboro Pagi', 'Kafe', 'Yogyakarta'], ['Hotel Tugu Raya', 'Hotel', 'Yogyakarta'],
  ['Kopi Joss Kampung', 'Kafe', 'Yogyakarta'], ['Pasar Raya Semarang', 'Retail', 'Semarang'],
  ['Resto Lawang Sewu', 'Restoran', 'Semarang'], ['Kafe Tunjungan', 'Kafe', 'Surabaya'],
  ['Hotel Majapahit Plaza', 'Hotel', 'Surabaya'], ['Kantor Pusat Rungkut', 'Kantor', 'Surabaya'],
  ['Warkop Arek Malang', 'Kafe', 'Malang'], ['Toko Oleh-oleh Batu', 'Retail', 'Malang'],
  ['Villa Ubud Serene', 'Hotel', 'Bali'], ['Kafe Canggu Wave', 'Kafe', 'Bali'],
  ['Resto Jimbaran Bay', 'Restoran', 'Bali'], ['Coworking Seminyak', 'Kantor', 'Bali'],
]

const STAGE_WEIGHTS = [
  ['Prospek', 10], ['Kualifikasi', 9], ['Penawaran', 9], ['Negosiasi', 8], ['Menang', 48], ['Kalah', 16],
]
const pickStage = () => {
  const total = STAGE_WEIGHTS.reduce((s, [, w]) => s + w, 0)
  let r = rnd() * total
  for (const [stage, w] of STAGE_WEIGHTS) { if ((r -= w) <= 0) return stage }
  return 'Menang'
}

export function generateSeed() {
  const reps = REPS.map(([name, region, annual_target, color]) => ({ name, region, annual_target, color }))
  const products = PRODUCTS.map(([name, category, unit, price]) => ({ name, category, unit, price }))

  const contacts = ['Andi', 'Dewi', 'Rudi', 'Lina', 'Hendra', 'Putri', 'Fajar', 'Nina', 'Bayu', 'Citra']
  const customers = CUSTOMERS.map(([name, segment, city], i) => {
    const contact = `${pick(contacts)} ${pick(['Saputra', 'Lestari', 'Wijaya', 'Permana', 'Anggraini'])}`
    const slug = name.toLowerCase().replace(/[^a-z]+/g, '')
    const status = i % 9 === 8 ? 'Nonaktif' : i % 7 === 6 ? 'Prospek' : 'Aktif'
    return { name, segment, city, contact, email: `${slug}@contoh.id`, phone: `0812-${int(1000, 9999)}-${int(1000, 9999)}`, status, created_at: iso(daysAgo(int(60, 480))) }
  })

  const cityToRep = { Bandung: 1, Jakarta: 2, Yogyakarta: 3, Semarang: 3, Surabaya: 4, Malang: 4, Bali: 5 }
  const deals = []
  for (let i = 0; i < 110; i++) {
    const cid = int(1, CUSTOMERS.length)
    const city = CUSTOMERS[cid - 1][2]
    const repIdx = rnd() < 0.85 ? cityToRep[city] : int(1, REPS.length)
    const pid = int(1, PRODUCTS.length)
    const [pname, , unit, price] = PRODUCTS[pid - 1]
    const quantity = unit === 'box' ? int(20, 200) : int(40, 700)
    const value = Math.round((price * quantity) / 100_000) * 100_000
    const stage = pickStage()
    const closed = stage === 'Menang' || stage === 'Kalah'
    let created_at, expected_close = null, closed_at = null
    if (closed) {
      const closeDate = daysAgo(rnd() < 0.1 ? int(0, 2) : int(1, 360)) // sebagian baru ditutup agar KPI bulan berjalan terisi
      closed_at = iso(closeDate)
      const c = new Date(closeDate); c.setDate(c.getDate() - int(10, 60)); created_at = iso(c)
    } else {
      created_at = iso(daysAgo(int(2, 75)))
      expected_close = iso(daysAhead(int(-25, 60)))
    }
    deals.push({
      title: `${pname} untuk ${CUSTOMERS[cid - 1][0]}`,
      customerName: CUSTOMERS[cid - 1][0], repName: REPS[repIdx - 1][0], productName: pname,
      quantity, value, stage, created_at, expected_close, closed_at,
    })
  }
  return { reps, products, customers, deals }
}
