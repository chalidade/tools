// Beat tracking off the main thread: shared by the Beat Finder and Audio to MIDI.

import type { Beats } from './beats'
import type { BeatRequest } from './worker'

export function track(samples: Float32Array, bpm?: number): Promise<Beats> {
  return new Promise((resolve, reject) => {
    const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    w.onmessage = (e: MessageEvent<Beats>) => {
      resolve(e.data)
      w.terminate()
    }
    w.onerror = (e) => {
      reject(e)
      w.terminate()
    }
    const msg: BeatRequest = { samples, bpm }
    w.postMessage(msg)
  })
}

/**
 * Seconds → beats, following the song where its tempo drifts. Beat 0 starts a
 * bar at or before 0 s. Needs at least two beats.
 */
export function beatClock({ times, first }: Beats) {
  // Each beat averaged with its neighbours evens out the tracker's 23 ms steps.
  const even = times.map((_, i) => {
    const r = Math.min(4, i, times.length - 1 - i)
    let sum = 0
    for (let k = i - r; k <= i + r; k++) sum += times[k]
    return sum / (2 * r + 1)
  })
  const last = even.length - 1
  const period = (even[last] - even[0]) / last
  const raw = (t: number) => {
    if (t <= even[0]) return (t - even[0]) / period
    if (t >= even[last]) return last + (t - even[last]) / period
    let lo = 0
    let hi = last
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (even[mid] <= t) lo = mid
      else hi = mid
    }
    return lo + (t - even[lo]) / (even[hi] - even[lo])
  }
  const origin = first[4] + 4 * Math.floor((raw(0) - first[4]) / 4 + 1e-6)
  return { bpm: 60 / period, at: (t: number) => raw(t) - origin }
}
