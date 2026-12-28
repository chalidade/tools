// Concrete mix per m³ by grade, from SNI 7394:2008 (unit-price analysis for
// concrete work), the table Indonesian contractors and AHSP use. Cement in
// kg, sand and gravel in kg (converted to m³ with the loose densities the
// same standard assumes), water in litres.

export interface Mix {
  grade: string
  /** Characteristic strength f'c in MPa, for reference. */
  fc: number
  cement: number
  sand: number
  gravel: number
  water: number
}

export const MIXES: Mix[] = [
  { grade: 'K-100', fc: 7.4, cement: 247, sand: 869, gravel: 999, water: 215 },
  { grade: 'K-125', fc: 9.8, cement: 276, sand: 828, gravel: 1012, water: 215 },
  { grade: 'K-150', fc: 12.2, cement: 299, sand: 799, gravel: 1017, water: 215 },
  { grade: 'K-175', fc: 14.5, cement: 326, sand: 760, gravel: 1029, water: 215 },
  { grade: 'K-200', fc: 16.9, cement: 352, sand: 731, gravel: 1031, water: 215 },
  { grade: 'K-225', fc: 19.3, cement: 371, sand: 698, gravel: 1047, water: 215 },
  { grade: 'K-250', fc: 21.7, cement: 384, sand: 692, gravel: 1039, water: 215 },
  { grade: 'K-275', fc: 24.0, cement: 406, sand: 684, gravel: 1026, water: 215 },
  { grade: 'K-300', fc: 26.4, cement: 413, sand: 681, gravel: 1021, water: 215 },
]

/** Loose bulk densities used to turn kg into m³ (SNI 7394:2008 appendix). */
export const SAND_KG_M3 = 1400
export const GRAVEL_KG_M3 = 1350

export type Shape = 'kolom' | 'balok' | 'plat' | 'footplat' | 'silinder'

export interface Member {
  id: string
  shape: Shape
  name: string
  /** cm for column/beam cross-sections, m for lengths and slabs; see the UI. */
  a: string
  b: string
  c: string
  count: string
}

/**
 * Volume in m³ of one member. Column (kolom) and beam (balok): a × b cm
 * section, c m long. Slab (plat) and pad footing (footplat): a × b m, c cm
 * thick. Bored pile (silinder): a cm diameter, c m deep, b unused.
 */
export function volume(shape: Shape, a: number, b: number, c: number) {
  switch (shape) {
    case 'kolom': // a × b cm section, c m tall
    case 'balok': // a × b cm section, c m long
      return (a / 100) * (b / 100) * c
    case 'plat': // a m × b m, c cm thick
      return a * b * (c / 100)
    case 'footplat': // a m × b m pad, c cm thick
      return a * b * (c / 100)
    case 'silinder': // a cm diameter, c m deep (bored pile)
      return Math.PI * (a / 200) ** 2 * c
  }
}

export function materials(m3: number, mix: Mix, bagKg: number, waste: number) {
  const v = m3 * (1 + waste / 100)
  return {
    volume: v,
    cementKg: v * mix.cement,
    bags: Math.ceil((v * mix.cement) / bagKg - 1e-9),
    sandM3: (v * mix.sand) / SAND_KG_M3,
    gravelM3: (v * mix.gravel) / GRAVEL_KG_M3,
    waterL: v * mix.water,
  }
}
