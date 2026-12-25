import { WORDS } from './words'

// Kata kasar disaring sekali lagi di sini bila daftar kata diperluas kelak.
const BLOCKED = new Set<string>(['anjing', 'bangsat', 'bajingan', 'tolol', 'goblok', 'kontol', 'memek', 'ngentot', 'bodat'])
export const DICT: string[] = Array.from(new Set(WORDS.filter((w) => !BLOCKED.has(w))))

const counts = (s: string) => {
  const m: Record<string, number> = {}
  for (const ch of s) m[ch] = (m[ch] ?? 0) + 1
  return m
}
export const clean = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '')

/** Words from `letters` (each letter used at most as often as given); `exact` = use every letter. */
export function findWords(letters: string, opts: { min?: number; exact?: boolean } = {}): string[] {
  const l = clean(letters)
  const have = counts(l)
  const min = opts.min ?? 3
  const out = DICT.filter((w) => {
    if (w.length < min || w.length > l.length) return false
    if (opts.exact && w.length !== l.length) return false
    const need = counts(w)
    return Object.entries(need).every(([c, n]) => (have[c] ?? 0) >= n)
  })
  return out.sort((a, b) => b.length - a.length || a.localeCompare(b))
}

export const score = (w: string) => (w.length <= 3 ? 1 : w.length === 4 ? 2 : w.length === 5 ? 4 : w.length === 6 ? 7 : 12)

/** Pick a word of `len` letters and scramble it, so a full-length answer always exists. */
export function randomLetters(len: number, r: (n: number) => number): string {
  const pool = DICT.filter((w) => w.length === len)
  const w = (pool.length ? pool : DICT)[r(pool.length || DICT.length)]
  const a = w.split('')
  for (let i = a.length - 1; i > 0; i--) {
    const j = r(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  // never show the word itself already in order
  return a.join('') === w && a.length > 1 ? a.reverse().join('') : a.join('')
}
