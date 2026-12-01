import { useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, Download } from 'lucide-react'
import { exportCsv } from '../exportCsv.js'
import { getCustomers, SEGMENTS, STATUSES } from '../db/queries.js'
import { saveCustomer, deleteCustomer } from '../db/data.js'
import { rupiahShort } from '../format.js'
import { Modal, Field, Avatar, SEGMENT_PILL, STATUS_PILL } from '../components/ui.jsx'
import SearchSelect from '../components/SearchSelect.jsx'

const EMPTY = { name: '', segment: 'Kafe', city: '', contact: '', email: '', phone: '', status: 'Aktif' }

export default function Customers({ version, onChange, toast }) {
  const rows = useMemo(() => getCustomers(), [version])
  const [q, setQ] = useState('')
  const [segment, setSegment] = useState('')
  const [status, setStatus] = useState('')
  const [form, setForm] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [busy, setBusy] = useState(false)

  const filtered = rows.filter((r) =>
    (!segment || r.segment === segment) && (!status || r.status === status) &&
    (`${r.name} ${r.city} ${r.contact}`.toLowerCase().includes(q.toLowerCase())))

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await saveCustomer(form)
      toast(form.id ? 'Pelanggan diperbarui' : 'Pelanggan ditambahkan')
      setForm(null); await onChange()
    } catch (err) { toast('Gagal menyimpan: ' + err.message) }
    setBusy(false)
  }
  const confirmDelete = async () => {
    setBusy(true)
    try {
      await deleteCustomer(removing.id)
      toast('Pelanggan dihapus'); setRemoving(null); await onChange()
    } catch (err) { toast('Gagal menghapus: ' + err.message) }
    setBusy(false)
  }

  return (
    <>
      <div className="toolbar">
        <div className="search">
          <Search size={17} />
          <input className="input" placeholder="Cari nama, kota, atau kontak" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari pelanggan" />
        </div>
        <select className="select" value={segment} onChange={(e) => setSegment(e.target.value)} aria-label="Filter segmen">
          <option value="">Semua segmen</option>{SEGMENTS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter status">
          <option value="">Semua status</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className="btn" style={{ marginLeft: 'auto' }} onClick={() => exportCsv('pelanggan.csv', filtered, [
          { key: 'name', label: 'Nama' }, { key: 'segment', label: 'Segmen' }, { key: 'city', label: 'Kota' }, { key: 'contact', label: 'Kontak' },
          { key: 'email', label: 'Email' }, { key: 'phone', label: 'Telepon' }, { key: 'status', label: 'Status' }, { key: 'revenue', label: 'Total pembelian (Rp)' }])}><Download size={16} /> Ekspor CSV</button>
        <button className="btn primary" onClick={() => setForm(EMPTY)}><Plus size={17} /> Tambah pelanggan</button>
      </div>

      <div className="card" style={{ padding: 8 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Pelanggan</th><th>Segmen</th><th>Kota</th><th>Kontak</th><th>Status</th><th className="num">Total pembelian</th><th /></tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td><div className="cell-name"><Avatar name={c.name} /><div><div style={{ fontWeight: 600 }}>{c.name}</div><div style={{ color: 'var(--muted)', fontSize: 12.5 }}>{c.email}</div></div></div></td>
                  <td><span className={`pill ${SEGMENT_PILL[c.segment]}`}>{c.segment}</span></td>
                  <td>{c.city}</td>
                  <td>{c.contact}<div style={{ color: 'var(--muted)', fontSize: 12.5 }}>{c.phone}</div></td>
                  <td><span className={`pill ${STATUS_PILL[c.status]}`}>{c.status}</span></td>
                  <td className="num"><b>{rupiahShort(c.revenue)}</b><div style={{ color: 'var(--muted)', fontSize: 12.5 }}>{c.dealCount} deal</div></td>
                  <td className="num" style={{ whiteSpace: 'nowrap' }}>
                    <button className="icon-btn" aria-label={`Ubah ${c.name}`} onClick={() => setForm(c)}><Pencil size={16} /></button>
                    <button className="icon-btn danger" aria-label={`Hapus ${c.name}`} onClick={() => setRemoving(c)}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && <div className="empty"><strong>Tidak ada pelanggan yang cocok</strong>Ubah kata kunci atau filter, atau tambahkan pelanggan baru.</div>}
        </div>
      </div>

      {form && (
        <Modal title={form.id ? 'Ubah pelanggan' : 'Tambah pelanggan'} onClose={() => setForm(null)}
          footer={<><button type="button" className="btn" onClick={() => setForm(null)}>Batal</button><button form="cust-form" className="btn primary" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan'}</button></>}>
          <form id="cust-form" className="modal-body" onSubmit={submit}>
            <Field label="Nama pelanggan" full><input className="input" required value={form.name} onChange={set('name')} /></Field>
            <Field label="Segmen"><SearchSelect ariaLabel="Segmen" value={form.segment} onChange={(v) => setForm({ ...form, segment: v })} options={SEGMENTS.map((s) => ({ value: s, label: s }))} /></Field>
            <Field label="Status"><SearchSelect ariaLabel="Status" value={form.status} onChange={(v) => setForm({ ...form, status: v })} options={STATUSES.map((s) => ({ value: s, label: s }))} /></Field>
            <Field label="Kota"><input className="input" required value={form.city} onChange={set('city')} /></Field>
            <Field label="Nama kontak"><input className="input" required value={form.contact} onChange={set('contact')} /></Field>
            <Field label="Email"><input className="input" type="email" value={form.email || ''} onChange={set('email')} /></Field>
            <Field label="Telepon"><input className="input" value={form.phone || ''} onChange={set('phone')} /></Field>
          </form>
        </Modal>
      )}

      {removing && (
        <Modal title="Hapus pelanggan?" onClose={() => setRemoving(null)}
          footer={<><button className="btn" onClick={() => setRemoving(null)}>Batal</button><button className="btn primary" style={{ background: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={confirmDelete} disabled={busy}>Hapus pelanggan</button></>}>
          <p className="confirm-text">{removing.name} dan {removing.dealCount} deal miliknya akan dihapus permanen.</p>
        </Modal>
      )}
    </>
  )
}
