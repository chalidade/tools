import { reverbImpulse } from '@/lib/audio-tap'

/*
 * Sustained instruments for practice, synthesised (no samples):
 *  - violin: a sawtooth (a bowed string's waveform is close to one) through
 *    fixed body resonances, with bow noise, a slow bow attack and a delayed
 *    vibrato;
 *  - suling: mostly the fundamental with weak harmonics, plus breath noise
 *    filtered around the note, and a gentle vibrato.
 * It sounds like a synth playing the part, which is fine for finding notes
 * and practising intonation; it is not meant to pass for a real recording.
 */

export type Voice = 'violin' | 'suling'

interface Sounding {
  osc: OscillatorNode[]
  gain: GainNode
  lfo: OscillatorNode
  lfoGain: GainNode
  noise?: AudioBufferSourceNode
  noiseFilter?: BiquadFilterNode
}

export class SustainSynth {
  readonly ctx: AudioContext
  readonly master: GainNode
  private violinIn: GainNode
  private sulingIn: GainNode
  private noise: AudioBuffer
  private voices = new Map<number | string, Sounding>()

  constructor() {
    this.ctx = new AudioContext({ latencyHint: 'interactive' })
    this.master = this.ctx.createGain()
    this.master.gain.value = 0.7
    const comp = this.ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.ratio.value = 3
    const verb = this.ctx.createConvolver()
    verb.buffer = reverbImpulse(this.ctx, 1.8, 3)
    const wet = this.ctx.createGain()
    wet.gain.value = 0.22
    this.master.connect(comp).connect(this.ctx.destination)
    this.master.connect(verb).connect(wet).connect(comp)

    // Violin body: a few broad resonances and a high cut.
    this.violinIn = this.ctx.createGain()
    let node: AudioNode = this.violinIn
    for (const [f, q, g] of [
      [280, 2, 8],
      [450, 3, 5],
      [1000, 1.5, -4],
      [2800, 2, 7],
    ] as const) {
      const b = this.ctx.createBiquadFilter()
      b.type = 'peaking'
      b.frequency.value = f
      b.Q.value = q
      b.gain.value = g
      node.connect(b)
      node = b
    }
    const lp = this.ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 6000
    node.connect(lp).connect(this.master)
    this.sulingIn = this.ctx.createGain()
    this.sulingIn.connect(this.master)

    const len = this.ctx.sampleRate * 2
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate)
    const d = this.noise.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  }

  resume() {
    void this.ctx.resume()
  }

  noteOn(id: number | string, voice: Voice, freq: number, velocity = 0.8) {
    this.noteOff(id)
    const t = this.ctx.currentTime
    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0.0001, t)
    const lfo = this.ctx.createOscillator()
    const lfoGain = this.ctx.createGain()
    lfo.frequency.value = voice === 'violin' ? 5.5 : 5
    lfoGain.gain.setValueAtTime(0, t)
    // Vibrato comes in after the note has started, the way players do it.
    lfoGain.gain.linearRampToValueAtTime(0, t + 0.25)
    lfoGain.gain.linearRampToValueAtTime(freq * (voice === 'violin' ? 0.006 : 0.004), t + 0.7)
    lfo.connect(lfoGain)
    const osc: OscillatorNode[] = []
    const s: Sounding = { osc, gain, lfo, lfoGain }

    if (voice === 'violin') {
      const o = this.ctx.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = freq
      lfoGain.connect(o.frequency)
      o.connect(gain)
      osc.push(o)
      gain.gain.exponentialRampToValueAtTime(0.32 * velocity, t + 0.09)
      gain.connect(this.violinIn)
      // Bow hair on the string: a little filtered noise.
      const n = this.ctx.createBufferSource()
      n.buffer = this.noise
      n.loop = true
      const nf = this.ctx.createBiquadFilter()
      nf.type = 'bandpass'
      nf.frequency.value = freq * 3
      nf.Q.value = 2
      const ng = this.ctx.createGain()
      ng.gain.value = 0.15
      n.connect(nf).connect(ng).connect(gain)
      n.start(t, Math.random())
      s.noise = n
      s.noiseFilter = nf
    } else {
      for (const [h, a] of [
        [1, 1],
        [2, 0.12],
        [3, 0.06],
      ] as const) {
        const o = this.ctx.createOscillator()
        o.frequency.value = freq * h
        const g = this.ctx.createGain()
        g.gain.value = a
        const lg = this.ctx.createGain()
        lg.gain.value = h
        lfoGain.connect(lg).connect(o.frequency)
        o.connect(g).connect(gain)
        osc.push(o)
      }
      const n = this.ctx.createBufferSource()
      n.buffer = this.noise
      n.loop = true
      const nf = this.ctx.createBiquadFilter()
      nf.type = 'bandpass'
      nf.frequency.value = freq * 2
      nf.Q.value = 1
      const ng = this.ctx.createGain()
      ng.gain.value = 0.09
      n.connect(nf).connect(ng).connect(gain)
      n.start(t, Math.random())
      s.noise = n
      s.noiseFilter = nf
      gain.gain.exponentialRampToValueAtTime(0.28 * velocity, t + 0.06)
      gain.connect(this.sulingIn)
    }
    for (const o of osc) o.start(t)
    lfo.start(t)
    this.voices.set(id, s)
  }

  /** Slide a sounding note (sliding a finger along the string). */
  glide(id: number | string, freq: number) {
    const s = this.voices.get(id)
    if (!s) return
    const t = this.ctx.currentTime
    s.osc.forEach((o, i) => o.frequency.setTargetAtTime(freq * (s.osc.length > 1 ? i + 1 : 1), t, 0.02))
    s.noiseFilter?.frequency.setTargetAtTime(freq * 2.5, t, 0.02)
    s.lfoGain.gain.cancelScheduledValues(t)
    s.lfoGain.gain.setValueAtTime(s.lfoGain.gain.value, t)
  }

  noteOff(id: number | string) {
    const s = this.voices.get(id)
    if (!s) return
    this.voices.delete(id)
    const t = this.ctx.currentTime
    s.gain.gain.cancelScheduledValues(t)
    s.gain.gain.setValueAtTime(Math.max(0.0001, s.gain.gain.value), t)
    s.gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15)
    for (const o of s.osc) o.stop(t + 0.2)
    s.lfo.stop(t + 0.2)
    s.noise?.stop(t + 0.2)
  }

  allOff() {
    for (const id of this.voices.keys()) this.noteOff(id)
  }

  close() {
    void this.ctx.close().catch(() => {})
  }
}
