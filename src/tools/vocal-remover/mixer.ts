// Plays the stems of one song in step: every stem starts at the same instant
// of one AudioContext, so they cannot drift apart the way separate <audio>
// elements do. Mute, solo and volume are gains on the way out.

export interface Track {
  id: string
  buffer: AudioBuffer
}

export class StemMixer {
  readonly duration: number
  private ctx: AudioContext | null = null
  private gains = new Map<string, GainNode>()
  private sources: AudioBufferSourceNode[] = []
  private levels = new Map<string, number>()
  /** Song position when playback (re)started, and the context's clock then. */
  private offset = 0
  private startedAt = 0
  private running = false

  private tracks: Track[]

  constructor(tracks: Track[]) {
    this.tracks = tracks
    this.duration = Math.max(...tracks.map((t) => t.buffer.duration))
  }

  get playing() {
    return this.running
  }

  get time() {
    if (!this.running || !this.ctx) return this.offset
    return Math.min(this.duration, this.offset + Math.max(0, this.ctx.currentTime - this.startedAt))
  }

  /** Call from a click: browsers only let a gesture start sound. */
  async play() {
    if (this.running) return
    const ctx = (this.ctx ??= this.open())
    this.running = true
    if (ctx.state !== 'running') await ctx.resume()
    // Paused or left while the sound device was waking up.
    if (!this.running || this.ctx !== ctx) return
    if (this.offset >= this.duration - 0.02) this.offset = 0
    this.start(ctx)
  }

  pause() {
    this.offset = this.time
    this.running = false
    this.stop()
  }

  seek(time: number) {
    const to = Math.min(this.duration, Math.max(0, time))
    this.stop()
    this.offset = to
    if (this.running && this.ctx) this.start(this.ctx)
  }

  /** 0 = silent, 1 = as separated. */
  setLevel(id: string, level: number) {
    this.levels.set(id, level)
    const gain = this.gains.get(id)
    // A short glide: a jump in gain clicks.
    if (gain && this.ctx) gain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.015)
  }

  dispose() {
    this.pause()
    void this.ctx?.close()
    this.ctx = null
    this.gains.clear()
  }

  private open() {
    const ctx = new AudioContext()
    for (const { id } of this.tracks) {
      const gain = ctx.createGain()
      gain.gain.value = this.levels.get(id) ?? 1
      gain.connect(ctx.destination)
      this.gains.set(id, gain)
    }
    return ctx
  }

  private start(ctx: AudioContext) {
    // A moment ahead, so all stems are scheduled before the first one sounds.
    this.startedAt = ctx.currentTime + 0.03
    this.sources = this.tracks.map(({ id, buffer }) => {
      const src = ctx.createBufferSource()
      src.buffer = buffer
      src.connect(this.gains.get(id)!)
      src.start(this.startedAt, this.offset)
      return src
    })
  }

  private stop() {
    for (const s of this.sources) {
      s.stop()
      s.disconnect()
    }
    this.sources = []
  }
}

/** The loudest sample in each of `buckets` equal slices, scaled so the loudest is 1. */
export function peaksOf(buffer: AudioBuffer, buckets: number) {
  const data = buffer.getChannelData(0)
  const size = data.length / buckets
  const out: number[] = []
  let top = 0
  for (let b = 0; b < buckets; b++) {
    let max = 0
    // Every 16th sample is plenty for a picture.
    for (let i = Math.floor(b * size); i < (b + 1) * size && i < data.length; i += 16) max = Math.max(max, Math.abs(data[i]))
    out.push(max)
    top = Math.max(top, max)
  }
  // A stem that is only bleed stays flat instead of being blown up to full height.
  return out.map((v) => v / Math.max(top, 0.05))
}

/** The stems summed at their levels: the mix as it sounds in the player. */
export function mixDown(tracks: { buffer: AudioBuffer; level: number }[]): [Float32Array, Float32Array] {
  const length = Math.max(...tracks.map((t) => t.buffer.length))
  const out: [Float32Array, Float32Array] = [new Float32Array(length), new Float32Array(length)]
  for (const { buffer, level } of tracks) {
    if (!level) continue
    out.forEach((sum, c) => {
      const data = buffer.getChannelData(c)
      for (let i = 0; i < data.length; i++) sum[i] += data[i] * level
    })
  }
  return out
}
