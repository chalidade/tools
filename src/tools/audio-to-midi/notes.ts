// Basic Pitch (Spotify, Apache-2.0): the windowing around its model and the
// step from its activations to notes, ported from basic_pitch 0.4.0
// (inference.py, note_creation.py). No DOM here, so it also runs in Node for
// checking against the Python original.

export const RATE = 22050
const HOP = 256
/** The model's window: two seconds less one hop. */
export const WINDOW = RATE * 2 - HOP
const FRAMES = 172
const KEYS = 88
const LOWEST = 21
/** Frames shared by neighbouring windows; half is thrown away on each side. */
const OVERLAP = 30
const STEP = WINDOW - OVERLAP * HOP
const KEPT = FRAMES - OVERLAP

export interface Activations {
  frames: number
  /** frames × 88, how strongly each key sounds and starts. */
  note: Float32Array
  onset: Float32Array
}

/** One window [WINDOW samples] → note and onset activations [172 × 88]. */
export type RunModel = (audio: Float32Array) => Promise<{ note: Float32Array; onset: Float32Array }>

export async function listen(audio: Float32Array, run: RunModel, onProgress?: (p: number) => void): Promise<Activations> {
  const lead = (OVERLAP / 2) * HOP
  const windows = Math.ceil((audio.length + lead) / STEP)
  const frames = Math.min(windows * KEPT, Math.floor((audio.length * Math.floor(RATE / HOP)) / RATE))
  const note = new Float32Array(frames * KEYS)
  const onset = new Float32Array(frames * KEYS)
  const win = new Float32Array(WINDOW)
  for (let w = 0; w < windows; w++) {
    win.fill(0)
    const from = w * STEP - lead
    const a = Math.max(0, from)
    win.set(audio.subarray(a, Math.min(audio.length, from + WINDOW)), a - from)
    const out = await run(win)
    const at = w * KEPT * KEYS
    const size = Math.min(KEPT * KEYS, note.length - at)
    if (size > 0) {
      const skip = (OVERLAP / 2) * KEYS
      note.set(out.note.subarray(skip, skip + size), at)
      onset.set(out.onset.subarray(skip, skip + size), at)
    }
    onProgress?.((w + 1) / windows)
  }
  return { frames, note, onset }
}

export interface Found {
  pitch: number
  /** Seconds. */
  start: number
  end: number
  /** 0–1. */
  vel: number
}

export interface Settings {
  /** 0–1: how sure a note's start (onset) and its sounding on (frame) must be. */
  onset: number
  frame: number
  /** Shortest note, in frames of 11.6 ms. */
  minFrames: number
  /** MIDI range kept. */
  low: number
  high: number
}

/** Frames below the threshold before a note counts as over. */
const PATIENCE = 11

/** Frame → seconds. Windows lose a little time each, which the original corrects with this offset. */
function seconds(frame: number) {
  const offset = (HOP / RATE) * (FRAMES - WINDOW / HOP) + 0.0018
  return Math.max(0, (frame * HOP) / RATE - offset * Math.floor(frame / FRAMES))
}

export function findNotes({ frames: n, note, onset }: Activations, s: Settings): Found[] {
  if (n < 3) return []
  const keep = (k: number) => k + LOWEST >= s.low && k + LOWEST <= s.high
  const frame = new Float32Array(note.length)
  const start = new Float32Array(note.length)
  for (let i = 0; i < note.length; i++)
    if (keep(i % KEYS)) {
      frame[i] = note[i]
      start[i] = onset[i]
    }

  // Onsets the model missed: a sudden rise of a key over the last two frames.
  const rise = new Float32Array(note.length)
  let topRise = 0
  let topStart = 0
  for (let i = 0; i < note.length; i++) {
    topStart = Math.max(topStart, start[i])
    if (i < 2 * KEYS) continue
    rise[i] = Math.max(0, Math.min(frame[i] - frame[i - KEYS], frame[i] - frame[i - 2 * KEYS]))
    topRise = Math.max(topRise, rise[i])
  }
  if (topRise > 0) for (let i = 0; i < rise.length; i++) start[i] = Math.max(start[i], (topStart * rise[i]) / topRise)

  const left = frame.slice()
  const out: Found[] = []
  const add = (a: number, b: number, k: number) => {
    let sum = 0
    for (let i = a; i < b; i++) sum += frame[i * KEYS + k]
    out.push({ pitch: k + LOWEST, start: seconds(a), end: seconds(b), vel: Math.min(1, sum / (b - a)) })
  }
  const clear = (i: number, k: number) => {
    left[i * KEYS + k] = 0
    if (k < KEYS - 1) left[i * KEYS + k + 1] = 0
    if (k > 0) left[i * KEYS + k - 1] = 0
  }

  // From the last onset back, follow each note until it has been quiet for a while.
  for (let f = n - 2; f > 0; f--)
    for (let k = KEYS - 1; k >= 0; k--) {
      const v = start[f * KEYS + k]
      if (v < s.onset || v <= start[(f - 1) * KEYS + k] || v <= start[(f + 1) * KEYS + k]) continue
      let i = f + 1
      let quiet = 0
      while (i < n - 1 && quiet < PATIENCE) {
        quiet = left[i * KEYS + k] < s.frame ? quiet + 1 : 0
        i++
      }
      i -= quiet
      if (i - f <= s.minFrames) continue
      for (let j = f; j < i; j++) clear(j, k)
      add(f, i, k)
    }

  // What still sounds without a clear start, strongest first. Values only ever
  // drop to zero, so one sorted list visits them in the original's order.
  const rest: number[] = []
  for (let i = 0; i < left.length; i++) if (left[i] > s.frame) rest.push(i)
  rest.sort((a, b) => left[b] - left[a] || a - b)
  for (const at of rest) {
    if (left[at] <= s.frame) continue
    const mid = Math.floor(at / KEYS)
    const k = at % KEYS
    left[at] = 0
    let i = mid + 1
    let quiet = 0
    while (i < n - 1 && quiet < PATIENCE) {
      quiet = left[i * KEYS + k] < s.frame ? quiet + 1 : 0
      clear(i, k)
      i++
    }
    const end = i - 1 - quiet
    i = mid - 1
    quiet = 0
    while (i > 0 && quiet < PATIENCE) {
      quiet = left[i * KEYS + k] < s.frame ? quiet + 1 : 0
      clear(i, k)
      i--
    }
    const begin = i + 1 + quiet
    if (end - begin > s.minFrames) add(begin, end, k)
  }
  return out.sort((a, b) => a.start - b.start || a.pitch - b.pitch)
}
