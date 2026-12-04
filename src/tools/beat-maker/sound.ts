import { midiToFreq } from '@/lib/music'
import { DrumKit, type Piece } from '@/tools/drums/sound'

/*
 * Sounds for the pads, all on the drum kit's AudioContext:
 *  - drums: the synthesised kit from Drum Online;
 *  - bass: a saw through a low-pass with a quick filter envelope;
 *  - synth: a three-note chord stab of detuned saws;
 *  - samples: anything the visitor recorded or opened, as AudioBuffers.
 * `bus` collects everything for the recorder; it is not connected to the
 * speakers itself (each sound already is).
 */

export type Sound =
  | { kind: 'drum'; piece: Piece }
  | { kind: 'bass'; midi: number }
  | { kind: 'synth'; midi: number; minor: boolean }
  | { kind: 'sample'; id: string }

export class BeatEngine {
  readonly kit: DrumKit
  readonly ctx: AudioContext
  readonly bus: GainNode
  private out: GainNode
  samples = new Map<string, AudioBuffer>()

  constructor() {
    this.kit = new DrumKit()
    this.ctx = this.kit.ctx
    this.bus = this.ctx.createGain()
    this.kit.master.connect(this.bus)
    this.out = this.ctx.createGain()
    this.out.gain.value = 0.8
    this.out.connect(this.ctx.destination)
    this.out.connect(this.bus)
  }

  get now() {
    return this.ctx.currentTime
  }

  resume() {
    void this.ctx.resume()
  }

  set volume(v: number) {
    this.kit.volume = v * 1.6
    this.out.gain.value = v
  }

  play(sound: Sound, velocity = 0.85, when = 0, length = 0.25) {
    const t = Math.max(when, this.ctx.currentTime)
    if (sound.kind === 'drum') this.kit.hit(sound.piece, velocity, t)
    else if (sound.kind === 'bass') this.bass(sound.midi, velocity, t, length)
    else if (sound.kind === 'synth') this.stab(sound.midi, sound.minor, velocity, t, length)
    else {
      const buf = this.samples.get(sound.id)
      if (!buf) return
      const src = this.ctx.createBufferSource()
      src.buffer = buf
      const g = this.ctx.createGain()
      g.gain.value = velocity
      src.connect(g).connect(this.out)
      src.start(t)
    }
  }

  private bass(midi: number, v: number, t: number, len: number) {
    const o = this.ctx.createOscillator()
    o.type = 'sawtooth'
    o.frequency.value = midiToFreq(midi)
    const sub = this.ctx.createOscillator()
    sub.frequency.value = midiToFreq(midi - 12)
    const f = this.ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.Q.value = 6
    f.frequency.setValueAtTime(1400, t)
    f.frequency.exponentialRampToValueAtTime(180, t + 0.18)
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.5 * v, t + 0.005)
    g.gain.setTargetAtTime(0.0001, t + len, 0.04)
    o.connect(f)
    sub.connect(f)
    f.connect(g).connect(this.out)
    for (const x of [o, sub]) {
      x.start(t)
      x.stop(t + len + 0.3)
    }
  }

  private stab(midi: number, minor: boolean, v: number, t: number, len: number) {
    const f = this.ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.setValueAtTime(5000, t)
    f.frequency.exponentialRampToValueAtTime(900, t + 0.25)
    const g = this.ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.14 * v, t + 0.01)
    g.gain.setTargetAtTime(0.0001, t + len, 0.08)
    f.connect(g).connect(this.out)
    for (const step of [0, minor ? 3 : 4, 7]) {
      for (const det of [-7, 7]) {
        const o = this.ctx.createOscillator()
        o.type = 'sawtooth'
        o.frequency.value = midiToFreq(midi + step)
        o.detune.value = det
        o.connect(f)
        o.start(t)
        o.stop(t + len + 0.5)
      }
    }
  }

  close() {
    this.kit.close()
  }
}
