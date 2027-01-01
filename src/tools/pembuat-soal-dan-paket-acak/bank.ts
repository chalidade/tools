// Question bank → shuffled versions (paket A, B, C…) with answer keys.
// Format, one question per block:
//   1. Question text (may span lines)
//   A. option
//   *B. correct option   (or "B. option *")
// A question without options is an essay item and is kept as is.

export interface Question {
  text: string
  options: string[]
  /** index into options, -1 for essays */
  answer: number
}

/** Reads "1. question" lines, each followed by "A. option" lines; * marks the right option. */
export function parseBank(src: string): Question[] {
  const out: Question[] = []
  let cur: Question | null = null
  for (const raw of src.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const opt = line.match(/^(\*?)\s*([A-Ea-e])[.)]\s+(.*?)(\s*\*)?$/)
    if (opt && cur) {
      if (opt[1] || opt[4]) cur.answer = cur.options.length
      cur.options.push(opt[3])
      continue
    }
    const q = line.match(/^(\d+)[.)]\s+(.*)$/)
    if (q || !cur || cur.options.length) {
      cur = { text: q ? q[2] : line, options: [], answer: -1 }
      out.push(cur)
    } else cur.text += '\n' + line
  }
  return out
}

/** Mulberry32 — small seeded PRNG so a package can be regenerated identically. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A 32-bit seed from text (FNV-1a). */
export function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

function shuffle<T>(a: T[], r: () => number) {
  const x = [...a]
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[x[i], x[j]] = [x[j], x[i]]
  }
  return x
}

/** Options like "Semua benar" refer to the others and must stay last. */
const PINNED = /^(semua|tidak ada|all of|none of)/i
/** "A dan B benar" names other options by letter: moving any of them would change its meaning. */
const BY_LETTER = /^(hanya |only |baik |both |jawaban |answers? )?[a-e](\s*,\s*[a-e])*,?\s*(dan|and|serta|atau|or|&)\s*[a-e]\b/i

/** One shuffled version: multiple choice first, then essays. The same seed gives the same version. */
export function makePackage(bank: Question[], seed: number, shuffleQ: boolean, shuffleO: boolean): Question[] {
  const r = rng(seed)
  // Multiple choice first, essays after, each group shuffled on its own.
  const mc = bank.filter((q) => q.options.length)
  const essay = bank.filter((q) => !q.options.length)
  const qs = shuffleQ ? [...shuffle(mc, r), ...shuffle(essay, r)] : [...mc, ...essay]
  return qs.map((q) => {
    if (!shuffleO || q.options.length < 2 || q.options.some((o) => BY_LETTER.test(o))) return q
    const idx = q.options.map((_, i) => i)
    const free = idx.filter((i) => !PINNED.test(q.options[i]))
    const pinned = idx.filter((i) => PINNED.test(q.options[i]))
    const order = [...shuffle(free, r), ...pinned]
    return { text: q.text, options: order.map((i) => q.options[i]), answer: q.answer < 0 ? -1 : order.indexOf(q.answer) }
  })
}

export const LETTERS = 'ABCDE'
