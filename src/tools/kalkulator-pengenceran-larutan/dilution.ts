// Dilution arithmetic, without the UI: C1·V1 = C2·V2, serial dilutions and
// percent (w/v) solutions from a solid.

export interface Dilution {
  /** Stock concentration. */
  c1: number
  /** Stock volume to take. */
  v1: number
  /** Target concentration, in the unit of c1. */
  c2: number
  /** Final volume, in the unit of v1. */
  v2: number
}

/** C1·V1 = C2·V2: give three of the four, get all four; null unless exactly three are above zero. */
export function solveDilution(known: Partial<Dilution>): Dilution | null {
  const { c1, v1, c2, v2 } = known
  const ok = (x: number | undefined): x is number => x !== undefined && Number.isFinite(x) && x > 0
  if ([c1, v1, c2, v2].filter((x) => x !== undefined).length !== 3) return null
  if (ok(v1) && ok(c2) && ok(v2)) return { c1: (c2 * v2) / v1, v1, c2, v2 }
  if (ok(c1) && ok(c2) && ok(v2)) return { c1, v1: (c2 * v2) / c1, c2, v2 }
  if (ok(c1) && ok(v1) && ok(v2)) return { c1, v1, c2: (c1 * v1) / v2, v2 }
  if (ok(c1) && ok(v1) && ok(c2)) return { c1, v1, c2, v2: (c1 * v1) / c2 }
  return null
}

/** Tubes of a serial dilution: `factor` 10 is 1:10 per step; volumes in the unit of `finalVol`. */
export function serial(c0: number, factor: number, steps: number, finalVol: number) {
  const transfer = finalVol / factor
  return Array.from({ length: steps }, (_, i) => ({ tube: i + 1, conc: c0 / factor ** (i + 1), total: factor ** (i + 1), transfer, diluent: finalVol - transfer }))
}

/** Grams of solute for a percent w/v solution (g per 100 mL). */
export const soluteGrams = (percent: number, ml: number) => (percent * ml) / 100
