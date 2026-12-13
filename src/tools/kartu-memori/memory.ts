// Memory-match rules: deck building, shuffling and best scores. No DOM.

export interface Size {
  cols: number
  rows: number
}

/** Sizes that make an even number of cards. */
export const SIZES: Size[] = [
  { cols: 4, rows: 3 },
  { cols: 4, rows: 4 },
  { cols: 5, rows: 4 },
  { cols: 6, rows: 5 },
  { cols: 6, rows: 6 },
]

export const pairsOf = (s: Size) => (s.cols * s.rows) / 2

/** Fisher–Yates with an injectable random source (defaults to Math.random). */
export function shuffle<T>(items: T[], rand: () => number = Math.random): T[] {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Two cards per face, shuffled. `faces` are cycled if fewer than `pairs` are given. */
export function buildDeck(faces: number, pairs: number, rand: () => number = Math.random): number[] {
  const pool = shuffle(Array.from({ length: faces }, (_, i) => i), rand)
  const picked = Array.from({ length: pairs }, (_, i) => pool[i % pool.length])
  // With fewer faces than pairs a face repeats; that is fine, each card still has a partner.
  return shuffle([...picked, ...picked], rand)
}

export interface Best {
  moves: number
  seconds: number
}

/** A result beats the record with fewer moves, or the same moves in less time. */
export const isBetter = (a: Best, b: Best | undefined) => !b || a.moves < b.moves || (a.moves === b.moves && a.seconds < b.seconds)
