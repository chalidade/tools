// Fabric estimate from pattern pieces: each model is a list of flat pieces
// (width across the fabric × length along it, in cm, seam allowance
// included) built from the body measurements, laid on the fabric width in
// rows (tallest first, grain kept straight, no rotation). The fabric used is
// the sum of the row lengths plus a little for straightening/shrinkage.

export type Model = 'kemeja-pendek' | 'kemeja-panjang' | 'blus' | 'gamis' | 'celana' | 'celana-pendek' | 'rok-span' | 'rok-a' | 'seragam'
export type Key = 'lb' | 'lpg' | 'lp' | 'll' | 'lbh' | 'lla' | 'pb' | 'pl' | 'pc' | 'pr' | 'pg'
export type Sizes = Record<Key, number>

export interface Piece {
  name: [string, string]
  w: number
  h: number
}

const P = (name: [string, string], w: number, h: number, n = 1): Piece[] => Array.from({ length: n }, () => ({ name, w: Math.ceil(w), h: Math.ceil(h) }))

const top = (s: Sizes, sleeve: number, cuff: boolean, collar: boolean) => [
  ...P(['Badan belakang', 'Back'], s.lb / 2 + 8, s.pb + 5),
  ...P(['Badan depan', 'Front'], s.lb / 4 + 8, s.pb + 5, 2),
  ...P(['Lengan', 'Sleeve'], s.lla + 12, sleeve + 5, 2),
  ...(collar ? [...P(['Kerah', 'Collar'], s.ll + 6, 12, 2), ...P(['Kup bahu', 'Yoke'], s.lbh + 6, 14, 2)] : P(['Lapisan leher', 'Neck facing'], s.lb / 4 + 6, 12, 2)),
  ...(cuff ? P(['Manset', 'Cuff'], 26, 12, 2) : []),
]
// Legs taper and are laid head-to-toe, so they take less width than their
// widest point: the widths here are the nested average.
const trousers = (s: Sizes, length: number) => [
  ...P(['Celana depan', 'Front leg'], s.lp / 4 + 4, length + 8, 2),
  ...P(['Celana belakang', 'Back leg'], s.lp / 4 + s.lp / 16 + 4, length + 8, 2),
  ...P(['Ban pinggang', 'Waistband'], s.lpg / 2 + 8, 10, 2),
  ...P(['Kantong', 'Pocket bag'], 20, 30, 2),
]

export const MODELS: { id: Model; label: [string, string]; keys: Key[]; sleeve?: number }[] = [
  { id: 'kemeja-pendek', label: ['Kemeja lengan pendek', 'Short-sleeve shirt'], keys: ['lb', 'll', 'lbh', 'lla', 'pb', 'pl'], sleeve: 25 },
  { id: 'kemeja-panjang', label: ['Kemeja lengan panjang', 'Long-sleeve shirt'], keys: ['lb', 'll', 'lbh', 'lla', 'pb', 'pl'], sleeve: 58 },
  { id: 'blus', label: ['Blus/kebaya', 'Blouse/kebaya'], keys: ['lb', 'lla', 'pb', 'pl'], sleeve: 55 },
  { id: 'gamis', label: ['Gamis/dress', 'Long dress'], keys: ['lb', 'lla', 'pg', 'pl'], sleeve: 55 },
  { id: 'celana', label: ['Celana panjang', 'Trousers'], keys: ['lpg', 'lp', 'pc'] },
  { id: 'celana-pendek', label: ['Celana pendek', 'Shorts'], keys: ['lpg', 'lp', 'pc'] },
  { id: 'rok-span', label: ['Rok span', 'Pencil skirt'], keys: ['lpg', 'lp', 'pr'] },
  { id: 'rok-a', label: ['Rok A/lebar', 'A-line skirt'], keys: ['lpg', 'lp', 'pr'] },
  { id: 'seragam', label: ['Seragam (kemeja + celana)', 'Uniform (shirt + trousers)'], keys: ['lb', 'lpg', 'lp', 'll', 'lbh', 'lla', 'pb', 'pl', 'pc'], sleeve: 25 },
]

export function pieces(m: Model, s: Sizes): Piece[] {
  switch (m) {
    case 'kemeja-pendek':
      return top(s, s.pl, false, true)
    case 'kemeja-panjang':
      return top(s, s.pl, true, true)
    case 'blus':
      return top(s, s.pl, false, false)
    case 'gamis':
      return [...P(['Badan depan', 'Front'], s.lb / 2 + 24, s.pg + 8), ...P(['Badan belakang', 'Back'], s.lb / 2 + 24, s.pg + 8), ...P(['Lengan', 'Sleeve'], s.lla + 14, s.pl + 5, 2), ...P(['Lapisan leher', 'Neck facing'], s.lb / 4 + 6, 12, 2)]
    case 'celana':
    case 'celana-pendek':
      return trousers(s, s.pc)
    case 'rok-span':
      return [...P(['Rok depan', 'Front'], s.lp / 2 + 8, s.pr + 8), ...P(['Rok belakang', 'Back'], s.lp / 4 + 6, s.pr + 8, 2), ...P(['Ban pinggang', 'Waistband'], s.lpg / 2 + 8, 10, 2)]
    case 'rok-a':
      return [...P(['Rok depan', 'Front'], s.lp / 2 + 24, s.pr + 8), ...P(['Rok belakang', 'Back'], s.lp / 2 + 24, s.pr + 8), ...P(['Ban pinggang', 'Waistband'], s.lpg / 2 + 8, 10, 2)]
    case 'seragam':
      return [...top(s, s.pl, false, true), ...trousers(s, s.pc)]
  }
}

export interface Placed extends Piece {
  x: number
  y: number
}
export interface Layout {
  placed: Placed[]
  length: number
  /** Pieces wider than the fabric (they need a join). */
  tooWide: Piece[]
}

/** Shelf packing across a fabric `width` cm wide. */
export function layout(list: Piece[], width: number): Layout {
  const sorted = [...list].sort((a, b) => b.h - a.h || b.w - a.w)
  const shelves: { y: number; h: number; used: number }[] = []
  const placed: Placed[] = []
  const tooWide: Piece[] = []
  let length = 0
  for (const p of sorted) {
    const w = Math.min(p.w, width)
    if (p.w > width) tooWide.push(p)
    let shelf = shelves.find((s) => s.used + w <= width && p.h <= s.h)
    if (!shelf) {
      shelf = { y: length, h: p.h, used: 0 }
      shelves.push(shelf)
      length += p.h
    }
    placed.push({ ...p, w, x: shelf.used, y: shelf.y })
    shelf.used += w
  }
  return { placed, length, tooWide }
}

export const PRESETS: Record<string, Partial<Sizes>> = {
  S: { lb: 92, lpg: 74, lp: 92, ll: 37, lbh: 42, lla: 30, pb: 68, pc: 98, pr: 60, pg: 135 },
  M: { lb: 100, lpg: 80, lp: 98, ll: 39, lbh: 44, lla: 32, pb: 70, pc: 100, pr: 62, pg: 138 },
  L: { lb: 108, lpg: 86, lp: 104, ll: 41, lbh: 46, lla: 34, pb: 72, pc: 102, pr: 64, pg: 140 },
  XL: { lb: 116, lpg: 94, lp: 112, ll: 43, lbh: 48, lla: 36, pb: 74, pc: 104, pr: 66, pg: 142 },
  XXL: { lb: 124, lpg: 102, lp: 120, ll: 45, lbh: 50, lla: 38, pb: 76, pc: 106, pr: 68, pg: 145 },
}
