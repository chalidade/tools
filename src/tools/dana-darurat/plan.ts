// Emergency fund and retirement maths. Compound growth reuses the savings
// calculator (tabungan/savings.ts), so both tools agree to the rupiah.

import { monthlyFactor, monthlyForTarget } from '@/tools/tabungan/savings'

export type Status = 'single' | 'married' | 'kids'

/** Months of expenses commonly advised by Indonesian financial planners. */
export const EMERGENCY_MONTHS: Record<Status, [number, number]> = {
  single: [3, 6],
  married: [6, 9],
  kids: [9, 12],
}

/** Months until `saved` (plus `monthly` deposits growing at `ratePct` a year) reaches `target`; null if never within 100 years. */
export function monthsToReach(target: number, saved: number, monthly: number, ratePct: number): number | null {
  if (saved >= target) return 0
  if (!(monthly > 0) && !(ratePct > 0 && saved > 0)) return null
  const g = monthlyFactor(ratePct, 12, false)
  let bal = saved
  for (let m = 1; m <= 1200; m++) {
    bal = bal * g + monthly
    if (bal >= target) return m
  }
  return null
}

export interface PensionInput {
  age: number
  retireAge: number
  untilAge: number
  /** Monthly spending in today's money. */
  expense: number
  inflationPct: number
  /** Yearly return while saving. */
  growPct: number
  /** Yearly return after retiring (usually safer, lower). */
  payoutPct: number
  saved: number
}

export interface Pension {
  years: number
  expenseAtRetire: number
  fund: number
  monthly: number
  /** What today's savings alone grow to by retirement. */
  savedGrows: number
}

export function pension(p: PensionInput): Pension | null {
  const years = p.retireAge - p.age
  const payoutMonths = Math.round((p.untilAge - p.retireAge) * 12)
  if (!(years > 0) || years > 80 || !(payoutMonths > 0) || !(p.expense > 0) || !(p.inflationPct >= 0) || !(p.growPct >= 0) || !(p.payoutPct >= 0)) return null
  const expenseAtRetire = p.expense * Math.pow(1 + p.inflationPct / 100, years)
  // Spending keeps rising with inflation during retirement; the fund keeps earning.
  const g = Math.pow(1 + p.inflationPct / 100, 1 / 12)
  const r = monthlyFactor(p.payoutPct, 12, false)
  const q = g / r
  const fund = expenseAtRetire * (q === 1 ? payoutMonths : (1 - Math.pow(q, payoutMonths)) / (1 - q))
  const monthly = monthlyForTarget(fund, Math.max(0, p.saved), p.growPct, years, 12, false) ?? 0
  return { years, expenseAtRetire, fund, monthly, savedGrows: p.saved * Math.pow(monthlyFactor(p.growPct, 12, false), years * 12) }
}
