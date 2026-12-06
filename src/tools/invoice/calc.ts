// The numbers behind Invoice: line totals, discount (amount or percent), tax,
// down payment and the amount still due. Values are rounded to the currency's
// decimals at every step so totals never pick up floating-point dust.

import { parseNumber } from '@/tools/terbilang/terbilang'

export interface Line {
  id: number
  name: string
  /** Typed text, read with `num` (accepts 1.250.000 and 1250.50). */
  qty: string
  price: string
}

export interface Currency {
  code: string
  symbol: string
  decimals: number
}

export const CURRENCIES: Currency[] = [
  { code: 'IDR', symbol: 'Rp', decimals: 0 },
  { code: 'USD', symbol: '$', decimals: 2 },
  { code: 'EUR', symbol: 'EUR', decimals: 2 },
  { code: 'SGD', symbol: 'S$', decimals: 2 },
  { code: 'MYR', symbol: 'RM', decimals: 2 },
  { code: 'AUD', symbol: 'A$', decimals: 2 },
]

/** Reads typed text as a non-negative number; anything unreadable is 0. */
export function num(s: string): number {
  const p = parseNumber(s)
  if (!p || p.negative) return 0
  const n = Number(p.int + (p.frac ? '.' + p.frac : ''))
  return Number.isFinite(n) ? n : 0
}

export const round = (n: number, decimals: number) => {
  const k = 10 ** decimals
  return Math.round((n + Number.EPSILON) * k) / k
}

export interface Sum {
  subtotal: number
  discount: number
  tax: number
  total: number
  downPayment: number
  due: number
}

export function compute(
  lines: Line[],
  discountKind: 'amount' | 'percent',
  discountValue: string,
  taxPercent: string,
  downPayment: string,
  decimals: number,
): Sum {
  const subtotal = lines.reduce((s, l) => s + round(num(l.qty) * round(num(l.price), decimals), decimals), 0)
  const raw = discountKind === 'percent' ? (subtotal * Math.min(100, num(discountValue))) / 100 : num(discountValue)
  const discount = Math.min(round(raw, decimals), subtotal)
  const tax = round(((subtotal - discount) * Math.min(100, num(taxPercent))) / 100, decimals)
  const total = round(subtotal - discount + tax, decimals)
  const dp = Math.min(round(num(downPayment), decimals), total)
  return { subtotal: round(subtotal, decimals), discount, tax, total, downPayment: dp, due: round(total - dp, decimals) }
}

/** INV-2026-0007 from the counter and the invoice date (yyyy-mm-dd). */
export function invoiceNumber(counter: number, isoDate: string): string {
  const year = /^\d{4}/.test(isoDate) ? isoDate.slice(0, 4) : String(new Date().getFullYear())
  return `INV-${year}-${String(Math.max(1, Math.floor(counter))).padStart(4, '0')}`
}

/** yyyy-mm-dd plus whole days, in local time. */
export function addDays(iso: string, days: number): string {
  const d = new Date(iso + 'T00:00:00')
  if (isNaN(+d)) return iso
  d.setDate(d.getDate() + days)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
