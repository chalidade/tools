// Slowed + reverb, nightcore and 8D: one Web Audio chain, used live for
// listening and in an OfflineAudioContext for the file, so both sound alike.
// Speed is the source's playbackRate, so the pitch moves with it like tape.

import { reverbImpulse } from '@/lib/audio-tap'

export interface Fx {
  /** 0.5–1.5; 1 = as recorded. */
  speed: number
  /** 0–1: how much of the room is mixed in. */
  reverb: number
  /** Seconds the reverb rings. */
  room: number
  /** Low shelf in dB. */
  bass: number
  /** Seconds per turn around the head; 0 = off. */
  orbit: number
}

export const PRESETS: { id: string; name: [string, string]; fx: Fx }[] = [
  { id: 'slowed', name: ['Slowed + Reverb', 'Slowed + reverb'], fx: { speed: 0.85, reverb: 0.35, room: 3, bass: 2, orbit: 0 } },
  { id: 'deep', name: ['Super slowed', 'Super slowed'], fx: { speed: 0.72, reverb: 0.5, room: 4.5, bass: 4, orbit: 0 } },
  { id: 'nightcore', name: ['Nightcore', 'Nightcore'], fx: { speed: 1.25, reverb: 0.08, room: 1.5, bass: 0, orbit: 0 } },
  { id: '8d', name: ['8D Audio', '8D audio'], fx: { speed: 1, reverb: 0.25, room: 2.5, bass: 1, orbit: 10 } },
  { id: 'plain', name: ['Asli', 'Original'], fx: { speed: 1, reverb: 0, room: 2.5, bass: 0, orbit: 0 } },
]

/** Semitones the song moves by at this speed. */
export const semitones = (speed: number) => 12 * Math.log2(speed)

interface Chain {
  input: AudioNode
  set(fx: Fx): void
}

function buildChain(ctx: BaseAudioContext, first: Fx): Chain {
  const bass = ctx.createBiquadFilter()
  bass.type = 'lowshelf'
  bass.frequency.value = 120
  const pan = ctx.createStereoPanner()
  const orbit = ctx.createOscillator()
  const depth = ctx.createGain()
  orbit.connect(depth).connect(pan.pan)
  orbit.start()
  const dry = ctx.createGain()
  const wet = ctx.createGain()
  const room = ctx.createConvolver()
  // Keeps the added reverb and bass from clipping.
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -2
  limiter.knee.value = 0
  limiter.ratio.value = 20
  limiter.attack.value = 0.002
  limiter.release.value = 0.15
  bass.connect(pan).connect(dry).connect(limiter)
  // The room does not turn with the song: that is what makes 8D feel like space.
  bass.connect(room).connect(wet).connect(limiter)
  limiter.connect(ctx.destination)
  let ring = 0
  const set = (fx: Fx) => {
    if (fx.room !== ring) {
      ring = fx.room
      room.buffer = reverbImpulse(ctx, fx.room, 2.6)
    }
    bass.gain.value = fx.bass
    dry.gain.value = 1 - fx.reverb * 0.35
    wet.gain.value = fx.reverb
    depth.gain.value = fx.orbit ? 0.9 : 0
    orbit.frequency.value = fx.orbit ? 1 / fx.orbit : 0
  }
  set(first)
  return { input: bass, set }
}

export class FxPlayer {
  readonly duration: number
  private buffer: AudioBuffer
  private fx: Fx
  private ctx: AudioContext | null = null
  private chain: Chain | null = null
  private src: AudioBufferSourceNode | null = null
  private offset = 0
  private startedAt = 0

  constructor(buffer: AudioBuffer, fx: Fx) {
    this.buffer = buffer
    this.fx = fx
    this.duration = buffer.duration
  }

  /** Position in the original song. */
  get time() {
    if (!this.src || !this.ctx) return this.offset
    return Math.min(this.duration, this.offset + (this.ctx.currentTime - this.startedAt) * this.fx.speed)
  }

  async play() {
    this.ctx ??= new AudioContext()
    this.chain ??= buildChain(this.ctx, this.fx)
    // Only suspended while paused, so the reverb rings out after a pause.
    if (this.ctx.state !== 'running') await this.ctx.resume()
    if (this.ctx && !this.src) this.start()
  }

  pause() {
    this.offset = this.time
    this.stop()
  }

  seek(time: number) {
    const was = !!this.src
    this.stop()
    this.offset = Math.min(this.duration, Math.max(0, time))
    if (was) this.start()
  }

  set(fx: Fx) {
    if (fx === this.fx) return
    // Fix the position at the old speed before the new one counts.
    this.offset = this.time
    if (this.ctx) this.startedAt = this.ctx.currentTime
    this.fx = fx
    if (this.src) this.src.playbackRate.value = fx.speed
    this.chain?.set(fx)
  }

  dispose() {
    this.pause()
    void this.ctx?.close()
    this.ctx = null
    this.chain = null
  }

  private start() {
    if (!this.ctx || !this.chain) return
    if (this.offset >= this.duration - 0.02) this.offset = 0
    const src = this.ctx.createBufferSource()
    src.buffer = this.buffer
    src.playbackRate.value = this.fx.speed
    src.connect(this.chain.input)
    src.start(0, this.offset)
    this.startedAt = this.ctx.currentTime
    this.src = src
  }

  private stop() {
    this.src?.stop()
    this.src?.disconnect()
    this.src = null
  }
}

/** The whole song through the chain, with room for the reverb to ring out. */
export async function renderFx(buffer: AudioBuffer, fx: Fx): Promise<[Float32Array, Float32Array]> {
  const tail = fx.reverb > 0 ? Math.min(fx.room, 4) : 0
  const ctx = new OfflineAudioContext(2, Math.ceil((buffer.duration / fx.speed + tail) * buffer.sampleRate), buffer.sampleRate)
  const src = ctx.createBufferSource()
  src.buffer = buffer
  src.playbackRate.value = fx.speed
  src.connect(buildChain(ctx, fx).input)
  src.start()
  const out = await ctx.startRendering()
  return [out.getChannelData(0), out.getChannelData(1)]
}
