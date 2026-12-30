import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { CopyPlus, Download, Eraser, Hand, Magnet, Minus, Pencil, Plus, Redo2, Trash2, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { IconButton } from '@/components/tool/IconButton'
import { PlayerBar, useTransport } from '@/components/tool/PlayerBar'
import { Slider } from '@/components/tool/Slider'
import { encodeStereo } from '@/lib/audio-tap'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { DRUMS, writeMidi, type Song } from '@/lib/midi'
import { renderSong } from '@/lib/midi-sound'
import { cn } from '@/lib/utils'
import { beatAt, drawRoll, inBox, KEYS_W, pitchAt, ROLL_H, RollPlayer, rollBeats, RULER_H, xOf, yOf, type Box, type RollNote } from './roll'

type Mode = 'edit' | 'erase' | 'scroll'
interface Doc {
  bpm: number
  notes: RollNote[]
}

const SNAPS: [string, number][] = [
  ['1/4', 1],
  ['1/8', 1 / 2],
  ['1/8T', 1 / 3],
  ['1/16', 1 / 4],
  ['1/16T', 1 / 6],
  ['1/32', 1 / 8],
]
const EDGE = 8
let nextId = 1

const pill = 'h-9 rounded-xl border bg-background px-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

type Drag =
  | { kind: 'move'; beat: number; pitch: number; from: RollNote[]; grabbed: RollNote; moved: boolean }
  | { kind: 'size'; from: RollNote[]; grabbed: RollNote; ids: Set<number> }
  | { kind: 'box'; box: Box; before: Set<number> }
  | { kind: 'erase'; from: RollNote[] }

/** A piano roll with playback and saving. Mount it with a new `key` for another song. */
export function MidiPane({ initial, name, extra }: { initial: Song; name: string; extra?: ReactNode }) {
  const t = useT()
  const [doc, setDoc] = useState<Doc>(() => ({ bpm: Math.round(initial.bpm * 100) / 100, notes: initial.notes.map((n) => ({ ...n, id: nextId++ })) }))
  const [past, setPast] = useState<Doc[]>([])
  const [future, setFuture] = useState<Doc[]>([])
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [mode, setMode] = useState<Mode>(() => (matchMedia('(pointer: coarse)').matches ? 'scroll' : 'edit'))
  const [snap, setSnap] = useState(1 / 4)
  const [zoom, setZoom] = useState(48)
  const [channel, setChannel] = useState<number | null>(null)
  const [bpmText, setBpmText] = useState(String(doc.bpm))
  const [box, setBox] = useState<Box | null>(null)
  const [view, setView] = useState({ width: 0, height: 0, left: 0, top: 0 })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const drag = useRef<Drag | null>(null)
  const lastLen = useRef(1)
  const scroller = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  const song = useMemo<Song>(() => ({ bpm: doc.bpm, notes: doc.notes, programs: initial.programs }), [doc, initial])
  const [player] = useState(() => new RollPlayer(song))
  const { playing, time, toggle, seek } = useTransport(player)
  useEffect(() => player.update(song), [player, song])
  const head = (time * doc.bpm) / 60

  const channels = useMemo(() => [...new Set(initial.notes.map((n) => n.ch))].sort((a, b) => a - b), [initial])
  const newChannel = channel ?? channels.find((c) => c !== DRUMS) ?? 0
  const editable = (n: RollNote) => channel === null || n.ch === channel
  const beats = rollBeats(doc.notes)

  /* ---- Changes and undo ---- */
  function commit(next: Doc, before = doc) {
    setPast((p) => [...p.slice(-99), before])
    setFuture([])
    setDoc(next)
    if (next.bpm !== before.bpm) setBpmText(String(next.bpm))
  }
  function remember() {
    setPast((p) => (p.at(-1) === doc ? p : [...p.slice(-99), doc]))
    setFuture([])
  }
  function step(from: Doc[], setFrom: typeof setPast, setTo: typeof setPast) {
    const to = from.at(-1)
    if (!to) return
    setFrom(from.slice(0, -1))
    setTo((x) => [...x, doc])
    setDoc(to)
    setBpmText(String(to.bpm))
    setSelected(new Set())
  }
  const undo = () => step(past, setPast, setFuture)
  const redo = () => step(future, setFuture, setPast)

  /** The selection, or everything editable when nothing is selected. */
  const targets = () => new Set(doc.notes.filter((n) => (selected.size ? selected.has(n.id) : editable(n))).map((n) => n.id))
  function change(edit: (n: RollNote) => RollNote) {
    const ids = targets()
    if (ids.size) commit({ ...doc, notes: doc.notes.map((n) => (ids.has(n.id) ? edit(n) : n)) })
  }
  const grid = snap || 1 / 4
  const quantize = () => change((n) => ({ ...n, at: Math.round(n.at / grid) * grid, len: Math.max(grid, Math.round(n.len / grid) * grid) }))
  const transpose = (by: number) => change((n) => ({ ...n, pitch: Math.max(0, Math.min(127, n.pitch + by)) }))
  const remove = () => {
    if (!selected.size) return
    commit({ ...doc, notes: doc.notes.filter((n) => !selected.has(n.id)) })
    setSelected(new Set())
  }
  function duplicate() {
    const picked = doc.notes.filter((n) => selected.has(n.id))
    if (!picked.length) return
    const from = Math.min(...picked.map((n) => n.at))
    const to = Math.max(...picked.map((n) => n.at + n.len))
    // Whole beats apart, so the copy stays in time.
    const by = Math.max(1, Math.ceil(to - Math.floor(from) - 1e-6))
    const copies = picked.map((n) => ({ ...n, at: n.at + by, id: nextId++ }))
    commit({ ...doc, notes: [...doc.notes, ...copies] })
    setSelected(new Set(copies.map((n) => n.id)))
  }

  /* ---- View ---- */
  useLayoutEffect(() => {
    const el = scroller.current!
    // Open on the notes: the middle of their range in the middle of the view.
    const pitches = initial.notes.map((n) => n.pitch)
    const middle = pitches.length ? (Math.min(...pitches.slice(0, 5000)) + Math.max(...pitches.slice(0, 5000))) / 2 : 64
    el.scrollTop = yOf(middle) - el.clientHeight / 2
    const read = () => setView({ width: el.clientWidth, height: el.clientHeight, left: el.scrollLeft, top: el.scrollTop })
    read()
    const watch = new ResizeObserver(read)
    watch.observe(el)
    el.addEventListener('scroll', read, { passive: true })
    return () => {
      watch.disconnect()
      el.removeEventListener('scroll', read)
    }
  }, [initial])

  useEffect(() => {
    if (!playing) return
    // Turn the page when the play head leaves it.
    const el = scroller.current!
    const x = xOf(head, zoom) - el.scrollLeft
    if (x > el.clientWidth - 20 || x < KEYS_W) el.scrollLeft = xOf(head, zoom) - KEYS_W - 20
  }, [playing, head, zoom])

  useLayoutEffect(() => {
    const el = canvas.current!
    if (!view.width) return
    const dpr = window.devicePixelRatio || 1
    const w = Math.round(view.width * dpr)
    const h = Math.round(view.height * dpr)
    if (el.width !== w || el.height !== h) {
      el.width = w
      el.height = h
    }
    const ctx = el.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const off = (n: RollNote) => channel !== null && n.ch !== channel
    const paint = () => drawRoll(ctx, { ...view, zoom, snap }, doc.notes, selected, off, head, box)
    paint()
    // The canvas does not follow the theme by itself.
    const watch = new MutationObserver(paint)
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => watch.disconnect()
  }, [view, zoom, snap, doc, selected, channel, head, box])

  function zoomBy(factor: number) {
    const el = scroller.current!
    const left = beatAt(el.scrollLeft + KEYS_W, zoom)
    const next = Math.max(8, Math.min(240, Math.round(zoom * factor)))
    setZoom(next)
    requestAnimationFrame(() => (el.scrollLeft = left * next))
  }

  /* ---- Pointer ---- */
  const floor = (beat: number) => (snap ? Math.floor(beat / snap + 1e-6) * snap : beat)
  const near = (beat: number) => (snap ? Math.round(beat / snap) * snap : beat)
  function point(e: PointerEvent) {
    const r = canvas.current!.getBoundingClientRect()
    const vx = e.clientX - r.left
    const vy = e.clientY - r.top
    return { vx, vy, x: vx + view.left, y: vy + view.top }
  }
  function hit(x: number, y: number) {
    const beat = beatAt(x, zoom)
    const pitch = pitchAt(y)
    // Drawn last = on top. A few pixels of slack make short notes reachable.
    return doc.notes.filter((n) => n.pitch === pitch && editable(n) && beat >= n.at && beat <= n.at + Math.max(n.len, 6 / zoom)).at(-1)
  }

  function down(e: PointerEvent<HTMLCanvasElement>) {
    const { vx, vy, x, y } = point(e)
    if (e.button !== 0) return
    if (vx < KEYS_W) return player.audition(pitchAt(y))
    if (vy < RULER_H) return seek((beatAt(x, zoom) * 60) / doc.bpm)
    if (mode === 'scroll') return
    e.currentTarget.setPointerCapture(e.pointerId)
    const note = hit(x, y)
    if (mode === 'erase') {
      drag.current = { kind: 'erase', from: doc.notes }
      if (note) setDoc({ ...doc, notes: doc.notes.filter((n) => n !== note) })
      return
    }
    if (note) {
      if (e.shiftKey) {
        const next = new Set(selected)
        if (!next.delete(note.id)) next.add(note.id)
        return setSelected(next)
      }
      const ids = selected.has(note.id) ? selected : new Set([note.id])
      setSelected(ids)
      player.audition(note.pitch)
      const right = xOf(note.at + note.len, zoom)
      const edge = Math.min(EDGE, (note.len * zoom) / 3)
      drag.current =
        x > right - edge
          ? { kind: 'size', from: doc.notes, grabbed: note, ids }
          : { kind: 'move', beat: beatAt(x, zoom), pitch: note.pitch, from: doc.notes, grabbed: note, moved: false }
      return
    }
    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      drag.current = { kind: 'box', box: { x0: x, y0: y, x1: x, y1: y }, before: e.shiftKey ? selected : new Set() }
      return
    }
    // Empty space: a new note, whose end follows the pointer.
    const pitch = pitchAt(y)
    const fresh: RollNote = { id: nextId++, pitch, at: floor(beatAt(x, zoom)), len: lastLen.current, vel: 0.8, ch: newChannel }
    player.audition(pitch)
    setSelected(new Set([fresh.id]))
    drag.current = { kind: 'size', from: doc.notes, grabbed: fresh, ids: new Set([fresh.id]) }
    setDoc({ ...doc, notes: [...doc.notes, fresh] })
  }

  function move(e: PointerEvent<HTMLCanvasElement>) {
    const { vx, vy, x, y } = point(e)
    const d = drag.current
    if (!d) {
      const note = mode === 'edit' && vx > KEYS_W && vy > RULER_H ? hit(x, y) : undefined
      const atEdge = note && x > xOf(note.at + note.len, zoom) - Math.min(EDGE, (note.len * zoom) / 3)
      e.currentTarget.style.cursor = vx < KEYS_W || vy < RULER_H ? 'pointer' : note ? (atEdge ? 'ew-resize' : 'grab') : mode === 'edit' ? 'crosshair' : ''
      return
    }
    if (d.kind === 'erase') {
      const note = hit(x, y)
      if (note) setDoc({ ...doc, notes: doc.notes.filter((n) => n !== note) })
    } else if (d.kind === 'box') {
      d.box = { ...d.box, x1: x, y1: y }
      setBox(d.box)
      setSelected(new Set([...d.before, ...doc.notes.filter((n) => editable(n) && inBox(d.box, n, zoom)).map((n) => n.id)]))
    } else if (d.kind === 'size') {
      const beat = beatAt(x, zoom)
      const { grabbed } = d
      const end = Math.max(near(beat), grabbed.at + (snap || 0.05))
      // A click that barely moves keeps the usual length.
      if (Math.abs(beat - (grabbed.at + grabbed.len)) * zoom < 3) return
      if (!d.from.includes(grabbed) && beat < grabbed.at + (snap || 0.05)) return
      const by = end - (grabbed.at + grabbed.len)
      setDoc({ ...doc, notes: doc.notes.map((n) => {
        if (!d.ids.has(n.id)) return n
        const was = n.id === grabbed.id ? grabbed : d.from.find((o) => o.id === n.id)!
        return { ...n, len: Math.max(snap || 0.05, was.len + by) }
      }) })
    } else {
      const moved = d.from.filter((n) => selected.has(n.id))
      const at = near(d.grabbed.at + beatAt(x, zoom) - d.beat)
      const byBeat = Math.max(at - d.grabbed.at, -Math.min(...moved.map((n) => n.at)))
      const byPitch = Math.max(-Math.min(...moved.map((n) => n.pitch)), Math.min(127 - Math.max(...moved.map((n) => n.pitch)), pitchAt(y) - d.grabbed.pitch))
      if (!d.moved && Math.abs(beatAt(x, zoom) - d.beat) * zoom < 4 && !byPitch) return
      d.moved = true
      if (d.grabbed.pitch + byPitch !== d.pitch) player.audition((d.pitch = d.grabbed.pitch + byPitch))
      setDoc({ ...doc, notes: d.from.map((n) => (selected.has(n.id) ? { ...n, at: n.at + byBeat, pitch: n.pitch + byPitch } : n)) })
    }
  }

  function up() {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (d.kind === 'box') return setBox(null)
    if (d.kind === 'size') lastLen.current = doc.notes.find((n) => n.id === d.grabbed.id)?.len ?? lastLen.current
    if (doc.notes !== d.from) commit(doc, { ...doc, notes: d.from })
  }

  function key(e: KeyboardEvent) {
    if ((e.target as HTMLElement).closest('input, select')) return
    const mod = e.ctrlKey || e.metaKey
    const k = e.key.toLowerCase()
    const nudge = snap || 1 / 16
    let done = true
    if (mod && k === 'z') (e.shiftKey ? redo : undo)()
    else if (mod && k === 'y') redo()
    else if (mod && k === 'a') setSelected(new Set(doc.notes.filter(editable).map((n) => n.id)))
    else if (mod && k === 'd') duplicate()
    else if (mod) done = false
    else if (k === 'delete' || k === 'backspace') remove()
    else if (k === 'escape' && selected.size) setSelected(new Set())
    else if (k === ' ' && !(e.target as HTMLElement).closest('button')) toggle()
    else if (selected.size && k === 'arrowup') transpose(e.shiftKey ? 12 : 1)
    else if (selected.size && k === 'arrowdown') transpose(e.shiftKey ? -12 : -1)
    else if (selected.size && k === 'arrowright') change((n) => ({ ...n, at: n.at + nudge }))
    else if (selected.size && k === 'arrowleft') {
      const first = Math.min(...doc.notes.filter((n) => selected.has(n.id)).map((n) => n.at))
      change((n) => ({ ...n, at: n.at - Math.min(nudge, first) }))
    } else done = false
    if (done) e.preventDefault()
  }

  /* ---- Tempo, loudness, saving ---- */
  function commitBpm() {
    const v = Number(bpmText.replace(',', '.'))
    if (!Number.isFinite(v) || v < 20 || v > 400) return setBpmText(String(doc.bpm))
    if (v !== doc.bpm) commit({ ...doc, bpm: v })
  }
  const picked = doc.notes.filter((n) => selected.has(n.id))
  const velocity = picked.length ? picked.reduce((s, n) => s + n.vel, 0) / picked.length : 0

  async function save(kind: 'mid' | 'mp3' | 'wav') {
    setError('')
    if (kind === 'mid') return downloadBlob(new Blob([writeMidi(song)], { type: 'audio/midi' }), `${name}.mid`)
    setSaving(true)
    try {
      const buffer = renderSong(song)
      downloadBlob(await encodeStereo([buffer.getChannelData(0), buffer.getChannelData(1)], buffer.sampleRate, kind), `${name}.${kind}`)
    } catch {
      setError(t('Gagal menyimpan audio. Coba WAV, atau lagu yang lebih pendek.', "Couldn't save the audio. Try WAV, or a shorter song."))
    } finally {
      setSaving(false)
    }
  }

  const modes: [Mode, typeof Pencil, string][] = [
    ['edit', Pencil, t('Tulis dan geser', 'Draw and move')],
    ['erase', Eraser, t('Hapus', 'Erase')],
    ['scroll', Hand, t('Gulir saja', 'Scroll only')],
  ]
  const empty = !doc.notes.length

  return (
    <div className="space-y-4" onKeyDown={key}>
      <PlayerBar
        title={name}
        info={<span>{doc.notes.length.toLocaleString()} {t('not', doc.notes.length === 1 ? 'note' : 'notes')}</span>}
        playing={playing}
        time={Math.min(time, player.duration)}
        duration={player.duration}
        onToggle={toggle}
        onSeek={seek}
      />

      <div className="flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label={t('Alat', 'Tool')} className="inline-flex gap-1 rounded-xl border bg-muted/60 p-1">
          {modes.map(([id, Icon, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={mode === id}
              aria-label={label}
              title={label}
              onClick={() => setMode(id)}
              className={cn('grid h-7 w-9 place-items-center rounded-lg transition-colors [&_svg]:size-4', mode === id ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}
            >
              <Icon />
            </button>
          ))}
        </div>
        <div className="flex">
          <IconButton label={t('Urungkan', 'Undo')} disabled={!past.length} onClick={undo}>
            <Undo2 />
          </IconButton>
          <IconButton label={t('Ulangi', 'Redo')} disabled={!future.length} onClick={redo}>
            <Redo2 />
          </IconButton>
          <IconButton label={t('Gandakan pilihan', 'Duplicate selection')} disabled={!selected.size} onClick={duplicate}>
            <CopyPlus />
          </IconButton>
          <IconButton label={t('Hapus pilihan', 'Delete selection')} disabled={!selected.size} onClick={remove}>
            <Trash2 />
          </IconButton>
        </div>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          BPM
          <input
            value={bpmText}
            inputMode="decimal"
            onChange={(e) => setBpmText(e.target.value)}
            onBlur={commitBpm}
            onKeyDown={(e) => e.key === 'Enter' && commitBpm()}
            className={cn(pill, 'w-20 text-foreground tabular-nums')}
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Grid
          <select value={snap} onChange={(e) => setSnap(Number(e.target.value))} className={cn(pill, 'text-foreground')}>
            {SNAPS.map(([label, v]) => (
              <option key={label} value={v}>
                {label}
              </option>
            ))}
            <option value={0}>{t('Bebas', 'Free')}</option>
          </select>
        </label>
        {channels.length > 1 && (
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            {t('Kanal', 'Channel')}
            <select
              value={channel ?? ''}
              onChange={(e) => {
                setChannel(e.target.value === '' ? null : Number(e.target.value))
                setSelected(new Set())
              }}
              className={cn(pill, 'text-foreground')}
            >
              <option value="">{t('Semua', 'All')}</option>
              {channels.map((c) => (
                <option key={c} value={c}>
                  {c + 1}
                  {c === DRUMS ? ` (${t('drum', 'drums')})` : ''}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="ml-auto flex">
          <IconButton label={t('Perkecil', 'Zoom out')} onClick={() => zoomBy(1 / 1.5)}>
            <Minus />
          </IconButton>
          <IconButton label={t('Perbesar', 'Zoom in')} onClick={() => zoomBy(1.5)}>
            <Plus />
          </IconButton>
        </div>
      </div>

      <div
        ref={scroller}
        tabIndex={0}
        role="application"
        aria-label={t('Piano roll', 'Piano roll')}
        className="relative h-[min(60vh,30rem)] overflow-auto overscroll-contain rounded-2xl border bg-background outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div style={{ width: xOf(beats, zoom), height: ROLL_H }}>
          <canvas
            ref={canvas}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            className="sticky top-0 left-0 block"
            style={{ width: view.width, height: view.height, touchAction: mode === 'scroll' ? 'auto' : 'none' }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <Button variant="outline" size="sm" disabled={empty} onClick={quantize}>
          <Magnet />
          {t('Rapikan ke grid', 'Snap to grid')}
        </Button>
        <div className="flex gap-1">
          {[-12, -1, 1, 12].map((by) => (
            <Button key={by} variant="outline" size="sm" className="font-mono" disabled={empty} aria-label={`${t('Geser nada', 'Transpose')} ${by}`} onClick={() => transpose(by)}>
              {by > 0 ? `+${by}` : by}
            </Button>
          ))}
        </div>
        {picked.length > 0 && (
          // One undo step per drag of the slider, not one per value.
          <div className="w-44" onPointerDown={remember} onKeyDown={remember}>
            <Slider
              label={t('Kekuatan pukulan', 'Velocity')}
              text={String(Math.round(velocity * 127))}
              min={1}
              max={127}
              step={1}
              value={Math.round(velocity * 127)}
              onChange={(v) => setDoc({ ...doc, notes: doc.notes.map((n) => (selected.has(n.id) ? { ...n, vel: v / 127 } : n)) })}
            />
          </div>
        )}
        <p className="basis-full text-xs text-muted-foreground">
          {picked.length
            ? t(`${picked.length} not dipilih. Tombol di atas berlaku untuk pilihan.`, `${picked.length} selected. The buttons above apply to the selection.`)
            : t('Belum ada yang dipilih: tombol di atas berlaku untuk semua not.', 'Nothing selected: the buttons above apply to every note.')}{' '}
          {t(
            'Klik ruang kosong untuk menambah not, tarik ujung kanan untuk panjangnya, Shift+tarik untuk memilih banyak.',
            'Click empty space to add a note, drag its right end for length, Shift+drag to select several.',
          )}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button className="bg-gradient-brand font-semibold text-brand-ink" disabled={empty} onClick={() => void save('mid')}>
          <Download />
          {t('Unduh MIDI', 'Download MIDI')}
        </Button>
        <Button variant="outline" disabled={empty || saving} onClick={() => void save('mp3')}>
          MP3
        </Button>
        <Button variant="outline" disabled={empty || saving} onClick={() => void save('wav')}>
          WAV
        </Button>
        {extra}
      </div>
      {error && <ErrorNote message={error} />}
    </div>
  )
}
