// Engine displacement and compression ratio. All lengths in mm, volumes in cc.

/** Swept volume of all cylinders: π/4 · bore² · stroke · n. */
export const displacement = (bore: number, stroke: number, cylinders = 1) => ((Math.PI / 4) * bore * bore * stroke * cylinders) / 1000

/** Volume of a cylinder of diameter d and height h (gasket, deck gap). */
export const disc = (d: number, h: number) => ((Math.PI / 4) * d * d * h) / 1000

export interface Chamber {
  /** Head combustion chamber volume, cc. */
  head: number
  /** Gasket bore (mm) and compressed thickness (mm). */
  gasketBore: number
  gasketThick: number
  /** Piston crown below (+) or above (−) the deck at TDC, mm. */
  deck: number
  /** Piston dome (+) or dish/valve reliefs (−), cc; a dome reduces the volume. */
  dome: number
}

/** Clearance volume per cylinder at TDC, cc. */
export const clearance = (bore: number, c: Chamber) => c.head + disc(c.gasketBore || bore, c.gasketThick) + disc(bore, c.deck) - c.dome

/** Static compression ratio (swept + clearance) / clearance, per cylinder. */
export function compression(bore: number, stroke: number, c: Chamber) {
  const vc = clearance(bore, c)
  if (vc <= 0) return NaN
  return (displacement(bore, stroke) + vc) / vc
}

/** Head volume that gives a target ratio (to know how much to skim the head). */
export function headFor(bore: number, stroke: number, ratio: number, c: Omit<Chamber, 'head'>) {
  const vc = displacement(bore, stroke) / (ratio - 1)
  return vc - disc(c.gasketBore || bore, c.gasketThick) - disc(bore, c.deck) + c.dome
}

/** Mean piston speed, m/s. */
export const pistonSpeed = (stroke: number, rpm: number) => (2 * stroke * rpm) / 60000

export const PRESETS: { name: string; bore: number; stroke: number; cyl: number }[] = [
  { name: 'Honda BeAT eSP 110', bore: 47, stroke: 63.1, cyl: 1 },
  { name: 'Honda Vario 125', bore: 52.4, stroke: 57.9, cyl: 1 },
  { name: 'Honda Vario 150', bore: 57.3, stroke: 57.9, cyl: 1 },
  { name: 'Honda CB150R', bore: 57.3, stroke: 57.8, cyl: 1 },
  { name: 'Yamaha NMAX 155', bore: 58, stroke: 58.7, cyl: 1 },
  { name: 'Yamaha RX-King', bore: 58, stroke: 50, cyl: 1 },
  { name: 'Suzuki Satria F150', bore: 62, stroke: 48.8, cyl: 1 },
  { name: 'Kawasaki Ninja 250 FI', bore: 62, stroke: 41.2, cyl: 2 },
]

/** Standard piston oversizes in mm. */
export const OVERSIZES = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5]
