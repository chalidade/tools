// Where the cards go on the sheet, in millimetres. An ID-1 card (KTP, SIM,
// NPWP, BPJS, bank cards) is 85.6 × 53.98 mm (ISO/IEC 7810). Each copy is a
// row: front on the left, back on the right, like a photocopy.

export const CARD_W = 85.6
export const CARD_H = 53.98
export const A4 = { w: 210, h: 297 }
export const MM_PER_PT = 25.4 / 72
/** Pixels per mm for the card pictures: 300 dpi. */
export const PX_PER_MM = 300 / 25.4

export interface Slot {
  /** Top-left corner from the sheet's top-left, mm. */
  x: number
  y: number
  side: 'front' | 'back'
}

const GAP_X = 10
const GAP_Y = 12
const TOP = 20

/** Slots for `copies` rows; `sides` is 1 (front only) or 2. Rows never run off the page. */
export function sheetSlots(copies: number, sides: 1 | 2): Slot[] {
  const rowW = sides * CARD_W + (sides - 1) * GAP_X
  const x0 = (A4.w - rowW) / 2
  const fit = Math.floor((A4.h - 2 * TOP + GAP_Y) / (CARD_H + GAP_Y))
  const rows = Math.max(1, Math.min(copies, fit))
  const out: Slot[] = []
  for (let r = 0; r < rows; r++) {
    const y = TOP + r * (CARD_H + GAP_Y)
    out.push({ x: x0, y, side: 'front' })
    if (sides === 2) out.push({ x: x0 + CARD_W + GAP_X, y, side: 'back' })
  }
  return out
}

/** Most rows one A4 sheet holds. */
export const MAX_COPIES = Math.floor((A4.h - 2 * TOP + GAP_Y) / (CARD_H + GAP_Y))
