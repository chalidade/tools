// Standard MIDI files, read and written by hand: notes in beats, one tempo,
// one instrument per channel. That is what the piano roll edits; controllers,
// pitch bend and tempo changes are not kept.

export interface MidiNote {
  /** 0–127, 60 = middle C. */
  pitch: number
  /** Start and length in beats (quarter notes). */
  at: number
  len: number
  /** 0–1. */
  vel: number
  /** Channel 0–15; 9 is drums. */
  ch: number
}

export interface Song {
  bpm: number
  notes: MidiNote[]
  /** General MIDI program per channel, where the file names one. */
  programs: Record<number, number>
}

export const DRUMS = 9

export class NotMidiError extends Error {}

export function parseMidi(data: Uint8Array): Song & { /** The file changes tempo midway; only the first tempo is kept. */ tempoChanges: boolean } {
  const v = new DataView(data.buffer, data.byteOffset, data.byteLength)
  const tag = (o: number) => String.fromCharCode(...data.subarray(o, o + 4))
  if (data.length < 14 || tag(0) !== 'MThd') throw new NotMidiError()
  const division = v.getInt16(12)
  // SMPTE time (negative) counts ticks per second: read as beats at 120 BPM.
  const perBeat = division > 0 ? division : (-(division >> 8) * (division & 255)) / 2
  if (!perBeat) throw new NotMidiError()

  const notes: MidiNote[] = []
  const programs: Record<number, number> = {}
  const tempos: { tick: number; bpm: number }[] = []
  let o = 8 + v.getUint32(4)
  while (o + 8 <= data.length) {
    const id = tag(o)
    const end = Math.min(data.length, o + 8 + v.getUint32(o + 4))
    let p = o + 8
    o = end
    if (id !== 'MTrk') continue
    const varint = () => {
      let n = 0
      for (let i = 0; i < 4 && p < end; i++) {
        const b = data[p++]
        n = (n << 7) | (b & 127)
        if (b < 128) break
      }
      return n
    }
    let tick = 0
    let status = 0
    // Notes of the same key may overlap: the oldest one ends first.
    const open = new Map<number, { tick: number; vel: number }[]>()
    const close = (key: number, at: number) => {
      const start = open.get(key)?.shift()
      if (start) notes.push({ pitch: key & 127, ch: key >> 7, at: start.tick / perBeat, len: Math.max(1, at - start.tick) / perBeat, vel: start.vel / 127 })
    }
    while (p < end) {
      tick += varint()
      if (data[p] >= 128) status = data[p++]
      if (status === 0xff) {
        const type = data[p++]
        const len = varint()
        if (type === 0x51 && len === 3) tempos.push({ tick, bpm: 60e6 / ((data[p] << 16) | (data[p + 1] << 8) | data[p + 2]) })
        p += len
        if (type === 0x2f) break
      } else if (status === 0xf0 || status === 0xf7) {
        p += varint()
      } else if (status >= 0x80) {
        const kind = status >> 4
        const ch = status & 15
        const a = data[p++]
        const b = kind === 0xc || kind === 0xd ? 0 : data[p++]
        const key = (ch << 7) | a
        if (kind === 9 && b > 0) open.set(key, [...(open.get(key) ?? []), { tick, vel: b }])
        else if (kind === 8 || kind === 9) close(key, tick)
        else if (kind === 0xc) programs[ch] ??= a
      } else break // A data byte with no status before it: damaged track.
    }
    for (const [key, list] of open) for (let n = list.length; n > 0; n--) close(key, tick)
  }
  tempos.sort((a, b) => a.tick - b.tick)
  const bpm = tempos[0]?.bpm ?? 120
  notes.sort((a, b) => a.at - b.at || a.pitch - b.pitch)
  return { bpm, notes, programs, tempoChanges: tempos.some((x) => Math.abs(x.bpm - bpm) > 0.01) }
}

const PPQ = 480

export function writeMidi(song: Song): Uint8Array<ArrayBuffer> {
  const varint = (n: number) => {
    const out = [n & 127]
    while ((n >>= 7)) out.unshift((n & 127) | 128)
    return out
  }
  const chunk = (id: string, body: number[]) => {
    const n = body.length
    return [...[...id].map((c) => c.charCodeAt(0)), n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255].concat(body)
  }
  const us = Math.min(0xffffff, Math.round(60e6 / song.bpm))
  const channels = [...new Set(song.notes.map((n) => n.ch))].sort((a, b) => a - b)
  const tracks = [chunk('MTrk', [0, 0xff, 0x51, 3, us >> 16, (us >> 8) & 255, us & 255, 0, 0xff, 0x2f, 0])]
  for (const ch of channels) {
    const events: { tick: number; on: boolean; pitch: number; vel: number }[] = []
    // The same key cannot sound twice on one channel: a note ends where the next one starts.
    const byPitch = new Map<number, MidiNote[]>()
    for (const n of song.notes) if (n.ch === ch) byPitch.set(n.pitch, [...(byPitch.get(n.pitch) ?? []), n])
    for (const [pitch, list] of byPitch) {
      list.sort((a, b) => a.at - b.at)
      list.forEach((n, i) => {
        const on = Math.round(n.at * PPQ)
        const next = list[i + 1] ? Math.round(list[i + 1].at * PPQ) : Infinity
        if (next <= on) return
        const off = Math.min(next, Math.max(on + 1, Math.round((n.at + n.len) * PPQ)))
        events.push({ tick: on, on: true, pitch, vel: Math.max(1, Math.min(127, Math.round(n.vel * 127))) }, { tick: off, on: false, pitch, vel: 0 })
      })
    }
    // Offs before ons at the same tick, or a repeated note would be cut at once.
    events.sort((a, b) => a.tick - b.tick || Number(a.on) - Number(b.on))
    const body: number[] = []
    if (song.programs[ch] !== undefined) body.push(0, 0xc0 | ch, song.programs[ch])
    let last = 0
    for (const e of events) {
      body.push(...varint(e.tick - last), (e.on ? 0x90 : 0x80) | ch, e.pitch, e.vel)
      last = e.tick
    }
    body.push(0, 0xff, 0x2f, 0)
    tracks.push(chunk('MTrk', body))
  }
  const head = chunk('MThd', [0, 1, 0, tracks.length, PPQ >> 8, PPQ & 255])
  return new Uint8Array(head.concat(...tracks))
}
