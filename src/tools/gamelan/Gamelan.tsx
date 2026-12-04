import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Pause, Play } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { MixRecorder } from '@/components/tool/MixRecorder'
import { CipherNote } from '@/components/tool/CipherNote'
import { useLang, useT } from '@/lib/i18n'
import { DEGREES, GamelanSynth, larasFreq, type Laras, type Stroke } from './sound'
import { EXERCISES, parseBalungan } from './balungan'

type Instrument = 'saron' | 'bonang' | 'gong' | 'kendang'

const STROKES: { id: Stroke; label: string; key: string }[] = [
  { id: 'dhung', label: 'dhung', key: 'KeyJ' },
  { id: 'tak', label: 'tak', key: 'KeyK' },
  { id: 'tung', label: 'tung', key: 'KeyL' },
  { id: 'ket', label: 'ket', key: 'KeyH' },
  { id: 'dlang', label: 'dlang', key: 'Semicolon' },
]

export default function Gamelan() {
  const t = useT()
  const lang = useLang()
  const stage = useStage()
  const [laras, setLaras] = useState<Laras>('slendro')
  const [inst, setInst] = useState<Instrument>('saron')
  const [text, setText] = useState(EXERCISES[0].text)
  const [bpm, setBpm] = useState(80)
  const [withBonang, setWithBonang] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [at, setAt] = useState(-1)
  const synthRef = useRef<GamelanSynth | null>(null)
  const els = useRef(new Map<string, HTMLElement>())
  const loop = useRef<{ timer: number; raf: number } | null>(null)

  const synth = useCallback(() => (synthRef.current ??= new GamelanSynth()), [])
  useEffect(
    () => () => {
      if (loop.current) {
        clearInterval(loop.current.timer)
        cancelAnimationFrame(loop.current.raf)
      }
      synthRef.current?.close()
    },
    [],
  )

  // Saron: one octave and a bit, like a real saron barung (7 bars).
  const bars = useMemo(() => {
    const d = DEGREES[laras]
    const out = d.map((deg) => ({ deg, oct: 0 }))
    if (laras === 'slendro') out.push({ deg: 1, oct: 1 }, { deg: 2, oct: 1 })
    return out
  }, [laras])
  // Bonang: two rows, low octave below and high above, like the instrument's two rows of kettles.
  const kettles = useMemo(() => DEGREES[laras].flatMap((deg) => [{ deg, oct: -1 }, { deg, oct: 0 }]), [laras])

  const flash = useCallback((id: string, delay = 0) => {
    window.setTimeout(() => {
      const el = els.current.get(id)
      if (!el) return
      el.dataset.hit = ''
      window.setTimeout(() => delete el.dataset.hit, 150)
    }, delay)
  }, [])

  const hit = useCallback(
    (kind: Instrument, deg: number, oct: number, when = 0, velocity = 0.85) => {
      const s = synth()
      s.resume()
      const f = larasFreq(laras, deg, oct)
      if (kind === 'saron') s.saron(f, velocity, when)
      else if (kind === 'bonang') s.bonang(f, velocity, when)
      const delay = when ? Math.max(0, (when - s.now) * 1000) : 0
      flash(`${kind}${deg}.${oct}`, delay)
    },
    [synth, laras, flash],
  )

  const stroke = useCallback(
    (k: Stroke) => {
      const s = synth()
      s.resume()
      s.kendang(k)
      flash(`k${k}`)
    },
    [synth, flash],
  )

  // Keyboard: digits play the saron (Shift = high octave); G gong, F kempul; H J K L ; kendang.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.composedPath()[0] as HTMLElement).tagName ?? '')) return
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const m = /^Digit([1-7])$/.exec(e.code)
      if (m && DEGREES[laras].includes(Number(m[1]))) {
        e.preventDefault()
        hit(inst === 'bonang' ? 'bonang' : 'saron', Number(m[1]), e.shiftKey ? 1 : 0)
        return
      }
      if (e.code === 'KeyG') {
        synth().resume()
        synth().gong()
        flash('gong')
      } else if (e.code === 'KeyF') {
        synth().resume()
        synth().kempul(larasFreq(laras, DEGREES[laras][DEGREES[laras].length - 1]))
        flash('kempul')
      } else {
        const s = STROKES.find((x) => x.key === e.code)
        if (s) stroke(s.id)
      }
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [laras, inst, hit, stroke, synth, flash])

  /* ---- Balungan player ---- */
  const beats = useMemo(() => parseBalungan(text), [text])
  const beatsRef = useRef(beats)
  beatsRef.current = beats
  const optsRef = useRef({ bpm, withBonang, laras })
  optsRef.current = { bpm, withBonang, laras }

  function stop() {
    if (!loop.current) return
    clearInterval(loop.current.timer)
    cancelAnimationFrame(loop.current.raf)
    loop.current = null
    setPlaying(false)
    setAt(-1)
  }
  function start() {
    if (!beats.length) return
    const s = synth()
    s.resume()
    let next = s.now + 0.1
    let i = 0
    const queue: { time: number; i: number }[] = []
    const schedule = () => {
      const list = beatsRef.current
      const { bpm: tempo, withBonang: bon, laras: l } = optsRef.current
      const beat = 60 / tempo
      while (next < s.now + 0.15 && list.length) {
        const k = i % list.length
        const b = list[k]
        if (b.degree) {
          const f = larasFreq(l, b.degree, b.octave)
          s.saron(f, 0.85, next)
          // Bonang barung "mipil" style, simplified: the note again half a beat later, softer.
          if (bon) s.bonang(f, 0.5, next + beat / 2)
        }
        if (b.gong) s.gong(next)
        queue.push({ time: next, i: k })
        next += beat
        i++
      }
    }
    const draw = () => {
      if (!loop.current) return
      loop.current.raf = requestAnimationFrame(draw)
      while (queue.length && queue[0].time <= s.now) setAt(queue.shift()!.i)
    }
    loop.current = { timer: window.setInterval(schedule, 25), raf: 0 }
    schedule()
    loop.current.raf = requestAnimationFrame(draw)
    setPlaying(true)
  }

  const onBar = (e: ReactPointerEvent, kind: Instrument, deg: number, oct: number) => {
    e.preventDefault()
    hit(kind, deg, oct)
  }

  const barCls = 'flex touch-none flex-col items-center justify-center select-none transition-[filter,transform] duration-75 data-[hit]:translate-y-0.5 data-[hit]:brightness-125'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label={t('Laras', 'Tuning (laras)')}
          value={laras}
          onChange={(l) => {
            stop()
            setLaras(l)
          }}
          options={[
            { value: 'slendro', label: 'Slendro' },
            { value: 'pelog', label: 'Pelog' },
          ]}
        />
        <Segmented
          label={t('Instrumen', 'Instrument')}
          value={inst}
          onChange={setInst}
          options={[
            { value: 'saron', label: 'Saron' },
            { value: 'bonang', label: 'Bonang' },
            { value: 'gong', label: t('Gong & kempul', 'Gong & kempul') },
            { value: 'kendang', label: 'Kendang' },
          ]}
        />
      </div>

      <Stage stage={stage} title="Gamelan" className="rounded-3xl border bg-card p-3 shadow-xs sm:p-5">
        <div className={cn('rounded-2xl bg-gradient-to-b from-red-900 to-red-950 p-3 sm:p-5', stage.full ? 'flex min-h-0 flex-1 flex-col justify-center' : '')}>
          {inst === 'saron' && (
            <div className={cn('flex gap-1.5 sm:gap-2', stage.full ? 'h-full' : 'h-56')}>
              {bars.map(({ deg, oct }) => (
                <button
                  key={`${deg}.${oct}`}
                  type="button"
                  ref={(el) => {
                    if (el) els.current.set(`saron${deg}.${oct}`, el)
                  }}
                  onPointerDown={(e) => onBar(e, 'saron', deg, oct)}
                  onContextMenu={(e) => e.preventDefault()}
                  style={{ height: `${100 - bars.findIndex((b) => b.deg === deg && b.oct === oct) * 4}%` }}
                  className={cn(barCls, 'flex-1 self-center rounded-lg border-2 border-amber-900/40 bg-gradient-to-b from-amber-300 to-amber-600 text-amber-950 shadow')}
                >
                  <CipherNote degree={deg} octave={oct} className="text-2xl font-bold" />
                </button>
              ))}
            </div>
          )}

          {inst === 'bonang' && (
            <div className={cn('grid gap-2', stage.full && 'h-full')} style={{ gridTemplateColumns: `repeat(${DEGREES[laras].length}, minmax(0, 1fr))` }}>
              {[0, -1].map((oct) =>
                kettles
                  .filter((k) => k.oct === oct)
                  .map(({ deg }) => (
                    <button
                      key={`${deg}.${oct}`}
                      type="button"
                      ref={(el) => {
                        if (el) els.current.set(`bonang${deg}.${oct}`, el)
                      }}
                      onPointerDown={(e) => onBar(e, 'bonang', deg, oct)}
                      onContextMenu={(e) => e.preventDefault()}
                      className={cn(barCls, 'aspect-square rounded-full bg-[radial-gradient(circle_at_50%_45%,#fde68a_0_14%,#b45309_16%_55%,#78350f_57%)] text-amber-950 shadow-lg')}
                    >
                      <span className="rounded-full bg-amber-200/80 px-1.5">
                        <CipherNote degree={deg} octave={oct} className="text-lg font-bold" />
                      </span>
                    </button>
                  )),
              )}
            </div>
          )}

          {inst === 'gong' && (
            <div className={cn('flex items-center justify-center gap-6', stage.full ? 'h-full' : 'h-64')}>
              <button
                type="button"
                ref={(el) => {
                  if (el) els.current.set('gong', el)
                }}
                onPointerDown={(e) => {
                  e.preventDefault()
                  synth().resume()
                  synth().gong()
                  flash('gong')
                }}
                className={cn(barCls, 'aspect-square h-full max-h-60 rounded-full bg-[radial-gradient(circle_at_50%_50%,#fcd34d_0_10%,#92400e_12%_70%,#451a03_72%)] font-bold text-amber-100 shadow-2xl')}
              >
                Gong (G)
              </button>
              <button
                type="button"
                ref={(el) => {
                  if (el) els.current.set('kempul', el)
                }}
                onPointerDown={(e) => {
                  e.preventDefault()
                  synth().resume()
                  synth().kempul(larasFreq(laras, DEGREES[laras][DEGREES[laras].length - 1]))
                  flash('kempul')
                }}
                className={cn(barCls, 'aspect-square h-1/2 max-h-32 rounded-full bg-[radial-gradient(circle_at_50%_50%,#fcd34d_0_12%,#b45309_14%_70%,#451a03_72%)] text-sm font-bold text-amber-100 shadow-xl')}
              >
                Kempul (F)
              </button>
            </div>
          )}

          {inst === 'kendang' && (
            <div className={cn('grid grid-cols-5 gap-2', stage.full ? 'h-full' : 'h-48')}>
              {STROKES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  ref={(el) => {
                    if (el) els.current.set(`k${s.id}`, el)
                  }}
                  onPointerDown={(e) => {
                    e.preventDefault()
                    stroke(s.id)
                  }}
                  className={cn(barCls, 'rounded-2xl border-4 border-amber-900 bg-amber-100 text-amber-950 shadow')}
                >
                  <span className="text-lg font-bold">{s.label}</span>
                  <span className="font-mono text-[10px] opacity-60">{s.key.replace('Key', '').replace('Semicolon', ';')}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className={cn('flex-wrap items-center gap-3', stage.full ? 'hidden' : 'mt-4 flex')}>
          <StageButton onClick={stage.enter} />
          <MixRecorder source={() => ({ ctx: synth().ctx, node: synth().master })} name="Gamelan" />
        </div>
      </Stage>

      <div className="space-y-3 rounded-3xl border bg-card p-4 shadow-xs sm:p-6">
        <p className="font-medium">{t('Mainkan notasi balungan', 'Play balungan notation')}</p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1">
            <span className="block text-xs text-muted-foreground">{t('Latihan', 'Exercise')}</span>
            <select
              defaultValue=""
              onChange={(e) => {
                const x = EXERCISES.find((q) => q.id === e.target.value)
                if (x) {
                  setText(x.text)
                  setLaras(x.laras)
                }
              }}
              className="h-10 rounded-xl border bg-background px-3 text-sm"
            >
              <option value="" disabled>
                {t('Pilih…', 'Choose…')}
              </option>
              {EXERCISES.map((x) => (
                <option key={x.id} value={x.id}>
                  {lang === 'en' ? x.title[1] : x.title[0]}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-xs text-muted-foreground">{t('Tempo (ketukan/menit)', 'Tempo (beats/min)')}</span>
            <input
              type="number"
              min={30}
              max={200}
              value={bpm}
              onChange={(e) => setBpm(Math.min(200, Math.max(30, Number(e.target.value) || 80)))}
              className="h-10 w-20 rounded-xl border bg-background px-3 text-sm"
            />
          </label>
          <label className="flex h-10 items-center gap-2 text-sm">
            <input type="checkbox" checked={withBonang} onChange={(e) => setWithBonang(e.target.checked)} />
            {t('Tambah bonang', 'Add bonang')}
          </label>
          <Button onClick={() => (playing ? stop() : start())}>
            {playing ? <Pause /> : <Play />} {playing ? t('Berhenti', 'Stop') : t('Putar berulang', 'Play on a loop')}
          </Button>
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} spellCheck={false} className="w-full rounded-xl border bg-background p-3 font-mono text-lg" />
        <div className="flex flex-wrap gap-x-3 gap-y-2 text-xl">
          {beats.map((b, i) => (
            <span key={i} className={cn('rounded px-1', i === at && 'bg-brand-2 text-black', b.gong && 'rounded-full ring-1 ring-foreground/50', i % 4 === 3 && 'mr-3')}>
              {b.degree ? <CipherNote degree={b.degree} octave={b.octave} /> : '·'}
            </span>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {t(
            "Satu angka = satu ketukan, . = ketukan kosong, (6) = dibarengi gong, ' setelah angka = oktaf tinggi (titik di atas), , = oktaf rendah. Latihan di atas dibuat untuk tool ini, bukan gending tradisional.",
            "One digit = one beat, . = an empty beat, (6) = struck with the gong, ' after a digit = high octave (dot above), , = low octave. The exercises above were written for this tool; they are not traditional pieces.",
          )}
        </p>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">
        {t(
          'Semua suara disintesis sendiri (sintesis modal), bukan rekaman. Tiap perangkat gamelan punya laras (embat) sendiri, jadi frekuensi di sini perkiraan: slendro lima langkah ±240 sen, pelog 0–120–270–540–670–785–950 sen, mendekati rata-rata pengukuran gamelan Jawa Tengah oleh Surjodiningrat, Sudarjana & Susanto (1972). Keyboard: 1–7 saron/bonang (Shift = oktaf tinggi), G gong, F kempul, H J K L ; kendang.',
          'All sounds are synthesised (modal synthesis), not recorded. Every gamelan set has its own tuning (embat), so these frequencies are approximations: slendro in five ~240-cent steps, pelog at 0–120–270–540–670–785–950 cents, close to the Central Javanese averages measured by Surjodiningrat, Sudarjana & Susanto (1972). Keyboard: 1–7 saron/bonang (Shift = high octave), G gong, F kempul, H J K L ; kendang.',
        )}
      </p>
    </div>
  )
}
