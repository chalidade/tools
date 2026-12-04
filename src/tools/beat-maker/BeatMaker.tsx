import { useCallback, useEffect, useRef, useState } from 'react'
import { Circle, FolderOpen, Mic, Play, RotateCcw, Square, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { MixRecorder } from '@/components/tool/MixRecorder'
import { useT } from '@/lib/i18n'
import { localStore, newId } from '@/lib/local-store'
import { MicTake, canRecord, decodeTrimmed, micError } from '@/lib/mic'
import { noteName } from '@/lib/music'
import type { Piece } from '@/tools/drums/sound'
import { BeatEngine, type Sound } from './sound'

interface Pad {
  name: string
  color: string
  sound: Sound
  /** Loop pads play their pattern every bar while on; the others are one-shots. */
  loop: boolean
  /** 16 sixteenths: '.' rest, 'x' hit, 'X' accent. */
  pattern: string
}

interface Project {
  bpm: number
  swing: number
  pads: Pad[]
}

interface SampleRow {
  id: string
  createdAt: number
  name: string
  blob: Blob
}

const STEPS = 16
const STORE = 'tools:beat-maker'
const samples = localStore<SampleRow>('tools-beat-maker')

const drum = (piece: Piece, name: string, pattern: string, color = '#a3e635'): Pad => ({ name, color, sound: { kind: 'drum', piece }, loop: true, pattern })
const bass = (midi: number, pattern: string): Pad => ({ name: `Bass ${noteName(midi)}`, color: '#38bdf8', sound: { kind: 'bass', midi }, loop: true, pattern })
const synth = (midi: number, minor: boolean, pattern: string): Pad => ({
  name: `${noteName(midi).replace(/\d/, '')}${minor ? 'm' : ''}`,
  color: '#f472b6',
  sound: { kind: 'synth', midi, minor },
  loop: true,
  pattern,
})

const DEFAULT: Project = {
  bpm: 100,
  swing: 0,
  pads: [
    drum('kick', 'Kick', 'X...X...X...X...'),
    drum('snare', 'Snare', '....X.......X...'),
    drum('hhClosed', 'Hi-hat', 'x.x.x.x.x.x.x.x.'),
    drum('hhOpen', 'Open hat', '..x...x...x...x.'),
    drum('tom1', 'Tom 1', '..........x.x...', '#facc15'),
    drum('tom2', 'Tom 2', '.............xx.', '#facc15'),
    drum('crash', 'Crash', 'X...............', '#facc15'),
    drum('ride', 'Ride', 'x.xxx.xxx.xxx.xx', '#facc15'),
    bass(36, 'X..x..x...X..x..'),
    bass(39, 'X..x..x...X..x..'),
    bass(41, 'X..x..x...X..x..'),
    bass(43, 'X..x..x...X..x..'),
    synth(60, true, '..x...x...x...x.'),
    synth(56, false, '..x...x...x...x.'),
    synth(63, false, '..x...x...x...x.'),
    synth(58, false, '..x...x...x...x.'),
  ],
}

function load(): Project {
  try {
    const p = JSON.parse(localStorage.getItem(STORE) ?? 'null')
    if (p?.pads?.length === 16 && p.pads.every((x: Pad) => typeof x.pattern === 'string' && x.pattern.length === STEPS)) return p
  } catch {
    /* fall through */
  }
  return DEFAULT
}

const KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyZ', 'KeyX', 'KeyC', 'KeyV']
const KEY_LABEL = ['1', '2', '3', '4', 'Q', 'W', 'E', 'R', 'A', 'S', 'D', 'F', 'Z', 'X', 'C', 'V']

export default function BeatMaker() {
  const t = useT()
  const stage = useStage()
  const [project, setProject] = useState(load)
  const [active, setActive] = useState<boolean[]>(() => Array(16).fill(false))
  const [pending, setPending] = useState<boolean[]>(() => Array(16).fill(false))
  const [playing, setPlaying] = useState(false)
  const [recording, setRecording] = useState(false)
  const [step, setStep] = useState(-1)
  const [sel, setSel] = useState(0)
  const [micBusy, setMicBusy] = useState<MicTake | null>(null)
  const [error, setError] = useState('')
  const engineRef = useRef<BeatEngine | null>(null)
  const padEls = useRef<(HTMLElement | null)[]>([])
  const loopRef = useRef<{ timer: number; raf: number; barStart: number } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const engine = useCallback(() => (engineRef.current ??= new BeatEngine()), [])
  useEffect(
    () => () => {
      if (loopRef.current) {
        clearInterval(loopRef.current.timer)
        cancelAnimationFrame(loopRef.current.raf)
      }
      engineRef.current?.close()
    },
    [],
  )
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(project))
    } catch {
      /* private mode */
    }
  }, [project])

  // Bring back the visitor's own samples.
  useEffect(() => {
    const ids = project.pads.flatMap((p) => (p.sound.kind === 'sample' ? [p.sound.id] : []))
    if (!ids.length) return
    void samples.list().then(async (rows) => {
      const e = engine()
      for (const r of rows) if (ids.includes(r.id) && !e.samples.has(r.id)) e.samples.set(r.id, await e.ctx.decodeAudioData(await r.blob.arrayBuffer()))
    })
    // Only on first load: later samples are added to the engine directly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const projRef = useRef(project)
  projRef.current = project
  const activeRef = useRef(active)
  activeRef.current = active
  const pendingRef = useRef(pending)
  pendingRef.current = pending
  const recRef = useRef(recording)
  recRef.current = recording

  const flash = useCallback((i: number, delay = 0) => {
    window.setTimeout(() => {
      const el = padEls.current[i]
      if (!el) return
      el.dataset.hit = ''
      window.setTimeout(() => delete el.dataset.hit, 90)
    }, delay)
  }, [])

  function start() {
    const e = engine()
    e.resume()
    let next = e.now + 0.08
    let i = 0
    const queue: { time: number; step: number }[] = []
    loopRef.current = { timer: 0, raf: 0, barStart: next }
    const schedule = () => {
      const { pads, bpm, swing } = projRef.current
      const six = 60 / bpm / 4
      while (next < e.now + 0.12) {
        const s = i % STEPS
        if (s === 0) {
          // Launch / stop queued loops on the bar line.
          if (pendingRef.current.some(Boolean)) {
            const flipped = activeRef.current.map((a, k) => (pendingRef.current[k] ? !a : a))
            activeRef.current = flipped
            setActive(flipped)
            pendingRef.current = Array(16).fill(false)
            setPending(pendingRef.current)
          }
          loopRef.current!.barStart = next
        }
        const at = next + (s % 2 === 1 ? six * (swing / 100) * 0.66 : 0)
        pads.forEach((p, k) => {
          if (!p.loop || !activeRef.current[k]) return
          const c = p.pattern[s]
          if (c === '.') return
          // Notes last until the next hit in the pattern (max a beat).
          let gap = 1
          while (gap < 4 && p.pattern[(s + gap) % STEPS] === '.') gap++
          e.play(p.sound, c === 'X' ? 1 : 0.7, at, gap * six * 0.9)
          flash(k, Math.max(0, (at - e.now) * 1000))
        })
        queue.push({ time: at, step: s })
        next += six
        i++
      }
    }
    const draw = () => {
      if (!loopRef.current) return
      loopRef.current.raf = requestAnimationFrame(draw)
      while (queue.length && queue[0].time <= e.now) setStep(queue.shift()!.step)
    }
    loopRef.current.timer = window.setInterval(schedule, 25)
    schedule()
    loopRef.current.raf = requestAnimationFrame(draw)
    setPlaying(true)
  }

  function stop() {
    if (!loopRef.current) return
    clearInterval(loopRef.current.timer)
    cancelAnimationFrame(loopRef.current.raf)
    loopRef.current = null
    setPlaying(false)
    setRecording(false)
    setStep(-1)
    // Queued launches happen right away when stopped.
    const flipped = activeRef.current.map((a, k) => (pendingRef.current[k] ? !a : a))
    setActive(flipped)
    setPending(Array(16).fill(false))
  }

  const press = useCallback(
    (k: number, velocity = 0.9) => {
      const e = engine()
      e.resume()
      const pad = projRef.current.pads[k]
      setSel(k)
      // Recording: the hit goes into the pad's pattern on the nearest sixteenth.
      if (recRef.current && loopRef.current) {
        e.play(pad.sound, velocity)
        flash(k)
        const six = 60 / projRef.current.bpm / 4
        const s = ((Math.round((e.now - loopRef.current.barStart) / six) % STEPS) + STEPS) % STEPS
        setProject((p) => ({
          ...p,
          pads: p.pads.map((x, j) => (j === k ? { ...x, loop: true, pattern: x.pattern.slice(0, s) + (velocity > 0.95 ? 'X' : 'x') + x.pattern.slice(s + 1) } : x)),
        }))
        if (!activeRef.current[k]) {
          const next = activeRef.current.map((a, j) => (j === k ? true : a))
          activeRef.current = next
          setActive(next)
        }
        return
      }
      if (pad.loop) {
        if (!loopRef.current) {
          // Not running: start the transport with this loop on.
          const next = activeRef.current.map((a, j) => (j === k ? !a : a))
          activeRef.current = next
          setActive(next)
          if (next[k]) start()
        } else {
          const next = pendingRef.current.map((a, j) => (j === k ? !a : a))
          pendingRef.current = next
          setPending(next)
        }
      } else {
        e.play(pad.sound, velocity)
        flash(k)
      }
    },
    // start() reads only refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [engine, flash],
  )

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.composedPath()[0] as HTMLElement).tagName ?? '')) return
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const k = KEYS.indexOf(e.code)
      if (k >= 0) {
        e.preventDefault()
        press(k)
      } else if (e.code === 'Space') {
        e.preventDefault()
        if (loopRef.current) stop()
        else start()
      }
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [press])

  const pad = project.pads[sel]
  const setPad = (patch: Partial<Pad>) => setProject((p) => ({ ...p, pads: p.pads.map((x, j) => (j === sel ? { ...x, ...patch } : x)) }))

  async function addSample(blob: Blob, name: string) {
    setError('')
    try {
      const e = engine()
      const buf = await decodeTrimmed(e.ctx, blob)
      const id = newId()
      e.samples.set(id, buf)
      await samples.save({ id, createdAt: Date.now(), name, blob })
      setPad({ sound: { kind: 'sample', id }, name: name.slice(0, 14), loop: false })
    } catch {
      setError(t('Suara ini tidak bisa dibuka browser.', "The browser can't open this sound."))
    }
  }

  async function toggleMic() {
    setError('')
    if (micBusy) {
      const blob = await micBusy.stop()
      setMicBusy(null)
      await addSample(blob, t('Rekaman', 'Recording'))
      return
    }
    try {
      setMicBusy(await MicTake.start())
    } catch (e) {
      setError(micError(e))
    }
  }

  const soundValue = (s: Sound) => (s.kind === 'drum' ? `drum:${s.piece}` : s.kind === 'bass' ? `bass:${s.midi}` : s.kind === 'synth' ? `synth:${s.midi}:${s.minor ? 1 : 0}` : `sample:${s.id}`)
  const soundOf = (v: string): Sound => {
    const [k, a, b] = v.split(':')
    if (k === 'drum') return { kind: 'drum', piece: a as Piece }
    if (k === 'bass') return { kind: 'bass', midi: Number(a) }
    if (k === 'synth') return { kind: 'synth', midi: Number(a), minor: b === '1' }
    return { kind: 'sample', id: a }
  }

  return (
    <div className="space-y-6">
      <Stage stage={stage} title="Beat Maker" className="rounded-3xl border bg-card p-3 shadow-xs sm:p-5">
        <div className={cn('flex flex-wrap items-center gap-2', stage.full ? 'shrink-0' : 'mb-3')}>
          <Button onClick={() => (playing ? stop() : start())} className="min-w-24">
            {playing ? <Square /> : <Play />} {playing ? t('Stop', 'Stop') : t('Mainkan', 'Play')}
          </Button>
          <Button
            variant={recording ? 'destructive' : 'outline'}
            onClick={() => {
              if (!loopRef.current) start()
              setRecording((r) => !r)
            }}
          >
            <Circle className={cn(!recording && 'fill-red-500 text-red-500')} /> {recording ? t('Merekam pola…', 'Recording pattern…') : t('Rekam pola', 'Record pattern')}
          </Button>
          <div className="flex gap-0.5">
            {Array.from({ length: STEPS }, (_, s) => (
              <span key={s} className={cn('h-2 w-2 rounded-full bg-muted', s % 4 === 0 && 'bg-muted-foreground/40', step === s && 'bg-brand-2')} />
            ))}
          </div>
        </div>
        <div className={cn('grid touch-none grid-cols-4 gap-2 select-none', stage.full ? 'min-h-0 flex-1 grid-rows-4' : '')}>
          {project.pads.map((p, k) => (
            <button
              key={k}
              type="button"
              ref={(el) => {
                padEls.current[k] = el
              }}
              onPointerDown={(e) => {
                e.preventDefault()
                press(k)
              }}
              onContextMenu={(e) => e.preventDefault()}
              className={cn(
                'relative flex flex-col items-center justify-center rounded-2xl border-2 p-1 text-center transition-[transform,filter] duration-75 data-[hit]:scale-[0.96] data-[hit]:brightness-150',
                stage.full ? 'min-h-0' : 'h-20 sm:h-24',
                sel === k && !stage.full && 'outline-2 outline-offset-2 outline-foreground/60',
                pending[k] && 'animate-pulse',
              )}
              style={{
                borderColor: p.color,
                background: active[k] && p.loop ? p.color : `color-mix(in oklab, ${p.color} 18%, transparent)`,
                color: active[k] && p.loop ? '#000' : undefined,
              }}
            >
              <span className="line-clamp-2 text-xs font-semibold sm:text-sm">{p.name}</span>
              <span className="mt-0.5 text-[10px] opacity-60">
                {p.loop ? 'loop' : 'one-shot'} · {KEY_LABEL[k]}
              </span>
            </button>
          ))}
        </div>
        <div className={cn('flex-wrap items-center gap-3', stage.full ? 'hidden' : 'mt-4 flex')}>
          <StageButton onClick={stage.enter} />
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            BPM
            <input
              type="number"
              min={60}
              max={200}
              value={project.bpm}
              onChange={(e) => setProject((p) => ({ ...p, bpm: Math.min(200, Math.max(60, Number(e.target.value) || 100)) }))}
              className="h-9 w-20 rounded-xl border bg-background px-2 text-sm text-foreground"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Swing {project.swing}%
            <input type="range" min={0} max={75} step={5} value={project.swing} onChange={(e) => setProject((p) => ({ ...p, swing: Number(e.target.value) }))} className="w-24 accent-[var(--brand-2)]" />
          </label>
          <MixRecorder source={() => ({ ctx: engine().ctx, node: engine().bus })} name="Beat" />
        </div>
      </Stage>

      <div className="space-y-4 rounded-3xl border bg-card p-4 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-end gap-3">
          <p className="mr-auto font-medium">
            {t('Pad', 'Pad')} {sel + 1}: {pad.name}
          </p>
          <label className="space-y-1">
            <span className="block text-xs text-muted-foreground">{t('Nama', 'Name')}</span>
            <input value={pad.name} maxLength={16} onChange={(e) => setPad({ name: e.target.value })} className="h-9 w-32 rounded-xl border bg-background px-2 text-sm" />
          </label>
          <label className="space-y-1">
            <span className="block text-xs text-muted-foreground">{t('Suara', 'Sound')}</span>
            <select value={soundValue(pad.sound)} onChange={(e) => setPad({ sound: soundOf(e.target.value) })} className="h-9 rounded-xl border bg-background px-2 text-sm">
              <optgroup label="Drum">
                {(['kick', 'snare', 'hhClosed', 'hhOpen', 'tom1', 'tom2', 'floor', 'crash', 'ride'] as Piece[]).map((p) => (
                  <option key={p} value={`drum:${p}`}>
                    {p}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Bass">
                {Array.from({ length: 13 }, (_, i) => 33 + i).map((m) => (
                  <option key={m} value={`bass:${m}`}>
                    Bass {noteName(m)}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Synth">
                {Array.from({ length: 12 }, (_, i) => 55 + i).flatMap((m) =>
                  [false, true].map((minor) => (
                    <option key={`${m}${minor}`} value={`synth:${m}:${minor ? 1 : 0}`}>
                      {noteName(m).replace(/\d/, '')}
                      {minor ? 'm' : ''}
                    </option>
                  )),
                )}
              </optgroup>
              {pad.sound.kind === 'sample' && <option value={soundValue(pad.sound)}>{t('Sampel sendiri', 'Own sample')}</option>}
            </select>
          </label>
          <label className="flex h-9 items-center gap-2 text-sm">
            <input type="checkbox" checked={pad.loop} onChange={(e) => setPad({ loop: e.target.checked })} />
            {t('Loop (ikut pola)', 'Loop (plays its pattern)')}
          </label>
          <input type="color" value={pad.color} onChange={(e) => setPad({ color: e.target.value })} className="h-9 w-10 rounded-lg border bg-background" aria-label={t('Warna', 'Colour')} />
        </div>
        <div className="flex flex-wrap gap-2">
          {canRecord() && (
            <Button variant={micBusy ? 'destructive' : 'outline'} onClick={toggleMic}>
              {micBusy ? <Square /> : <Mic />} {micBusy ? t('Selesai rekam', 'Stop recording') : t('Rekam sampel dari mikrofon', 'Record a sample')}
            </Button>
          )}
          <Button variant="outline" onClick={() => fileRef.current?.click()}>
            <FolderOpen /> {t('Buka file suara', 'Open a sound file')}
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="audio/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void addSample(f, f.name.replace(/\.[^.]+$/, ''))
              e.target.value = ''
            }}
          />
          <Button variant="ghost" onClick={() => setPad({ pattern: '.'.repeat(STEPS) })}>
            <Trash2 /> {t('Kosongkan pola', 'Clear pattern')}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              stop()
              setProject(DEFAULT)
              setActive(Array(16).fill(false))
            }}
          >
            <RotateCcw /> {t('Proyek awal', 'Starter project')}
          </Button>
        </div>
        {error && <ErrorNote message={error} />}
        <div className="grid grid-cols-16 gap-1">
          {[...pad.pattern].map((c, s) => (
            <button
              key={s}
              type="button"
              aria-label={`${s + 1}`}
              aria-pressed={c !== '.'}
              onClick={() => {
                const n = c === '.' ? 'x' : c === 'x' ? 'X' : '.'
                setPad({ pattern: pad.pattern.slice(0, s) + n + pad.pattern.slice(s + 1), loop: true })
                if (n !== '.' && !playing) engine().play(pad.sound, n === 'X' ? 1 : 0.7)
              }}
              className={cn('h-8 rounded-md border', s % 4 === 0 && c === '.' && 'bg-muted', step === s && 'ring-2 ring-foreground/60')}
              style={c !== '.' ? { background: pad.color, opacity: c === 'X' ? 1 : 0.6, borderColor: 'transparent' } : undefined}
            />
          ))}
        </div>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">
        {t(
          'Pad loop menyala/mati di awal birama berikutnya, jadi semuanya tetap sinkron dengan tempo; pad one-shot langsung berbunyi. "Rekam pola" menulis pukulanmu ke pola pad pada ketukan 1/16 terdekat. Suara bawaan disintesis sendiri (drum, bass, synth), tanpa sampel berhak cipta; kamu bisa memakai rekaman atau file suaramu sendiri. Proyek dan sampel tersimpan di browser ini. Keyboard: 1–4, Q–R, A–F, Z–V untuk 16 pad, Spasi untuk mulai/berhenti.',
          'Loop pads switch on/off at the start of the next bar, so everything stays in time; one-shot pads play right away. "Record pattern" writes your hits into the pad’s pattern on the nearest 1/16. The built-in sounds are synthesised (drums, bass, synth), with no copyrighted samples; you can use your own recordings or sound files. The project and samples are saved in this browser. Keyboard: 1–4, Q–R, A–F, Z–V for the 16 pads, Space to start/stop.',
        )}
      </p>
    </div>
  )
}
