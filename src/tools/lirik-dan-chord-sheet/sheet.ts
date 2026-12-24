// Lyrics with chords. Two ways of writing are read: ChordPro-style inline
// chords ("[G]Di sini [Em]kita") and a chord line above the lyric line. Both
// become lines of (chord, text) pieces that can be transposed and printed
// with each chord sitting over its syllable.

import { FLATS, SHARPS, pc } from '@/lib/music'

export interface Piece {
  chord: string
  text: string
}
export type Line = { kind: 'lyric'; pieces: Piece[] } | { kind: 'section'; text: string } | { kind: 'blank' }
export interface Song {
  title: string
  artist: string
  key: string
  capo: string
  lines: Line[]
}

const NOTE = /^([A-G])([#b♯♭]?)/
const CHORD = /^[A-G][#b♯♭]?(?:maj|min|m|M|dim|aug|sus|add|°|ø|\+|-)?[\d()+#b♯♭a-z]*(?:\/[A-G][#b♯♭]?)?$/

export const isChord = (s: string) => CHORD.test(s) || s === 'N.C.' || s === '|' || s === '/'

function noteIndex(letter: string, acc: string) {
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[letter as 'C']
  return pc(base + (acc === '#' || acc === '♯' ? 1 : acc === 'b' || acc === '♭' ? -1 : 0))
}
const plain = (s: string) => s.replace('♯', '#').replace('♭', 'b')

/** Moves a chord by `steps` semitones; flats when `flats`, else sharps. */
export function transposeChord(chord: string, steps: number, flats: boolean): string {
  if (!steps) return chord
  const move = (part: string) => {
    const m = NOTE.exec(part)
    if (!m) return part
    const names = flats ? FLATS : SHARPS
    return plain(names[pc(noteIndex(m[1], m[2]) + steps)]) + part.slice(m[0].length)
  }
  const [root, bass] = chord.split('/')
  return bass !== undefined ? `${move(root)}/${move(bass)}` : move(root)
}

const isChordLine = (l: string) => {
  const toks = l.trim().split(/\s+/)
  return toks.length > 0 && toks[0] !== '' && toks.every(isChord)
}

function inline(line: string): Piece[] {
  const out: Piece[] = []
  const re = /\[([^\]]+)\]/g
  let at = 0
  let chord = ''
  for (const m of line.matchAll(re)) {
    const text = line.slice(at, m.index)
    if (text || chord) out.push({ chord, text })
    chord = m[1].trim()
    at = m.index! + m[0].length
  }
  out.push({ chord, text: line.slice(at) })
  return out.filter((p, i) => p.chord || p.text || i === 0)
}

/** A chord line over a lyric line → pieces split at each chord's column. */
function overUnder(chords: string, lyric: string): Piece[] {
  const marks: { col: number; chord: string }[] = []
  for (const m of chords.matchAll(/\S+/g)) marks.push({ col: m.index!, chord: m[0] })
  if (!marks.length) return [{ chord: '', text: lyric }]
  const padded = lyric.padEnd(marks[marks.length - 1].col + 1)
  const out: Piece[] = []
  if (marks[0].col > 0) out.push({ chord: '', text: padded.slice(0, marks[0].col) })
  marks.forEach((m, i) => out.push({ chord: m.chord, text: padded.slice(m.col, i + 1 < marks.length ? marks[i + 1].col : undefined).replace(/\s+$/, i + 1 < marks.length ? ' ' : '') || ' ' }))
  return out
}

export function parse(src: string): Song {
  const song: Song = { title: '', artist: '', key: '', capo: '', lines: [] }
  const rows = src.replace(/\r/g, '').split('\n')
  for (let i = 0; i < rows.length; i++) {
    const raw = rows[i]
    const l = raw.trimEnd()
    const dir = /^\{\s*(\w+)\s*:\s*(.*?)\s*\}$/.exec(l.trim())
    if (dir) {
      const [, k, v] = dir
      const key = k.toLowerCase()
      if (key === 'title' || key === 't') song.title = v
      else if (key === 'artist' || key === 'subtitle' || key === 'st') song.artist = v
      else if (key === 'key') song.key = v
      else if (key === 'capo') song.capo = v
      else if (key === 'c' || key === 'comment' || key === 'section') song.lines.push({ kind: 'section', text: v })
      continue
    }
    if (!l.trim()) {
      song.lines.push({ kind: 'blank' })
      continue
    }
    // "Reff:", "[Verse 1]", "Intro :" style headings (a bracket that is not a chord).
    const head = /^\s*(?:\[([^\]]+)\]|((?:intro|verse|bait|reff?|chorus|bridge|interlude|outro|coda|pre-?chorus|ending)[^:]*):?)\s*$/i.exec(l)
    if (head && !(head[1] && isChord(head[1].trim()))) {
      song.lines.push({ kind: 'section', text: (head[1] ?? head[2]).trim() })
      continue
    }
    if (isChordLine(l)) {
      const next = rows[i + 1]
      if (next !== undefined && next.trim() && !isChordLine(next) && !/\[[^\]]+\]/.test(next)) {
        song.lines.push({ kind: 'lyric', pieces: overUnder(raw, next.trimEnd()) })
        i++
      } else song.lines.push({ kind: 'lyric', pieces: l.trim().split(/\s+/).map((c) => ({ chord: c, text: ' ' })) })
      continue
    }
    song.lines.push({ kind: 'lyric', pieces: inline(l) })
  }
  return song
}

/** Back to ChordPro text, for saving a transposed copy. */
export function toChordPro(s: Song, steps: number, flats: boolean) {
  const out: string[] = []
  if (s.title) out.push(`{title: ${s.title}}`)
  if (s.artist) out.push(`{artist: ${s.artist}}`)
  if (s.key) out.push(`{key: ${transposeChord(s.key, steps, flats)}}`)
  if (s.capo) out.push(`{capo: ${s.capo}}`)
  for (const l of s.lines) {
    if (l.kind === 'blank') out.push('')
    else if (l.kind === 'section') out.push(`{c: ${l.text}}`)
    else out.push(l.pieces.map((p) => (p.chord ? `[${transposeChord(p.chord, steps, flats)}]` : '') + p.text).join('').trimEnd())
  }
  return out.join('\n')
}

/** Distinct chords in order of appearance. */
export const chordsOf = (s: Song) => [...new Set(s.lines.flatMap((l) => (l.kind === 'lyric' ? l.pieces.map((p) => p.chord).filter((c) => c && isChord(c) && c !== '|' && c !== '/') : [])))]
