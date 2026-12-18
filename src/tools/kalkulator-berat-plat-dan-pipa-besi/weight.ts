// Weight of steel (and other metal) stock from its dimensions: cross-section
// area × length × density. Hollow sections use the outer minus inner
// rectangle (sharp corners), which is within ~2% of mill tables for
// hollow sections and angles.

export const METALS: { key: string; id: string; en: string; density: number }[] = [
  { key: 'steel', id: 'Besi / baja', en: 'Mild steel', density: 7850 },
  { key: 'ss', id: 'Stainless 304', en: 'Stainless 304', density: 7930 },
  { key: 'al', id: 'Aluminium', en: 'Aluminium', density: 2700 },
  { key: 'brass', id: 'Kuningan', en: 'Brass', density: 8500 },
  { key: 'cu', id: 'Tembaga', en: 'Copper', density: 8960 },
]

export type Shape = 'plate' | 'pipe' | 'box' | 'angle' | 'round' | 'square' | 'flat'

/** Cross-section in mm² (plate: area in m² × thickness handled separately). Dimensions in mm. */
export function section(shape: Shape, a: number, b: number, t: number): number {
  switch (shape) {
    case 'pipe': {
      const id = Math.max(0, a - 2 * t)
      return (Math.PI / 4) * (a * a - id * id)
    }
    case 'box':
      return a * b - Math.max(0, a - 2 * t) * Math.max(0, b - 2 * t)
    case 'angle':
      return t * (a + b - t)
    case 'round':
      return (Math.PI / 4) * a * a
    case 'square':
      return a * a
    case 'flat':
      return a * t
    case 'plate':
      return 0
  }
}

/**
 * kg of one piece. Plate: a × b in mm, t in mm (length ignored).
 * Others: section in mm² × length in m.
 */
export function pieceKg(shape: Shape, a: number, b: number, t: number, lengthM: number, density: number) {
  if (shape === 'plate') return (a / 1000) * (b / 1000) * (t / 1000) * density
  return section(shape, a, b, t) * 1e-6 * lengthM * density
}
