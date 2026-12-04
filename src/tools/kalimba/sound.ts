import { midiToFreq } from '@/lib/music'
import { masterChain, strike, type Partial } from '@/lib/modal'

/*
 * A kalimba tine is a steel bar clamped at one end. Its overtones sit far
 * above the fundamental (about 6.3× and 17.5× for a clamped-free bar), which
 * is why it sounds so pure; a little second harmonic comes from the box
 * resonating. Low tines ring longer than high ones.
 */
function tine(midi: number): Partial[] {
  const ring = Math.max(1.2, 4.2 - (midi - 60) * 0.1)
  return [
    { ratio: 1, amp: 0.9, decay: ring },
    { ratio: 2, amp: 0.08, decay: ring * 0.5 },
    { ratio: 6.27, amp: 0.14, decay: 0.35 },
    { ratio: 17.55, amp: 0.035, decay: 0.08 },
  ]
}

export class KalimbaSynth {
  readonly ctx: AudioContext
  readonly master: GainNode
  private body: BiquadFilterNode

  constructor() {
    this.ctx = new AudioContext({ latencyHint: 'interactive' })
    const { master } = masterChain(this.ctx, 0.7)
    this.master = master
    // The hollow box: a soft resonance around 300 Hz.
    this.body = this.ctx.createBiquadFilter()
    this.body.type = 'peaking'
    this.body.frequency.value = 320
    this.body.Q.value = 1.4
    this.body.gain.value = 4
    this.body.connect(this.master)
  }

  set volume(v: number) {
    this.master.gain.value = v
  }

  resume() {
    void this.ctx.resume()
  }

  pluck(midi: number, velocity = 0.8, when = 0) {
    strike(this.ctx, this.body, midiToFreq(midi), tine(midi), when, { velocity, attack: 0.003, noise: 0.12, noiseFreq: 3200 })
  }

  close() {
    void this.ctx.close().catch(() => {})
  }
}
