export const rupiah = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID')
export function rupiahShort(n) {
  const a = Math.abs(n)
  const f = (v, s) => `Rp ${v.toLocaleString('id-ID', { maximumFractionDigits: 1 })} ${s}`
  if (a >= 1e9) return f(n / 1e9, 'M')
  if (a >= 1e6) return f(n / 1e6, 'jt')
  if (a >= 1e3) return f(n / 1e3, 'rb')
  return `Rp ${Math.round(n)}`
}
export const compact = (n) => {
  const a = Math.abs(n)
  if (a >= 1e9) return (n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' M'
  if (a >= 1e6) return Math.round(n / 1e6) + ' jt'
  return n
}
export const dateId = (s) => s ? new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'
export const initials = (name) => name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
