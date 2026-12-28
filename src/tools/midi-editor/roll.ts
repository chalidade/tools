// The piano roll's geometry, drawing and sound: everything about it that is not React.

import { midiToFreq, noteName } from '@/lib/music'
import type { MidiNote, Song } from '@/lib/midi'
import { renderSong, toneOf, SOUND_RATE } from '@/lib/midi-sound'
import type { Transport } from '@/components/tool/PlayerBar'
import { StemMixer } from '@/tools/vocal-remover/mixer'

export interface RollNote extends MidiNote {
  id: number
}

export const KEYS_W = 46
export const RULER_H = 22
export const ROW_H = 14
const TOP = 127
export const ROLL_H = RULER_H + 128 * ROW_H
const BAR = 4

export const xOf = (beat: number, zoom: number) => KEYS_W + beat * zoom
export const yOf = (pitch: number) => RULER_H + (TOP - pitch) * ROW_H
export const beatAt = (x: number, zoom: number) => Math.max(0, (x - KEYS_W) / zoom)
export const pitchAt = (y: number) => Math.max(0, Math.min(TOP, TOP - Math.floor((y - RULER_H) / ROW_H)))

export const endOf = (notes: MidiNote[]) => notes.reduce((m, n) => Math.max(m, n.at + n.len), 0)
/** Beats shown: the notes, two empty bars after them, eight bars at least. */
export const rollBeats = (notes: MidiNote[]) => Math.max(8 * BAR, (Math.ceil(endOf(notes) / BAR) + 2) * BAR)

const isBlack = (p: number) => [1, 3, 6, 8, 10].includes(p % 12)

export interface View {
  /** Size of the visible part and where it is scrolled to, in CSS pixels. */
  width: number
  height: number
  left: number
  top: number
  zoom: number
  /** Grid step in beats; 0 = free. */
  snap: number
}

export function drawRoll(ctx: CanvasRenderingContext2D, v: View, notes: RollNote[], selected: Set<number>, dimmed: (n: RollNote) => boolean, head: number, box: Box | null) {
  const css = getComputedStyle(ctx.canvas)
  const color = (name: string) => css.getPropertyValue(name).trim()
  const [bg, fg, muted, border, accent, ink, fill] = ['--background', '--foreground', '--muted-foreground', '--border', '--brand-2', '--brand-ink', '--brand-fill-1'].map(color)
  const { width: w, height: h, left, top, zoom } = v
  ctx.globalAlpha = 1
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // Rows: black keys shaded, a line under every C.
  const first = pitchAt(top + h)
  const last = pitchAt(top + RULER_H)
  ctx.fillStyle = fg
  for (let p = first; p <= last; p++) {
    const y = yOf(p) - top
    if (isBlack(p)) {
      ctx.globalAlpha = 0.05
      ctx.fillRect(KEYS_W, y, w, ROW_H)
    }
    if (p % 12 === 0) {
      ctx.globalAlpha = 0.14
      ctx.fillRect(KEYS_W, y + ROW_H - 1, w, 1)
    }
  }

  // Columns: grid steps, beats, bars; steps closer than 8 px are skipped.
  const step = v.snap && v.snap * zoom >= 8 ? v.snap : zoom >= 8 ? 1 : BAR
  for (let i = Math.floor(beatAt(left + KEYS_W, zoom) / step); ; i++) {
    const beat = i * step
    const x = Math.round(xOf(beat, zoom) - left)
    if (x > w) break
    const near = (n: number) => Math.abs(beat / n - Math.round(beat / n)) < 1e-6
    ctx.globalAlpha = near(BAR) ? 0.28 : near(1) ? 0.13 : 0.05
    ctx.fillRect(x, RULER_H, 1, h)
  }

  // Notes: louder is more solid.
  for (const n of notes) {
    const x = xOf(n.at, zoom) - left
    const y = yOf(n.pitch) - top
    const nw = Math.max(3, n.len * zoom - 1)
    if (x > w || x + nw < KEYS_W || y > h || y < -ROW_H) continue
    const off = dimmed(n)
    const on = selected.has(n.id)
    ctx.globalAlpha = off ? 0.3 : on ? 1 : 0.4 + 0.6 * n.vel
    ctx.fillStyle = off ? muted : on ? fg : accent
    ctx.beginPath()
    ctx.roundRect(x, y + 1, nw, ROW_H - 2, 3)
    ctx.fill()
  }

  if (box) {
    ctx.globalAlpha = 0.15
    ctx.fillStyle = accent
    const r = rectOf(box)
    ctx.fillRect(r.x - left, r.y - top, r.w, r.h)
    ctx.globalAlpha = 1
    ctx.strokeStyle = accent
    ctx.strokeRect(r.x - left + 0.5, r.y - top + 0.5, r.w, r.h)
  }

  // Ruler with bar numbers.
  ctx.globalAlpha = 1
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, RULER_H)
  ctx.font = `10px ${css.getPropertyValue('--font-mono') || 'monospace'}`
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.fillStyle = muted
  const every = Math.max(1, 2 ** Math.ceil(Math.log2(34 / (BAR * zoom))))
  for (let bar = Math.floor(beatAt(left + KEYS_W, zoom) / BAR / every) * every; xOf(bar * BAR, zoom) - left < w; bar += every)
    ctx.fillText(String(bar + 1), xOf(bar * BAR, zoom) - left + 4, RULER_H / 2)

  // Play head.
  const hx = xOf(head, zoom) - left
  if (hx >= KEYS_W) {
    ctx.fillStyle = accent
    ctx.fillRect(hx - 1, 0, 2, h)
    ctx.beginPath()
    ctx.moveTo(hx - 5, 0)
    ctx.lineTo(hx + 5, 0)
    ctx.lineTo(hx, 8)
    ctx.fill()
  }

  // Keyboard, always at the left edge.
  for (let p = first; p <= last; p++) {
    const y = yOf(p) - top
    const sounding = head > 0 && notes.some((n) => n.pitch === p && n.at <= head && n.at + n.len > head)
    ctx.fillStyle = sounding ? fill : isBlack(p) ? '#1b1b1d' : '#f4f4f5'
    ctx.fillRect(0, y, KEYS_W - 1, ROW_H)
    ctx.fillStyle = '#00000026'
    ctx.fillRect(0, y + ROW_H - 1, KEYS_W - 1, 1)
    if (p % 12 === 0) {
      ctx.fillStyle = ink
      ctx.fillText(noteName(p), 5, y + ROW_H / 2 + 1)
    }
  }
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, KEYS_W, RULER_H)
  ctx.fillStyle = border
  ctx.fillRect(KEYS_W - 1, 0, 1, h)
  ctx.fillRect(0, RULER_H - 1, w, 1)
}

/** A rubber-band selection, in roll coordinates. */
export interface Box {
  x0: number
  y0: number
  x1: number
  y1: number
}
const rectOf = (b: Box) => ({ x: Math.min(b.x0, b.x1), y: Math.min(b.y0, b.y1), w: Math.abs(b.x1 - b.x0), h: Math.abs(b.y1 - b.y0) })
export function inBox(b: Box, n: MidiNote, zoom: number) {
  const r = rectOf(b)
  const x = xOf(n.at, zoom)
  const y = yOf(n.pitch)
  return x < r.x + r.w && x + n.len * zoom > r.x && y < r.y + r.h && y + ROW_H > r.y
}

/** Plays whatever the song is right now: rendered when play is pressed, and again after an edit. */
export class RollPlayer implements Transport {
  private song: Song
  private mixer: StemMixer | null = null
  private at = 0
  private running = false
  private stale = true
  private timer = 0
  private ctx: AudioContext | null = null

  constructor(song: Song) {
    this.song = song
  }

  get duration() {
    return (endOf(this.song.notes) * 60) / this.song.bpm + 0.6
  }
  get time() {
    return this.running && this.mixer ? this.mixer.time : this.at
  }
  async play() {
    this.running = true
    if (this.stale || !this.mixer) {
      this.mixer?.dispose()
      this.mixer = new StemMixer([{ id: 'notes', buffer: renderSong(this.song) }])
      this.stale = false
    }
    this.mixer.seek(this.at >= this.duration - 0.05 ? 0 : this.at)
    await this.mixer.play()
  }
  pause() {
    this.at = this.time
    this.running = false
    clearTimeout(this.timer)
    this.mixer?.pause()
  }
  seek(to: number) {
    this.at = Math.max(0, Math.min(this.duration, to))
    this.mixer?.seek(this.at)
  }
  /** Keeps the beat it is at when the tempo changes. */
  update(song: Song) {
    if (song === this.song) return
    this.at = this.time
    const ratio = this.song.bpm / song.bpm
    this.at *= ratio
    this.song = song
    this.stale = true
    if (!this.running) return
    // Wait for the edits to settle, then carry on from the same place.
    clearTimeout(this.timer)
    this.mixer?.pause()
    this.timer = window.setTimeout(() => this.running && void this.play(), 150)
  }
  /** One short note, to hear a key. */
  audition(pitch: number) {
    const ctx = (this.ctx ??= new AudioContext())
    void ctx.resume()
    const src = ctx.createBufferSource()
    const data = toneOf(pitch).subarray(0, Math.round(0.5 * SOUND_RATE)) as Float32Array<ArrayBuffer>
    src.buffer = new AudioBuffer({ length: data.length, sampleRate: SOUND_RATE, numberOfChannels: 1 })
    src.buffer.copyToChannel(data, 0)
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(midiToFreq(pitch) < 120 ? 0.4 : 0.25, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.48)
    src.connect(gain).connect(ctx.destination)
    src.start()
  }
  dispose() {
    this.pause()
    this.mixer?.dispose()
    this.mixer = null
    void this.ctx?.close()
    this.ctx = null
  }
}
