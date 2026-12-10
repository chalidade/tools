// Finds the quiet stretches of a recording from its loudness, 20 ms at a time.

export const RATE = 16000
export const WIN = 0.02

export interface SilenceOpts {
  /** dBFS under which a window counts as quiet. */
  threshold: number
  /** Quiet stretches shorter than this (s) stay. */
  minDuration: number
  /** Quiet kept at each side of a cut (s), so speech doesn't sound clipped. */
  pad: number
}

export type Range = [number, number]

/** Loudness of each 20 ms window, in dBFS. */
export function loudness(pcm: Float32Array): Float32Array {
  const n = Math.floor(RATE * WIN)
  const out = new Float32Array(Math.ceil(pcm.length / n))
  for (let w = 0; w < out.length; w++) {
    let sum = 0
    const end = Math.min(pcm.length, (w + 1) * n)
    for (let i = w * n; i < end; i++) sum += pcm[i] * pcm[i]
    const rms = Math.sqrt(sum / Math.max(1, end - w * n))
    out[w] = 20 * Math.log10(rms + 1e-9)
  }
  return out
}

/** A starting threshold: a little above the quietest 15 % of the recording. */
export function suggestThreshold(db: Float32Array) {
  const sorted = Array.from(db).sort((a, b) => a - b)
  const floor = sorted[Math.floor(sorted.length * 0.15)] ?? -60
  return Math.round(Math.min(-20, Math.max(-60, floor + 8)))
}

/** The ranges (seconds) to remove. */
export function findCuts(db: Float32Array, duration: number, o: SilenceOpts): Range[] {
  const cuts: Range[] = []
  let start = -1
  const flush = (endIdx: number) => {
    if (start < 0) return
    const s = start * WIN
    const e = Math.min(duration, endIdx * WIN)
    // Leading and trailing silence need padding on the speech side only.
    const a = s <= 0 ? 0 : s + o.pad
    const b = e >= duration - WIN ? duration : e - o.pad
    if (e - s >= o.minDuration && b - a > 0.05) cuts.push([a, b])
    start = -1
  }
  for (let i = 0; i < db.length; i++) {
    if (db[i] < o.threshold) {
      if (start < 0) start = i
    } else flush(i)
  }
  flush(db.length)
  return cuts
}

export const removedLength = (cuts: Range[]) => cuts.reduce((s, [a, b]) => s + (b - a), 0)

/** The parts that stay, between the cuts. */
export function keptRanges(cuts: Range[], duration: number): Range[] {
  const out: Range[] = []
  let at = 0
  for (const [a, b] of cuts) {
    if (a > at) out.push([at, a])
    at = Math.max(at, b)
  }
  if (at < duration) out.push([at, duration])
  return out
}
