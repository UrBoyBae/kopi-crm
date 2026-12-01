import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, Search, Check } from 'lucide-react'

/**
 * Dropdown dengan kolom pencarian.
 * options: [{ value, label, hint? }]
 */
export default function SearchSelect({ value, onChange, options, placeholder = 'Pilih…', ariaLabel, className = '' }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState(null)
  const btnRef = useRef(null)
  const listRef = useRef(null)
  const inputRef = useRef(null)

  const selected = options.find((o) => String(o.value) === String(value))
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase()
    return t ? options.filter((o) => `${o.label} ${o.hint || ''}`.toLowerCase().includes(t)) : options
  }, [options, q])

  const place = () => {
    const r = btnRef.current?.getBoundingClientRect()
    if (!r) return
    const maxH = 320
    const below = window.innerHeight - r.bottom
    const up = below < maxH && r.top > below
    setPos({ left: r.left, width: r.width, top: up ? undefined : r.bottom + 6, bottom: up ? window.innerHeight - r.top + 6 : undefined, maxH: Math.min(maxH, (up ? r.top : below) - 16) })
  }

  const close = () => { setOpen(false); setQ('') }
  const openMenu = () => {
    place(); setOpen(true)
    const i = options.findIndex((o) => String(o.value) === String(value))
    setActive(Math.max(i, 0))
  }
  const choose = (o) => { onChange(o.value); close(); btnRef.current?.focus() }

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onDown = (e) => {
      if (!btnRef.current?.contains(e.target) && !listRef.current?.contains(e.target)) close()
    }
    const reposition = () => place()
    document.addEventListener('mousedown', onDown)
    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    return () => {
      document.removeEventListener('mousedown', onDown)
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
    }
  }, [open])

  useEffect(() => { setActive(0) }, [q])
  useEffect(() => {
    if (open) listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [active, open, filtered])

  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, filtered.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); if (filtered[active]) choose(filtered[active]) }
    else if (e.key === 'Escape') { e.stopPropagation(); close(); btnRef.current?.focus() }
    else if (e.key === 'Tab') close()
  }

  return (
    <>
      <button type="button" ref={btnRef} className={`select-btn ${className}`} aria-haspopup="listbox" aria-expanded={open}
        aria-label={ariaLabel} onClick={() => (open ? close() : openMenu())}
        onKeyDown={(e) => { if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); openMenu() } }}>
        <span className={selected ? '' : 'ph'}>{selected ? selected.label : placeholder}</span>
        <ChevronDown size={16} />
      </button>
      {open && pos && createPortal(
        <div ref={listRef} className="select-menu" style={{ left: pos.left, width: Math.max(pos.width, 220), top: pos.top, bottom: pos.bottom, maxHeight: pos.maxH + 60 }} onKeyDown={onKey}>
          <div className="select-search">
            <Search size={15} />
            <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ketik untuk mencari" aria-label="Cari opsi" />
          </div>
          <ul role="listbox" style={{ maxHeight: pos.maxH }}>
            {filtered.map((o, i) => (
              <li key={o.value} role="option" aria-selected={String(o.value) === String(value)} data-active={i === active}
                className={`${i === active ? 'active' : ''}`} onMouseEnter={() => setActive(i)} onClick={() => choose(o)}>
                <span className="grow"><span className="t">{o.label}</span>{o.hint && <span className="s">{o.hint}</span>}</span>
                {String(o.value) === String(value) && <Check size={15} />}
              </li>
            ))}
            {!filtered.length && <li className="none">Tidak ada hasil untuk “{q}”</li>}
          </ul>
        </div>, document.body)}
    </>
  )
}
