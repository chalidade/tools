// Pure logic for the memory games and reaction-time statistics.

export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
export const median = (xs: number[]) => {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/** A random digit string, no immediate repeats so it is easier to read aloud. */
export function digits(n: number, rand: () => number = Math.random): string {
  let out = ''
  while (out.length < n) {
    const d = String(Math.floor(rand() * 10))
    if (d !== out[out.length - 1]) out += d
  }
  return out
}

/** A sequence of `n` distinct-neighbour cell indexes on a grid of `cells`. */
export function sequence(n: number, cells: number, rand: () => number = Math.random): number[] {
  const out: number[] = []
  while (out.length < n) {
    const c = Math.floor(rand() * cells)
    if (c !== out[out.length - 1]) out.push(c)
  }
  return out
}

/** `count` distinct cells out of `cells` (the pattern to remember). */
export function pattern(count: number, cells: number, rand: () => number = Math.random): number[] {
  const all = Array.from({ length: cells }, (_, i) => i)
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[all[i], all[j]] = [all[j], all[i]]
  }
  return all.slice(0, count).sort((a, b) => a - b)
}

/** How many of the chosen cells are right, and how many were wrong. */
export function gradePattern(target: number[], chosen: number[]) {
  const t = new Set(target)
  const hit = chosen.filter((c) => t.has(c)).length
  return { hit, wrong: chosen.length - hit, missed: target.length - hit, perfect: hit === target.length && chosen.length === target.length }
}

/** A plain-words rating for an average reaction time to a visual cue. */
export function rateReaction(ms: number): 'fast' | 'average' | 'slow' {
  if (ms < 250) return 'fast'
  if (ms < 350) return 'average'
  return 'slow'
}
