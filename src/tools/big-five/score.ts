import { ITEMS, type Domain } from './items'

export const DOMAINS: Domain[] = ['O', 'C', 'E', 'A', 'S']

/** Answers are 1–5, indexed like ITEMS; null = not answered. Returns 0–100 per domain, or null if the domain has gaps. */
export function scoreAll(answers: (number | null)[]): Record<Domain, number | null> {
  const out = { O: null, C: null, E: null, A: null, S: null } as Record<Domain, number | null>
  for (const d of DOMAINS) {
    let sum = 0
    let n = 0
    let count = 0
    ITEMS.forEach((it, i) => {
      if (it.domain !== d) return
      count++
      const a = answers[i]
      if (a == null) return
      sum += it.key === 1 ? a : 6 - a
      n++
    })
    out[d] = n === count ? ((sum - count) / (count * 4)) * 100 : null
  }
  return out
}

export type Band = 'low' | 'mid' | 'high'
export const band = (pct: number): Band => (pct < 35 ? 'low' : pct > 65 ? 'high' : 'mid')
