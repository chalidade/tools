/** Speed of sound in air at about 20 °C, m/s. Light is taken as instant. */
export const SOUND_MS = 343

export interface Reading {
  id: string
  /** when the thunder was heard (epoch ms) */
  at: number
  /** flash → thunder, in ms */
  gapMs: number
}

export const distanceM = (gapMs: number) => (gapMs / 1000) * SOUND_MS

/** "30-30" rule: shelter when the gap is 30 s or less (≈ 10 km); wait 30 min after the last thunder. */
export const SHELTER_KM = 10

export type Level = 'danger' | 'near' | 'far'
export const levelOf = (km: number): Level => (km <= 3 ? 'danger' : km <= SHELTER_KM ? 'near' : 'far')

/**
 * Looks at the readings taken within `windowMs` (newest first): storm is getting closer,
 * moving away, or nothing clear. Needs at least two and a change of 0.5 km or more.
 */
export function trend(readings: Reading[], windowMs = 30 * 60_000): 'closer' | 'away' | 'unclear' {
  if (!readings.length) return 'unclear'
  const recent = readings.filter((r) => readings[0].at - r.at <= windowMs)
  if (recent.length < 2) return 'unclear'
  const diff = distanceM(recent[0].gapMs) - distanceM(recent[recent.length - 1].gapMs)
  if (diff <= -500) return 'closer'
  if (diff >= 500) return 'away'
  return 'unclear'
}
