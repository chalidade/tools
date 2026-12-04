import { masterChain, strike, type Partial } from '@/lib/modal'

/*
 * Gamelan tuning (laras) and instruments, synthesised.
 *
 * Every gamelan set has its own tuning ("embat"), so there is no single right
 * frequency table. The cents below are commonly quoted averages:
 *  - slendro: five roughly equal steps of ~240 cents;
 *  - pelog: seven unequal steps, here 0 120 270 540 670 785 950 cents,
 *    close to the averages Surjodiningrat, Sudarjana & Susanto measured on
 *    Central Javanese gamelan (1972).
 * Degree 1 (barang/penunggul) of the saron is put near 290 Hz.
 */

export type Laras = 'slendro' | 'pelog'

export const DEGREES: Record<Laras, number[]> = { slendro: [1, 2, 3, 5, 6], pelog: [1, 2, 3, 4, 5, 6, 7] }
const CENTS: Record<Laras, Record<number, number>> = {
  slendro: { 1: 0, 2: 240, 3: 480, 5: 720, 6: 960 },
  pelog: { 1: 0, 2: 120, 3: 270, 4: 540, 5: 670, 6: 785, 7: 950 },
}
const BASE = 290

/** Frequency of a degree; octave +1 = the dotted (high) note. Unknown degrees fall back to the nearest one below. */
export function larasFreq(laras: Laras, degree: number, octave = 0) {
  const table = CENTS[laras]
  let d = degree
  while (!(d in table) && d > 1) d--
  return BASE * 2 ** ((table[d] ?? 0) / 1200 + octave)
}

/* Bars and kettles. Saron bars are thick bronze slabs: inharmonic partials
   near 2.7× and 5.4×. Bonang kettles ring longer, with a pair of close modes
   that beat slowly. The gong's two lowest modes beat at a couple of hertz:
   that is its "ombak" (wave). */
const SARON: Partial[] = [
  { ratio: 1, amp: 0.8, decay: 1.8 },
  { ratio: 2.76, amp: 0.25, decay: 0.6 },
  { ratio: 5.4, amp: 0.1, decay: 0.25 },
  { ratio: 8.9, amp: 0.04, decay: 0.1 },
]
const BONANG: Partial[] = [
  { ratio: 1, amp: 0.6, decay: 2.4 },
  { ratio: 1, amp: 0.25, decay: 2.2, beat: 1.8 },
  { ratio: 1.52, amp: 0.15, decay: 0.9 },
  { ratio: 2.08, amp: 0.2, decay: 1.2 },
  { ratio: 3.15, amp: 0.06, decay: 0.4 },
]
const GONG: Partial[] = [
  { ratio: 1, amp: 0.9, decay: 9 },
  { ratio: 1, amp: 0.5, decay: 8, beat: 1.6 },
  { ratio: 1.47, amp: 0.2, decay: 5 },
  { ratio: 2.02, amp: 0.25, decay: 6, beat: 0.9 },
  { ratio: 2.95, amp: 0.08, decay: 3 },
]
const KEMPUL: Partial[] = GONG.map((p) => ({ ...p, decay: p.decay * 0.45 }))

export type Stroke = 'dhung' | 'tak' | 'tung' | 'ket' | 'dlang'

export class GamelanSynth {
  readonly ctx: AudioContext
  readonly master: GainNode
  private noise: AudioBuffer
  /** The last note of each saron bar, so a new hit damps the old one (as the left hand does). */
  private ringing = new Map<string, (at?: number) => void>()

  constructor() {
    this.ctx = new AudioContext({ latencyHint: 'interactive' })
    this.master = masterChain(this.ctx, 0.75).master
    const len = this.ctx.sampleRate
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate)
    const d = this.noise.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  }

  resume() {
    void this.ctx.resume()
  }

  get now() {
    return this.ctx.currentTime
  }

  saron(freq: number, velocity = 0.8, when = 0) {
    const key = `s${Math.round(freq)}`
    this.ringing.get(key)?.(Math.max(when, this.now))
    this.ringing.set(key, strike(this.ctx, this.master, freq, SARON, when, { velocity, attack: 0.002, noise: 0.2, noiseFreq: 3000 }))
  }

  bonang(freq: number, velocity = 0.8, when = 0) {
    strike(this.ctx, this.master, freq, BONANG, when, { velocity: velocity * 0.9, attack: 0.004, noise: 0.08, noiseFreq: 1800 })
  }

  gong(when = 0, velocity = 0.9) {
    strike(this.ctx, this.master, 42, GONG, when, { velocity, attack: 0.03 })
  }

  kempul(freq: number, when = 0, velocity = 0.8) {
    strike(this.ctx, this.master, freq / 2, KEMPUL, when, { velocity, attack: 0.015 })
  }

  /** Kendang: dhung (open bass), tak (slap), tung (small head), ket (muted), dlang (both). */
  kendang(stroke: Stroke, velocity = 0.85, when = 0) {
    const t = Math.max(when, this.now)
    const drum = (from: number, to: number, decay: number, level: number) => {
      const o = this.ctx.createOscillator()
      o.frequency.setValueAtTime(from, t)
      o.frequency.exponentialRampToValueAtTime(to, t + decay * 0.5)
      const g = this.ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(velocity * level, t + 0.004)
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
      o.connect(g).connect(this.master)
      o.start(t)
      o.stop(t + decay + 0.02)
    }
    const slap = (freq: number, decay: number, level: number) => {
      const s = this.ctx.createBufferSource()
      s.buffer = this.noise
      const f = this.ctx.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.value = freq
      f.Q.value = 1.5
      const g = this.ctx.createGain()
      g.gain.setValueAtTime(velocity * level, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
      s.connect(f).connect(g).connect(this.master)
      s.start(t, Math.random() * 0.5)
      s.stop(t + decay + 0.02)
    }
    if (stroke === 'dhung') {
      // The bass head is pressed with the heel of the foot/hand: the pitch bends up a little.
      drum(95, 120, 0.45, 1)
      slap(500, 0.03, 0.3)
    } else if (stroke === 'tak') {
      slap(2500, 0.06, 0.9)
      drum(380, 330, 0.05, 0.4)
    } else if (stroke === 'tung') {
      drum(330, 300, 0.25, 0.7)
      slap(1500, 0.02, 0.25)
    } else if (stroke === 'ket') {
      drum(260, 240, 0.06, 0.6)
      slap(1200, 0.03, 0.4)
    } else {
      drum(95, 120, 0.4, 0.9)
      drum(330, 300, 0.2, 0.5)
      slap(1500, 0.03, 0.3)
    }
  }

  close() {
    void this.ctx.close().catch(() => {})
  }
}
