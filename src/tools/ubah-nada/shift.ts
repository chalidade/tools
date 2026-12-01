// Pitch shift without changing the tempo: stretch time by the pitch ratio
// (WSOLA, pitch kept), then resample by the same ratio (pitch moves, length
// returns). Streams chunk by chunk, reusing Ubah Kecepatan's processors.

import { Resample, TimeStretch, type SpeedProcessor } from '../change-speed/stretch.ts'

export const MIN_SEMITONES = -12
export const MAX_SEMITONES = 12

export const pitchRatio = (semitones: number) => 2 ** (semitones / 12)

const empty = (channels: number) => Array.from({ length: channels }, () => new Float32Array(0))
const isEmpty = (planes: Float32Array[]) => !planes[0] || planes[0].length === 0

export class PitchShifter implements SpeedProcessor {
  private readonly stretch: TimeStretch
  private readonly resample: Resample
  private readonly channels: number

  constructor(channels: number, sampleRate: number, semitones: number) {
    const ratio = pitchRatio(semitones)
    this.channels = channels
    this.stretch = new TimeStretch(channels, sampleRate, 1 / ratio)
    this.resample = new Resample(channels, ratio)
  }

  push(planes: Float32Array[]) {
    if (isEmpty(planes)) return empty(this.channels)
    return this.through(this.stretch.push(planes))
  }

  flush() {
    const rest = this.through(this.stretch.flush())
    const tail = this.resample.flush()
    return rest.map((p, c) => {
      const out = new Float32Array(p.length + tail[c].length)
      out.set(p)
      out.set(tail[c], p.length)
      return out
    })
  }

  private through(planes: Float32Array[]) {
    return isEmpty(planes) ? empty(this.channels) : this.resample.push(planes)
  }
}

/** Shifts a whole buffer at once (for the short preview). */
export function shiftAll(planes: Float32Array[], sampleRate: number, semitones: number, chunk = 16384) {
  if (semitones === 0) return planes
  const shifter = new PitchShifter(planes.length, sampleRate, semitones)
  const parts: Float32Array[][] = planes.map(() => [])
  const take = (out: Float32Array[]) => out.forEach((p, c) => p.length && parts[c].push(p))
  const n = planes[0].length
  for (let at = 0; at < n; at += chunk) take(shifter.push(planes.map((p) => p.subarray(at, Math.min(n, at + chunk)))))
  take(shifter.flush())
  return parts.map((list) => {
    const out = new Float32Array(list.reduce((s, p) => s + p.length, 0))
    let at = 0
    for (const p of list) {
      out.set(p, at)
      at += p.length
    }
    return out
  })
}

/** 16-bit PCM WAV of planar float samples, for the preview player. */
export function wavBlob(planes: Float32Array[], sampleRate: number) {
  const channels = planes.length
  const frames = planes[0].length
  const buffer = new ArrayBuffer(44 + frames * channels * 2)
  const v = new DataView(buffer)
  const text = (at: number, s: string) => [...s].forEach((ch, i) => v.setUint8(at + i, ch.charCodeAt(0)))
  text(0, 'RIFF')
  v.setUint32(4, 36 + frames * channels * 2, true)
  text(8, 'WAVEfmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, channels, true)
  v.setUint32(24, sampleRate, true)
  v.setUint32(28, sampleRate * channels * 2, true)
  v.setUint16(32, channels * 2, true)
  v.setUint16(34, 16, true)
  text(36, 'data')
  v.setUint32(40, frames * channels * 2, true)
  let at = 44
  for (let i = 0; i < frames; i++)
    for (let c = 0; c < channels; c++) {
      const s = Math.max(-1, Math.min(1, planes[c][i]))
      v.setInt16(at, s < 0 ? s * 0x8000 : s * 0x7fff, true)
      at += 2
    }
  return new Blob([buffer], { type: 'audio/wav' })
}

// Keys usually written with flats (F major, B♭, … and their relative minors).
const FLAT_MAJORS = new Set([5, 10, 3, 8, 1])
const FLAT_MINORS = new Set([2, 7, 0, 5, 10, 3])
const SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
const FLATS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B']

/** "C♯ minor" for a tonic moved by `semitones`; `major`/`minor` words come from the caller. */
export function shiftedKey(tonic: number, minor: boolean, semitones: number, words: { major: string; minor: string }) {
  const t = (((tonic + semitones) % 12) + 12) % 12
  const flats = (minor ? FLAT_MINORS : FLAT_MAJORS).has(t)
  return `${(flats ? FLATS : SHARPS)[t]} ${minor ? words.minor : words.major}`
}
