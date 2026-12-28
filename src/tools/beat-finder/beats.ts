// Where the beats of a song fall. The onset envelope and tempo are the BPM &
// Key Finder's; on top of them, dynamic programming (Ellis, "Beat Tracking by
// Dynamic Programming", 2007) picks the chain of moments that are both strong
// onsets and evenly spaced. No DOM here, so it also runs in Node.

import { ONSET_HOP, onsetEnvelope, RATE, tempo } from '@/tools/bpm-key/analyze'

export { RATE }

export interface Beats {
  bpm: number
  /** 0–1, as in the BPM & Key Finder. */
  confidence: number
  /** Seconds. */
  times: number[]
  /** Index (0 … meter−1) of the first beat that starts a bar, per meter. */
  first: Record<3 | 4, number>
}

/** How firmly beats keep their spacing against following a stray onset. */
const TIGHT = 100
/**
 * Seconds from the start of a frame to the onset it reports: a hit shows once
 * it is well inside the Hann window. Measured with clicks at known times.
 */
const LATENCY = 0.068

/** `bpm` forces a tempo (half or double time); otherwise it is detected. */
export function findBeats(samples: Float32Array, bpm?: number): Beats {
  const env = onsetEnvelope(samples)
  const found = tempo(env)
  const rate = bpm ?? found.bpm
  if (!rate || env.length < 8) return { bpm: 0, confidence: 0, times: [], first: { 3: 0, 4: 0 } }
  const fps = RATE / ONSET_HOP
  const period = (60 * fps) / rate
  const n = env.length

  let sq = 0
  for (const v of env) sq += v * v
  const scale = 1 / (Math.sqrt(sq / n) || 1)
  // Smoothed over a small part of a beat, so a hit a little early or late still counts.
  const local = new Float64Array(n)
  const reach = Math.max(1, Math.round(period / 12))
  for (let d = -reach; d <= reach; d++) {
    const w = Math.exp(-0.5 * ((d * 2) / reach) ** 2) * scale
    for (let i = Math.max(0, -d); i < Math.min(n, n - d); i++) local[i] += env[i + d] * w
  }

  const score = new Float64Array(n)
  const back = new Int32Array(n).fill(-1)
  const lo = Math.max(1, Math.round(period / 2))
  const hi = Math.round(period * 2)
  const cost = new Float64Array(hi + 1)
  for (let d = lo; d <= hi; d++) cost[d] = -TIGHT * Math.log(d / period) ** 2
  let top = 0
  for (const v of local) top = Math.max(top, v)
  let started = false
  for (let i = 0; i < n; i++) {
    let best = -Infinity
    let from = -1
    for (let d = lo; d <= hi && d <= i; d++) {
      const s = score[i - d] + cost[d]
      if (s > best) {
        best = s
        from = i - d
      }
    }
    score[i] = local[i] + (from < 0 ? 0 : best)
    // Silence before the music starts no chain.
    if (!started && local[i] < 0.01 * top) continue
    started = true
    back[i] = from
  }

  // The last beat: the best chain end within the final beat and a half.
  let at = n - 1
  for (let i = Math.max(0, Math.floor(n - period * 1.5)); i < n; i++) if (score[i] > score[at]) at = i
  const frames: number[] = []
  for (; at >= 0; at = back[at]) frames.push(at)
  frames.reverse()
  // No beats in silence at either end.
  const loud = (f: number) => local[f] > 0.02 * top
  while (frames.length && !loud(frames[0])) frames.shift()
  while (frames.length && !loud(frames[frames.length - 1])) frames.pop()

  // Between frames: the peak of a parabola through the envelope around each beat.
  const times = frames.map((f) => {
    let shift = 0
    if (f > 0 && f < n - 1) {
      const [a, b, c] = [local[f - 1], local[f], local[f + 1]]
      const bend = a - 2 * b + c
      if (bend < 0) shift = Math.max(-0.5, Math.min(0.5, (a - c) / (2 * bend)))
    }
    return Math.max(0, ((f + shift) * ONSET_HOP) / RATE + LATENCY)
  })

  // "One" is where the low end hits hardest: kick and bass mark the bar.
  const low = lowEnergy(samples, times)
  const first = (meter: number) => {
    const sums = Array.from({ length: meter }, () => 0)
    const whole = low.length - (low.length % meter)
    for (let i = 0; i < whole; i++) sums[i % meter] += low[i]
    return sums.indexOf(Math.max(...sums))
  }
  return { bpm: rate, confidence: found.confidence, times, first: { 3: first(3), 4: first(4) } }
}

/** Energy below ~150 Hz in the tenth of a second after each beat. */
function lowEnergy(samples: Float32Array, times: number[]) {
  const a = 1 - Math.exp((-2 * Math.PI * 150) / RATE)
  const low = new Float32Array(samples.length)
  let y1 = 0
  let y2 = 0
  for (let i = 0; i < samples.length; i++) {
    y1 += a * (samples[i] - y1)
    y2 += a * (y1 - y2)
    low[i] = y2
  }
  return times.map((t) => {
    const from = Math.max(0, Math.round((t - 0.01) * RATE))
    let e = 0
    for (let i = from; i < Math.min(low.length, from + 0.11 * RATE); i++) e += low[i] * low[i]
    return Math.sqrt(e)
  })
}
