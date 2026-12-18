// Cable and breaker sizing for low-voltage circuits, simplified for houses
// and small workshops. Current-carrying capacity: IEC 60364-5-52 table
// B.52.4/B.52.5, reference method B1 (insulated cables in conduit on a wall —
// how NYM/NYA is usually run), PVC insulation, 30 °C ambient. Voltage drop
// with resistivity at operating temperature.

export type Metal = 'cu' | 'al'
export const SIZES = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120] as const

/** Ampacity [2 loaded conductors (1-phase), 3 loaded conductors (3-phase)]. */
const IZ: Record<Metal, Record<number, [number, number]>> = {
  cu: { 1.5: [17.5, 15.5], 2.5: [24, 21], 4: [32, 28], 6: [41, 36], 10: [57, 50], 16: [76, 68], 25: [101, 89], 35: [125, 110], 50: [151, 134], 70: [192, 171], 95: [232, 207], 120: [269, 239] },
  al: { 2.5: [18.5, 16.5], 4: [25, 22], 6: [32, 28], 10: [44, 39], 16: [60, 53], 25: [79, 70], 35: [97, 86], 50: [118, 104], 70: [150, 133], 95: [181, 161], 120: [210, 186] },
}

/** Ω·mm²/m at about 70 °C. */
const RHO: Record<Metal, number> = { cu: 0.0225, al: 0.036 }

/** Ambient temperature correction for PVC insulation (IEC 60364-5-52 table B.52.14). */
export const AMBIENT: Record<number, number> = { 30: 1, 35: 0.94, 40: 0.87, 45: 0.79 }

export const MCB = [2, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125] as const

export interface Input {
  phase: 1 | 3
  /** Watts. */
  load: number
  volts: number
  pf: number
  /** One-way length in metres. */
  length: number
  metal: Metal
  /** Allowed voltage drop in percent. */
  maxDrop: number
  /** Extra current margin in percent (future loads, motor start). */
  margin: number
  /** °C around the cable: 40 for runs above a ceiling or under a roof. */
  ambient: number
}

export const ampacity = (metal: Metal, size: number, phase: 1 | 3, ambient = 30) => {
  const base = IZ[metal][size]?.[phase === 1 ? 0 : 1]
  return base === undefined ? undefined : base * (AMBIENT[ambient] ?? 1)
}

export function dropPercent(i: Input, current: number, size: number) {
  const k = i.phase === 1 ? 2 : Math.sqrt(3)
  const dv = (k * i.length * current * RHO[i.metal] * i.pf) / size
  return (dv / i.volts) * 100
}

export function size(i: Input) {
  if (!(i.load > 0 && i.volts > 0 && i.pf > 0 && i.pf <= 1)) return null
  const k = i.phase === 3 ? Math.sqrt(3) : 1
  const ib = i.load / (k * i.volts * i.pf)
  const design = ib * (1 + Math.max(0, i.margin) / 100)
  const breaker = MCB.find((b) => b >= design) ?? null
  if (!breaker) return { ib, design, breaker: null, cable: null, byAmp: null, drop: 0 }
  // Smallest cable that carries the breaker rating (Iz ≥ In) …
  const byAmp = SIZES.find((s) => (ampacity(i.metal, s, i.phase, i.ambient) ?? 0) >= breaker) ?? null
  // … and keeps the voltage drop within the limit at the load current.
  const cable = SIZES.find((s) => (ampacity(i.metal, s, i.phase, i.ambient) ?? 0) >= breaker && dropPercent(i, ib, s) <= i.maxDrop) ?? null
  return { ib, design, breaker, cable, byAmp, drop: cable ? dropPercent(i, ib, cable) : byAmp ? dropPercent(i, ib, byAmp) : 0 }
}
