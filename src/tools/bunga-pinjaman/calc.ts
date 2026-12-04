// "Real" loan cost: what a flat rate, upfront fees and daily pinjol pricing
// come to as an effective yearly rate (APR), from the money you actually
// receive and the instalments you actually pay.

export const RULES_AS_OF = '2026-12-01'

/**
 * OJK daily cap on the "manfaat ekonomi" (interest plus all fees) of online
 * lending (LPBBTI), SEOJK 19/2023, from 1 January 2026: consumptive 0.1% a
 * day, productive 0.067% a day.
 */
export const OJK_CAP = { konsumtif: 0.1, produktif: 0.067 } as const
export type LoanUse = keyof typeof OJK_CAP

export type RateBasis = 'flat' | 'effective'
export type RatePer = 'month' | 'year'

export interface MonthlyOffer {
  principal: number
  ratePct: number
  per: RatePer
  basis: RateBasis
  months: number
  /** Fees deducted when the money is paid out (admin, provisi, insurance), rupiah. */
  upfront: number
}

export interface Row {
  month: number
  payment: number
  balance: number
}

export interface Result {
  received: number
  payment: number
  totalPaid: number
  /** Everything paid beyond the money received. */
  cost: number
  /** Effective monthly rate on the money received. */
  monthly: number
  /** Nominal yearly rate (monthly × 12), the "APR" lenders quote. */
  apr: number
  /** Compounded yearly rate. */
  ear: number
  /** Cost per day relative to the principal, the measure OJK caps. */
  dailyCost: number
  rows: Row[]
}

/** Monthly rate r at which the payments are worth `pv` today (bisection; payments are level). */
export function solveRate(pv: number, payment: number, n: number): number {
  if (payment * n <= pv) return 0
  let lo = 0
  let hi = 1
  const value = (r: number) => (r === 0 ? payment * n : (payment * (1 - Math.pow(1 + r, -n))) / r)
  while (value(hi) > pv) hi *= 2
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2
    if (value(mid) > pv) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

export function monthlyOffer(o: MonthlyOffer): Result | null {
  const { principal: p, months: n } = o
  if (!(p > 0) || !(n >= 1) || n > 600 || !(o.ratePct >= 0) || !(o.upfront >= 0) || o.upfront >= p) return null
  const monthlyRate = (o.per === 'year' ? o.ratePct / 12 : o.ratePct) / 100
  const payment =
    o.basis === 'flat' ? p / n + p * monthlyRate : monthlyRate === 0 ? p / n : (p * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n))
  const received = p - o.upfront
  const totalPaid = payment * n
  const r = solveRate(received, payment, n)
  const rows: Row[] = []
  let bal = received
  for (let m = 1; m <= n; m++) {
    bal = m === n ? 0 : bal * (1 + r) - payment
    rows.push({ month: m, payment, balance: Math.max(0, bal) })
  }
  return {
    received,
    payment,
    totalPaid,
    cost: totalPaid - received,
    monthly: r,
    apr: r * 12,
    ear: Math.pow(1 + r, 12) - 1,
    dailyCost: (totalPaid - received) / p / (n * 30),
    rows,
  }
}

export interface DailyOffer {
  principal: number
  /** Total to repay at the end, as stated by the app. */
  repay: number
  days: number
  upfront: number
}

/** A pinjol loan paid back in one go after `days`. */
export function dailyOffer(o: DailyOffer): Result | null {
  const { principal: p, days } = o
  if (!(p > 0) || !(days >= 1) || !(o.repay >= p - o.upfront) || !(o.upfront >= 0) || o.upfront >= p) return null
  const received = p - o.upfront
  const cost = o.repay - received
  const daily = Math.pow(o.repay / received, 1 / days) - 1
  const monthly = Math.pow(1 + daily, 365 / 12) - 1
  return {
    received,
    payment: o.repay,
    totalPaid: o.repay,
    cost,
    monthly,
    apr: daily * 365,
    ear: Math.pow(1 + daily, 365) - 1,
    dailyCost: cost / p / days,
    rows: [],
  }
}
