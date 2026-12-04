// VAT (PPN) and the final 0.5% small-business income tax, with every rate in
// one place so a rule change is a one-file edit.

export const TAX_AS_OF = '2026-12-01'

/**
 * PPN: the statutory rate is 12% (UU HPP), but for ordinary goods and
 * services the base is 11/12 of the price (PMK 131/2024), so the effective
 * rate is 11%. Luxury goods (PPnBM) pay the full 12%.
 */
export const VAT_PRESETS = [
  { id: 'umum', rate: 11, label: ['Barang/jasa umum (12% × 11/12 = 11%)', 'Ordinary goods/services (12% × 11/12 = 11%)'] },
  { id: 'mewah', rate: 12, label: ['Barang mewah (12%)', 'Luxury goods (12%)'] },
] as const

/**
 * PPh final UMKM (PP 55/2022 as amended by PP 20/2026): 0.5% of gross
 * turnover for individuals, single-founder companies (PT perorangan) and
 * cooperatives with turnover up to Rp4.8 billion a year. Individuals pay
 * nothing on the first Rp500 million of turnover each year.
 */
export const UMKM_RATE = 0.5
export const UMKM_CEILING = 4_800_000_000
export const UMKM_FREE_INDIVIDUAL = 500_000_000

export function addVat(price: number, ratePct: number) {
  const vat = (price * ratePct) / 100
  return { base: price, vat, total: price + vat }
}

export function splitVat(total: number, ratePct: number) {
  const base = total / (1 + ratePct / 100)
  return { base, vat: total - base, total }
}

export type Payer = 'individual' | 'company'

export interface MonthTax {
  month: number
  omzet: number
  cumulative: number
  taxable: number
  tax: number
}

/** Month-by-month tax for a year: the free allowance is used up by the earliest months. */
export function umkmYear(omzet: number[], payer: Payer, ratePct = UMKM_RATE, free = UMKM_FREE_INDIVIDUAL) {
  const allowance = payer === 'individual' ? free : 0
  let cum = 0
  const rows: MonthTax[] = omzet.map((o, i) => {
    cum += o
    const t = Math.max(0, Math.min(o, cum - allowance))
    return { month: i + 1, omzet: o, cumulative: cum, taxable: t, tax: Math.floor((t * ratePct) / 100) }
  })
  return { rows, omzet: cum, tax: rows.reduce((s, r) => s + r.tax, 0), overCeiling: cum > UMKM_CEILING }
}
