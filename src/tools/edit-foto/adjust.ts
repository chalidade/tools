// Photo adjustments computed per pixel in plain JS, so a picture comes out the
// same in every browser (canvas filters differ between engines and Safari
// lacks most). Order: LUT → exposure → white balance → tone → colour → split
// tone → fade → sharpen → vignette → grain.

export interface Settings {
  /** All sliders run −100…100 unless noted. */
  exposure: number
  brightness: number
  contrast: number
  highlights: number
  shadows: number
  saturation: number
  vibrance: number
  warmth: number
  tint: number
  /** Lifts the blacks for a matte look, 0…100. */
  fade: number
  /** 0…100. */
  sharpness: number
  /** 0…100. */
  grain: number
  /** Negative darkens the corners, positive lightens them. */
  vignette: number
  /** Black and white (after everything else colour-related). */
  mono: boolean
  /** Split toning: hue (degrees) and amount 0…100 for shadows and highlights. */
  shadowHue: number
  shadowTone: number
  highlightHue: number
  highlightTone: number
}

export const NEUTRAL: Settings = {
  exposure: 0,
  brightness: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  saturation: 0,
  vibrance: 0,
  warmth: 0,
  tint: 0,
  fade: 0,
  sharpness: 0,
  grain: 0,
  vignette: 0,
  mono: false,
  shadowHue: 0,
  shadowTone: 0,
  highlightHue: 0,
  highlightTone: 0,
}

export type NumericKey = Exclude<keyof Settings, 'mono'>

/** A preset pulled toward neutral: strength 0 = untouched, 1 = the preset as made. */
export function scaleSettings(s: Settings, strength: number): Settings {
  const out = { ...s }
  for (const k of Object.keys(NEUTRAL) as (keyof Settings)[]) {
    if (k === 'mono' || k === 'shadowHue' || k === 'highlightHue') continue
    out[k] = (s[k] as number) * strength
  }
  out.mono = s.mono && strength >= 0.5
  return out
}

/** A 3D colour lookup table from a .cube file: size³ RGB triples, red changing fastest. */
export interface Lut {
  size: number
  data: Float32Array
}

/** Reads an Adobe/Resolve .cube 3D LUT. Throws on anything it cannot use. */
export function parseCube(text: string): Lut {
  let size = 0
  let min = [0, 0, 0]
  let max = [1, 1, 1]
  const values: number[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const parts = line.split(/\s+/)
    const key = parts[0].toUpperCase()
    if (key === 'LUT_3D_SIZE') size = Number(parts[1])
    else if (key === 'LUT_1D_SIZE') throw new Error('1d')
    else if (key === 'DOMAIN_MIN') min = parts.slice(1, 4).map(Number)
    else if (key === 'DOMAIN_MAX') max = parts.slice(1, 4).map(Number)
    else if (/^[-+.\d]/.test(key)) values.push(...parts.slice(0, 3).map(Number))
  }
  if (!(size >= 2 && size <= 128) || values.length !== size ** 3 * 3 || values.some((v) => !Number.isFinite(v))) throw new Error('cube')
  const data = new Float32Array(values.length)
  for (let i = 0; i < values.length; i++) {
    const c = i % 3
    data[i] = (values[i] - min[c]) / (max[c] - min[c] || 1)
  }
  return { size, data }
}

/** Trilinear lookup of r, g, b in 0…1. Writes into `out`. */
function lookup(lut: Lut, r: number, g: number, b: number, out: number[]) {
  const n = lut.size - 1
  const fr = Math.min(n, Math.max(0, r * n))
  const fg = Math.min(n, Math.max(0, g * n))
  const fb = Math.min(n, Math.max(0, b * n))
  const r0 = Math.floor(fr), g0 = Math.floor(fg), b0 = Math.floor(fb)
  const r1 = Math.min(n, r0 + 1), g1 = Math.min(n, g0 + 1), b1 = Math.min(n, b0 + 1)
  const dr = fr - r0, dg = fg - g0, db = fb - b0
  const s = lut.size
  const at = (ri: number, gi: number, bi: number) => (ri + gi * s + bi * s * s) * 3
  for (let c = 0; c < 3; c++) {
    const d = lut.data
    const c00 = d[at(r0, g0, b0) + c] * (1 - dr) + d[at(r1, g0, b0) + c] * dr
    const c10 = d[at(r0, g1, b0) + c] * (1 - dr) + d[at(r1, g1, b0) + c] * dr
    const c01 = d[at(r0, g0, b1) + c] * (1 - dr) + d[at(r1, g0, b1) + c] * dr
    const c11 = d[at(r0, g1, b1) + c] * (1 - dr) + d[at(r1, g1, b1) + c] * dr
    const c0 = c00 * (1 - dg) + c10 * dg
    const c1 = c01 * (1 - dg) + c11 * dg
    out[c] = c0 * (1 - db) + c1 * db
  }
}

/** Hue (degrees) → an RGB direction centred on 0, for split toning. */
function hueTint(h: number): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return 0.5 - 0.5 * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [f(0) - 0.5, f(8) - 0.5, f(4) - 0.5]
}

/** Deterministic noise so the preview and the saved file get the same grain. */
function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return (s >>> 0) / 4294967296
  }
}

/**
 * Applies `s` (and an optional LUT at `lutMix` 0…1) to RGBA pixels in place.
 * `scale` is the picture's size relative to the full photo, so sharpening
 * and grain look the same in the small preview and the saved file.
 */
export function applySettings(img: ImageData, s: Settings, lut: Lut | null = null, lutMix = 1, scale = 1) {
  const { data, width: w, height: h } = img
  const exp = Math.pow(2, s.exposure / 50)
  const bright = s.brightness / 250
  const con = 1 + s.contrast / 100
  const hi = s.highlights / 100
  const sh = s.shadows / 100
  const sat = 1 + s.saturation / 100
  const vib = s.vibrance / 100
  const warm = s.warmth / 100
  const tint = s.tint / 100
  const fade = s.fade / 100
  const sTone = hueTint(s.shadowHue).map((v) => (v * s.shadowTone) / 100)
  const hTone = hueTint(s.highlightHue).map((v) => (v * s.highlightTone) / 100)
  const lutOut = [0, 0, 0]

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i] / 255
    let g = data[i + 1] / 255
    let b = data[i + 2] / 255

    if (lut && lutMix > 0) {
      lookup(lut, r, g, b, lutOut)
      r += (lutOut[0] - r) * lutMix
      g += (lutOut[1] - g) * lutMix
      b += (lutOut[2] - b) * lutMix
    }

    r *= exp
    g *= exp
    b *= exp
    // White balance: warm = more red, less blue; tint = green ⇄ magenta.
    r *= 1 + warm * 0.18
    b *= 1 - warm * 0.18
    g *= 1 - tint * 0.12

    // Tone: highlights/shadows weighted by luma, then brightness and contrast.
    let y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    const yt = Math.min(1, Math.max(0, y))
    const lift = sh * 0.45 * (1 - yt) * (1 - yt) + hi * 0.45 * yt * yt
    r += lift + bright
    g += lift + bright
    b += lift + bright
    r = (r - 0.5) * con + 0.5
    g = (g - 0.5) * con + 0.5
    b = (b - 0.5) * con + 0.5

    // Colour: saturation, then vibrance (stronger on dull colours).
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    const mx = Math.max(r, g, b)
    const mn = Math.min(r, g, b)
    const k = sat * (1 + vib * (1 - Math.min(1, (mx - mn) * 2)))
    r = y + (r - y) * k
    g = y + (g - y) * k
    b = y + (b - y) * k

    if (s.mono) r = g = b = 0.2126 * r + 0.7152 * g + 0.0722 * b

    if (s.shadowTone || s.highlightTone) {
      const t = Math.min(1, Math.max(0, 0.2126 * r + 0.7152 * g + 0.0722 * b))
      const ws = (1 - t) * 0.5
      const wh = t * 0.5
      r += sTone[0] * ws + hTone[0] * wh
      g += sTone[1] * ws + hTone[1] * wh
      b += sTone[2] * ws + hTone[2] * wh
    }

    if (fade) {
      r = r * (1 - fade * 0.25) + fade * 0.12
      g = g * (1 - fade * 0.25) + fade * 0.12
      b = b * (1 - fade * 0.25) + fade * 0.12
    }

    data[i] = r * 255
    data[i + 1] = g * 255
    data[i + 2] = b * 255
  }

  if (s.sharpness > 0) sharpen(img, s.sharpness / 100)

  if (s.vignette) {
    const cx = w / 2
    const cy = h / 2
    const rmax = Math.hypot(cx, cy)
    const amt = s.vignette / 100
    for (let yy = 0; yy < h; yy++)
      for (let xx = 0; xx < w; xx++) {
        const d = Math.hypot(xx - cx, yy - cy) / rmax
        const f = Math.max(0, (d - 0.35) / 0.65)
        const v = f * f * amt * 0.8
        const p = (yy * w + xx) * 4
        if (v < 0) for (let c = 0; c < 3; c++) data[p + c] *= 1 + v
        else for (let c = 0; c < 3; c++) data[p + c] += (255 - data[p + c]) * v
      }
  }

  if (s.grain > 0) {
    const next = rng(w * 7919 + h)
    const amt = (s.grain / 100) * 40
    // Grain clumps: one noise value per `cell` px, so it scales with the picture.
    const cell = Math.max(1, Math.round(1.5 * scale))
    for (let yy = 0; yy < h; yy += cell)
      for (let xx = 0; xx < w; xx += cell) {
        const n = (next() + next() - 1) * amt
        for (let y2 = yy; y2 < Math.min(h, yy + cell); y2++)
          for (let x2 = xx; x2 < Math.min(w, xx + cell); x2++) {
            const p = (y2 * w + x2) * 4
            data[p] += n
            data[p + 1] += n
            data[p + 2] += n
          }
      }
  }
}

/** Unsharp mask with a 3×3 box blur. */
function sharpen(img: ImageData, amount: number) {
  const { data, width: w, height: h } = img
  const src = new Uint8ClampedArray(data)
  const k = amount * 1.2
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const p = (y * w + x) * 4
      for (let c = 0; c < 3; c++) {
        let sum = 0
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) sum += src[p + (dy * w + dx) * 4 + c]
        data[p + c] = src[p + c] + (src[p + c] - sum / 9) * k
      }
    }
}
