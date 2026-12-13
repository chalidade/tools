// Voice effects on planar float32 audio (one array per channel). Pure DSP, no
// Web Audio, so it also runs in Node for checks. Pitch effects reuse the
// time-stretch and resampler of "Ubah Kecepatan" and keep the length, so the
// result still lines up with a video.

import { Resample, TimeStretch, type SpeedProcessor } from '../change-speed/stretch'

export type Effect = 'robot' | 'chipmunk' | 'giant' | 'echo' | 'radio' | 'cave' | 'reverse'

export const EFFECTS: { id: Effect; name: readonly [string, string]; hint: readonly [string, string]; emoji: string }[] = [
  { id: 'robot', name: ['Robot', 'Robot'], hint: ['Suara logam bergetar', 'Metallic, buzzing voice'], emoji: '🤖' },
  { id: 'chipmunk', name: ['Chipmunk', 'Chipmunk'], hint: ['Tinggi dan lucu', 'High and funny'], emoji: '🐿️' },
  { id: 'giant', name: ['Raksasa', 'Giant'], hint: ['Berat dan dalam', 'Deep and heavy'], emoji: '🦖' },
  { id: 'echo', name: ['Gema', 'Echo'], hint: ['Terdengar berulang', 'Repeats itself'], emoji: '📣' },
  { id: 'radio', name: ['Radio / telepon', 'Radio / phone'], hint: ['Sempit dan serak', 'Narrow and gritty'], emoji: '📻' },
  { id: 'cave', name: ['Gua', 'Cave'], hint: ['Ruang besar yang bergema', 'A big, echoing room'], emoji: '🕳️' },
  { id: 'reverse', name: ['Terbalik', 'Reversed'], hint: ['Diputar dari belakang', 'Played backwards'], emoji: '⏪' },
]

/** Seconds of silence added after the input so echoes and reverb can ring out. */
export const TAIL: Partial<Record<Effect, number>> = { echo: 1.6, cave: 2.2 }

function run(proc: SpeedProcessor, planes: Float32Array[]): Float32Array[] {
  const parts: Float32Array[][] = planes.map(() => [])
  const take = (out: Float32Array[]) => out.forEach((p, c) => parts[c].push(p))
  const step = 1 << 16
  for (let at = 0; at < planes[0].length; at += step) take(proc.push(planes.map((p) => p.subarray(at, at + step))))
  take(proc.flush())
  return parts.map((list) => {
    const out = new Float32Array(list.reduce((n, p) => n + p.length, 0))
    let o = 0
    for (const p of list) {
      out.set(p, o)
      o += p.length
    }
    return out
  })
}

/** Pitch × `ratio` with the duration kept: slow down by ratio, then play back faster by ratio. */
export function pitchShift(planes: Float32Array[], rate: number, ratio: number): Float32Array[] {
  const n = planes[0].length
  const slowed = run(new TimeStretch(planes.length, rate, 1 / ratio), planes)
  const back = run(new Resample(planes.length, ratio), slowed)
  return back.map((p) => {
    const out = new Float32Array(n)
    out.set(p.subarray(0, n))
    return out
  })
}

interface Biquad {
  b0: number; b1: number; b2: number; a1: number; a2: number
}

function biquad(kind: 'lp' | 'hp', rate: number, freq: number, q = Math.SQRT1_2): Biquad {
  const w = (2 * Math.PI * freq) / rate
  const cos = Math.cos(w)
  const alpha = Math.sin(w) / (2 * q)
  const a0 = 1 + alpha
  const k = kind === 'lp' ? (1 - cos) / 2 : (1 + cos) / 2
  return { b0: k / a0, b1: (kind === 'lp' ? 1 - cos : -(1 + cos)) / a0, b2: k / a0, a1: (-2 * cos) / a0, a2: (1 - alpha) / a0 }
}

function filter(x: Float32Array, f: Biquad): Float32Array {
  const y = new Float32Array(x.length)
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  for (let i = 0; i < x.length; i++) {
    const v = f.b0 * x[i] + f.b1 * x1 + f.b2 * x2 - f.a1 * y1 - f.a2 * y2
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v
    y[i] = v
  }
  return y
}

function echo(x: Float32Array, rate: number): Float32Array {
  const delay = Math.round(rate * 0.27)
  const y = new Float32Array(x.length)
  for (let i = 0; i < x.length; i++) y[i] = x[i] + (i >= delay ? y[i - delay] * 0.5 : 0)
  // The feedback sum above already contains the dry signal; scale it back a little.
  for (let i = 0; i < y.length; i++) y[i] *= 0.75
  return y
}

/** Schroeder reverb: parallel feedback combs into two allpass stages. */
function cave(x: Float32Array, rate: number, seed: number): Float32Array {
  const scale = rate / 44100
  const combs = [1557, 1617, 1491, 1422, 1277, 1356].map((d) => Math.round((d + seed * 23) * scale * 1.6))
  const wet = new Float32Array(x.length)
  for (const d of combs) {
    const buf = new Float32Array(d)
    let lp = 0
    let at = 0
    for (let i = 0; i < x.length; i++) {
      lp = buf[at] * 0.55 + lp * 0.45 // a little damping so the tail darkens
      buf[at] = x[i] + lp * 0.86
      wet[i] += lp
      if (++at === d) at = 0
    }
  }
  let y: Float32Array = wet
  for (const d0 of [225, 556]) {
    const d = Math.round(d0 * scale)
    const buf = new Float32Array(d)
    const out = new Float32Array(y.length)
    let at = 0
    for (let i = 0; i < y.length; i++) {
      const b = buf[at]
      out[i] = -0.5 * y[i] + b
      buf[at] = y[i] + 0.5 * b
      if (++at === d) at = 0
    }
    y = out
  }
  const mix = new Float32Array(x.length)
  for (let i = 0; i < x.length; i++) mix[i] = x[i] * 0.6 + y[i] * 0.16
  return mix
}

export function applyEffect(effect: Effect, input: Float32Array[], rate: number): Float32Array[] {
  const tail = Math.round((TAIL[effect] ?? 0) * rate)
  const planes = tail
    ? input.map((p) => {
        const q = new Float32Array(p.length + tail)
        q.set(p)
        return q
      })
    : input
  switch (effect) {
    case 'robot':
      return planes.map((p) => {
        const y = new Float32Array(p.length)
        for (let i = 0; i < p.length; i++) y[i] = p[i] * (0.25 + 0.75 * Math.sin((2 * Math.PI * 55 * i) / rate))
        return y
      })
    case 'chipmunk':
      return pitchShift(planes, rate, 1.75)
    case 'giant':
      return pitchShift(planes, rate, 0.68)
    case 'echo':
      return planes.map((p) => echo(p, rate))
    case 'radio':
      return planes.map((p) => {
        const band = filter(filter(p, biquad('hp', rate, 500)), biquad('lp', rate, 3200, 1.2))
        const y = new Float32Array(band.length)
        for (let i = 0; i < y.length; i++) y[i] = Math.tanh(band[i] * 3.2) * 0.8
        return y
      })
    case 'cave':
      return planes.map((p, c) => cave(p, rate, c))
    case 'reverse':
      return planes.map((p) => p.slice().reverse())
  }
}

/** Largest sample, to keep the result from clipping when a file is saved. */
export function normalizePeak(planes: Float32Array[], target = 0.95): Float32Array[] {
  let peak = 0
  for (const p of planes) for (let i = 0; i < p.length; i++) peak = Math.max(peak, Math.abs(p[i]))
  if (peak <= target) return planes
  const g = target / peak
  return planes.map((p) => p.map((v) => v * g))
}

/** Linear-interpolation resample, used only to bring audio to the 48 kHz a video track is written at. */
export function resampleLinear(planes: Float32Array[], from: number, to: number): Float32Array[] {
  if (from === to) return planes
  const n = Math.round((planes[0].length * to) / from)
  return planes.map((p) => {
    const out = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const pos = (i * from) / to
      const k = Math.floor(pos)
      const f = pos - k
      out[i] = p[k] * (1 - f) + (p[Math.min(k + 1, p.length - 1)] ?? 0) * f
    }
    return out
  })
}

/** 16-bit PCM WAV. */
export function encodeWav(planes: Float32Array[], rate: number): Blob {
  const ch = planes.length
  const n = planes[0].length
  const buf = new ArrayBuffer(44 + n * ch * 2)
  const v = new DataView(buf)
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  str(0, 'RIFF'); v.setUint32(4, 36 + n * ch * 2, true); str(8, 'WAVE'); str(12, 'fmt ')
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true)
  v.setUint32(24, rate, true); v.setUint32(28, rate * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true)
  str(36, 'data'); v.setUint32(40, n * ch * 2, true)
  let o = 44
  for (let i = 0; i < n; i++)
    for (let c = 0; c < ch; c++) {
      const s = Math.max(-1, Math.min(1, planes[c][i]))
      v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true)
      o += 2
    }
  return new Blob([buf], { type: 'audio/wav' })
}
