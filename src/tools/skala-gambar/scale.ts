// Drawing scale arithmetic, without the UI. Lengths are in millimetres.

/** The standard scales (1 : N), largest drawing first. */
export const SCALES = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000]

/** Millimetres in one unit. */
export const UNITS = { mm: 1, cm: 10, m: 1000, km: 1_000_000 } as const
export type Unit = keyof typeof UNITS

export interface Paper {
  name: string
  /** mm, portrait. */
  width: number
  height: number
}

/** ISO A series. */
export const PAPERS: Paper[] = [
  { name: 'A4', width: 210, height: 297 },
  { name: 'A3', width: 297, height: 420 },
  { name: 'A2', width: 420, height: 594 },
  { name: 'A1', width: 594, height: 841 },
  { name: 'A0', width: 841, height: 1189 },
]

/** Length on paper at 1 : scale. */
export const toPaper = (realMm: number, scale: number) => realMm / scale

/** Real length of something measured on a 1 : scale drawing. */
export const toReal = (paperMm: number, scale: number) => paperMm * scale

/** The standard scale nearest to 1 : n (by ratio, not difference). */
export const nearestScale = (n: number) => SCALES.reduce((a, b) => (Math.abs(Math.log(b / n)) < Math.abs(Math.log(a / n)) ? b : a))

/** The largest standard scale at which a real length fits the long side of a sheet, or null. */
export function fitScale(realMm: number, paper: Paper, marginMm = 10): number | null {
  const room = Math.max(paper.width, paper.height) - marginMm * 2
  if (!(realMm > 0)) return null
  return SCALES.find((s) => realMm / s <= room) ?? null
}
