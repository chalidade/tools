// Reading speed maths and the comprehension scoring, kept apart from the UI.

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

/** Words per minute for a passage read in `ms` milliseconds. */
export function wpm(words: number, ms: number): number {
  if (ms <= 0) return 0
  return Math.round((words / ms) * 60000)
}

/** Effective speed: WPM scaled by the share of correct answers. */
export function effectiveWpm(speed: number, correct: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((speed * correct) / total)
}

export type Band = 'slow' | 'average' | 'good' | 'fast'

/** Rough bands for adults reading non-fiction (about 240 wpm on average). */
export function band(effective: number): Band {
  if (effective < 150) return 'slow'
  if (effective < 250) return 'average'
  if (effective < 350) return 'good'
  return 'fast'
}

/** A reading time under this is skimming, not reading (about 900 wpm). */
export function tooFast(speed: number): boolean {
  return speed > 900
}
