// The soundboard's built-in sounds, synthesised offline into AudioBuffers
// (no recordings, so nothing to license). Rendered once per visit.

export type BuiltinId = 'bell' | 'applause' | 'drumroll' | 'correct' | 'wrong' | 'rimshot'

export const BUILTINS: { id: BuiltinId; label: readonly [string, string]; color: string }[] = [
  { id: 'correct', label: ['Benar!', 'Correct!'], color: '#22c55e' },
  { id: 'wrong', label: ['Salah', 'Wrong'], color: '#ef4444' },
  { id: 'applause', label: ['Tepuk tangan', 'Applause'], color: '#facc15' },
  { id: 'drumroll', label: ['Drumroll', 'Drumroll'], color: '#a855f7' },
  { id: 'bell', label: ['Bel', 'Bell'], color: '#38bdf8' },
  { id: 'rimshot', label: ['Ba-dum-tss', 'Ba-dum-tss'], color: '#f97316' },
]

const RATE = 44100

function noise(ctx: OfflineAudioContext, seconds: number) {
  const b = ctx.createBuffer(1, Math.ceil(seconds * RATE), RATE)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return b
}

function env(ctx: OfflineAudioContext, at: number, peak: number, decay: number, attack = 0.003) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(peak, at + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay)
  g.connect(ctx.destination)
  return g
}

function tone(ctx: OfflineAudioContext, at: number, freq: number, peak: number, decay: number, type: OscillatorType = 'sine') {
  const o = ctx.createOscillator()
  o.type = type
  o.frequency.value = freq
  o.connect(env(ctx, at, peak, decay))
  o.start(at)
  o.stop(at + decay + 0.05)
}

function hit(ctx: OfflineAudioContext, at: number, peak: number, decay: number, type: BiquadFilterType, freq: number, q = 1) {
  const s = ctx.createBufferSource()
  s.buffer = noise(ctx, decay + 0.05)
  const f = ctx.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  s.connect(f).connect(env(ctx, at, peak, decay))
  s.start(at)
}

export async function renderBuiltin(id: BuiltinId): Promise<AudioBuffer> {
  const len = { bell: 2.5, applause: 3.2, drumroll: 2.6, correct: 0.9, wrong: 0.9, rimshot: 1.8 }[id]
  const ctx = new OfflineAudioContext(1, Math.ceil(len * RATE), RATE)
  if (id === 'bell') {
    // A struck bell: inharmonic partials (hum, prime, tierce, quint, nominal).
    for (const [r, a, d] of [
      [0.5, 0.25, 2.2],
      [1, 0.4, 1.8],
      [1.19, 0.2, 1.4],
      [1.5, 0.15, 1.2],
      [2, 0.25, 1],
      [2.74, 0.08, 0.6],
    ])
      tone(ctx, 0, 880 * r, a, d)
  } else if (id === 'correct') {
    tone(ctx, 0, 1318.5, 0.35, 0.35, 'triangle')
    tone(ctx, 0.12, 1760, 0.35, 0.6, 'triangle')
  } else if (id === 'wrong') {
    for (const f of [146, 155])
      for (const at of [0, 0.3]) {
        const o = ctx.createOscillator()
        o.type = 'sawtooth'
        o.frequency.value = f
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.2, at)
        g.gain.setValueAtTime(0.2, at + 0.22)
        g.gain.linearRampToValueAtTime(0, at + 0.26)
        o.connect(g).connect(ctx.destination)
        o.start(at)
        o.stop(at + 0.27)
      }
  } else if (id === 'applause') {
    // Many short claps at random, swelling then fading.
    for (let i = 0; i < 260; i++) {
      const at = Math.random() * 2.8
      const shape = Math.sin((Math.min(at, 2.8) / 2.8) * Math.PI) ** 0.6
      hit(ctx, at, 0.25 * shape * (0.4 + Math.random() * 0.6), 0.05 + Math.random() * 0.04, 'bandpass', 900 + Math.random() * 1800, 1.2)
    }
  } else if (id === 'drumroll') {
    // A snare roll getting louder, then a crash.
    for (let at = 0; at < 2; at += 0.045) {
      const v = 0.12 + (at / 2) * 0.35
      hit(ctx, at, v, 0.09, 'highpass', 1800)
      tone(ctx, at, 190, v * 0.3, 0.05, 'triangle')
    }
    hit(ctx, 2.02, 0.6, 0.2, 'highpass', 1500)
    tone(ctx, 2.02, 55, 0.8, 0.4)
    hit(ctx, 2.02, 0.35, 0.55, 'highpass', 5000)
  } else if (id === 'rimshot') {
    tone(ctx, 0, 180, 0.6, 0.2)
    tone(ctx, 0.18, 120, 0.7, 0.25)
    hit(ctx, 0.18, 0.4, 0.15, 'bandpass', 2000)
    hit(ctx, 0.48, 0.3, 1.1, 'highpass', 6000)
    hit(ctx, 0.48, 0.25, 0.12, 'bandpass', 2500)
  }
  return ctx.startRendering()
}
