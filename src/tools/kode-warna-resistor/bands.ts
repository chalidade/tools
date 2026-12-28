// Resistor colour code (IEC 60062): digits, multiplier, tolerance and
// temperature coefficient, plus the E-series to say whether a value is a
// standard part.

export interface Color {
  key: string
  id: string
  en: string
  hex: string
  digit?: number
  mult?: number
  tol?: number
  tcr?: number
}

export const COLORS: Color[] = [
  { key: 'black', id: 'Hitam', en: 'Black', hex: '#111111', digit: 0, mult: 1, tcr: 250 },
  { key: 'brown', id: 'Cokelat', en: 'Brown', hex: '#7a4a1f', digit: 1, mult: 10, tol: 1, tcr: 100 },
  { key: 'red', id: 'Merah', en: 'Red', hex: '#d32222', digit: 2, mult: 100, tol: 2, tcr: 50 },
  { key: 'orange', id: 'Oranye', en: 'Orange', hex: '#f07f13', digit: 3, mult: 1e3, tol: 0.05, tcr: 15 },
  { key: 'yellow', id: 'Kuning', en: 'Yellow', hex: '#f5d90a', digit: 4, mult: 1e4, tol: 0.02, tcr: 25 },
  { key: 'green', id: 'Hijau', en: 'Green', hex: '#1f9d3a', digit: 5, mult: 1e5, tol: 0.5, tcr: 20 },
  { key: 'blue', id: 'Biru', en: 'Blue', hex: '#1f5fd3', digit: 6, mult: 1e6, tol: 0.25, tcr: 10 },
  { key: 'violet', id: 'Ungu', en: 'Violet', hex: '#7e3fc2', digit: 7, mult: 1e7, tol: 0.1, tcr: 5 },
  { key: 'grey', id: 'Abu-abu', en: 'Grey', hex: '#8a8a8a', digit: 8, mult: 1e8, tol: 0.01, tcr: 1 },
  { key: 'white', id: 'Putih', en: 'White', hex: '#f4f4f4', digit: 9, mult: 1e9 },
  { key: 'gold', id: 'Emas', en: 'Gold', hex: '#c9a227', mult: 0.1, tol: 5 },
  { key: 'silver', id: 'Perak', en: 'Silver', hex: '#c0c0c0', mult: 0.01, tol: 10 },
  { key: 'none', id: 'Tanpa gelang', en: 'None', hex: 'transparent', tol: 20 },
]

export const byKey = (k: string) => COLORS.find((c) => c.key === k)!

export type BandCount = 3 | 4 | 5 | 6

/** Which colours each band position accepts. */
export function roles(count: BandCount): ('digit' | 'mult' | 'tol' | 'tcr')[] {
  if (count === 3) return ['digit', 'digit', 'mult']
  if (count === 4) return ['digit', 'digit', 'mult', 'tol']
  if (count === 5) return ['digit', 'digit', 'digit', 'mult', 'tol']
  return ['digit', 'digit', 'digit', 'mult', 'tol', 'tcr']
}

export function decode(count: BandCount, keys: string[]) {
  const r = roles(count)
  const cs = keys.map(byKey)
  let digits = 0
  let mult = 1
  let tol = 20
  let tcr: number | undefined
  r.forEach((role, i) => {
    const c = cs[i]
    if (!c) return
    if (role === 'digit') digits = digits * 10 + (c.digit ?? 0)
    else if (role === 'mult') mult = c.mult ?? 1
    else if (role === 'tol') tol = c.tol ?? 20
    else tcr = c.tcr
  })
  const ohms = digits * mult
  return { ohms, tol, tcr, min: ohms * (1 - tol / 100), max: ohms * (1 + tol / 100) }
}

/** Ohms → colour keys for 4- or 5-band; null if it needs more significant digits than the bands hold. */
export function encode(ohms: number, count: 4 | 5, tolKey: string): string[] | null {
  if (!(ohms > 0)) return null
  const sig = count === 4 ? 2 : 3
  const exp = Math.floor(Math.log10(ohms)) - (sig - 1)
  const digits = Math.round(ohms / 10 ** exp)
  let e = exp
  let d = digits
  if (d >= 10 ** sig) {
    d /= 10
    e++
  }
  if (Math.abs(d * 10 ** e - ohms) / ohms > 1e-9) return null
  const multKey = COLORS.find((c) => c.mult !== undefined && Math.abs(Math.log10(c.mult) - e) < 1e-9)?.key
  if (!multKey) return null
  const ds = String(Math.round(d)).padStart(sig, '0').split('').map((ch) => COLORS.find((c) => c.digit === Number(ch))!.key)
  return [...ds, multKey, tolKey]
}

const E: Record<string, number[]> = {
  E12: [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82],
  E24: [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91],
}
const E96 = Array.from({ length: 96 }, (_, i) => Math.round(Math.pow(10, i / 96) * 100))
// The E96 values as published differ from the formula in a few places.
const E96_FIX: Record<number, number> = { 919: 920 }
E96.forEach((v, i) => (E96[i] = E96_FIX[v] ?? v))

/** Smallest standard series (E12, E24, E96) that contains this value. */
export function series(ohms: number): string | null {
  if (!(ohms > 0)) return null
  const norm = (sig: number) => Math.round((ohms / 10 ** (Math.floor(Math.log10(ohms)) - (sig - 1))) * 1e6) / 1e6
  const two = norm(2)
  if (E.E12.includes(two)) return 'E12'
  if (E.E24.includes(two)) return 'E24'
  if (E96.includes(norm(3))) return 'E96'
  return null
}

/** Nearest E24 value, for "did you mean"; NaN for zero or less. */
export function nearestE24(ohms: number) {
  if (!(ohms > 0)) return NaN
  const exp = Math.floor(Math.log10(ohms)) - 1
  const cands = [...E.E24.map((v) => v * 10 ** exp), 100 * 10 ** exp]
  return cands.reduce((a, b) => (Math.abs(b - ohms) < Math.abs(a - ohms) ? b : a))
}

export function formatOhms(v: number, loc: string) {
  const f = (x: number) => x.toLocaleString(loc, { maximumFractionDigits: 3 })
  if (v >= 1e9) return `${f(v / 1e9)} GΩ`
  if (v >= 1e6) return `${f(v / 1e6)} MΩ`
  if (v >= 1e3) return `${f(v / 1e3)} kΩ`
  return `${f(v)} Ω`
}

/** "4k7", "4.7k", "4,7 kΩ", "470R", "1M" → ohms. */
export function parseOhms(s: string): number {
  const str = s.trim().replace(/\s|Ω|ohm/gi, '').replace(',', '.')
  const m = str.match(/^(\d*\.?\d*)([rRkKmMgG]?)(\d*)$/)
  if (!m || (!m[1] && !m[3])) return NaN
  const mult = { '': 1, r: 1, k: 1e3, m: 1e6, g: 1e9 }[m[2].toLowerCase() as '' | 'r' | 'k' | 'm' | 'g']
  const num = m[3] ? Number(`${m[1] || '0'}.${m[3]}`) : Number(m[1])
  return num * mult
}
