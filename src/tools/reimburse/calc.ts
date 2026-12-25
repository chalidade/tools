// Pure numbers for Reimburse & Perjalanan Dinas: whole rupiah, trip days and
// per-category totals. No DOM and no libraries — checkable with node.

export const CATEGORIES = [
  ['transport', 'Transport', 'Transport'],
  ['makan', 'Makan', 'Meals'],
  ['akomodasi', 'Akomodasi', 'Lodging'],
  ['bahan', 'Bahan / alat', 'Supplies'],
  ['komunikasi', 'Komunikasi', 'Communication'],
  ['parkir', 'Parkir / tol', 'Parking / toll'],
  ['harian', 'Uang harian', 'Daily allowance'],
  ['lain', 'Lainnya', 'Other'],
] as const
export type Category = (typeof CATEGORIES)[number][0]

export interface Expense {
  id: number
  /** YYYY-MM-DD or "". */
  date: string
  category: Category
  note: string
  amount: number
  /** Index of the receipt photo kept by the page, or -1. */
  receipt: number
}

export const whole = (n: number) => (Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0)

/** "1.250.000", "Rp 1250000" → 1250000. */
export const amountFromInput = (s: string) => whole(Number(s.replace(/[^\d]/g, '')))

const parseDay = (s: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null
}

/** Calendar days of a trip, both ends counted (5–7 Dec = 3); 0 when a date is missing or the return is before the departure. */
export function tripDays(from: string, to: string): number {
  const a = parseDay(from)
  const b = parseDay(to)
  if (a === null || b === null || b < a) return 0
  return Math.round((b - a) / 86_400_000) + 1
}

export function totalOf(rows: Expense[]): number {
  return rows.reduce((n, r) => n + whole(r.amount), 0)
}

export function byCategory(rows: Expense[]): { category: Category; total: number; count: number }[] {
  const m = new Map<Category, { total: number; count: number }>()
  for (const r of rows) {
    const c = m.get(r.category) ?? { total: 0, count: 0 }
    c.total += whole(r.amount)
    c.count++
    m.set(r.category, c)
  }
  return CATEGORIES.filter(([k]) => m.has(k)).map(([k]) => ({ category: k, ...m.get(k)! }))
}

/** Money to pay out after an advance: positive = the company owes the person, negative = the person returns the difference. */
export function settlement(total: number, advance: number): number {
  return whole(total) - whole(advance)
}

/** Rows ordered by date (rows without a date last), keeping the entered order within a day. */
export function sortRows(rows: Expense[]): Expense[] {
  return rows
    .map((r, i) => ({ r, i }))
    .sort((x, y) => (x.r.date || '9999').localeCompare(y.r.date || '9999') || x.i - y.i)
    .map((x) => x.r)
}

/** The daily-allowance line for a trip, or null when there is nothing to pay. */
export function dailyAllowance(days: number, rate: number, id: number): Expense | null {
  const amount = whole(days * whole(rate))
  return amount > 0 ? { id, date: '', category: 'harian', note: `${days} × ${rate}`, amount, receipt: -1 } : null
}
