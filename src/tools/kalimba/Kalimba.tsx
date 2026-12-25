import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { elementAt } from '@/lib/element-at'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { MixRecorder } from '@/components/tool/MixRecorder'
import { CipherNote } from '@/components/tool/CipherNote'
import { useLang, useT } from '@/lib/i18n'
import { noteName } from '@/lib/music'
import { SCALE } from '@/lib/not-angka'
import { SONGS, type Song } from '@/tools/piano/songs'
import { KalimbaSynth } from './sound'

const TINES = 17
/** Scale steps from left to right: the longest tine (step 0, "1") in the middle, alternating outwards. */
const LAYOUT = [15, 13, 11, 9, 7, 5, 3, 1, 0, 2, 4, 6, 8, 10, 12, 14, 16]
/** Computer keys by step: 1–7 the low octave, Q–U the middle, A–D the top. */
const KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyA', 'KeyS', 'KeyD']
const KEY_LABEL = ['1', '2', '3', '4', '5', '6', '7', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'A', 'S', 'D']
const TONICS = [
  { v: 0, l: 'C' },
  { v: 2, l: 'D' },
  { v: 4, l: 'E' },
  { v: 5, l: 'F' },
  { v: 7, l: 'G' },
  { v: -3, l: 'A' },
  { v: -2, l: 'B♭' },
  { v: -1, l: 'B' },
]
const STORE = 'tools:kalimba'

const stepBase = (s: number) => SCALE[s % 7] + 12 * Math.floor(s / 7)

interface Prefs {
  tonic: number
  offsets: number[]
}

function load(): Prefs {
  try {
    const p = JSON.parse(localStorage.getItem(STORE) ?? 'null')
    if (Array.isArray(p?.offsets) && p.offsets.length === TINES) return { tonic: Number(p.tonic) || 0, offsets: p.offsets.map((n: number) => Math.max(-2, Math.min(2, Math.round(n) || 0))) }
  } catch {
    /* fall through */
  }
  return { tonic: 0, offsets: Array(TINES).fill(0) }
}

/** A song as kalimba steps (C tuning), moved by octaves until it fits; null if it needs notes the kalimba lacks. */
function toSteps(song: Song): { step: number; t: number; d: number }[] | null {
  const notes = song.notes.filter((n) => n.track === 0)
  for (const shift of [0, 12, -12, 24]) {
    const out = []
    for (const n of notes) {
      const rel = n.midi + shift - 60
      const step = Array.from({ length: TINES }, (_, s) => s).find((s) => stepBase(s) === rel)
      if (step === undefined) break
      out.push({ step, t: n.t, d: n.d })
    }
    if (out.length === notes.length) return out
  }
  return null
}

export default function Kalimba() {
  const t = useT()
  const lang = useLang()
  const stage = useStage()
  const [prefs, setPrefs] = useState(load)
  const [tuning, setTuning] = useState(false)
  const [songId, setSongId] = useState('')
  const [pos, setPos] = useState(0)
  const [demo, setDemo] = useState(false)
  const synthRef = useRef<KalimbaSynth | null>(null)
  const tineEls = useRef(new Map<number, HTMLElement>())
  const demoTimers = useRef<number[]>([])
  const pressed = useRef(new Map<number, number>()) // pointerId → step under it

  const synth = useCallback(() => (synthRef.current ??= new KalimbaSynth()), [])
  useEffect(() => () => synthRef.current?.close(), [])
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(prefs))
    } catch {
      /* private mode */
    }
  }, [prefs])

  const midiOf = useCallback((s: number) => 60 + prefs.tonic + stepBase(s) + prefs.offsets[s], [prefs])

  const songs = useMemo(() => SONGS.map((s) => ({ song: s, steps: toSteps(s) })).filter((x) => x.steps), [])
  const current = songs.find((s) => s.song.id === songId)?.steps ?? null

  const flash = useCallback((s: number, delay = 0) => {
    window.setTimeout(() => {
      const el = tineEls.current.get(s)
      if (!el) return
      el.dataset.hit = ''
      window.setTimeout(() => delete el.dataset.hit, 140)
    }, delay)
  }, [])

  const posRef = useRef(pos)
  posRef.current = pos
  const play = useCallback(
    (s: number, velocity = 0.8) => {
      const k = synth()
      k.resume()
      k.pluck(midiOf(s), velocity)
      flash(s)
      // Follow mode: the right tine moves the song on.
      if (current && current[posRef.current]?.step === s) setPos((p) => (p + 1 >= current.length ? 0 : p + 1))
    },
    [synth, midiOf, flash, current],
  )

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.composedPath()[0] as HTMLElement).tagName ?? '')) return
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const s = KEYS.indexOf(e.code)
      if (s < 0) return
      e.preventDefault()
      play(s)
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [play])

  // Pointer: down plucks; sliding across tines plucks each one passed (a glissando).
  const stepAt = (x: number, y: number) => {
    const el = elementAt(x, y)?.closest<HTMLElement>('[data-step]')
    return el ? Number(el.dataset.step) : -1
  }
  const onDown = (e: ReactPointerEvent) => {
    if (tuning) return
    e.preventDefault()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    const s = stepAt(e.clientX, e.clientY)
    pressed.current.set(e.pointerId, s)
    if (s >= 0) play(s)
  }
  const onMove = (e: ReactPointerEvent) => {
    if (!pressed.current.has(e.pointerId)) return
    const s = stepAt(e.clientX, e.clientY)
    if (s >= 0 && s !== pressed.current.get(e.pointerId)) play(s, 0.6)
    pressed.current.set(e.pointerId, s)
  }
  const onUp = (e: ReactPointerEvent) => pressed.current.delete(e.pointerId)

  function stopDemo() {
    demoTimers.current.forEach(clearTimeout)
    demoTimers.current = []
    setDemo(false)
  }
  function playDemo() {
    if (!current) return
    stopDemo()
    const k = synth()
    k.resume()
    const start = k.ctx.currentTime + 0.1
    current.forEach((n, i) => {
      k.pluck(midiOf(n.step), 0.75, start + n.t)
      demoTimers.current.push(
        window.setTimeout(() => {
          flash(n.step)
          setPos(i)
        }, (n.t + 0.1) * 1000),
      )
    })
    const end = current[current.length - 1]
    demoTimers.current.push(window.setTimeout(() => (setDemo(false), setPos(0)), (end.t + end.d + 0.3) * 1000))
    setDemo(true)
  }
  useEffect(() => () => demoTimers.current.forEach(clearTimeout), [])

  const maxLen = (s: number) => 100 - Math.abs(LAYOUT.indexOf(s) - 8) * 6.5
  const next = current?.[pos]?.step

  return (
    <div className="space-y-6">
      <Stage stage={stage} title="Kalimba" className="rounded-3xl border bg-card p-3 shadow-xs sm:p-5">
        <div
          className={cn(
            'relative flex touch-none items-start justify-center gap-[0.6%] rounded-[2rem] bg-gradient-to-b from-amber-700 to-amber-900 px-[3%] pt-3 pb-10 select-none',
            stage.full ? 'min-h-0 flex-1' : 'h-72 sm:h-80',
          )}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onContextMenu={(e) => e.preventDefault()}
        >
          {/* The bridge the tines pass over. */}
          <div className="pointer-events-none absolute inset-x-[4%] bottom-8 h-2 rounded-full bg-zinc-300/80 shadow" />
          <div className="pointer-events-none absolute bottom-1 left-1/2 size-6 -translate-x-1/2 rounded-full bg-amber-950/70" />
          {LAYOUT.map((s) => {
            const deg = (s % 7) + 1
            const oct = Math.floor(s / 7)
            const midi = midiOf(s)
            return (
              <div
                key={s}
                data-step={s}
                ref={(el) => {
                  if (el) tineEls.current.set(s, el)
                }}
                style={{ height: `${maxLen(s)}%` }}
                className={cn(
                  'relative flex w-full max-w-12 flex-col items-center justify-end rounded-b-lg bg-gradient-to-r from-zinc-300 via-zinc-100 to-zinc-400 pb-2 text-zinc-800 shadow transition-[filter,transform] duration-100 data-[hit]:translate-y-0.5 data-[hit]:brightness-125',
                  next === s && 'ring-4 ring-brand-2',
                  deg === 1 || deg === 3 || deg === 5 ? 'from-zinc-300' : '',
                )}
              >
                {tuning ? (
                  <div className="flex flex-col items-center gap-1 text-[10px]">
                    <button type="button" className="rounded bg-white/80 px-1" onClick={() => setPrefs((p) => ({ ...p, offsets: p.offsets.map((o, i) => (i === s ? Math.min(2, o + 1) : o)) }))}>
                      +
                    </button>
                    <span className="font-mono">{noteName(midi, true)}</span>
                    <button type="button" className="rounded bg-white/80 px-1" onClick={() => setPrefs((p) => ({ ...p, offsets: p.offsets.map((o, i) => (i === s ? Math.max(-2, o - 1) : o)) }))}>
                      −
                    </button>
                  </div>
                ) : (
                  <>
                    <CipherNote degree={deg} octave={oct} accidental={prefs.offsets[s] > 0 ? 1 : prefs.offsets[s] < 0 ? -1 : 0} className="text-sm font-bold sm:text-base" />
                    {!stage.full && <span className="mt-1 hidden font-mono text-[9px] text-zinc-500 sm:block">{KEY_LABEL[s]}</span>}
                  </>
                )}
              </div>
            )
          })}
        </div>

        {current && (
          <div className={cn('mt-3 flex items-center gap-1 overflow-x-auto pb-1', stage.full && 'shrink-0')}>
            {current.map((n, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPos(i)}
                className={cn('shrink-0 rounded-md px-1.5 py-1 text-base', i === pos ? 'bg-brand-2 text-black' : i < pos ? 'text-muted-foreground' : '')}
              >
                <CipherNote degree={(n.step % 7) + 1} octave={Math.floor(n.step / 7)} />
              </button>
            ))}
          </div>
        )}

        <div className={cn('flex-wrap items-center gap-3', stage.full ? 'hidden' : 'mt-4 flex')}>
          <StageButton onClick={stage.enter} />
          <Button variant={tuning ? 'default' : 'ghost'} onClick={() => setTuning((v) => !v)}>
            <SlidersHorizontal /> {tuning ? t('Selesai menyetel', 'Done tuning') : t('Setel bilah', 'Retune tines')}
          </Button>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            {t('Nada dasar', 'Key')}
            <select
              value={prefs.tonic}
              onChange={(e) => setPrefs((p) => ({ ...p, tonic: Number(e.target.value) }))}
              className="h-9 rounded-xl border bg-background px-2 text-sm text-foreground"
            >
              {TONICS.map((k) => (
                <option key={k.v} value={k.v}>
                  {k.l}
                </option>
              ))}
            </select>
          </label>
          {tuning && (
            <Button variant="ghost" onClick={() => setPrefs((p) => ({ ...p, offsets: Array(TINES).fill(0) }))}>
              <RotateCcw /> {t('Kembalikan ke C mayor', 'Reset to C major')}
            </Button>
          )}
        </div>
      </Stage>

      <div className="space-y-3 rounded-3xl border bg-card p-4 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1">
            <span className="block text-xs text-muted-foreground">{t('Lagu latihan (domain publik)', 'Practice song (public domain)')}</span>
            <select
              value={songId}
              onChange={(e) => {
                stopDemo()
                setSongId(e.target.value)
                setPos(0)
              }}
              className="h-10 rounded-xl border bg-background px-3 text-sm"
            >
              <option value="">{t('— Main bebas —', '— Free play —')}</option>
              {songs.map(({ song }) => (
                <option key={song.id} value={song.id}>
                  {lang === 'en' && song.en ? song.en.title : song.title}
                </option>
              ))}
            </select>
          </label>
          {current && (
            <Button variant="outline" onClick={() => (demo ? stopDemo() : playDemo())}>
              {demo ? <Pause /> : <Play />} {demo ? t('Berhenti', 'Stop') : t('Dengarkan contoh', 'Hear it')}
            </Button>
          )}
          {current && (
            <Button variant="ghost" onClick={() => setPos(0)}>
              <RotateCcw /> {t('Ulang dari awal', 'From the start')}
            </Button>
          )}
        </div>
        {current && (
          <p className="text-sm text-muted-foreground">
            {t('Bilah yang bercincin hijau adalah nada berikutnya; petik bilah itu untuk maju.', 'The ringed tine is the next note; pluck it to move on.')}
          </p>
        )}
        <MixRecorder source={() => ({ ctx: synth().ctx, node: synth().master })} name="Kalimba" />
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">
        {t(
          'Kalimba 17 bilah ditala C mayor: bilah terpanjang di tengah adalah 1 (do), lalu nada naik berselang-seling kiri dan kanan. Titik di atas angka = oktaf lebih tinggi. Petik dengan jari (geser melintasi bilah untuk glissando), atau keyboard: 1–7 oktaf bawah, Q–U oktaf tengah, A S D paling atas. Suaranya disintesis sendiri dari nada dasar dan overtone bilah baja, bukan rekaman.',
          'A 17-tine kalimba tuned to C major: the longest tine in the middle is 1 (do), and the notes rise alternating left and right. A dot above the number = an octave higher. Pluck with your fingers (slide across the tines for a glissando), or the keyboard: 1–7 low octave, Q–U middle, A S D top. The sound is synthesised from a steel tine’s fundamental and overtones, not recorded.',
        )}
      </p>
    </div>
  )
}
