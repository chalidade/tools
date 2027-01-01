import { AYAT, JUZ_START, verseIndex } from '@/tools/buku-prestasi-iqro-tahfidz/quran'

// Verses of the chosen juz in memorising order, cut into daily portions:
// juz ascending or descending (start from juz 30), and inside a juz the
// surahs in mushaf order or last-to-first (An-Nas → An-Naba' is how most
// children start), verses always ascending within a surah.

export type V = [number, number] // surah, ayah

export function juzSegments(j: number): [number, number, number][] {
  const [s0, a0] = JUZ_START[j - 1]
  const [s1, a1] = j < 30 ? JUZ_START[j] : [115, 1]
  const out: [number, number, number][] = []
  for (let s = s0; s <= Math.min(114, s1); s++) {
    const from = s === s0 ? a0 : 1
    const to = s === s1 ? a1 - 1 : AYAT[s - 1]
    if (to >= from) out.push([s, from, to])
  }
  return out
}

export function verseOrder(juz: number[], surahReverse: boolean): V[] {
  const out: V[] = []
  for (const j of juz) {
    const segs = juzSegments(j)
    for (const [s, a, b] of surahReverse ? [...segs].reverse() : segs) for (let v = a; v <= b; v++) out.push([s, v])
  }
  return out
}

/** Collapse consecutive verses into surah ranges. */
export function ranges(vs: V[]): [number, number, number][] {
  const out: [number, number, number][] = []
  for (const [s, a] of vs) {
    const last = out[out.length - 1]
    if (last && last[0] === s && last[2] + 1 === a) last[2] = a
    else out.push([s, a, a])
  }
  return out
}

export const total = (vs: V[]) => vs.length
export { verseIndex }
