// Spelling and layout for a single treble staff, drawn as plain SVG by
// Staff.tsx (no notation library: the free ones are GPL or heavy).

import { cipherMidi, type Tune } from '@/lib/not-angka'
import { pc } from '@/lib/music'

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const
const NATURAL = [0, 2, 4, 5, 7, 9, 11]

/** Key (pitch class of do) → letter of do and number of sharps (+) or flats (−), choosing the usual spelling. */
const KEY_SPELL: Record<number, { letter: number; sig: number }> = {
  0: { letter: 0, sig: 0 },
  7: { letter: 4, sig: 1 },
  2: { letter: 1, sig: 2 },
  9: { letter: 5, sig: 3 },
  4: { letter: 2, sig: 4 },
  11: { letter: 6, sig: 5 },
  6: { letter: 3, sig: 6 }, // F♯
  5: { letter: 3, sig: -1 },
  10: { letter: 6, sig: -2 },
  3: { letter: 2, sig: -3 },
  8: { letter: 5, sig: -4 },
  1: { letter: 1, sig: -5 },
}

export const SHARP_ORDER = [3, 0, 4, 1, 5, 2, 6] // F C G D A E B
export const FLAT_ORDER = [6, 2, 5, 1, 4, 0, 3] // B E A D G C F

export function keySignature(key: number) {
  return KEY_SPELL[pc(key)]
}

/** Alteration the key signature gives each letter. */
export function sigAlter(key: number): number[] {
  const { sig } = keySignature(key)
  const out = Array(7).fill(0)
  if (sig > 0) SHARP_ORDER.slice(0, sig).forEach((l) => (out[l] = 1))
  if (sig < 0) FLAT_ORDER.slice(0, -sig).forEach((l) => (out[l] = -1))
  return out
}

export interface StaffNote {
  rest: boolean
  /** Diatonic step: letter + 7 × octave (C4 = 28). */
  step: number
  letter: number
  /** Accidental to print: −1 ♭, 0 ♮, 1 ♯, or null for none. */
  shown: number | null
  beats: number
  bar: number
  midi: number | null
  index: number
}

/** The notes of a tune spelled in its key, with accidentals reset at each bar line. */
export function spell(tune: Tune): StaffNote[] {
  const { letter: doLetter } = keySignature(tune.key)
  const sig = sigAlter(tune.key)
  let bar = -1
  let inBar = new Map<number, number>() // step → alteration in effect
  return tune.notes.map((n, index) => {
    if (n.bar !== bar) {
      bar = n.bar
      inBar = new Map()
    }
    const midi = cipherMidi(n, tune.key)
    if (midi === null) return { rest: true, step: 34, letter: 6, shown: null, beats: n.beats, bar: n.bar, midi: null, index }
    const letter = (doLetter + n.degree - 1) % 7
    // The octave from the letter: find the C-based octave in which this letter sits closest to the pitch.
    let octave = Math.floor(midi / 12) - 1
    const alter = (m: number) => {
      let a = m - (NATURAL[letter] + 12 * (octave + 1))
      if (a > 6) {
        octave++
        a -= 12
      } else if (a < -6) {
        octave--
        a += 12
      }
      return a
    }
    const a = alter(midi)
    const step = letter + 7 * octave
    const expected = inBar.get(step) ?? sig[letter]
    const shown = a === expected ? null : a
    inBar.set(step, a)
    return { rest: false, step, letter, shown, beats: n.beats, bar: n.bar, midi, index }
  })
}

export type NoteKind = 'w' | 'h' | 'q' | '8' | '16'

/** Beats → printed value and dot (nearest representable). */
export function noteValue(beats: number): { kind: NoteKind; dot: boolean } {
  const table: [number, NoteKind, boolean][] = [
    [4, 'w', false],
    [3, 'h', true],
    [2, 'h', false],
    [1.5, 'q', true],
    [1, 'q', false],
    [0.75, '8', true],
    [0.5, '8', false],
    [0.25, '16', false],
  ]
  let best = table[0]
  for (const row of table) if (Math.abs(row[0] - beats) < Math.abs(best[0] - beats)) best = row
  return { kind: best[1], dot: best[2] }
}

export const letterName = (letter: number) => LETTERS[letter]
