import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Search, Download } from 'lucide-react'
import { exportCsv } from '../exportCsv.js'
import { getDeals, getCustomers, getReps, getProducts, STAGES } from '../db/queries.js'
import { saveDeal, moveDeal, deleteDeal } from '../db/data.js'
import { rupiahShort, dateId } from '../format.js'
import { Modal, Field, Avatar, STAGE_COLOR } from '../components/ui.jsx'
import SearchSelect from '../components/SearchSelect.jsx'

export default function Deals({ version, onChange, toast }) {
  const { deals, customers, reps, products } = useMemo(() => ({
    deals: getDeals(), customers: getCustomers(), reps: getReps(), products: getProducts(),
  }), [version])
  const [q, setQ] = useState('')
  const [repFilter, setRepFilter] = useState('')
  const [form, setForm] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [dragId, setDragId] = useState(null)
  const [overStage, setOverStage] = useState(null)
  const [busy, setBusy] = useState(false)

  const customerOpts = customers.map((c) => ({ value: c.id, label: c.name, hint: `${c.segment} · ${c.city}` }))
  const repOpts = reps.map((r) => ({ value: r.id, label: r.name, hint: r.region }))
  const productOpts = products.map((p) => ({ value: p.id, label: p.name, hint: p.category }))
  const stageOpts = STAGES.map((s) => ({ value: s, label: s }))
  const pickNum = (k) => (v) => setNum(k)({ target: { value: v } })
  const pick = (k) => (v) => setForm({ ...form, [k]: v })

  const visible = deals.filter((d) =>
    (!repFilter || String(d.rep_id) === repFilter) && `${d.title} ${d.customer}`.toLowerCase().includes(q.toLowerCase()))

  // Kolom selesai hanya menampilkan deal 30 hari terakhir agar papan tetap ringkas
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 30)
  const cutoffIso = cutoff.toISOString().slice(0, 10)
  const forStage = (s) => visible.filter((d) => d.stage === s && (s !== 'Menang' && s !== 'Kalah' || d.closed_at >= cutoffIso))

  const blank = () => ({
    title: '', customer_id: customers[0]?.id, rep_id: reps[0]?.id, product_id: products[0]?.id,
    quantity: 100, value: products[0] ? products[0].price * 100 : 0, stage: 'Prospek', expected_close: '',
  })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const setNum = (k) => (e) => {
    const next = { ...form, [k]: Number(e.target.value) }
    if (k === 'quantity' || k === 'product_id') {
      const p = products.find((x) => x.id === Number(next.product_id))
      if (p) next.value = p.price * next.quantity
    }
    setForm(next)
  }
  const submit = async (e) => {
    e.preventDefault()
    const c = customers.find((x) => x.id === Number(form.customer_id))
    const p = products.find((x) => x.id === Number(form.product_id))
    const title = form.title.trim() || `${p.name} untuk ${c.name}`
    setBusy(true)
    try {
      await saveDeal({ ...form, title, customer_id: Number(form.customer_id), rep_id: Number(form.rep_id), product_id: Number(form.product_id) })
      toast(form.id ? 'Deal diperbarui' : 'Deal ditambahkan'); setForm(null); await onChange()
    } catch (err) { toast('Gagal menyimpan: ' + err.message) }
    setBusy(false)
  }
  const drop = async (stage) => {
    const id = dragId
    setDragId(null); setOverStage(null)
    const d = deals.find((x) => x.id === id)
    if (!d || d.stage === stage) return
    try { await moveDeal(id, stage); toast(`Dipindahkan ke ${stage}`); await onChange() }
    catch (err) { toast('Gagal memindahkan: ' + err.message) }
  }
  const confirmRemove = async () => {
    setBusy(true)
    try { await deleteDeal(removing.id); toast('Deal dihapus'); setRemoving(null); await onChange() }
    catch (err) { toast('Gagal menghapus: ' + err.message) }
    setBusy(false)
  }

  return (
    <>
      <div className="toolbar">
        <div className="search">
          <Search size={17} />
          <input className="input" placeholder="Cari deal atau pelanggan" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari deal" />
        </div>
        <SearchSelect className="auto" ariaLabel="Filter sales" value={repFilter} onChange={(v) => setRepFilter(String(v))}
          options={[{ value: '', label: 'Semua sales' }, ...repOpts]} />
        <button className="btn" style={{ marginLeft: 'auto' }} onClick={() => exportCsv('deal.csv', visible, [
          { key: 'title', label: 'Deal' }, { key: 'customer', label: 'Pelanggan' }, { key: 'rep', label: 'Sales' }, { key: 'product', label: 'Produk' },
          { key: 'quantity', label: 'Jumlah' }, { key: 'value', label: 'Nilai (Rp)' }, { key: 'stage', label: 'Tahap' },
          { key: 'created_at', label: 'Dibuat' }, { key: 'expected_close', label: 'Target closing' }, { key: 'closed_at', label: 'Ditutup' }])}><Download size={16} /> Ekspor CSV</button>
        <button className="btn primary" onClick={() => setForm(blank())}><Plus size={17} /> Tambah deal</button>
      </div>

      <div className="board">
        {STAGES.map((stage) => {
          const items = forStage(stage)
          const total = items.reduce((s, d) => s + d.value, 0)
          return (
            <div key={stage} className={`col ${overStage === stage ? 'over' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setOverStage(stage) }}
              onDragLeave={() => setOverStage((s) => (s === stage ? null : s))}
              onDrop={() => drop(stage)}>
              <div className="col-head">
                <h3><span className="dot" style={{ background: STAGE_COLOR[stage] }} />{stage}</h3>
                <small>{items.length} · {rupiahShort(total)}</small>
              </div>
              {items.map((d) => (
                <article key={d.id} className={`deal ${dragId === d.id ? 'dragging' : ''}`} draggable
                  onDragStart={() => setDragId(d.id)} onDragEnd={() => { setDragId(null); setOverStage(null) }}>
                  <div className="deal-title">{d.title}</div>
                  <div className="deal-cust">{d.customer}{d.expected_close ? ` · target ${dateId(d.expected_close)}` : d.closed_at ? ` · ditutup ${dateId(d.closed_at)}` : ''}</div>
                  <div className="deal-foot">
                    <span className="amount">{rupiahShort(d.value)}</span>
                    <span className="deal-actions">
                      <button className="icon-btn" aria-label="Ubah deal" onClick={() => setForm({ ...d, expected_close: d.expected_close || '' })}><Pencil size={14} /></button>
                      <button className="icon-btn danger" aria-label="Hapus deal" onClick={() => setRemoving(d)}><Trash2 size={14} /></button>
                    </span>
                    <span title={d.rep}><Avatar name={d.rep} color={d.repColor} /></span>
                  </div>
                </article>
              ))}
              {!items.length && <p style={{ color: 'var(--muted)', textAlign: 'center', padding: '18px 0', fontSize: 13 }}>Seret deal ke sini</p>}
            </div>
          )
        })}
      </div>
      <p style={{ color: 'var(--muted)', fontSize: 12.5, marginTop: 6 }}>Kolom Menang dan Kalah menampilkan deal 30 hari terakhir.</p>

      {form && (
        <Modal title={form.id ? 'Ubah deal' : 'Tambah deal'} onClose={() => setForm(null)}
          footer={<><button type="button" className="btn" onClick={() => setForm(null)}>Batal</button><button form="deal-form" className="btn primary" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button></>}>
          <form id="deal-form" className="modal-body" onSubmit={submit}>
            <Field label="Judul deal (opsional)" full><input className="input" value={form.title} onChange={set('title')} placeholder="Dibuat otomatis jika kosong" /></Field>
            <Field label="Pelanggan"><SearchSelect ariaLabel="Pelanggan" value={form.customer_id} onChange={pick('customer_id')} options={customerOpts} placeholder="Pilih pelanggan" /></Field>
            <Field label="Sales"><SearchSelect ariaLabel="Sales" value={form.rep_id} onChange={pick('rep_id')} options={repOpts} placeholder="Pilih sales" /></Field>
            <Field label="Produk"><SearchSelect ariaLabel="Produk" value={form.product_id} onChange={pickNum('product_id')} options={productOpts} placeholder="Pilih produk" /></Field>
            <Field label="Jumlah"><input className="input" type="number" min="1" required value={form.quantity} onChange={setNum('quantity')} /></Field>
            <Field label="Nilai deal (Rp)"><input className="input" type="number" min="0" required value={form.value} onChange={setNum('value')} /></Field>
            <Field label="Tahap"><SearchSelect ariaLabel="Tahap" value={form.stage} onChange={pick('stage')} options={stageOpts} /></Field>
            <Field label="Target closing" full><input className="input" type="date" value={form.expected_close} onChange={set('expected_close')} /></Field>
          </form>
        </Modal>
      )}

      {removing && (
        <Modal title="Hapus deal?" onClose={() => setRemoving(null)}
          footer={<><button className="btn" onClick={() => setRemoving(null)}>Batal</button><button className="btn primary" style={{ background: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={confirmRemove} disabled={busy}>Hapus deal</button></>}>
          <p className="confirm-text">{removing.title} akan dihapus permanen.</p>
        </Modal>
      )}
    </>
  )
}
