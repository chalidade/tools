// Layout of a photobooth print: where the shots go on the canvas and how the
// finished picture is placed on 4R / 2R photo paper. Pure geometry.

export type Shots = 1 | 3 | 4
export type Arrangement = 'strip' | 'grid'

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}
export interface BoothLayout {
  w: number
  h: number
  slots: Rect[]
  /** Band under the photos for the event text and date. */
  footer: Rect
}

/** Every slot is 4:3. */
export const SLOT_RATIO = 4 / 3

export function boothLayout(shots: Shots, arr: Arrangement): BoothLayout {
  const pad = 40
  const gap = 30
  const footerH = 230
  if (shots === 1) {
    const sw = 1000
    const sh = sw / SLOT_RATIO
    return { w: sw + pad * 2, h: pad + sh + footerH, slots: [{ x: pad, y: pad, w: sw, h: sh }], footer: { x: 0, y: pad + sh, w: sw + pad * 2, h: footerH } }
  }
  if (shots === 4 && arr === 'grid') {
    const sw = 560
    const sh = sw / SLOT_RATIO
    const slots = [0, 1, 2, 3].map((i) => ({ x: pad + (i % 2) * (sw + gap), y: pad + Math.floor(i / 2) * (sh + gap), w: sw, h: sh }))
    const h = pad + sh * 2 + gap + footerH
    return { w: pad * 2 + sw * 2 + gap, h, slots, footer: { x: 0, y: h - footerH, w: pad * 2 + sw * 2 + gap, h: footerH } }
  }
  const sw = 600
  const sh = sw / SLOT_RATIO
  const slots = Array.from({ length: shots }, (_, i) => ({ x: pad, y: pad + i * (sh + gap), w: sw, h: sh }))
  const h = pad + shots * sh + (shots - 1) * gap + footerH
  return { w: sw + pad * 2, h, slots, footer: { x: 0, y: h - footerH, w: sw + pad * 2, h: footerH } }
}

export type Paper = '4R' | '2R'
export const PAPER_MM: Record<Paper, [number, number]> = { '4R': [102, 152], '2R': [64, 89] }

export interface Placement {
  x: number
  y: number
  w: number
  h: number
}

/**
 * Where to put the picture on the paper (millimetres). Narrow strips are
 * printed twice side by side (cut in the middle for two strips); anything
 * else is fitted once, centred, with a small margin.
 */
export function printPlan(imgW: number, imgH: number, paper: Paper): { page: [number, number]; places: Placement[] } {
  const [pw, ph] = PAPER_MM[paper]
  // Landscape paper suits a wide picture.
  const page: [number, number] = imgW > imgH ? [ph, pw] : [pw, ph]
  const margin = 2
  const aw = page[0] - margin * 2
  const ah = page[1] - margin * 2
  const copies = imgW / imgH < 0.45 ? 2 : 1
  const cellW = aw / copies
  const scale = Math.min(cellW / imgW, ah / imgH)
  const w = imgW * scale
  const h = imgH * scale
  const places = Array.from({ length: copies }, (_, i) => ({ x: margin + i * cellW + (cellW - w) / 2, y: margin + (ah - h) / 2, w, h }))
  return { page, places }
}
