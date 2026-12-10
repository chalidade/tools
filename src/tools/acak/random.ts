// Random numbers and picks from crypto.getRandomValues: pure logic.
import { randomInt } from '@/tools/undian/draw'
import { shuffle } from '@/tools/undian/teams'

export { randomInt, shuffle }

/** Uniform integer in [min, max] (inclusive). Ranges up to 2^32 values. */
export function between(min: number, max: number): number {
  const lo = Math.ceil(Math.min(min, max))
  const hi = Math.floor(Math.max(min, max))
  const span = hi - lo + 1
  if (span <= 0x100000000) return lo + randomInt(span)
  // Wider ranges: combine two draws (53-bit), still unbiased enough for a UI tool.
  const buf = new Uint32Array(2)
  crypto.getRandomValues(buf)
  const f = (buf[0] * 2 ** 21 + (buf[1] >>> 11)) / 2 ** 53
  return lo + Math.floor(f * span)
}

/**
 * `count` integers in [min, max]. With `unique`, no repeats (fails with null
 * when the range is too small).
 */
export function numbers(min: number, max: number, count: number, unique: boolean): number[] | null {
  const lo = Math.ceil(Math.min(min, max))
  const hi = Math.floor(Math.max(min, max))
  const span = hi - lo + 1
  if (unique && count > span) return null
  if (!unique) return Array.from({ length: count }, () => between(lo, hi))
  if (count > span / 2 && span <= 100000) {
    // Dense: shuffle the whole range and take the start.
    return shuffle(Array.from({ length: span }, (_, i) => lo + i)).slice(0, count)
  }
  const seen = new Set<number>()
  while (seen.size < count) seen.add(between(lo, hi))
  return [...seen]
}

/** `count` distinct items from a list (or with repeats). */
export function pickFrom<T>(list: T[], count: number, unique: boolean): T[] {
  if (!list.length) return []
  if (unique) return shuffle(list).slice(0, Math.min(count, list.length))
  return Array.from({ length: count }, () => list[randomInt(list.length)])
}
