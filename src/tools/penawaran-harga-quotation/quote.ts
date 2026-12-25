// Quotation maths. Lines carry their own discount; the whole quote can take a
// further discount (percent or rupiah). VAT since 2025: 12% on a tax base of
// 11/12 of the price for ordinary goods and services (11% in effect), or 12%
// on the full price for luxury goods. Whole rupiah throughout.

export interface Line {
  id: string
  name: string
  desc: string
  qty: string
  unit: string
  price: string
  /** Line discount, percent. */
  disc: string
}
export type Vat = 'none' | 'ppn11' | 'ppn12'

export interface Totals {
  lines: number[]
  gross: number
  lineDiscount: number
  subtotal: number
  discount: number
  base: number
  /** DPP the VAT is charged on. */
  dpp: number
  vat: number
  total: number
}

const r = Math.round

export function totals(lines: { qty: number; price: number; disc: number }[], discount: { pct: boolean; value: number }, vat: Vat): Totals {
  const amounts = lines.map((l) => r(l.qty * l.price * (1 - Math.min(100, Math.max(0, l.disc)) / 100)))
  const gross = r(lines.reduce((a, l) => a + l.qty * l.price, 0))
  const subtotal = amounts.reduce((a, b) => a + b, 0)
  const off = Math.min(subtotal, Math.max(0, r(discount.pct ? (subtotal * Math.min(100, discount.value)) / 100 : discount.value)))
  const base = subtotal - off
  const dpp = vat === 'ppn11' ? r((base * 11) / 12) : vat === 'ppn12' ? base : 0
  const tax = vat === 'none' ? 0 : r(dpp * 0.12)
  return { lines: amounts, gross, lineDiscount: gross - subtotal, subtotal, discount: off, base, dpp, vat: tax, total: base + tax }
}

/** QUO/2026/12/007 style: prefix, year, month, running number. */
export function quoteNumber(prefix: string, iso: string, n: number) {
  return `${prefix || 'QUO'}/${iso.slice(0, 4)}/${iso.slice(5, 7)}/${String(n).padStart(3, '0')}`
}
