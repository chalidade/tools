// How many identical cartons fit in a shipping container. Inside sizes and
// payloads are typical ISO dry containers (they vary a few cm and a few
// hundred kg by maker; check the CSC plate). Counting tries every carton
// orientation as one uniform block, plus a second block in the leftover
// length turned the other way, which is how cartons are hand-stacked.

export interface Container {
  key: string
  name: string
  /** inside, cm */
  l: number
  w: number
  h: number
  /** max payload, kg */
  payload: number
  /** door opening height, cm */
  door: number
}

export const CONTAINERS: Container[] = [
  { key: '20', name: "20' GP", l: 589, w: 235, h: 239, payload: 28200, door: 228 },
  { key: '40', name: "40' GP", l: 1203, w: 235, h: 239, payload: 26700, door: 228 },
  { key: '40hc', name: "40' HC", l: 1203, w: 235, h: 269, payload: 26500, door: 258 },
  { key: '45hc', name: "45' HC", l: 1355, w: 235, h: 269, payload: 27700, door: 258 },
]

type Dims = [number, number, number]

/** Orientations of a box (l, w, h) → along container length, width, height. */
function orientations([a, b, c]: Dims, upright: boolean): Dims[] {
  const all: Dims[] = upright ? [[a, b, c], [b, a, c]] : [[a, b, c], [b, a, c], [a, c, b], [c, a, b], [b, c, a], [c, b, a]]
  return all.filter((o, i) => all.findIndex((p) => p[0] === o[0] && p[1] === o[1] && p[2] === o[2]) === i)
}

const fit = (space: Dims, box: Dims) => Math.floor(space[0] / box[0]) * Math.floor(space[1] / box[1]) * Math.floor(space[2] / box[2])

export function bestFit(c: Container, box: Dims, upright: boolean) {
  let best = { count: 0, main: [0, 0, 0] as [number, number, number], extra: 0, o: box }
  for (const o of orientations(box, upright)) {
    const nl = Math.floor(c.l / o[0])
    const main = [nl, Math.floor(c.w / o[1]), Math.floor(c.h / o[2])] as [number, number, number]
    const n1 = main[0] * main[1] * main[2]
    const left: Dims = [c.l - nl * o[0], c.w, c.h]
    let extra = 0
    for (const o2 of orientations(box, upright)) extra = Math.max(extra, fit(left, o2))
    if (n1 + extra > best.count) best = { count: n1 + extra, main, extra, o }
  }
  return best
}
