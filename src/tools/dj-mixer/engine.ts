import { reverbImpulse } from '@/lib/audio-tap'
import { TimeStretch } from '@/tools/change-speed/stretch.ts'
import { RATE as ANALYSIS_RATE, type Analysis } from '@/tools/bpm-key/analyze'

/*
 * Two decks and a mixer on one AudioContext.
 *
 * A deck plays an AudioBuffer through an AudioBufferSourceNode and keeps its
 * own clock (the song position is start + elapsed × rate), so loops, hot cues
 * and beat sync land on exact samples. Tempo is the source's playbackRate,
 * which also moves the pitch, like a turntable. With key lock on, the song is
 * re-rendered at that speed with WSOLA (TimeStretch, as in Ubah Kecepatan) in
 * the background and swapped in at the same spot; until it is ready the deck
 * keeps playing the plain version.
 *
 * Signal path per deck: source → trim → low/mid/high EQ → filter → fader →
 * crossfader gain → master, where echo, flanger and reverb sit as sends.
 */

export interface Grid {
  bpm: number
  /** Seconds to the first downbeat. */
  offset: number
}

export class Deck {
  readonly ctx: AudioContext
  readonly out: GainNode // after the channel fader
  readonly xf: GainNode // crossfader side
  private trim: GainNode
  private low: BiquadFilterNode
  private mid: BiquadFilterNode
  private high: BiquadFilterNode
  private filter: BiquadFilterNode
  private source: AudioBufferSourceNode | null = null

  name = ''
  buffer: AudioBuffer | null = null
  /** The buffer actually played: the original, or a key-locked render at `baked` speed. */
  private play: AudioBuffer | null = null
  private baked = 1
  peaks: Float32Array = new Float32Array(0)
  grid: Grid | null = null
  analysis: Analysis | null = null

  rate = 1
  keyLock = false
  playing = false
  private startAt = 0 // ctx time when the current source started
  private startPos = 0 // song seconds at that moment
  cue = 0
  hotCues: (number | null)[] = [null, null, null, null]
  loop: { start: number; end: number; beats: number } | null = null
  private bakeToken = 0
  onChange: () => void = () => {}

  constructor(ctx: AudioContext, dest: AudioNode) {
    this.ctx = ctx
    this.trim = ctx.createGain()
    this.low = ctx.createBiquadFilter()
    this.low.type = 'lowshelf'
    this.low.frequency.value = 250
    this.mid = ctx.createBiquadFilter()
    this.mid.type = 'peaking'
    this.mid.frequency.value = 1000
    this.mid.Q.value = 0.7
    this.high = ctx.createBiquadFilter()
    this.high.type = 'highshelf'
    this.high.frequency.value = 4000
    this.filter = ctx.createBiquadFilter()
    this.filter.type = 'lowpass'
    this.filter.frequency.value = 22000
    this.out = ctx.createGain()
    this.xf = ctx.createGain()
    this.trim.connect(this.low).connect(this.mid).connect(this.high).connect(this.filter).connect(this.out).connect(this.xf).connect(dest)
  }

  get duration() {
    return this.buffer?.duration ?? 0
  }

  /** Current song position in seconds. */
  get position() {
    if (!this.playing) return this.startPos
    let p = this.startPos + (this.ctx.currentTime - this.startAt) * this.rate
    if (this.loop && p >= this.loop.end) p = this.loop.start + ((p - this.loop.start) % (this.loop.end - this.loop.start))
    return Math.min(p, this.duration)
  }

  get bpm() {
    return this.grid ? this.grid.bpm * this.rate : 0
  }

  load(name: string, buffer: AudioBuffer) {
    this.stopSource()
    this.name = name
    this.buffer = buffer
    this.play = buffer
    this.baked = 1
    this.playing = false
    this.startPos = 0
    this.cue = 0
    this.hotCues = [null, null, null, null]
    this.loop = null
    this.grid = null
    this.analysis = null
    this.peaks = peaksOf(buffer, 100)
    this.bakeToken++
    this.onChange()
  }

  setEq(band: 'low' | 'mid' | 'high', db: number) {
    this[band].gain.setTargetAtTime(db, this.ctx.currentTime, 0.01)
  }

  /** −1 … 1: left = low-pass closing, right = high-pass opening, centre = off. */
  setFilter(v: number) {
    const t = this.ctx.currentTime
    if (Math.abs(v) < 0.03) {
      this.filter.type = 'lowpass'
      this.filter.frequency.setTargetAtTime(22000, t, 0.01)
    } else if (v < 0) {
      this.filter.type = 'lowpass'
      this.filter.frequency.setTargetAtTime(20000 * 2 ** (v * 7), t, 0.01)
    } else {
      this.filter.type = 'highpass'
      this.filter.frequency.setTargetAtTime(30 * 2 ** (v * 7.5), t, 0.01)
    }
    this.filter.Q.value = 1.2
  }

  setGain(v: number) {
    this.trim.gain.setTargetAtTime(v, this.ctx.currentTime, 0.01)
  }

  setFader(v: number) {
    this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.01)
  }

  private stopSource() {
    if (!this.source) return
    this.source.onended = null
    try {
      this.source.stop()
    } catch {
      /* not started */
    }
    this.source.disconnect()
    this.source = null
  }

  private startSource(pos: number) {
    this.stopSource()
    if (!this.play) return
    const src = this.ctx.createBufferSource()
    src.buffer = this.play
    src.playbackRate.value = this.rate / this.baked
    if (this.loop) {
      src.loop = true
      src.loopStart = this.loop.start / this.baked
      src.loopEnd = this.loop.end / this.baked
    }
    src.connect(this.trim)
    src.onended = () => {
      if (this.source !== src) return
      this.playing = false
      this.startPos = this.duration
      this.source = null
      this.onChange()
    }
    const at = this.ctx.currentTime
    src.start(at, Math.max(0, pos / this.baked))
    this.source = src
    this.startAt = at
    this.startPos = pos
  }

  toggle() {
    if (!this.buffer) return
    void this.ctx.resume()
    if (this.playing) {
      this.startPos = this.position
      this.stopSource()
      this.playing = false
    } else {
      if (this.startPos >= this.duration - 0.05) this.startPos = 0
      this.startSource(this.startPos)
      this.playing = true
    }
    this.onChange()
  }

  seek(pos: number) {
    if (!this.buffer) return
    const p = Math.max(0, Math.min(this.duration - 0.01, pos))
    if (this.loop && (p < this.loop.start || p >= this.loop.end)) this.loop = null
    if (this.playing) this.startSource(p)
    else this.startPos = p
    this.onChange()
  }

  /** CDJ-style cue: stopped → set the cue here; playing → jump back to it and stop. */
  cuePress() {
    if (!this.buffer) return
    if (this.playing) {
      this.stopSource()
      this.playing = false
      this.startPos = this.cue
    } else {
      this.cue = this.snap(this.position)
      this.startPos = this.cue
    }
    this.onChange()
  }

  hotCue(i: number, clear = false) {
    if (clear) this.hotCues[i] = null
    else if (this.hotCues[i] === null) this.hotCues[i] = this.snap(this.position)
    else this.seek(this.hotCues[i]!)
    this.onChange()
  }

  setRate(rate: number) {
    const pos = this.position
    this.rate = rate
    if (this.source) {
      // Keep the clock continuous across the change.
      this.startPos = pos
      this.startAt = this.ctx.currentTime
      this.source.playbackRate.setValueAtTime(this.rate / this.baked, this.ctx.currentTime)
    }
    this.scheduleBake()
    this.onChange()
  }

  setKeyLock(on: boolean) {
    this.keyLock = on
    this.scheduleBake()
    this.onChange()
  }

  private bakeTimer = 0
  private scheduleBake() {
    clearTimeout(this.bakeTimer)
    const want = this.keyLock ? Math.round(this.rate * 1000) / 1000 : 1
    if (want === this.baked) return
    const token = ++this.bakeToken
    this.bakeTimer = window.setTimeout(async () => {
      const buf = this.buffer
      if (!buf) return
      const rendered = want === 1 ? buf : await stretchBuffer(buf, want, () => token !== this.bakeToken)
      if (!rendered || token !== this.bakeToken) return
      const pos = this.position
      this.play = rendered
      this.baked = want
      if (this.playing) this.startSource(pos)
      this.onChange()
    }, 350)
  }

  /** Loop the next `beats` beats from here (snapped to the grid); same length again = off. */
  setLoop(beats: number) {
    if (!this.buffer) return
    if (this.loop?.beats === beats) {
      const pos = this.position
      this.loop = null
      if (this.playing) this.startSource(pos)
      this.onChange()
      return
    }
    const beat = 60 / (this.grid?.bpm || 120)
    const start = this.loop ? this.loop.start : this.snap(this.position)
    this.loop = { start, end: Math.min(this.duration, start + beats * beat), beats }
    if (this.playing) this.startSource(Math.min(this.position, this.loop.end - 0.001) >= start ? this.position : start)
    this.onChange()
  }

  /** Nearest beat on the grid (or the position itself without one). */
  snap(pos: number) {
    if (!this.grid) return pos
    const beat = 60 / this.grid.bpm
    return Math.max(0, this.grid.offset + Math.round((pos - this.grid.offset) / beat) * beat)
  }

  /** Beat phase 0–1 at the current position. */
  phase() {
    if (!this.grid) return 0
    const beat = 60 / this.grid.bpm
    const x = (this.position - this.grid.offset) / beat
    return x - Math.floor(x)
  }

  /** Match tempo, then beat phase, to another deck. */
  syncTo(other: Deck) {
    if (!this.grid || !other.grid) return false
    this.setRate(Math.max(0.5, Math.min(1.5, other.bpm / this.grid.bpm)))
    if (other.playing && this.playing) {
      const beat = 60 / this.grid.bpm
      let d = other.phase() - this.phase()
      if (d > 0.5) d -= 1
      if (d < -0.5) d += 1
      this.seek(this.position + d * beat)
    }
    return true
  }

  dispose() {
    this.stopSource()
    clearTimeout(this.bakeTimer)
  }
}

/** Max |sample| per bucket, `perSecond` buckets a second, mono. */
export function peaksOf(buf: AudioBuffer, perSecond: number) {
  const n = Math.ceil(buf.duration * perSecond)
  const out = new Float32Array(n)
  const size = buf.sampleRate / perSecond
  const chans = Array.from({ length: buf.numberOfChannels }, (_, c) => buf.getChannelData(c))
  for (let i = 0; i < n; i++) {
    const a = Math.floor(i * size)
    const b = Math.min(buf.length, Math.floor((i + 1) * size))
    let m = 0
    for (const ch of chans) for (let j = a; j < b; j += 2) m = Math.max(m, Math.abs(ch[j]))
    out[i] = m
  }
  return out
}

/** Whole-song key-locked render, yielding to the page between chunks. */
async function stretchBuffer(buf: AudioBuffer, speed: number, cancelled: () => boolean): Promise<AudioBuffer | null> {
  const chans = Math.min(2, buf.numberOfChannels)
  const planes = Array.from({ length: chans }, (_, c) => buf.getChannelData(c))
  const ts = new TimeStretch(chans, buf.sampleRate, speed)
  const parts: Float32Array[][] = planes.map(() => [])
  const chunk = 65536
  for (let at = 0; at < buf.length; at += chunk) {
    if (cancelled()) return null
    ts.push(planes.map((p) => p.subarray(at, Math.min(buf.length, at + chunk)))).forEach((p, c) => p.length && parts[c].push(p))
    await new Promise((r) => setTimeout(r, 0))
  }
  ts.flush().forEach((p, c) => p.length && parts[c].push(p))
  const len = parts[0].reduce((n, p) => n + p.length, 0)
  const out = new AudioBuffer({ length: Math.max(1, len), numberOfChannels: chans, sampleRate: buf.sampleRate })
  parts.forEach((list, c) => {
    let o = 0
    for (const p of list) {
      out.copyToChannel(p as Float32Array<ArrayBuffer>, c, o)
      o += p.length
    }
  })
  return out
}

/** Mono at the analyser's rate (first 8 minutes), for BPM/key in the bpm-key worker. */
export async function analysisInput(buf: AudioBuffer) {
  const seconds = Math.min(buf.duration, 8 * 60)
  const off = new OfflineAudioContext(1, Math.ceil(seconds * ANALYSIS_RATE), ANALYSIS_RATE)
  const src = off.createBufferSource()
  src.buffer = buf
  src.connect(off.destination)
  src.start()
  return (await off.startRendering()).getChannelData(0)
}

export function analyzeInWorker(samples: Float32Array): Promise<Analysis> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../bpm-key/worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e: MessageEvent<Analysis>) => {
      resolve(e.data)
      worker.terminate()
    }
    worker.onerror = (e) => {
      reject(e)
      worker.terminate()
    }
    worker.postMessage(samples, [samples.buffer])
  })
}

/**
 * Where the beats fall, given the tempo: the offset (within one beat) at
 * which an onset-strength envelope lines up best with a pulse train.
 */
export function beatOffset(mono: Float32Array, rate: number, bpm: number) {
  const hop = Math.round(rate / 100) // 10 ms
  const n = Math.floor(mono.length / hop)
  const env = new Float32Array(n)
  let prev = 0
  for (let i = 0; i < n; i++) {
    let e = 0
    for (let j = i * hop; j < (i + 1) * hop; j++) e += mono[j] * mono[j]
    env[i] = Math.max(0, e - prev) // rises in energy = onsets
    prev = e
  }
  const period = (60 / bpm) * 100 // in 10 ms frames
  let best = 0
  let bestScore = -1
  for (let off = 0; off < period; off++) {
    let s = 0
    for (let k = off; k < n; k += period) s += env[Math.round(k)] ?? 0
    if (s > bestScore) [best, bestScore] = [off, s]
  }
  return best / 100
}

export class Mixer {
  readonly ctx: AudioContext
  readonly a: Deck
  readonly b: Deck
  readonly master: GainNode
  private bus: GainNode
  private echo: { delay: DelayNode; feedback: GainNode; wet: GainNode }
  private flanger: { delay: DelayNode; depth: GainNode; wet: GainNode; lfo: OscillatorNode }
  private reverb: { wet: GainNode }
  crossfade = 0

  constructor() {
    this.ctx = new AudioContext({ latencyHint: 'interactive' })
    const ctx = this.ctx
    this.bus = ctx.createGain()
    this.master = ctx.createGain()
    this.master.gain.value = 0.9
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -3
    limiter.ratio.value = 12
    limiter.attack.value = 0.002
    this.master.connect(limiter).connect(ctx.destination)
    this.bus.connect(this.master)

    // Echo: a delay with feedback, its time set from the BPM.
    const delay = ctx.createDelay(4)
    delay.delayTime.value = 0.375
    const feedback = ctx.createGain()
    feedback.gain.value = 0.45
    const echoWet = ctx.createGain()
    echoWet.gain.value = 0
    this.bus.connect(echoWet).connect(delay)
    delay.connect(feedback).connect(delay)
    delay.connect(this.master)
    this.echo = { delay, feedback, wet: echoWet }

    // Flanger: a 1–6 ms delay swept by a slow LFO, mixed back with the dry signal.
    const fDelay = ctx.createDelay(0.02)
    fDelay.delayTime.value = 0.003
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.25
    const depth = ctx.createGain()
    depth.gain.value = 0.0025
    lfo.connect(depth).connect(fDelay.delayTime)
    lfo.start()
    const fWet = ctx.createGain()
    fWet.gain.value = 0
    const fFb = ctx.createGain()
    fFb.gain.value = 0.5
    this.bus.connect(fWet).connect(fDelay)
    fDelay.connect(fFb).connect(fDelay)
    fDelay.connect(this.master)
    this.flanger = { delay: fDelay, depth, wet: fWet, lfo }

    const conv = ctx.createConvolver()
    conv.buffer = reverbImpulse(ctx, 2.6, 2.5)
    const rWet = ctx.createGain()
    rWet.gain.value = 0
    this.bus.connect(rWet).connect(conv).connect(this.master)
    this.reverb = { wet: rWet }

    this.a = new Deck(ctx, this.bus)
    this.b = new Deck(ctx, this.bus)
    this.setCrossfade(0)
  }

  /** −1 = only A, 1 = only B; equal-power curve so the middle is not quieter. */
  setCrossfade(x: number) {
    this.crossfade = x
    const p = ((x + 1) / 2) * (Math.PI / 2)
    const t = this.ctx.currentTime
    this.a.xf.gain.setTargetAtTime(Math.cos(p), t, 0.01)
    this.b.xf.gain.setTargetAtTime(Math.sin(p), t, 0.01)
  }

  setFx(kind: 'echo' | 'flanger' | 'reverb', amount: number, bpm = 0) {
    const t = this.ctx.currentTime
    if (kind === 'echo') {
      if (bpm) this.echo.delay.delayTime.setTargetAtTime((60 / bpm) * 0.75, t, 0.05)
      this.echo.wet.gain.setTargetAtTime(amount * 0.8, t, 0.02)
    } else if (kind === 'flanger') this.flanger.wet.gain.setTargetAtTime(amount, t, 0.02)
    else this.reverb.wet.gain.setTargetAtTime(amount * 0.9, t, 0.02)
  }

  close() {
    this.a.dispose()
    this.b.dispose()
    void this.ctx.close().catch(() => {})
  }
}
