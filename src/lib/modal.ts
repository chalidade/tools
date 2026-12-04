// Struck and plucked idiophones (kalimba, saron, bonang, gong, angklung)
// as a sum of decaying sine partials: "modal synthesis". Each instrument is a
// list of partials — frequency ratio to the fundamental, level, and decay
// time — measured or tuned by ear against recordings; a hit schedules one
// oscillator per partial at an exact AudioContext time.

export interface Partial {
  /** Frequency as a multiple of the note's fundamental. */
  ratio: number
  /** Relative level, 0–1. */
  amp: number
  /** Seconds to fall to silence (−80 dB). */
  decay: number
  /** Small detune in Hz, for the slow beating of gongs and bonang. */
  beat?: number
}

export interface StrikeOptions {
  velocity?: number
  /** Attack in seconds (a soft mallet is slower). */
  attack?: number
  /** A short noise "thock" at the start, as a fraction of the level. */
  noise?: number
  /** Band-pass centre of that noise, in Hz. */
  noiseFreq?: number
}

let noiseBuf: AudioBuffer | null = null
function noise(ctx: BaseAudioContext) {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf
  const len = ctx.sampleRate
  noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = noiseBuf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
  return noiseBuf
}

/**
 * Plays one note at `when` into `out`. Returns a function that damps it
 * (a hand on the key), for instruments that are stopped.
 */
export function strike(ctx: BaseAudioContext, out: AudioNode, freq: number, partials: Partial[], when = 0, opts: StrikeOptions = {}) {
  const t = Math.max(when, ctx.currentTime)
  const v = opts.velocity ?? 0.8
  const attack = opts.attack ?? 0.002
  const nyquist = ctx.sampleRate / 2
  const gains: GainNode[] = []
  const oscs: OscillatorNode[] = []
  for (const p of partials) {
    const f = freq * p.ratio + (p.beat ?? 0)
    if (f >= nyquist * 0.9) continue
    const o = ctx.createOscillator()
    o.frequency.value = f
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * p.amp), t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + p.decay)
    o.connect(g).connect(out)
    o.start(t)
    o.stop(t + attack + p.decay + 0.05)
    gains.push(g)
    oscs.push(o)
  }
  if (opts.noise) {
    const src = ctx.createBufferSource()
    src.buffer = noise(ctx)
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = opts.noiseFreq ?? 2000
    f.Q.value = 1.2
    const g = ctx.createGain()
    g.gain.setValueAtTime(v * opts.noise, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03)
    src.connect(f).connect(g).connect(out)
    src.start(t, Math.random() * 0.5)
    src.stop(t + 0.05)
  }
  return (at = ctx.currentTime, release = 0.08) => {
    for (const g of gains) {
      g.gain.cancelScheduledValues(at)
      g.gain.setTargetAtTime(0, at, release / 3)
    }
    for (const o of oscs) {
      try {
        o.stop(at + release * 2)
      } catch {
        /* already stopped */
      }
    }
  }
}

/** Shared output stage: master gain → gentle limiter → speakers. */
export function masterChain(ctx: AudioContext, level = 0.8) {
  const master = ctx.createGain()
  master.gain.value = level
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -8
  comp.ratio.value = 4
  comp.attack.value = 0.002
  comp.release.value = 0.15
  master.connect(comp).connect(ctx.destination)
  return { master, out: comp as AudioNode }
}
