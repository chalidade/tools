import { randomInt } from '../undian/draw'

export function shuffle<T>(a: T[]): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

export const FREE = ''

/** 75-ball card: five columns B I N G O of 1–15, 16–30, … ; the middle is free. Returned row by row. */
export function numberCard(): string[][] {
  const cols = [0, 1, 2, 3, 4].map((c) => shuffle(Array.from({ length: 15 }, (_, i) => c * 15 + i + 1)).slice(0, 5))
  return [0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => (r === 2 && c === 2 ? FREE : String(cols[c][r]))))
}

/** Card from the host's own words (needs at least 24; the middle is free). */
export function wordCard(words: string[]): string[][] {
  const pick = shuffle(words).slice(0, 24)
  let k = 0
  return [0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => (r === 2 && c === 2 ? FREE : pick[k++])))
}

export function cards(count: number, words: string[] | null): string[][][] {
  return Array.from({ length: count }, () => (words ? wordCard(words) : numberCard()))
}

/** The number as the caller says it: 7 → "B7", 75 → "O75". */
export function ballLabel(n: number) {
  return 'BINGO'[Math.floor((n - 1) / 15)] + n
}
