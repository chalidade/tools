import { click } from '@/tools/metronome/click'

/*
 * A looper on one AudioContext.
 *
 * The microphone is captured continuously into timestamped blocks (each block
 * knows the context time its first sample was heard), so a take can be cut
 * out afterwards for exactly the loop's window — on the beat, not when the
 * button happened to be pressed. The window is moved later by the measured
 * round-trip latency: what the player sings in time with the loop they hear
 * reaches the computer that much later.
 *
 * All tracks loop with AudioBufferSourceNode.loop, started at the same
 * reference time t0, so they stay locked together.
 */

export const TRACKS = 4

class MicCapture {
  private node: ScriptProcessorNode
  private src: MediaStreamAudioSourceNode
  private sink: GainNode
  private blocks: { t: number; data: Float32Array }[] = []
  readonly rate: number

  constructor(ctx: AudioContext, stream: MediaStream) {
    this.rate = ctx.sampleRate
    this.src = ctx.createMediaStreamSource(stream)
    this.node = ctx.createScriptProcessor(2048, 1, 1)
    this.sink = ctx.createGain()
    this.sink.gain.value = 0
    this.src.connect(this.node)
    this.node.connect(this.sink).connect(ctx.destination)
    this.node.onaudioprocess = (e) => {
      const data = e.inputBuffer.getChannelData(0).slice()
      // The block was captured one buffer before it would be played out.
      this.blocks.push({ t: e.playbackTime - data.length / this.rate, data })
      // Keep the last two minutes.
      const limit = e.playbackTime - 120
      while (this.blocks.length && this.blocks[0].t < limit) this.blocks.shift()
    }
  }

  /** Samples heard between t and t + seconds (silence where nothing was captured). */
  extract(t: number, seconds: number) {
    const n = Math.round(seconds * this.rate)
    const out = new Float32Array(n)
    for (const b of this.blocks) {
      const off = Math.round((b.t - t) * this.rate)
      if (off >= n || off + b.data.length <= 0) continue
      const from = Math.max(0, -off)
      const to = Math.min(b.data.length, n - off)
      out.set(b.data.subarray(from, to), off + from)
    }
    return out
  }

  /** Latest level 0–1 for a meter. */
  level() {
    const b = this.blocks[this.blocks.length - 1]?.data
    if (!b) return 0
    let m = 0
    for (let i = 0; i < b.length; i += 4) m = Math.max(m, Math.abs(b[i]))
    return m
  }

  dispose() {
    this.node.onaudioprocess = null
    this.node.disconnect()
    this.src.disconnect()
    this.sink.disconnect()
  }
}

export interface Track {
  buffer: AudioBuffer | null
  undo: AudioBuffer[]
  muted: boolean
  volume: number
}

export type Pending = { track: number; overdub: boolean; start: number; end: number } | null

export class Looper {
  readonly ctx: AudioContext
  readonly master: GainNode
  private stream: MediaStream | null = null
  private mic: MicCapture | null = null
  private gains: GainNode[] = []
  private sources: (AudioBufferSourceNode | null)[] = []
  tracks: Track[] = Array.from({ length: TRACKS }, () => ({ buffer: null, undo: [], muted: false, volume: 1 }))
  /** Loop length in seconds and the context time it started; null before the first loop exists. */
  loop: { len: number; t0: number } | null = null
  pending: Pending = null
  latency = 0.15
  metronome = { on: false, bpm: 90, beats: 4 }
  private clickTimer = 0
  private nextClick = 0
  private finishTimer = 0
  onChange: () => void = () => {}

  constructor() {
    this.ctx = new AudioContext({ latencyHint: 'interactive' })
    this.master = this.ctx.createGain()
    this.master.connect(this.ctx.destination)
    for (let i = 0; i < TRACKS; i++) {
      const g = this.ctx.createGain()
      g.connect(this.master)
      this.gains.push(g)
      this.sources.push(null)
    }
    const out = (this.ctx.outputLatency || 0) + (this.ctx.baseLatency || 0)
    this.latency = Math.min(0.4, Math.max(0.05, out + 0.03))
  }

  get micOpen() {
    return !!this.mic
  }

  async openMic(stream: MediaStream) {
    this.stream = stream
    this.mic = new MicCapture(this.ctx, stream)
    await this.ctx.resume()
  }

  level() {
    return this.mic?.level() ?? 0
  }

  /** Where in the loop we are, 0–1. */
  phase() {
    if (!this.loop) return 0
    const x = (this.ctx.currentTime - this.loop.t0) / this.loop.len
    return x - Math.floor(x)
  }

  private nextBoundary() {
    const l = this.loop!
    const k = Math.ceil((this.ctx.currentTime + 0.02 - l.t0) / l.len)
    return l.t0 + k * l.len
  }

  /**
   * Record on a track. With no loop yet: in free mode recording starts now
   * and `stopFree` sets the length; with a set length (bars) it starts after
   * a one-bar count-in. Otherwise it records the next full pass of the loop.
   */
  record(track: number, fixedLength: number | null) {
    if (!this.mic || this.pending) return
    const now = this.ctx.currentTime
    const overdub = !!this.tracks[track].buffer
    if (!this.loop) {
      if (fixedLength) {
        const beat = 60 / this.metronome.bpm
        const start = now + 0.1 + beat * this.metronome.beats
        // Count-in clicks, then the loop starts at `start`.
        for (let i = 0; i < this.metronome.beats; i++) click(this.ctx, now + 0.1 + i * beat, i === 0 ? 'accent' : 'beat')
        this.loop = { len: fixedLength, t0: start }
        this.pending = { track, overdub: false, start, end: start + fixedLength }
        this.scheduleFinish()
        this.startClicks()
      } else {
        this.pending = { track, overdub: false, start: now, end: Infinity }
      }
    } else {
      const start = this.nextBoundary()
      this.pending = { track, overdub, start, end: start + this.loop.len }
      this.scheduleFinish()
    }
    this.onChange()
  }

  /** Free mode, first loop: the second press sets the length, rounded to whole 10 ms. */
  stopFree() {
    const p = this.pending
    if (!p || p.end !== Infinity) return
    const len = Math.max(0.5, Math.round((this.ctx.currentTime - p.start) * 100) / 100)
    p.end = p.start + len
    this.loop = { len, t0: p.start }
    this.finish()
  }

  cancel() {
    clearTimeout(this.finishTimer)
    if (this.pending && !this.tracks.some((t) => t.buffer)) {
      this.loop = null
      this.stopClicks()
    }
    this.pending = null
    this.onChange()
  }

  private scheduleFinish() {
    clearTimeout(this.finishTimer)
    const p = this.pending!
    const wait = (p.end + this.latency + 0.2 - this.ctx.currentTime) * 1000
    this.finishTimer = window.setTimeout(() => this.finish(), Math.max(0, wait))
  }

  private finish() {
    const p = this.pending
    if (!p || !this.mic || !this.loop) return
    const len = this.loop.len
    const wait = p.end + this.latency + 0.15 - this.ctx.currentTime
    if (wait > 0) {
      this.finishTimer = window.setTimeout(() => this.finish(), wait * 1000)
      return
    }
    const take = this.mic.extract(p.start + this.latency, len)
    // A few milliseconds of fade at the seam so the loop does not click.
    const fade = Math.min(take.length / 2, Math.round(this.mic.rate * 0.004))
    for (let i = 0; i < fade; i++) {
      take[i] *= i / fade
      take[take.length - 1 - i] *= i / fade
    }
    const tr = this.tracks[p.track]
    const buf = new AudioBuffer({ length: take.length, numberOfChannels: 1, sampleRate: this.mic.rate })
    if (p.overdub && tr.buffer) {
      const old = tr.buffer.getChannelData(0)
      for (let i = 0; i < take.length; i++) take[i] += old[i] ?? 0
    }
    buf.copyToChannel(take, 0)
    if (tr.buffer) tr.undo.push(tr.buffer)
    tr.buffer = buf
    this.pending = null
    this.restart(p.track)
    // Free mode: an undecided pending record started the loop just now.
    this.onChange()
  }

  /** (Re)start a track's source in step with the loop. */
  private restart(i: number) {
    this.sources[i]?.stop()
    this.sources[i] = null
    const tr = this.tracks[i]
    if (!tr.buffer || !this.loop) return
    const src = this.ctx.createBufferSource()
    src.buffer = tr.buffer
    src.loop = true
    src.connect(this.gains[i])
    const now = this.ctx.currentTime + 0.01
    const off = (((now - this.loop.t0) % this.loop.len) + this.loop.len) % this.loop.len
    src.start(now, off)
    this.sources[i] = src
    this.applyGain(i)
  }

  private applyGain(i: number) {
    const tr = this.tracks[i]
    this.gains[i].gain.setTargetAtTime(tr.muted ? 0 : tr.volume, this.ctx.currentTime, 0.01)
  }

  setMuted(i: number, muted: boolean) {
    this.tracks[i].muted = muted
    this.applyGain(i)
    this.onChange()
  }

  setVolume(i: number, v: number) {
    this.tracks[i].volume = v
    this.applyGain(i)
    this.onChange()
  }

  undo(i: number) {
    const tr = this.tracks[i]
    tr.buffer = tr.undo.pop() ?? null
    this.restart(i)
    if (this.tracks.every((t) => !t.buffer)) this.clearAll()
    this.onChange()
  }

  clear(i: number) {
    const tr = this.tracks[i]
    if (tr.buffer) tr.undo.push(tr.buffer)
    tr.buffer = null
    this.restart(i)
    if (this.tracks.every((t) => !t.buffer)) this.clearAll()
    this.onChange()
  }

  clearAll() {
    this.cancel()
    for (let i = 0; i < TRACKS; i++) {
      this.sources[i]?.stop()
      this.sources[i] = null
      this.tracks[i] = { buffer: null, undo: [], muted: false, volume: this.tracks[i].volume }
    }
    this.loop = null
    this.stopClicks()
    this.onChange()
  }

  setMetronome(on: boolean) {
    this.metronome.on = on
    if (on && this.loop) this.startClicks()
    if (!on) this.stopClicks()
    this.onChange()
  }

  private startClicks() {
    if (!this.metronome.on || this.clickTimer) return
    const beat = 60 / this.metronome.bpm
    const l = this.loop!
    this.nextClick = l.t0 + Math.ceil((this.ctx.currentTime - l.t0) / beat) * beat
    this.clickTimer = window.setInterval(() => {
      if (!this.loop) return
      while (this.nextClick < this.ctx.currentTime + 0.12) {
        const k = Math.round((this.nextClick - this.loop.t0) / beat)
        if (this.nextClick >= this.ctx.currentTime - 0.01) click(this.ctx, this.nextClick, ((k % this.metronome.beats) + this.metronome.beats) % this.metronome.beats === 0 ? 'accent' : 'beat')
        this.nextClick += beat
      }
    }, 25)
  }

  private stopClicks() {
    clearInterval(this.clickTimer)
    this.clickTimer = 0
  }

  /** All unmuted tracks mixed, repeated `times`. */
  mixdown(times: number): [Float32Array, Float32Array] | null {
    if (!this.loop) return null
    const rate = this.ctx.sampleRate
    const n = Math.round(this.loop.len * rate)
    const out = new Float32Array(n * times)
    for (const tr of this.tracks) {
      if (!tr.buffer || tr.muted) continue
      const d = tr.buffer.getChannelData(0)
      for (let r = 0; r < times; r++) for (let i = 0; i < n; i++) out[r * n + i] += (d[i] ?? 0) * tr.volume
    }
    let peak = 0
    for (let i = 0; i < out.length; i++) peak = Math.max(peak, Math.abs(out[i]))
    if (peak > 0.99) for (let i = 0; i < out.length; i++) out[i] *= 0.99 / peak
    return [out, out.slice()]
  }

  close() {
    this.stopClicks()
    clearTimeout(this.finishTimer)
    this.mic?.dispose()
    this.stream?.getTracks().forEach((t) => t.stop())
    void this.ctx.close().catch(() => {})
  }
}
