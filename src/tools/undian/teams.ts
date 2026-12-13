// Spin-wheel targeting and group splitting: pure logic, no React.
import { randomInt } from './draw'

/** Fisher–Yates with crypto randomness. */
export function shuffle<T>(list: T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Splits names into groups as evenly as possible. `by: 'count'` makes `n`
 * groups; `by: 'size'` makes groups of about `n` people (the last ones are
 * filled up evenly rather than leaving one small leftover group).
 */
export function splitGroups(names: string[], by: 'count' | 'size', n: number): string[][] {
  const k = Math.max(1, Math.floor(n))
  if (!names.length) return []
  const groups = Math.min(names.length, by === 'count' ? k : Math.max(1, Math.round(names.length / k)))
  const out: string[][] = Array.from({ length: groups }, () => [])
  shuffle(names).forEach((name, i) => out[i % groups].push(name))
  return out
}

/**
 * Wheel rotation (degrees, clockwise) that lands segment `index` of `count`
 * under a pointer at the top, after `turns` full turns from `current`. The
 * landing point inside the segment is random too, away from its edges.
 */
export function wheelTarget(current: number, index: number, count: number, turns = 6): number {
  const seg = 360 / count
  const inside = seg * (0.15 + (randomInt(1000) / 1000) * 0.7)
  // Segment i spans [i*seg, (i+1)*seg) clockwise from the top at rotation 0;
  // rotating the wheel by r brings angle (360 - r) under the pointer.
  const want = (360 - (index * seg + inside)) % 360
  const base = current - (((current % 360) + 360) % 360)
  return base + turns * 360 + want
}

export const WHEEL_COLORS = ['#c6f432', '#38bdf8', '#f472b6', '#fbbf24', '#a78bfa', '#34d399', '#fb7185', '#60a5fa', '#f97316', '#2dd4bf']
