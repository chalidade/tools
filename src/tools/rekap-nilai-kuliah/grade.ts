// Course grade book maths: weighted final score from component scores,
// then a letter and quality point from an editable scale (min score each,
// highest first).

export interface Comp { name: string; weight: string }
export interface Band { letter: string; min: string; point: string }

export const DEFAULT_SCALE: Band[] = [
  ['A', 85, 4], ['A-', 80, 3.7], ['B+', 75, 3.3], ['B', 70, 3], ['B-', 65, 2.7], ['C+', 60, 2.3], ['C', 55, 2], ['D', 40, 1], ['E', 0, 0],
].map(([letter, min, point]) => ({ letter: String(letter), min: String(min), point: String(point) }))

const n = (s: string | undefined) => { const v = Number(String(s ?? '').replace(',', '.')); return Number.isFinite(v) ? v : NaN }

export function finalScore(scores: string[], comps: Comp[]) {
  let tw = 0, acc = 0, missing = 0
  comps.forEach((c, j) => {
    const w = n(c.weight); if (!(w > 0)) return
    const v = n(scores[j])
    if (Number.isNaN(v) || scores[j]?.trim() === '') { missing++; tw += w; return }
    tw += w; acc += v * w
  })
  return { score: tw ? acc / tw : NaN, missing }
}

export function letterOf(score: number, scale: Band[]) {
  if (Number.isNaN(score)) return null
  const sorted = [...scale].sort((a, b) => n(b.min) - n(a.min))
  return sorted.find((b) => score + 1e-9 >= n(b.min)) ?? sorted[sorted.length - 1]
}
