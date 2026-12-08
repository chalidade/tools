// Pure helpers for the hearing screen. Levels are dBFS (0 = full scale of the
// device), so they are relative: the device volume and headset are not known.

export const FREQS = [125, 250, 500, 1000, 2000, 4000, 8000, 16000] as const
export const START_DB = -66
/** Never louder than this, to keep the test gentle on the ears. */
export const MAX_DB = -14
export const STEP_DB = 4

export const dbToGain = (db: number) => 10 ** (db / 20)

/** The levels a tone climbs through, from quiet to the cap. */
export function levels(): number[] {
  const out: number[] = []
  for (let db = START_DB; db <= MAX_DB; db += STEP_DB) out.push(db)
  return out
}

export type Ear = 'left' | 'right'
/** null = not heard before the cap. */
export type Result = Record<Ear, Partial<Record<number, number | null>>>

export const panOf = (ear: Ear) => (ear === 'left' ? -1 : 1)

/** Frequency label: 125, 250, … 1k, 2k, 16k. */
export const freqLabel = (hz: number) => (hz >= 1000 ? `${hz / 1000}k` : String(hz))

/**
 * Where a result sits on the chart, 0 (top, heard very softly) to 1 (bottom,
 * only heard near the cap). Not heard sits at 1.
 */
export function chartY(db: number | null | undefined): number | null {
  if (db === undefined) return null
  if (db === null) return 1
  return Math.min(1, Math.max(0, (db - START_DB) / (MAX_DB - START_DB)))
}

/** Compares both ears per frequency; flags gaps big enough to be worth noting. */
export function earGaps(r: Result, minDb = 12): { hz: number; weaker: Ear; gap: number }[] {
  const out: { hz: number; weaker: Ear; gap: number }[] = []
  for (const hz of FREQS) {
    const l = r.left[hz]
    const rr = r.right[hz]
    if (l === undefined || rr === undefined) continue
    const lv = l === null ? MAX_DB + STEP_DB : l
    const rv = rr === null ? MAX_DB + STEP_DB : rr
    if (Math.abs(lv - rv) >= minDb) out.push({ hz, weaker: lv > rv ? 'left' : 'right', gap: Math.abs(lv - rv) })
  }
  return out
}
