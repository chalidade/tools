import { AAC, BRICK, PAINT_M2_PER_L, PLASTER, SKIM, TILE_BED } from './data'

export interface Room {
  length: number
  width: number
  height: number
  /** Doors and windows to leave out of the wall area, m². */
  openings: number
}

export const floorArea = (r: Room) => r.length * r.width
export const wallArea = (r: Room) => Math.max(0, 2 * (r.length + r.width) * r.height - r.openings)

const up = (n: number, reserve: number) => n * (1 + reserve / 100)

export interface Tiles {
  area: number
  tiles: number
  boxes: number
  cementBags: number
  sandM3: number
}

/** Tiles of `sideCm` × `side2Cm`, `perBox` a box. Rounded up to whole tiles and boxes after the reserve. */
export function tiles(area: number, sideCm: number, side2Cm: number, perBox: number, reserve: number, bagKg: number): Tiles | null {
  if (!(area > 0) || !(sideCm > 0) || !(side2Cm > 0)) return null
  const one = (sideCm / 100) * (side2Cm / 100)
  const n = Math.ceil(up(area / one, reserve))
  return {
    area,
    tiles: n,
    boxes: perBox > 0 ? Math.ceil(n / perBox) : 0,
    cementBags: Math.ceil(up(area * TILE_BED.cementKg, reserve) / bagKg),
    sandM3: up(area * TILE_BED.sandM3, reserve),
  }
}

export interface Paint {
  area: number
  litres: number
  cans: number
}

export function paint(area: number, coats: number, m2PerL = PAINT_M2_PER_L, canL: number, reserve: number): Paint | null {
  if (!(area > 0) || !(coats > 0) || !(m2PerL > 0)) return null
  const litres = up((area * coats) / m2PerL, reserve)
  return { area, litres, cans: canL > 0 ? Math.ceil(litres / canL) : 0 }
}

export interface Wall {
  area: number
  blocks: number
  cementBags: number
  sandM3: number
  /** AAC thin-bed mortar bags. */
  mortarBags: number
}

export function wall(area: number, kind: 'bata' | 'hebel', reserve: number, bagKg: number, mortarBagKg = 40): Wall | null {
  if (!(area > 0)) return null
  if (kind === 'bata') {
    return {
      area,
      blocks: Math.ceil(up(area * BRICK.pcs, reserve)),
      cementBags: Math.ceil(up(area * BRICK.cementKg, reserve) / bagKg),
      sandM3: up(area * BRICK.sandM3, reserve),
      mortarBags: 0,
    }
  }
  return { area, blocks: Math.ceil(up(area * AAC.pcs, reserve)), cementBags: 0, sandM3: 0, mortarBags: Math.ceil(up(area * AAC.mortarKg, reserve) / mortarBagKg) }
}

export interface Plaster {
  area: number
  cementBags: number
  sandM3: number
}

/** Plaster (and skim coat when `skim`) over `area` m² of wall face. */
export function plaster(area: number, skim: boolean, reserve: number, bagKg: number): Plaster | null {
  if (!(area > 0)) return null
  const kg = area * (PLASTER.cementKg + (skim ? SKIM.cementKg : 0))
  return { area, cementBags: Math.ceil(up(kg, reserve) / bagKg), sandM3: up(area * PLASTER.sandM3, reserve) }
}
