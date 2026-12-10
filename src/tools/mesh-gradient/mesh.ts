// Mesh gradient: colour points blended by inverse-distance weighting in
// OKLab (so blends stay bright, not muddy), drawn small and scaled up, plus
// optional film grain. Also patterns, as SVG tiles.

import { labToRgb, rgbToLab } from '../palet-warna/kmeans'
import { parseColor, toHex } from '../color-picker/color'

export interface MeshPoint {
  x: number
  y: number
  color: string
}

export interface MeshOpts {
  points: MeshPoint[]
  /** 0–100 */
  grain: number
  /** Higher = sharper colour areas (IDW power). */
  sharpness: number
}

/** Draws the mesh into ctx at W × H. */
export function drawMesh(ctx: CanvasRenderingContext2D, W: number, H: number, o: MeshOpts) {
  const step = Math.max(1, Math.round(Math.max(W, H) / 320))
  const w = Math.ceil(W / step)
  const h = Math.ceil(H / step)
  const labs = o.points.map((p) => {
    const c = parseColor(p.color) ?? { r: 0, g: 0, b: 0 }
    return rgbToLab(c.r, c.g, c.b)
  })
  const small = document.createElement('canvas')
  small.width = w
  small.height = h
  const sctx = small.getContext('2d')!
  const data = sctx.createImageData(w, h)
  const pw = o.sharpness
  // Points are in 0–1 of each side; distances are measured on the real
  // aspect so a point's area stays round on a tall wallpaper.
  const ax = W / Math.max(W, H)
  const ay = H / Math.max(W, H)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w
      const v = (y + 0.5) / h
      let L = 0
      let A = 0
      let B = 0
      let sum = 0
      for (let i = 0; i < o.points.length; i++) {
        const p = o.points[i]
        const d = Math.hypot((u - p.x) * ax, (v - p.y) * ay) + 1e-4
        const wt = 1 / d ** pw
        L += labs[i][0] * wt
        A += labs[i][1] * wt
        B += labs[i][2] * wt
        sum += wt
      }
      const rgb = labToRgb([L / sum, A / sum, B / sum])
      const k = (y * w + x) * 4
      data.data[k] = rgb.r
      data.data[k + 1] = rgb.g
      data.data[k + 2] = rgb.b
      data.data[k + 3] = 255
    }
  }
  sctx.putImageData(data, 0, 0)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(small, 0, 0, W, H)
  if (o.grain > 0) addGrain(ctx, W, H, o.grain)
}

function addGrain(ctx: CanvasRenderingContext2D, W: number, H: number, amount: number) {
  const img = ctx.getImageData(0, 0, W, H)
  const d = img.data
  const s = (amount / 100) * 40
  let seed = 12345
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const n = ((seed / 4294967296) - 0.5) * s
    d[i] += n
    d[i + 1] += n
    d[i + 2] += n
  }
  ctx.putImageData(img, 0, 0)
}

/** A CSS approximation: one radial gradient per point over the first colour. */
export function meshCss(points: MeshPoint[]) {
  const layers = points
    .slice(1)
    .map((p) => `radial-gradient(at ${Math.round(p.x * 100)}% ${Math.round(p.y * 100)}%, ${p.color} 0px, transparent 55%)`)
  return `background-color: ${points[0]?.color ?? '#000'};\nbackground-image:\n  ${layers.join(',\n  ')};`
}

/** A few colours that go together: one random hue and its neighbours in OKLCH. */
export function randomColors(n: number): string[] {
  const base = Math.random() * 360
  const spread = 40 + Math.random() * 80
  return Array.from({ length: n }, (_, i) => {
    const h = ((base + (i - n / 2) * (spread / n) + 360) % 360) * (Math.PI / 180)
    const L = 0.55 + Math.random() * 0.35
    const C = 0.08 + Math.random() * 0.1
    return toHex(labToRgb([L, C * Math.cos(h), C * Math.sin(h)]))
  })
}

export function randomPoints(n: number): MeshPoint[] {
  const colors = randomColors(n)
  return colors.map((color) => ({ x: 0.05 + Math.random() * 0.9, y: 0.05 + Math.random() * 0.9, color }))
}

// --- Patterns ---

export type PatternId = 'dots' | 'lines' | 'grid' | 'waves' | 'zigzag' | 'triangles' | 'checker'

export interface PatternOpts {
  kind: PatternId
  fg: string
  bg: string
  /** Tile size in px. */
  size: number
  /** Line width / dot radius, px. */
  weight: number
}

/** The repeating tile as SVG markup (size × size). */
export function patternTile(o: PatternOpts): string {
  const s = o.size
  const w = o.weight
  const st = `fill="none" stroke="${o.fg}" stroke-width="${w}"`
  switch (o.kind) {
    case 'dots':
      return `<circle cx="${s / 2}" cy="${s / 2}" r="${w}" fill="${o.fg}"/>`
    case 'lines':
      return `<path d="M${-s / 2},${s / 2} L${s / 2},${-s / 2} M0,${s} L${s},0 M${s / 2},${s * 1.5} L${s * 1.5},${s / 2}" ${st}/>`
    case 'grid':
      return `<path d="M0,0 H${s} M0,0 V${s}" ${st}/>`
    case 'waves': {
      const a = s / 4
      return `<path d="M0,${s / 2} C${s / 4},${s / 2 - a} ${s / 4},${s / 2 - a} ${s / 2},${s / 2} S${(3 * s) / 4},${s / 2 + a} ${s},${s / 2}" ${st}/>`
    }
    case 'zigzag':
      return `<path d="M0,${s * 0.65} L${s / 2},${s * 0.35} L${s},${s * 0.65}" ${st} stroke-linejoin="miter"/>`
    case 'triangles':
      return `<path d="M0,${s} L${s / 2},0 L${s},${s} Z" fill="${o.fg}" opacity="0.9"/>`
    case 'checker':
      return `<rect width="${s / 2}" height="${s / 2}" fill="${o.fg}"/><rect x="${s / 2}" y="${s / 2}" width="${s / 2}" height="${s / 2}" fill="${o.fg}"/>`
  }
}

export function patternSvg(o: PatternOpts, W: number, H: number) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><pattern id="p" width="${o.size}" height="${o.size}" patternUnits="userSpaceOnUse">${patternTile(o)}</pattern></defs><rect width="100%" height="100%" fill="${o.bg}"/><rect width="100%" height="100%" fill="url(#p)"/></svg>`
}

export function patternCss(o: PatternOpts) {
  const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="${o.size}" height="${o.size}">${patternTile(o)}</svg>`
  return `background-color: ${o.bg};\nbackground-image: url("data:image/svg+xml,${encodeURIComponent(tile)}");\nbackground-size: ${o.size}px ${o.size}px;`
}
