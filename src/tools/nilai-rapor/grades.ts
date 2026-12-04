// Report-card maths: weighted averages, the final-exam score needed for a
// target, and per-semester report averages (the SNBP ranking uses semesters 1–5).

import { parseNumber } from '@/tools/persen/percent'

/** Scores from "80 75 87,5", "80; 75" or "80, 75". A comma between digits is a decimal comma. */
export function parseScores(s: string): number[] {
  return s
    .split(/[\s;/]+|,(?=\s)/)
    .map((x) => parseNumber(x.replace(/,$/, '')))
    .filter((n) => Number.isFinite(n) && n >= 0)
}

export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN)

export interface Part {
  name: string
  weight: number
  scores: number[]
}

/** Weighted average over the parts that have scores; weights are renormalised over those. */
export function weighted(parts: Part[]) {
  const used = parts.filter((p) => p.weight > 0 && p.scores.length > 0)
  const w = used.reduce((s, p) => s + p.weight, 0)
  if (w === 0) return null
  return used.reduce((s, p) => s + mean(p.scores) * p.weight, 0) / w
}

/**
 * Score needed in the part `last` (usually UAS) so the weighted average reaches `target`.
 * The other parts must have scores. null when the weights don't add up.
 */
export function needed(parts: Part[], lastIndex: number, target: number) {
  const total = parts.reduce((s, p) => s + (p.weight > 0 ? p.weight : 0), 0)
  const last = parts[lastIndex]
  if (!last || !(last.weight > 0) || total === 0) return null
  let have = 0
  for (const [i, p] of parts.entries()) {
    if (i === lastIndex || !(p.weight > 0)) continue
    if (!p.scores.length) return null
    have += mean(p.scores) * p.weight
  }
  return (target * total - have) / last.weight
}
