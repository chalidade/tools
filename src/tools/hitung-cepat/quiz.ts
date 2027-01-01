// Arithmetic practice questions by level. Pure functions.

export type Op = '+' | '-' | '×' | '÷' | 'mix'
export interface Question {
  a: number
  b: number
  op: '+' | '-' | '×' | '÷'
  answer: number
}

const between = (lo: number, hi: number, rnd: () => number) => lo + Math.floor(rnd() * (hi - lo + 1))

/** Level 1 = small numbers (TK/SD awal) … 3 = bigger numbers. */
export function makeQuestion(op: Op, level: 1 | 2 | 3, rnd: () => number = Math.random): Question {
  const real = op === 'mix' ? (['+', '-', '×', '÷'] as const)[Math.floor(rnd() * 4)] : op
  const top = [10, 50, 100][level - 1]
  const times = [5, 10, 12][level - 1]
  switch (real) {
    case '+': {
      const a = between(1, top, rnd)
      const b = between(1, top, rnd)
      return { a, b, op: real, answer: a + b }
    }
    case '-': {
      const a = between(2, top, rnd)
      const b = between(1, a, rnd)
      return { a, b, op: real, answer: a - b }
    }
    case '×': {
      const a = between(2, times, rnd)
      const b = between(2, times, rnd)
      return { a, b, op: real, answer: a * b }
    }
    default: {
      const b = between(2, times, rnd)
      const q = between(1, times, rnd)
      return { a: b * q, b, op: real, answer: q }
    }
  }
}

/** 0–3 stars from the share of right answers (3 needs all right). */
export function stars(right: number, total: number): number {
  if (!total) return 0
  const p = right / total
  return p >= 1 ? 3 : p >= 0.8 ? 2 : p >= 0.5 ? 1 : 0
}

export const SYLLABLES = ['ba', 'bi', 'bu', 'be', 'bo', 'ca', 'ci', 'cu', 'da', 'di', 'du', 'de', 'do', 'ga', 'gi', 'gu', 'ka', 'ki', 'ku', 'ke', 'ko', 'la', 'li', 'lu', 'ma', 'mi', 'mu', 'me', 'mo', 'na', 'ni', 'nu', 'pa', 'pi', 'pu', 'ra', 'ri', 'ru', 'sa', 'si', 'su', 'ta', 'ti', 'tu', 'wa', 'ya']
export const WORDS = ['ibu', 'ayah', 'adik', 'kakak', 'buku', 'meja', 'kursi', 'bola', 'topi', 'sapi', 'kuda', 'bebek', 'ikan', 'roti', 'susu', 'mata', 'hidung', 'tangan', 'rumah', 'pisang']
