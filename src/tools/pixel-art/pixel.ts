// Pixel grids: a layer is a Uint32Array of size*size, 0 = transparent, else
// 0xFFRRGGBB (alpha always 255). No React, no canvas, so it can be tested in Node.

export type Layer = Uint32Array
export interface Frame {
  layers: Layer[]
}
export type Mirror = 'none' | 'h' | 'v' | 'both'

export const pack = (r: number, g: number, b: number) => ((255 << 24) | (r << 16) | (g << 8) | b) >>> 0
export const hexToPx = (hex: string): number => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return 0
  const n = parseInt(m[1], 16)
  return pack((n >> 16) & 255, (n >> 8) & 255, n & 255)
}
export const pxToHex = (p: number): string => (p ? '#' + (p & 0xffffff).toString(16).padStart(6, '0') : '#000000')

export const blankLayer = (size: number): Layer => new Uint32Array(size * size)
export const blankFrame = (size: number, layers: number): Frame => ({ layers: Array.from({ length: layers }, () => blankLayer(size)) })
export const cloneFrame = (f: Frame): Frame => ({ layers: f.layers.map((l) => l.slice()) })

/** Flatten a frame (bottom layer first) into RGBA bytes; hidden layers are skipped. */
export function composite(f: Frame, size: number, hidden: boolean[] = []): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(new ArrayBuffer(size * size * 4))
  f.layers.forEach((l, li) => {
    if (hidden[li]) return
    for (let i = 0; i < l.length; i++) {
      const p = l[i]
      if (!p) continue
      out[i * 4] = (p >> 16) & 255
      out[i * 4 + 1] = (p >> 8) & 255
      out[i * 4 + 2] = p & 255
      out[i * 4 + 3] = 255
    }
  })
  return out
}

/** Flood fill (4-way) on one layer from (x, y) with `color` (0 erases). */
export function floodFill(l: Layer, size: number, x: number, y: number, color: number): void {
  if (x < 0 || y < 0 || x >= size || y >= size) return
  const target = l[y * size + x]
  if (target === color) return
  const stack = [y * size + x]
  while (stack.length) {
    const i = stack.pop()!
    if (l[i] !== target) continue
    l[i] = color
    const cx = i % size
    if (cx > 0) stack.push(i - 1)
    if (cx < size - 1) stack.push(i + 1)
    if (i >= size) stack.push(i - size)
    if (i < size * (size - 1)) stack.push(i + size)
  }
}

/** Bresenham line between two cells, inclusive. */
export function linePoints(x0: number, y0: number, x1: number, y1: number): [number, number][] {
  const pts: [number, number][] = []
  const dx = Math.abs(x1 - x0)
  const dy = -Math.abs(y1 - y0)
  const sx = x0 < x1 ? 1 : -1
  const sy = y0 < y1 ? 1 : -1
  let err = dx + dy
  for (;;) {
    pts.push([x0, y0])
    if (x0 === x1 && y0 === y1) break
    const e2 = 2 * err
    if (e2 >= dy) { err += dy; x0 += sx }
    if (e2 <= dx) { err += dx; y0 += sy }
  }
  return pts
}

/** The cell plus its mirror images. */
export function mirrored(x: number, y: number, size: number, m: Mirror): [number, number][] {
  const mx = size - 1 - x
  const my = size - 1 - y
  const pts: [number, number][] = [[x, y]]
  if (m === 'h' || m === 'both') pts.push([mx, y])
  if (m === 'v' || m === 'both') pts.push([x, my])
  if (m === 'both') pts.push([mx, my])
  return pts
}

export function setPx(l: Layer, size: number, x: number, y: number, color: number, m: Mirror = 'none') {
  for (const [px, py] of mirrored(x, y, size, m)) if (px >= 0 && py >= 0 && px < size && py < size) l[py * size + px] = color
}

/** Resize keeping the top-left content (crop or pad with transparency). */
export function resizeLayer(l: Layer, from: number, to: number): Layer {
  const out = blankLayer(to)
  const n = Math.min(from, to)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) out[y * to + x] = l[y * from + x]
  return out
}

export const PALETTES: Record<string, string[]> = {
  pico: ['#000000', '#1d2b53', '#7e2553', '#008751', '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8', '#ff004d', '#ffa300', '#ffec27', '#00e436', '#29adff', '#83769c', '#ff77a8', '#ffccaa'],
  gameboy: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
  pastel: ['#ffadad', '#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#a0c4ff', '#bdb2ff', '#ffc6ff', '#ffffff', '#6b6b6b'],
}
