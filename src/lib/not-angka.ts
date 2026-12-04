// Indonesian numbered notation ("not angka", cipher notation), typed in plain
// text, shared by the notation, practice and instrument tools.
//
//   do=G 3/4          header: key of "1" and the time signature (optional)
//   1 2 3 | 5 - -     a digit is one beat; each "-" adds a beat; "|" a bar line
//   1' 7, 0           ' = octave up (dot above), , = octave down, 0 = rest
//   4# 7b             # (or /) sharp, b (or \) flat
//   1_ 2_ 3__ 4__     _ halves the value (one underline), __ quarters it
//   5. 6_             . after a note adds half its value (dotted)
// Combining dots typed with a keyboard that has them (1̇ 5̣) work too.

export const SCALE = [0, 2, 4, 5, 7, 9, 11] as const

export interface Cipher {
  /** 1–7, or 0 for a rest. */
  degree: number
  /** Octave dots: +1 per dot above, −1 per dot below. */
  octave: number
  /** −1 flat, 0, +1 sharp. */
  accidental: number
  /** Length in beats (quarter notes when the meter is n/4). */
  beats: number
  /** 0-based bar number. */
  bar: number
}

export interface Tune {
  /** Pitch class of "1". */
  key: number
  meter: [number, number]
  notes: Cipher[]
  /** Text that could not be read, for a gentle warning. */
  unknown: string[]
}

const KEYS: Record<string, number> = { C: 0, 'C#': 1, DB: 1, D: 2, 'D#': 3, EB: 3, E: 4, F: 5, 'F#': 6, GB: 6, G: 7, 'G#': 8, AB: 8, A: 9, 'A#': 10, BB: 10, B: 11 }

export function parseKey(s: string): number | null {
  const k = KEYS[s.trim().toUpperCase().replace('♯', '#').replace('♭', 'B')]
  return k ?? null
}

export function parseNotAngka(text: string, fallbackKey = 0): Tune {
  let key = fallbackKey
  let meter: [number, number] = [4, 4]
  const notes: Cipher[] = []
  const unknown: string[] = []
  let bar = 0
  const body = text
    .replace(/(?:do|1)\s*=\s*([A-Ga-g][#b♯♭]?)/g, (_, k: string) => {
      const p = parseKey(k)
      if (p !== null) key = p
      return ' '
    })
    .replace(/(?<!\S)(\d{1,2})\/(2|4|8)(?!\S)/g, (_m, a: string, b: string) => {
      // "3/4" written as a header; a lone "4/" (sharp) has no denominator.
      meter = [Number(a), Number(b)]
      return ' '
    })
  for (const raw of body.split(/\s+/)) {
    if (!raw) continue
    if (/^\|+$/.test(raw)) {
      bar++
      continue
    }
    if (/^-+$/.test(raw)) {
      const last = notes[notes.length - 1]
      if (last) last.beats += raw.length
      continue
    }
    // Several glued tokens like "1_2_" are split on each digit.
    const parts = raw.match(/[0-7][̣̇'’,#/b\\_.]*|\|/g)
    if (!parts || parts.join('') !== raw.replace(/-+$/, '')) {
      unknown.push(raw)
      continue
    }
    for (const p of parts) {
      if (p === '|') {
        bar++
        continue
      }
      const degree = Number(p[0])
      let octave = 0
      let accidental = 0
      let beats = 1
      let dotted = false
      for (const c of p.slice(1)) {
        if (c === "'" || c === '’' || c === '̇') octave++
        else if (c === ',' || c === '̣') octave--
        else if (c === '#' || c === '/') accidental = 1
        else if (c === 'b' || c === '\\') accidental = -1
        else if (c === '_') beats /= 2
        else if (c === '.') dotted = true
      }
      if (dotted) beats *= 1.5
      notes.push({ degree, octave, accidental, beats, bar })
    }
    const dashes = /-+$/.exec(raw)
    if (dashes && notes.length) notes[notes.length - 1].beats += dashes[0].length
  }
  return { key, meter, notes, unknown }
}

/** MIDI note of a cipher in a key ("1" sits between C4 and B4); null for a rest. */
export function cipherMidi(n: Pick<Cipher, 'degree' | 'octave' | 'accidental'>, key: number): number | null {
  if (n.degree === 0) return null
  return 60 + key + SCALE[n.degree - 1] + n.accidental + 12 * n.octave
}

/** The cipher for a MIDI note in a key; out-of-scale notes are spelled sharp. */
export function midiCipher(midi: number, key: number): Omit<Cipher, 'beats' | 'bar'> {
  const rel = midi - 60 - key
  const octave = Math.floor(rel / 12)
  const within = rel - octave * 12
  const exact = SCALE.indexOf(within as (typeof SCALE)[number])
  if (exact >= 0) return { degree: exact + 1, octave, accidental: 0 }
  return { degree: SCALE.indexOf((within - 1) as (typeof SCALE)[number]) + 1, octave, accidental: 1 }
}

/** Back to the typed form: "5'", "4#", "1_". */
export function cipherText(n: Omit<Cipher, 'bar'>) {
  let s = String(n.degree)
  if (n.accidental > 0) s += '#'
  if (n.accidental < 0) s += 'b'
  s += n.octave > 0 ? "'".repeat(n.octave) : ','.repeat(-n.octave)
  let b = n.beats
  let tail = ''
  if (b >= 1) {
    const whole = Math.floor(b)
    tail = ' -'.repeat(whole - 1)
    b -= whole
    if (b === 0.5) s += '.'
    return s + tail
  }
  // Below a beat: underlines, plus a dot for 3/4 or 3/8.
  let unders = 0
  let v = b
  if (Math.abs(v - 0.75) < 1e-6 || Math.abs(v - 0.375) < 1e-6) {
    v /= 1.5
    tail = '.'
  }
  while (v < 1 - 1e-6 && unders < 3) {
    v *= 2
    unders++
  }
  return s + '_'.repeat(unders) + tail
}

/** A tune as timed notes at a tempo. */
export function tuneEvents(tune: Tune, bpm: number) {
  const beat = 60 / bpm
  let t = 0
  return tune.notes.map((n, i) => {
    const e = { index: i, t, d: n.beats * beat, midi: cipherMidi(n, tune.key) }
    t += n.beats * beat
    return e
  })
}

/** "1" … "7" with octave dots drawn as separate marks, for on-screen labels. */
export function degreeLabel(degree: number, octave: number) {
  return { text: String(degree), above: Math.max(0, octave), below: Math.max(0, -octave) }
}
