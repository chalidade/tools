// Sums for "items × quantity × unit price" documents: pure, so packages can
// use them outside a browser. The exports are in line-items.ts.

import { parseNumber } from '@/tools/persen/percent'

export interface LineItem {
  id: string
  name: string
  unit: string
  /** As typed, so "1,5" or "1.500" stay as the person wrote them. */
  qty: string
  price: string
}

export interface Section {
  id: string
  name: string
  items: LineItem[]
}

export interface Adjustments {
  /** Overhead & profit (jasa kontraktor), percent of the subtotal. */
  overhead: number
  /** VAT, percent of subtotal + overhead. */
  vat: number
}

/** A quantity or price as typed → a number; 0 when empty, invalid or negative. */
export const amount = (s: string) => {
  const v = parseNumber(s)
  return Number.isFinite(v) && v > 0 ? v : 0
}

export const itemTotal = (it: LineItem) => amount(it.qty) * amount(it.price)
export const sectionTotal = (s: Section) => s.items.reduce((a, it) => a + itemTotal(it), 0)

export function totals(sections: Section[], adj: Adjustments) {
  const subtotal = sections.reduce((a, s) => a + sectionTotal(s), 0)
  const overhead = (subtotal * Math.max(0, adj.overhead)) / 100
  const vat = ((subtotal + overhead) * Math.max(0, adj.vat)) / 100
  const total = subtotal + overhead + vat
  return { subtotal, overhead, vat, total, rounded: Math.ceil(total / 1000) * 1000 }
}

/** I, II, III … for section headings. */
export function roman(k: number) {
  const map: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
  let out = ''
  for (const [v, s] of map)
    while (k >= v) {
      out += s
      k -= v
    }
  return out
}
