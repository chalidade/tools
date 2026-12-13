// The processing chain (gain → bass shelf → 10-band EQ → limiter), built the
// same way for live preview (on a media element) and for the final render (in
// an OfflineAudioContext), plus an ITU-R BS.1770-4 loudness meter.

export const BANDS = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]

export interface Params {
  /** Overall gain in dB (normalisation gain included). */
  gainDb: number
  bassDb: number
  /** One value per BANDS entry, dB. */
  eq: number[]
  limiter: boolean
}

export const FLAT: Params = { gainDb: 0, bassDb: 0, eq: BANDS.map(() => 0), limiter: true }

export interface Chain {
  input: AudioNode
  output: AudioNode
  set: (p: Params) => void
}

const dbToGain = (db: number) => Math.pow(10, db / 20)

export function buildChain(ctx: BaseAudioContext): Chain {
  const gain = ctx.createGain()
  const bass = ctx.createBiquadFilter()
  bass.type = 'lowshelf'
  bass.frequency.value = 110
  const eq = BANDS.map((f, i) => {
    const b = ctx.createBiquadFilter()
    b.type = i === 0 ? 'lowshelf' : i === BANDS.length - 1 ? 'highshelf' : 'peaking'
    b.frequency.value = f
    b.Q.value = 1.4
    return b
  })
  // A hard, fast compressor just under full scale keeps loud parts from clipping.
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -1.5
  limiter.knee.value = 0
  limiter.ratio.value = 20
  limiter.attack.value = 0.002
  limiter.release.value = 0.12
  const limited = ctx.createGain()
  const bypass = ctx.createGain()
  const out = ctx.createGain()
  gain.connect(bass)
  let last: AudioNode = bass
  for (const b of eq) {
    last.connect(b)
    last = b
  }
  // Both paths stay connected; their gains pick one, so switching never clicks or double-routes.
  last.connect(limiter).connect(limited).connect(out)
  last.connect(bypass).connect(out)
  return {
    input: gain,
    output: out,
    set(p) {
      gain.gain.value = dbToGain(p.gainDb)
      bass.gain.value = p.bassDb
      eq.forEach((b, i) => (b.gain.value = p.eq[i] ?? 0))
      limited.gain.value = p.limiter ? 1 : 0
      bypass.gain.value = p.limiter ? 0 : 1
    },
  }
}

/** Renders a decoded buffer through the chain. */
export async function renderOffline(buffer: AudioBuffer, p: Params) {
  const ctx = new OfflineAudioContext(buffer.numberOfChannels, buffer.length, buffer.sampleRate)
  const src = ctx.createBufferSource()
  src.buffer = buffer
  const chain = buildChain(ctx)
  chain.set(p)
  src.connect(chain.input)
  chain.output.connect(ctx.destination)
  src.start()
  return ctx.startRendering()
}

/** K-weighting biquads (BS.1770) for any sample rate, as in pyloudnorm. */
function kWeights(fs: number) {
  // Stage 1: high shelf (+4 dB at high frequencies)
  let G = 3.99984385397
  let Q = 0.7071752369554193
  let fc = 1681.974450955533
  let K = Math.tan((Math.PI * fc) / fs)
  let Vh = Math.pow(10, G / 20)
  let Vb = Math.pow(Vh, 0.499666774155)
  let a0 = 1 + K / Q + K * K
  const shelf = {
    b: [(Vh + (Vb * K) / Q + K * K) / a0, (2 * (K * K - Vh)) / a0, (Vh - (Vb * K) / Q + K * K) / a0],
    a: [1, (2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0],
  }
  // Stage 2: high pass (RLB)
  G = 0
  Q = 0.5003270373253953
  fc = 38.13547087613982
  K = Math.tan((Math.PI * fc) / fs)
  a0 = 1 + K / Q + K * K
  const hp = { b: [1, -2, 1], a: [1, (2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0] }
  return [shelf, hp]
}

function filter(x: Float32Array, f: { b: number[]; a: number[] }) {
  const y = new Float32Array(x.length)
  let x1 = 0
  let x2 = 0
  let y1 = 0
  let y2 = 0
  const [b0, b1, b2] = f.b
  const [, a1, a2] = f.a
  for (let i = 0; i < x.length; i++) {
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
    x2 = x1
    x1 = x[i]
    y2 = y1
    y1 = v
    y[i] = v
  }
  return y
}

/** Integrated loudness in LUFS (gated), and the sample peak in dBFS. */
export function loudness(buffer: AudioBuffer): { lufs: number; peakDb: number } {
  const fs = buffer.sampleRate
  const [shelf, hp] = kWeights(fs)
  const block = Math.round(0.4 * fs)
  const hop = Math.round(0.1 * fs)
  const chans = Math.min(buffer.numberOfChannels, 2)
  let peak = 0
  const power: Float64Array[] = []
  for (let c = 0; c < chans; c++) {
    const raw = buffer.getChannelData(c)
    for (let i = 0; i < raw.length; i++) {
      const v = Math.abs(raw[i])
      if (v > peak) peak = v
    }
    const y = filter(filter(raw, shelf), hp)
    // Prefix sums of squares make each 400 ms block O(1).
    const pre = new Float64Array(y.length + 1)
    for (let i = 0; i < y.length; i++) pre[i + 1] = pre[i] + y[i] * y[i]
    power.push(pre)
  }
  const blocks: number[] = []
  for (let s = 0; s + block <= buffer.length; s += hop) {
    let z = 0
    for (const pre of power) z += (pre[s + block] - pre[s]) / block
    blocks.push(z)
  }
  const lk = (z: number) => -0.691 + 10 * Math.log10(z)
  const abs = blocks.filter((z) => lk(z) > -70)
  if (!abs.length) return { lufs: -Infinity, peakDb: 20 * Math.log10(peak || 1e-9) }
  const meanAbs = abs.reduce((a, b) => a + b, 0) / abs.length
  const rel = lk(meanAbs) - 10
  const gated = abs.filter((z) => lk(z) > rel)
  const mean = gated.reduce((a, b) => a + b, 0) / gated.length
  return { lufs: lk(mean), peakDb: 20 * Math.log10(peak || 1e-9) }
}

/** Linear-interpolated read of a rendered channel at another sample rate. */
export function resampleSlice(src: Float32Array, srcRate: number, start: number, frames: number, rate: number) {
  const out = new Float32Array(frames)
  const ratio = srcRate / rate
  for (let i = 0; i < frames; i++) {
    const p = (start + i) * ratio
    const j = Math.floor(p)
    const f = p - j
    const a = src[j] ?? 0
    const b = src[j + 1] ?? a
    out[i] = a + (b - a) * f
  }
  return out
}
