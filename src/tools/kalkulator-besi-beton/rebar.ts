// Reinforcing bar weights and a simple cutting plan. Weight per metre is the
// steel density 7850 kg/m³ times the bar's cross-section: d² × π/4 × 7850 /
// 1e6 ≈ d² / 162 (d in mm), the rule of thumb on every Indonesian site and
// the nominal weights in SNI 2052:2017.

export const DIAMETERS = [6, 8, 10, 12, 13, 16, 19, 22, 25, 29, 32] as const
export const STOCK_LENGTH = 12

/** Weight of one metre of bar, for a diameter in mm. */
export const kgPerM = (d: number) => (Math.PI / 4) * d * d * 7850 * 1e-6

export interface CutRow {
  id: string
  d: number
  /** Length of one piece in metres. */
  len: string
  count: string
}

export interface Bar {
  pieces: number[]
  /** Left over, in metres. */
  waste: number
}

/**
 * First-fit decreasing: longest pieces first, each into the first 12 m bar
 * that still has room (with a saw cut of `kerf` m per piece). Good enough for
 * a site list and never worse than 11/9 of the optimum + 1 bar.
 */
export function cutPlan(pieces: number[], stock = STOCK_LENGTH, kerf = 0): { bars: Bar[]; tooLong: number } {
  const sorted = pieces.filter((p) => p > 0).sort((a, b) => b - a)
  const bars: { pieces: number[]; left: number }[] = []
  let tooLong = 0
  for (const p of sorted) {
    if (p > stock + 1e-9) {
      tooLong++
      continue
    }
    const need = p + kerf
    const bar = bars.find((b) => b.left + 1e-9 >= p)
    if (bar) {
      bar.pieces.push(p)
      bar.left = Math.max(0, bar.left - need)
    } else bars.push({ pieces: [p], left: Math.max(0, stock - need) })
  }
  return { bars: bars.map((b) => ({ pieces: b.pieces, waste: b.left })), tooLong }
}
