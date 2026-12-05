// Photo adjustments done pixel by pixel in plain JS, so a photo comes out the
// same in every browser (no canvas `filter`, which Safari lacks). Also parses
// and applies 3D LUTs in the .cube format. Pure functions over RGBA bytes.

export interface Params {
  exposure: number
  brightness: number
  contrast: number
  highlights: number
  shadows: number
  saturation: number
  warmth: number
  fade: number
  sharpness: number
  grain: number
  vignette: number
}
export type Key = keyof Params

export const NEUTRAL: Params = {
  exposure: 0,
  brightness: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  saturation: 0,
  warmth: 0,
  fade: 0,
  sharpness: 0,
  grain: 0,
  vignette: 0,
}

/** Slider keys with their range (all −100…100, except those that only go up). */
export const SLIDERS: { key: Key; label: [string, string]; min: number }[] = [
  { key: 'exposure', label: ['Eksposur', 'Exposure'], min: -100 },
  { key: 'brightness', label: ['Kecerahan', 'Brightness'], min: -100 },
  { key: 'contrast', label: ['Kontras', 'Contrast'], min: -100 },
  { key: 'highlights', label: ['Highlight', 'Highlights'], min: -100 },
  { key: 'shadows', label: ['Shadow', 'Shadows'], min: -100 },
  { key: 'saturation', label: ['Saturasi', 'Saturation'], min: -100 },
  { key: 'warmth', label: ['Kehangatan', 'Warmth'], min: -100 },
  { key: 'fade', label: ['Pudar (matte)', 'Fade (matte)'], min: 0 },
  { key: 'sharpness', label: ['Ketajaman', 'Sharpness'], min: 0 },
  { key: 'grain', label: ['Grain', 'Grain'], min: 0 },
  { key: 'vignette', label: ['Vinyet', 'Vignette'], min: -100 },
]

/** Params scaled from neutral toward `p` by `strength` (0–1). */
export function scaled(p: Partial<Params>, strength: number): Params {
  const out = { ...NEUTRAL }
  for (const k of Object.keys(NEUTRAL) as Key[]) out[k] = (p[k] ?? 0) * strength
  return out
}

/** Sum of two parameter sets, clamped to the slider range. */
export function combine(a: Params, b: Params): Params {
  const out = { ...NEUTRAL }
  for (const k of Object.keys(NEUTRAL) as Key[]) out[k] = Math.max(-100, Math.min(100, a[k] + b[k]))
  return out
}

export const isNeutral = (p: Params) => (Object.keys(NEUTRAL) as Key[]).every((k) => p[k] === 0)

// ---- LUT ------------------------------------------------------------------

export interface Lut {
  size: number
  /** size³ × 3 floats, red varying fastest (the .cube order). */
  data: Float32Array
  min: [number, number, number]
  max: [number, number, number]
}

export function parseCube(text: string): Lut {
  let size = 0
  let min: [number, number, number] = [0, 0, 0]
  let max: [number, number, number] = [1, 1, 1]
  const vals: number[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim()
    if (!line) continue
    const w = line.split(/\s+/)
    if (w[0] === 'LUT_3D_SIZE') size = parseInt(w[1], 10)
    else if (w[0] === 'LUT_1D_SIZE') throw new Error('1d')
    else if (w[0] === 'DOMAIN_MIN') min = [Number(w[1]), Number(w[2]), Number(w[3])]
    else if (w[0] === 'DOMAIN_MAX') max = [Number(w[1]), Number(w[2]), Number(w[3])]
    else if (/^[-+\d.]/.test(w[0]) && w.length >= 3) vals.push(Number(w[0]), Number(w[1]), Number(w[2]))
  }
  if (!(size >= 2 && size <= 129)) throw new Error('size')
  if (vals.length !== size ** 3 * 3 || vals.some((v) => !Number.isFinite(v))) throw new Error('data')
  return { size, data: Float32Array.from(vals), min, max }
}

/** Trilinear lookup of one colour (0–1 each) → writes into out. */
function lookup(lut: Lut, r: number, g: number, b: number, out: number[]) {
  const n = lut.size - 1
  const pos = [r, g, b].map((v, c) => Math.min(1, Math.max(0, (v - lut.min[c]) / (lut.max[c] - lut.min[c]))) * n)
  const i0 = pos.map((p) => Math.min(Math.floor(p), n - 1 < 0 ? 0 : n - 1))
  const f = pos.map((p, c) => p - i0[c])
  const at = (ri: number, gi: number, bi: number, c: number) => lut.data[((bi * lut.size + gi) * lut.size + ri) * 3 + c]
  for (let c = 0; c < 3; c++) {
    const c00 = at(i0[0], i0[1], i0[2], c) * (1 - f[0]) + at(i0[0] + 1, i0[1], i0[2], c) * f[0]
    const c10 = at(i0[0], i0[1] + 1, i0[2], c) * (1 - f[0]) + at(i0[0] + 1, i0[1] + 1, i0[2], c) * f[0]
    const c01 = at(i0[0], i0[1], i0[2] + 1, c) * (1 - f[0]) + at(i0[0] + 1, i0[1], i0[2] + 1, c) * f[0]
    const c11 = at(i0[0], i0[1] + 1, i0[2] + 1, c) * (1 - f[0]) + at(i0[0] + 1, i0[1] + 1, i0[2] + 1, c) * f[0]
    out[c] = (c00 * (1 - f[1]) + c10 * f[1]) * (1 - f[2]) + (c01 * (1 - f[1]) + c11 * f[1]) * f[2]
  }
}

// ---- Adjustments ----------------------------------------------------------

/** Deterministic noise in −1…1 from a pixel index, so preview and export grain match. */
function noise(i: number) {
  let x = (i * 374761393 + 668265263) | 0
  x = Math.imul(x ^ (x >>> 13), 1274126177)
  x ^= x >>> 16
  return ((x >>> 0) / 4294967295) * 2 - 1
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

/**
 * Applies the adjustments (and an optional LUT at `lutStrength` 0–1) to RGBA
 * bytes in place. Order: tone → colour → LUT → sharpen → grain → vignette.
 */
export function applyEdit(px: Uint8ClampedArray, W: number, H: number, p: Params, lut?: Lut | null, lutStrength = 1) {
  const ex = 2 ** ((p.exposure / 100) * 1.5)
  const br = (p.brightness / 100) * 0.3
  const ct = 1 + p.contrast / 100
  const hi = (p.highlights / 100) * 0.35
  const sh = (p.shadows / 100) * 0.35
  const sat = 1 + p.saturation / 100
  const wm = (p.warmth / 100) * 0.12
  const fade = (p.fade / 100) * 0.18
  const useLut = !!lut && lutStrength > 0
  const tmp = [0, 0, 0]
  const rgb = [0, 0, 0]
  for (let i = 0, q = 0; q < px.length; i++, q += 4) {
    rgb[0] = px[q] / 255
    rgb[1] = px[q + 1] / 255
    rgb[2] = px[q + 2] / 255
    for (let c = 0; c < 3; c++) rgb[c] = rgb[c] * ex + br
    let l = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
    const lc = clamp01(l)
    const lift = hi * lc * lc + sh * (1 - lc) * (1 - lc)
    for (let c = 0; c < 3; c++) rgb[c] = (rgb[c] + lift - 0.5) * ct + 0.5
    l = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
    for (let c = 0; c < 3; c++) rgb[c] = l + (rgb[c] - l) * sat
    rgb[0] += wm
    rgb[2] -= wm
    if (fade) for (let c = 0; c < 3; c++) rgb[c] = rgb[c] * (1 - fade) + fade
    if (useLut) {
      lookup(lut!, clamp01(rgb[0]), clamp01(rgb[1]), clamp01(rgb[2]), tmp)
      for (let c = 0; c < 3; c++) rgb[c] = clamp01(rgb[c]) * (1 - lutStrength) + tmp[c] * lutStrength
    }
    px[q] = clamp01(rgb[0]) * 255
    px[q + 1] = clamp01(rgb[1]) * 255
    px[q + 2] = clamp01(rgb[2]) * 255
    void i
  }
  if (p.sharpness > 0) sharpen(px, W, H, (p.sharpness / 100) * 1.5)
  if (p.grain > 0 || p.vignette !== 0) {
    const g = (p.grain / 100) * 0.12 * 255
    const v = p.vignette / 100
    const cx = (W - 1) / 2
    const cy = (H - 1) / 2
    const rmax = Math.hypot(cx, cy) || 1
    for (let y = 0, i = 0, q = 0; y < H; y++) {
      for (let x = 0; x < W; x++, i++, q += 4) {
        let k = 1
        let add = 0
        if (v !== 0) {
          const r = Math.hypot(x - cx, y - cy) / rmax
          const e = Math.max(0, (r - 0.35) / 0.65)
          const s = e * e * (3 - 2 * e)
          k = 1 - v * s * 0.8
        }
        if (g) {
          const lum = (px[q] * 0.2126 + px[q + 1] * 0.7152 + px[q + 2] * 0.0722) / 255
          add = noise(i) * g * (1 - Math.abs(lum - 0.5) * 1.2)
        }
        px[q] = px[q] * k + add
        px[q + 1] = px[q + 1] * k + add
        px[q + 2] = px[q + 2] * k + add
      }
    }
  }
}

/** Unsharp mask against a 3×3 box blur. */
function sharpen(px: Uint8ClampedArray, W: number, H: number, amount: number) {
  const src = new Uint8ClampedArray(px)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const q = (y * W + x) * 4
      for (let c = 0; c < 3; c++) {
        let s = 0
        let n = 0
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy
          if (yy < 0 || yy >= H) continue
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx
            if (xx < 0 || xx >= W) continue
            s += src[(yy * W + xx) * 4 + c]
            n++
          }
        }
        px[q + c] = src[q + c] + (src[q + c] - s / n) * amount
      }
    }
  }
}
