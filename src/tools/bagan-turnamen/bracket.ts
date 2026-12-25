// Tournament draws: single elimination with standard seeding and byes, and
// round robin by the circle method with a standings table.

/** Seed order for a bracket of `size` (a power of two): 1 v size, then the
 * halves arranged so the top two seeds can only meet in the final. */
export function seedOrder(size: number): number[] {
  let order = [1]
  while (order.length < size) {
    const n = order.length * 2
    order = order.flatMap((s) => [s, n + 1 - s])
  }
  return order
}

export interface KoMatch {
  key: string
  round: number
  /** Player index; null = bye, undefined = still to be decided. */
  a: number | null | undefined
  b: number | null | undefined
  winner: number | null
}

/** Rounds of a knockout draw; `picks` maps match key → winning player index. */
export function knockout(n: number, picks: Record<string, number>): KoMatch[][] {
  if (n < 2) return []
  let size = 2
  while (size < n) size *= 2
  const order = seedOrder(size).map((s) => (s <= n ? s - 1 : null))
  const rounds: KoMatch[][] = []
  let slots: (number | null | undefined)[] = order // undefined = not decided yet
  for (let r = 0; slots.length > 1; r++) {
    const ms: KoMatch[] = []
    for (let i = 0; i < slots.length; i += 2) {
      const a = slots[i]
      const b = slots[i + 1]
      const key = `${r}-${i / 2}`
      let winner: number | null = null
      if (a !== undefined && b !== undefined) {
        if (a === null && b !== null) winner = b
        else if (b === null && a !== null) winner = a
        else if (a !== null && b !== null && (picks[key] === a || picks[key] === b)) winner = picks[key]
      }
      ms.push({ key, round: r, a, b, winner })
    }
    rounds.push(ms)
    // A bye-vs-bye slot stays a bye (null); an undecided match is undefined.
    slots = ms.map((m) => (m.winner !== null ? m.winner : m.a === null && m.b === null ? null : undefined))
  }
  return rounds
}

/** Round-robin rounds by the circle method; a bye (odd count) is -1. */
export function roundRobin(n: number): [number, number][][] {
  if (n < 2) return []
  const ids = Array.from({ length: n % 2 ? n + 1 : n }, (_, i) => (i < n ? i : -1))
  const m = ids.length
  const rounds: [number, number][][] = []
  let arr = ids.slice()
  for (let r = 0; r < m - 1; r++) {
    const pairs: [number, number][] = []
    for (let i = 0; i < m / 2; i++) {
      const a = arr[i]
      const b = arr[m - 1 - i]
      if (a !== -1 && b !== -1) pairs.push(r % 2 && i === 0 ? [b, a] : [a, b])
    }
    rounds.push(pairs)
    arr = [arr[0], arr[m - 1], ...arr.slice(1, m - 1)]
  }
  return rounds
}

export interface Standing {
  i: number
  p: number
  w: number
  d: number
  l: number
  gf: number
  ga: number
  pts: number
}

export function standings(n: number, results: { a: number; b: number; sa: number; sb: number }[], win = 3, draw = 1): Standing[] {
  const t: Standing[] = Array.from({ length: n }, (_, i) => ({ i, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }))
  for (const r of results) {
    const A = t[r.a]
    const B = t[r.b]
    if (!A || !B) continue
    A.p++
    B.p++
    A.gf += r.sa
    A.ga += r.sb
    B.gf += r.sb
    B.ga += r.sa
    if (r.sa > r.sb) {
      A.w++
      B.l++
      A.pts += win
    } else if (r.sa < r.sb) {
      B.w++
      A.l++
      B.pts += win
    } else {
      A.d++
      B.d++
      A.pts += draw
      B.pts += draw
    }
  }
  return t.sort((x, y) => y.pts - x.pts || y.gf - y.ga - (x.gf - x.ga) || y.gf - x.gf || x.i - y.i)
}
