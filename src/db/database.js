import initSqlJs from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import schema from '../../database/schema.sql?raw'
import { seedDatabase } from './seed.js'

const STORAGE_KEY = 'kopi-nusantara-crm.sqlite.v2'
let db = null

const toBase64 = (u8) => {
  let s = ''
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000))
  return btoa(s)
}
const fromBase64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, toBase64(db.export()))
  } catch (e) {
    console.warn('Gagal menyimpan database ke localStorage', e)
  }
}

function createFresh(SQL) {
  db = new SQL.Database()
  db.run('PRAGMA foreign_keys = ON;')
  db.run(schema)
  seedDatabase(db)
  persist()
}

export async function initDb() {
  const SQL = await initSqlJs({ locateFile: () => wasmUrl })
  let saved = null
  try { saved = localStorage.getItem(STORAGE_KEY) } catch { /* ignore */ }
  if (saved) {
    try {
      db = new SQL.Database(fromBase64(saved))
      db.run('PRAGMA foreign_keys = ON;')
      return
    } catch (e) {
      console.warn('Database tersimpan rusak, membuat ulang.', e)
    }
  }
  createFresh(SQL)
}

export async function resetDb() {
  try { localStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
  const SQL = await initSqlJs({ locateFile: () => wasmUrl })
  createFresh(SQL)
}

export function all(sql, params = []) {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const rows = []
  while (stmt.step()) rows.push(stmt.getAsObject())
  stmt.free()
  return rows
}

export function one(sql, params = []) {
  return all(sql, params)[0] || null
}

export function run(sql, params = []) {
  db.run(sql, params)
  persist()
}
