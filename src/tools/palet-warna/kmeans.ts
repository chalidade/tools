// Dominant colours by k-means in OKLab (so "close" means close to the eye),
// seeded with k-means++. Pure maths on RGBA pixels; runs in worker.ts.

import type { RGB } from '../color-picker/color'

type Lab = [number, number, number]

const lin = (c: number) => {
  c /= 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}
const unlin = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(0, v) ** (1 / 2.4) - 0.055)

export function rgbToLab(r: number, g: number, b: number): Lab {
  const [lr, lg, lb] = [lin(r), lin(g), lin(b)]
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

export function labToRgb([L, A, B]: Lab): RGB {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  const c = (v: number) => Math.min(255, Math.max(0, Math.round(unlin(v))))
  return {
    r: c(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: c(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: c(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  }
}

const dist = (a: Lab, b: Lab) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2

/** Small deterministic PRNG so the same seed gives the same palette. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface Swatch {
  rgb: RGB
  /** Share of the picture's pixels, 0–1. */
  share: number
}

/**
 * `fixed` colours (locked by the person) take part as centres that never move,
 * so the free ones settle around them instead of duplicating them.
 */
export function kmeansPalette(data: Uint8ClampedArray, k: number, seed = 1, fixed: RGB[] = []): Swatch[] {
  const px: Lab[] = []
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue
    px.push(rgbToLab(data[i], data[i + 1], data[i + 2]))
  }
  if (!px.length) return []
  const rand = mulberry32(seed)
  const centres: Lab[] = fixed.map((c) => rgbToLab(c.r, c.g, c.b))
  const nFixed = centres.length
  // k-means++: each next centre is far from the ones already picked.
  const d2 = new Float64Array(px.length).fill(Infinity)
  const update = (c: Lab) => {
    for (let i = 0; i < px.length; i++) d2[i] = Math.min(d2[i], dist(px[i], c))
  }
  centres.forEach(update)
  if (!centres.length) {
    centres.push(px[Math.floor(rand() * px.length)])
    update(centres[0])
  }
  while (centres.length < k) {
    let total = 0
    for (let i = 0; i < px.length; i++) total += d2[i]
    if (total === 0) break
    let r = rand() * total
    let pick = 0
    for (; pick < px.length - 1; pick++) {
      r -= d2[pick]
      if (r <= 0) break
    }
    centres.push(px[pick])
    update(px[pick])
  }
  const assign = new Int32Array(px.length)
  for (let iter = 0; iter < 24; iter++) {
    let moved = 0
    for (let i = 0; i < px.length; i++) {
      let best = 0
      let bd = Infinity
      for (let c = 0; c < centres.length; c++) {
        const d = dist(px[i], centres[c])
        if (d < bd) [bd, best] = [d, c]
      }
      if (assign[i] !== best) moved++
      assign[i] = best
    }
    const sums = centres.map(() => [0, 0, 0, 0])
    for (let i = 0; i < px.length; i++) {
      const s = sums[assign[i]]
      s[0] += px[i][0]
      s[1] += px[i][1]
      s[2] += px[i][2]
      s[3]++
    }
    for (let c = nFixed; c < centres.length; c++) {
      const s = sums[c]
      if (s[3]) centres[c] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]
    }
    if (iter > 0 && moved < px.length / 1000) break
  }
  const counts = new Array(centres.length).fill(0)
  for (let i = 0; i < px.length; i++) counts[assign[i]]++
  return centres.map((c, i) => ({ rgb: i < nFixed ? fixed[i] : labToRgb(c), share: counts[i] / px.length }))
}
