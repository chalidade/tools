// Notes to sound, for hearing a piano roll and saving it as audio: each pitch
// is a struck-string tone added up from a few decaying partials, rendered once
// and mixed in wherever that note plays.

import { midiToFreq } from '@/lib/music'
import { DRUMS, type Song } from './midi'

export const SOUND_RATE = 44100
const RING = 3.5
const RELEASE = 0.12

function tone(pitch: number) {
  const f = midiToFreq(pitch)
  const out = new Float32Array(Math.round(RING * SOUND_RATE))
  for (let k = 1; k <= 7; k++) {
    if (f * k > SOUND_RATE / 2.2) break
    const amp = [1, 0.5, 0.28, 0.16, 0.09, 0.05, 0.03][k - 1]
    // High notes and high partials die sooner.
    const fade = Math.exp(-(0.9 + 0.45 * k) * (f / 262) ** 0.45 / SOUND_RATE)
    const step = (2 * Math.PI * f * k) / SOUND_RATE
    const c = 2 * Math.cos(step)
    let y1 = Math.sin(-step)
    let y2 = Math.sin(-2 * step)
    let env = amp
    for (let i = 0; i < out.length; i++) {
      const y = c * y1 - y2
      y2 = y1
      y1 = y
      out[i] += y * env
      env *= fade
    }
  }
  // Soft hammer: 3 ms in, and silent by the end of the ring.
  const attack = Math.round(0.003 * SOUND_RATE)
  for (let i = 0; i < attack; i++) out[i] *= i / attack
  const tail = Math.round(0.3 * SOUND_RATE)
  for (let i = 0; i < tail; i++) out[out.length - 1 - i] *= i / tail
  return out
}

const tones = new Map<number, Float32Array>()
export function toneOf(pitch: number) {
  let t = tones.get(pitch)
  if (!t) tones.set(pitch, (t = tone(pitch)))
  return t
}

/** The song as it sounds, mono on both sides. Drum-channel notes have no pitch and are left out. */
export function renderSong(song: Song): AudioBuffer {
  const beat = 60 / song.bpm
  const heard = song.notes.filter((n) => n.ch !== DRUMS)
  const end = song.notes.reduce((m, n) => Math.max(m, (n.at + n.len) * beat), 0)
  const mix = new Float32Array(Math.ceil((end + 0.6) * SOUND_RATE))
  const release = Math.round(RELEASE * SOUND_RATE)
  for (const n of heard) {
    const src = toneOf(n.pitch)
    const from = Math.round(n.at * beat * SOUND_RATE)
    const hold = Math.round(n.len * beat * SOUND_RATE)
    const len = Math.min(src.length, hold + release, mix.length - from)
    const gain = 0.05 + 0.3 * n.vel
    for (let i = 0; i < len; i++) mix[from + i] += src[i] * gain * (i < hold ? 1 : 1 - (i - hold) / release)
  }
  let top = 0
  for (const x of mix) top = Math.max(top, Math.abs(x))
  if (top > 0.95) for (let i = 0; i < mix.length; i++) mix[i] *= 0.95 / top
  const buffer = new AudioBuffer({ length: mix.length, numberOfChannels: 2, sampleRate: SOUND_RATE })
  buffer.copyToChannel(mix, 0)
  buffer.copyToChannel(mix, 1)
  return buffer
}
