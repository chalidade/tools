// Difference hash (dHash): shrink to 9×8 grey, one bit per "is this pixel
// brighter than its right neighbour". Photos that look alike get hashes a few
// bits apart. Pure functions, shared by the worker and the checks.

export const HASH_W = 9
export const HASH_H = 8

/** `gray` is 9×8 = 72 values; returns 16 hex digits. */
export function dhash(gray: ArrayLike<number>): string {
  let hex = ''
  for (let y = 0; y < HASH_H; y++) {
    let byte = 0
    for (let x = 0; x < HASH_W - 1; x++) {
      byte = (byte << 1) | (gray[y * HASH_W + x] > gray[y * HASH_W + x + 1] ? 1 : 0)
    }
    hex += byte.toString(16).padStart(2, '0')
  }
  return hex
}

const POP = Array.from({ length: 16 }, (_, n) => [...n.toString(2)].filter((c) => c === '1').length)

/** Number of differing bits between two 16-digit hashes. */
export function hamming(a: string, b: string): number {
  let d = 0
  for (let i = 0; i < a.length; i++) d += POP[parseInt(a[i], 16) ^ parseInt(b[i], 16)]
  return d
}

/** Groups indexes whose hashes are within `threshold` bits (single linkage). Singles are dropped. */
export function groupSimilar(hashes: (string | null)[], threshold: number): number[][] {
  const parent = hashes.map((_, i) => i)
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])))
  for (let i = 0; i < hashes.length; i++) {
    const a = hashes[i]
    if (!a) continue
    for (let j = i + 1; j < hashes.length; j++) {
      const b = hashes[j]
      if (b && hamming(a, b) <= threshold) parent[find(j)] = find(i)
    }
  }
  const groups = new Map<number, number[]>()
  hashes.forEach((h, i) => {
    if (!h) return
    const r = find(i)
    groups.set(r, [...(groups.get(r) ?? []), i])
  })
  return [...groups.values()].filter((g) => g.length > 1)
}
