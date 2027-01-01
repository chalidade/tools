/** Morse code: table, text ⇄ code, and on/off timing, shared by SOS and Kode Morse. */

export interface Step {
  on: boolean
  units: number
}

const TABLE: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
  K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
  U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-',
  '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', _: '..--.-', '"': '.-..-.', $: '...-..-', '@': '.--.-.',
}

const REVERSE: Record<string, string> = Object.fromEntries(Object.entries(TABLE).map(([k, v]) => [v, k]))

export const MORSE_CHARS = Object.keys(TABLE)

/** Letters with accents are sent as their plain letter. */
const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()

/**
 * Text → Morse: letters separated by a space, words by " / ".
 * Characters Morse has no code for are returned in `skipped`.
 */
export function textToMorse(text: string): { code: string; skipped: string[] } {
  const skipped: string[] = []
  const words = plain(text).split(/\s+/).filter(Boolean)
  const code = words
    .map((w) =>
      [...w]
        .map((c) => {
          const m = TABLE[c]
          if (!m && !skipped.includes(c)) skipped.push(c)
          return m
        })
        .filter(Boolean)
        .join(' '),
    )
    .filter(Boolean)
    .join(' / ')
  return { code, skipped }
}

/**
 * Morse → text. Dots can be typed as "." or "·" or "•", dashes as "-", "–", "—" or "_";
 * letters are split by spaces, words by "/" or by two or more spaces. Unknown codes become "?".
 */
export function morseToText(code: string): string {
  const norm = code
    .replace(/[·•]/g, '.')
    .replace(/[–—_−]/g, '-')
    .replace(/[^.\-/\s|]/g, '')
    .replace(/\|/g, '/')
  return norm
    .split(/\s*\/\s*|\s{3,}/)
    .map((w) =>
      w
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((c) => REVERSE[c] ?? '?')
        .join(''),
    )
    .filter(Boolean)
    .join(' ')
}

/** Dot length in ms for a speed in words per minute ("PARIS" standard = 50 units). */
export const unitMs = (wpm: number) => 1200 / Math.max(1, wpm)

/** Alternating on/off steps (in dot units) for Morse code written with ".", "-", " " and "/". */
export function codeToSteps(code: string): Step[] {
  const steps: Step[] = []
  const push = (on: boolean, units: number) => {
    const last = steps[steps.length - 1]
    if (last && last.on === on) last.units += units
    else steps.push({ on, units })
  }
  const words = code.split('/').map((w) => w.trim().split(/\s+/).filter(Boolean)).filter((w) => w.length)
  words.forEach((letters, wi) => {
    if (wi > 0) push(false, 7)
    letters.forEach((letter, li) => {
      if (li > 0) push(false, 3)
      ;[...letter].forEach((sym, si) => {
        if (si > 0) push(false, 1)
        push(true, sym === '.' ? 1 : 3)
      })
    })
  })
  return steps
}

/** One full "SOS" cycle (S O S) followed by a word gap, as alternating on/off steps. */
export function sosSteps(): Step[] {
  const steps = codeToSteps('... --- ...')
  steps.push({ on: false, units: 7 })
  return steps
}

export const totalUnits = (steps: Step[]) => steps.reduce((a, s) => a + s.units, 0)
