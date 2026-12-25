// Sales commission schemes: a flat rate once a minimum achievement is met, a
// slab (the whole sale paid at the rate of the highest tier reached), or
// progressive tiers (each slice of the sale paid at its own tier's rate, like
// income tax brackets). Tiers start at a percentage of the target.

export interface Tier {
  /** Achievement (% of target) where this tier starts. */
  from: number
  /** Commission rate, % of sales. */
  rate: number
}
export type Mode = 'flat' | 'slab' | 'progressive'

export interface Plan {
  mode: Mode
  flatRate: number
  /** Flat mode: no commission below this achievement (%). */
  minPct: number
  tiers: Tier[]
  /** Fixed bonus once achievement reaches bonusAt (%). 0 = none. */
  bonus: number
  bonusAt: number
}

export interface Slice {
  from: number
  to: number
  rate: number
  amount: number
  commission: number
}

export interface Result {
  achievement: number
  commission: number
  bonus: number
  total: number
  /** Commission ÷ sales, %. */
  effectiveRate: number
  slices: Slice[]
  /** Sales still needed for the next tier, and the tier's rate. */
  next?: { need: number; rate: number; at: number }
}

const sorted = (t: Tier[]) => [...t].filter((x) => Number.isFinite(x.from) && Number.isFinite(x.rate)).sort((a, b) => a.from - b.from)

export function commission(target: number, sales: number, p: Plan): Result {
  const ach = target > 0 ? (sales / target) * 100 : 0
  const slices: Slice[] = []
  let c = 0
  let next: Result['next']
  if (p.mode === 'flat') {
    if (ach >= p.minPct) {
      c = (sales * p.flatRate) / 100
      slices.push({ from: 0, to: sales, rate: p.flatRate, amount: sales, commission: c })
    } else if (target > 0) next = { need: (p.minPct / 100) * target - sales, rate: p.flatRate, at: p.minPct }
  } else {
    const tiers = sorted(p.tiers)
    if (p.mode === 'slab') {
      const hit = tiers.filter((x) => ach >= x.from).pop()
      if (hit) {
        c = (sales * hit.rate) / 100
        slices.push({ from: 0, to: sales, rate: hit.rate, amount: sales, commission: c })
      }
    } else {
      tiers.forEach((x, i) => {
        const lo = (x.from / 100) * target
        const hi = i + 1 < tiers.length ? (tiers[i + 1].from / 100) * target : Infinity
        const amount = Math.max(0, Math.min(sales, hi) - lo)
        if (amount > 0) {
          const cc = (amount * x.rate) / 100
          c += cc
          slices.push({ from: lo, to: Math.min(sales, hi), rate: x.rate, amount, commission: cc })
        }
      })
    }
    const up = tiers.find((x) => x.from > ach)
    if (up && target > 0) next = { need: (up.from / 100) * target - sales, rate: up.rate, at: up.from }
  }
  const bonus = p.bonus > 0 && ach >= p.bonusAt ? p.bonus : 0
  return { achievement: ach, commission: c, bonus, total: c + bonus, effectiveRate: sales > 0 ? (c / sales) * 100 : 0, slices, next }
}
