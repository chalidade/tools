import { useEffect, useRef, useState } from 'react'
import { Download, RotateCcw, Share2, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { canvasBlob } from '@/lib/image'
import { useT, tr } from '@/lib/i18n'
import { PACKAGED } from '@/lib/packaged'
import { digits, gradePattern, mean, median, pattern, rateReaction, sequence } from './memory'

type Mode = 'reaksi' | 'angka' | 'urutan' | 'visual'
const KEY = 'toowl:tes-reaksi'
const ROUNDS = 5

interface Records {
  reaksi?: number // best average, ms (lower is better)
  angka?: number // longest digit span
  urutan?: number // longest sequence
  visual?: number // most cells remembered
}

function loadRecords(): Records {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}') as Records
  } catch {
    return {}
  }
}
function saveRecords(r: Records) {
  try {
    localStorage.setItem(KEY, JSON.stringify(r))
  } catch {
    /* storage blocked */
  }
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** A card the result can be shared as: drawn on a canvas, no network. */
async function resultImage(title: string, big: string, lines: string[]) {
  const W = 1080
  const c = document.createElement('canvas')
  c.width = W
  c.height = W
  const ctx = c.getContext('2d')
  if (!ctx) throw new Error('canvas')
  ctx.fillStyle = '#0b0b0c'
  ctx.fillRect(0, 0, W, W)
  ctx.fillStyle = '#c6f432'
  ctx.textAlign = 'center'
  ctx.font = '600 44px Geist, system-ui, sans-serif'
  ctx.fillText(title, W / 2, 200)
  ctx.font = '800 220px Geist, system-ui, sans-serif'
  ctx.fillText(big, W / 2, 520)
  ctx.fillStyle = '#e5e5e5'
  ctx.font = '500 44px Geist, system-ui, sans-serif'
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 650 + i * 64))
  if (!PACKAGED) {
    ctx.fillStyle = '#8a8a8a'
    ctx.font = '500 32px Geist, system-ui, sans-serif'
    ctx.fillText('lab.covatom.com/tes-reaksi', W / 2, W - 70)
  }
  return canvasBlob(c)
}

async function shareImage(blob: Blob, name: string) {
  const file = new File([blob], name, { type: 'image/png' })
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] })
      return
    }
  } catch (e) {
    if ((e as Error).name === 'AbortError') return
  }
  downloadBlob(blob, name)
}

function ResultActions({ title, big, lines, onAgain }: { title: string; big: string; lines: string[]; onAgain: () => void }) {
  const t = useT()
  const canShare = typeof navigator.canShare === 'function'
  const make = async (share: boolean) => {
    const blob = await resultImage(title, big, lines)
    if (share) await shareImage(blob, 'tes-reaksi.png')
    else downloadBlob(blob, 'tes-reaksi.png')
  }
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={onAgain}>
        <RotateCcw /> {t('Ulangi', 'Try again')}
      </Button>
      <Button variant="outline" onClick={() => void make(false)}>
        <Download /> {t('Simpan gambar', 'Save image')}
      </Button>
      {canShare && (
        <Button variant="outline" onClick={() => void make(true)}>
          <Share2 /> {t('Bagikan', 'Share')}
        </Button>
      )}
    </div>
  )
}

type RPhase = 'idle' | 'wait' | 'go' | 'early' | 'shown' | 'done'

function Reaction({ onRecord, best }: { onRecord: (avg: number) => void; best?: number }) {
  const t = useT()
  const [phase, setPhase] = useState<RPhase>('idle')
  const [times, setTimes] = useState<number[]>([])
  const [last, setLast] = useState(0)
  const timer = useRef<number>(0)
  const startAt = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const arm = () => {
    setPhase('wait')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      startAt.current = performance.now()
      setPhase('go')
    }, 1500 + Math.random() * 2500)
  }
  const tap = () => {
    const now = performance.now()
    if (phase === 'idle' || phase === 'early' || phase === 'shown') {
      arm()
    } else if (phase === 'wait') {
      window.clearTimeout(timer.current)
      setPhase('early')
    } else if (phase === 'go') {
      const ms = Math.round(now - startAt.current)
      const next = [...times, ms]
      setTimes(next)
      setLast(ms)
      if (next.length >= ROUNDS) {
        setPhase('done')
        onRecord(mean(next))
      } else setPhase('shown')
    }
  }
  const reset = () => {
    window.clearTimeout(timer.current)
    setTimes([])
    setPhase('idle')
  }

  if (phase === 'done') {
    const avg = Math.round(mean(times))
    const rating = rateReaction(avg)
    const label = rating === 'fast' ? t('Cepat', 'Fast') : rating === 'average' ? t('Rata-rata', 'Average') : t('Santai', 'Relaxed')
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border p-6 text-center">
          <p className="text-sm text-muted-foreground">{t('Rata-rata 5 percobaan', 'Average of 5 tries')}</p>
          <p className="text-6xl font-bold tabular-nums">{avg} <span className="text-2xl">ms</span></p>
          <p className="mt-1 text-sm">{label} · {t('median', 'median')} {Math.round(median(times))} ms</p>
          <p className="mt-3 font-mono text-xs text-muted-foreground">{times.map((x) => `${x}`).join(' · ')}</p>
        </div>
        <ResultActions
          title={tr('Tes Waktu Reaksi', 'Reaction Time Test')}
          big={`${avg} ms`}
          lines={[times.map((x) => `${x}`).join(' · ') + ' ms', tr(`Median ${Math.round(median(times))} ms`, `Median ${Math.round(median(times))} ms`)]}
          onAgain={reset}
        />
      </div>
    )
  }

  const bg = phase === 'go' ? 'bg-emerald-500 text-black' : phase === 'wait' ? 'bg-red-500/80 text-white' : phase === 'early' ? 'bg-amber-500 text-black' : 'bg-muted'
  const text =
    phase === 'idle'
      ? t('Ketuk untuk mulai. Saat layar berubah hijau, ketuk secepatnya.', 'Tap to start. When the screen turns green, tap as fast as you can.')
      : phase === 'wait'
        ? t('Tunggu hijau…', 'Wait for green…')
        : phase === 'go'
          ? t('KETUK!', 'TAP!')
          : phase === 'early'
            ? t('Terlalu cepat! Ketuk untuk mengulang percobaan ini.', 'Too soon! Tap to redo this try.')
            : `${last} ms — ${t('ketuk untuk lanjut', 'tap to continue')}`
  return (
    <div className="space-y-3">
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault()
          tap()
        }}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            tap()
          }
        }}
        className={`flex h-72 w-full select-none touch-manipulation items-center justify-center rounded-2xl p-6 text-center text-xl font-semibold ${bg}`}
      >
        {text}
      </button>
      <p className="text-sm text-muted-foreground">
        {t('Percobaan', 'Try')} {Math.min(times.length + 1, ROUNDS)}/{ROUNDS}
        {best ? ` · ${t('rekor rata-rata', 'best average')} ${Math.round(best)} ms` : ''}
      </p>
    </div>
  )
}

function DigitSpan({ onRecord, best }: { onRecord: (n: number) => void; best?: number }) {
  const t = useT()
  const [len, setLen] = useState(3)
  const [state, setState] = useState<'idle' | 'show' | 'ask' | 'over'>('idle')
  const [target, setTarget] = useState('')
  const [guess, setGuess] = useState('')
  const run = useRef(0)
  useEffect(() => () => void (run.current++), [])

  const start = (n: number) => {
    const id = ++run.current
    const d = digits(n)
    setTarget(d)
    setGuess('')
    setLen(n)
    setState('show')
    void wait(900 + n * 750).then(() => run.current === id && setState('ask'))
  }
  const submit = () => {
    if (guess === target) start(len + 1)
    else {
      onRecord(len - 1)
      setState('over')
    }
  }
  if (state === 'idle')
    return (
      <div className="space-y-3">
        <p className="text-sm">{t('Angka muncul sebentar. Ingat urutannya, lalu ketik. Tiap benar, satu angka ditambah.', 'Digits appear briefly. Remember the order, then type them. Each correct answer adds one digit.')}</p>
        <Button onClick={() => start(3)}>{t('Mulai', 'Start')}</Button>
        {best ? <p className="text-sm text-muted-foreground">{t('Rekor', 'Best')}: {best} {t('angka', 'digits')}</p> : null}
      </div>
    )
  if (state === 'show')
    return <div className="flex h-48 items-center justify-center rounded-2xl border font-mono text-5xl font-bold tracking-widest" aria-live="polite">{target}</div>
  if (state === 'ask')
    return (
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <p className="text-sm">{t(`Ketik ${len} angka tadi`, `Type the ${len} digits`)}</p>
        <input
          autoFocus
          inputMode="numeric"
          pattern="[0-9]*"
          value={guess}
          onChange={(e) => setGuess(e.target.value.replace(/\D/g, ''))}
          className="w-full rounded-xl border bg-background px-4 py-3 font-mono text-3xl tracking-widest"
          aria-label={t('Angka yang diingat', 'Digits you remember')}
        />
        <Button type="submit">{t('Periksa', 'Check')}</Button>
      </form>
    )
  const span = len - 1
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border p-6 text-center">
        <p className="text-sm text-muted-foreground">{t('Rentang angka terpanjang', 'Longest digit span')}</p>
        <p className="text-6xl font-bold tabular-nums">{span}</p>
        <p className="mt-2 font-mono text-xs text-muted-foreground">{t('Jawabanmu', 'Your answer')} {guess || '—'} · {t('yang benar', 'correct')} {target}</p>
      </div>
      <ResultActions title={tr('Tes Daya Ingat: Angka', 'Memory Test: Digits')} big={String(span)} lines={[tr('angka berurutan diingat', 'digits in a row remembered')]} onAgain={() => setState('idle')} />
    </div>
  )
}

const GRID = 3
function SequenceGame({ onRecord, best }: { onRecord: (n: number) => void; best?: number }) {
  const t = useT()
  const [len, setLen] = useState(3)
  const [state, setState] = useState<'idle' | 'show' | 'input' | 'over'>('idle')
  const [seq, setSeq] = useState<number[]>([])
  const [lit, setLit] = useState<number | null>(null)
  const [pos, setPos] = useState(0)
  const run = useRef(0)
  useEffect(() => () => void (run.current++), [])

  const start = async (n: number) => {
    const id = ++run.current
    const s = sequence(n, GRID * GRID)
    setSeq(s)
    setLen(n)
    setPos(0)
    setState('show')
    await wait(600)
    for (const c of s) {
      if (run.current !== id) return
      setLit(c)
      await wait(550)
      setLit(null)
      await wait(220)
    }
    if (run.current === id) setState('input')
  }
  const press = (c: number) => {
    if (state !== 'input') return
    if (seq[pos] !== c) {
      onRecord(len - 1)
      setState('over')
      return
    }
    setLit(c)
    window.setTimeout(() => setLit(null), 150)
    if (pos + 1 === seq.length) {
      setState('show')
      void wait(500).then(() => start(len + 1))
    } else setPos(pos + 1)
  }
  if (state === 'over')
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border p-6 text-center">
          <p className="text-sm text-muted-foreground">{t('Urutan terpanjang', 'Longest sequence')}</p>
          <p className="text-6xl font-bold tabular-nums">{len - 1}</p>
        </div>
        <ResultActions title={tr('Tes Daya Ingat: Urutan', 'Memory Test: Sequence')} big={String(len - 1)} lines={[tr('kotak berurutan diingat', 'squares in a row remembered')]} onAgain={() => setState('idle')} />
      </div>
    )
  return (
    <div className="space-y-3">
      {state === 'idle' && (
        <>
          <p className="text-sm">{t('Kotak menyala satu per satu. Ulangi urutannya dengan mengetuk. Tiap benar, urutan makin panjang.', 'Squares light up one by one. Repeat the order by tapping. Each success makes it longer.')}</p>
          <Button onClick={() => void start(3)}>{t('Mulai', 'Start')}</Button>
          {best ? <p className="text-sm text-muted-foreground">{t('Rekor', 'Best')}: {best}</p> : null}
        </>
      )}
      {state !== 'idle' && (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {state === 'show' ? t('Perhatikan…', 'Watch…') : t('Giliranmu', 'Your turn')} · {t('panjang', 'length')} {len}
          </p>
          <div className="grid max-w-xs grid-cols-3 gap-2">
            {Array.from({ length: GRID * GRID }, (_, i) => (
              <button
                key={i}
                type="button"
                disabled={state !== 'input'}
                aria-label={`${t('Kotak', 'Square')} ${i + 1}`}
                onPointerDown={() => press(i)}
                className={`aspect-square touch-manipulation rounded-xl border-2 transition-colors ${lit === i ? 'border-primary bg-primary' : 'bg-muted'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

const VG = 4
function VisualGame({ onRecord, best }: { onRecord: (n: number) => void; best?: number }) {
  const t = useT()
  const [count, setCount] = useState(3)
  const [state, setState] = useState<'idle' | 'show' | 'input' | 'over'>('idle')
  const [target, setTarget] = useState<number[]>([])
  const [chosen, setChosen] = useState<number[]>([])
  const run = useRef(0)
  useEffect(() => () => void (run.current++), [])

  const start = (n: number) => {
    const id = ++run.current
    setTarget(pattern(n, VG * VG))
    setChosen([])
    setCount(n)
    setState('show')
    void wait(1200 + n * 150).then(() => run.current === id && setState('input'))
  }
  const toggle = (c: number) => {
    if (state !== 'input') return
    const next = chosen.includes(c) ? chosen.filter((x) => x !== c) : [...chosen, c]
    setChosen(next)
    if (next.length === count) {
      const g = gradePattern(target, next)
      if (g.perfect) {
        setState('show')
        void wait(400).then(() => start(Math.min(count + 1, VG * VG - 3)))
      } else {
        onRecord(count - 1)
        setState('over')
      }
    }
  }
  if (state === 'over')
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border p-6 text-center">
          <p className="text-sm text-muted-foreground">{t('Kotak yang bisa diingat', 'Squares remembered')}</p>
          <p className="text-6xl font-bold tabular-nums">{count - 1}</p>
        </div>
        <div className="grid max-w-xs grid-cols-4 gap-1.5" aria-hidden>
          {Array.from({ length: VG * VG }, (_, i) => (
            <div key={i} className={`aspect-square rounded-lg border-2 ${target.includes(i) ? 'border-primary bg-primary/40' : 'bg-muted'} ${chosen.includes(i) && !target.includes(i) ? 'border-destructive' : ''}`} />
          ))}
        </div>
        <ResultActions title={tr('Tes Daya Ingat: Visual', 'Memory Test: Visual')} big={String(count - 1)} lines={[tr('kotak diingat', 'squares remembered')]} onAgain={() => setState('idle')} />
      </div>
    )
  return (
    <div className="space-y-3">
      {state === 'idle' ? (
        <>
          <p className="text-sm">{t('Beberapa kotak menyala sebentar. Ingat letaknya, lalu ketuk kotak-kotak itu. Tiap benar, kotak bertambah.', 'Some squares light up briefly. Remember where, then tap them. Each success adds a square.')}</p>
          <Button onClick={() => start(3)}>{t('Mulai', 'Start')}</Button>
          {best ? <p className="text-sm text-muted-foreground">{t('Rekor', 'Best')}: {best}</p> : null}
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {state === 'show' ? t('Ingat letaknya…', 'Remember where…') : t(`Ketuk ${count} kotak`, `Tap ${count} squares`)}
          </p>
          <div className="grid max-w-xs grid-cols-4 gap-1.5">
            {Array.from({ length: VG * VG }, (_, i) => (
              <button
                key={i}
                type="button"
                disabled={state !== 'input'}
                aria-label={`${t('Kotak', 'Square')} ${i + 1}`}
                onPointerDown={() => toggle(i)}
                className={`aspect-square touch-manipulation rounded-lg border-2 transition-colors ${(state === 'show' && target.includes(i)) || (state === 'input' && chosen.includes(i)) ? 'border-primary bg-primary' : 'bg-muted'}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default function TesReaksi() {
  const t = useT()
  const [mode, setMode] = useState<Mode>('reaksi')
  const [rec, setRec] = useState<Records>(loadRecords)
  const [fresh, setFresh] = useState<Mode | null>(null)

  const record = (m: Mode, v: number) => {
    const old = rec[m]
    const better = old === undefined || (m === 'reaksi' ? v < old : v > old)
    if (v <= 0 || !better) return
    const next = { ...rec, [m]: v }
    setRec(next)
    saveRecords(next)
    setFresh(m)
  }

  return (
    <div className="space-y-5">
      <Segmented
        label={t('Tes', 'Test')}
        value={mode}
        onChange={(m) => {
          setMode(m)
          setFresh(null)
        }}
        options={[
          { value: 'reaksi', label: t('Waktu reaksi', 'Reaction') },
          { value: 'angka', label: t('Ingatan angka', 'Digit span') },
          { value: 'urutan', label: t('Ingatan urutan', 'Sequence') },
          { value: 'visual', label: t('Ingatan visual', 'Visual') },
        ]}
      />
      <div className="max-w-xl" key={mode}>
        {mode === 'reaksi' && <Reaction best={rec.reaksi} onRecord={(v) => record('reaksi', v)} />}
        {mode === 'angka' && <DigitSpan best={rec.angka} onRecord={(v) => record('angka', v)} />}
        {mode === 'urutan' && <SequenceGame best={rec.urutan} onRecord={(v) => record('urutan', v)} />}
        {mode === 'visual' && <VisualGame best={rec.visual} onRecord={(v) => record('visual', v)} />}
      </div>
      {fresh === mode && (
        <p className="flex items-center gap-2 text-sm font-medium text-brand-2">
          <Trophy className="size-4" /> {t('Rekor baru tersimpan di perangkat ini!', 'New record saved on this device!')}
        </p>
      )}
      <p className="max-w-xl rounded-xl border bg-muted/40 p-3 text-xs text-muted-foreground">
        {t(
          'Hasil dipengaruhi layar (jeda tampilan), perangkat, sentuhan atau mouse, dan kondisimu saat itu — angkanya hanya untuk membandingkan diri sendiri di perangkat yang sama. Rekor disimpan di perangkat ini saja.',
          'Results depend on your screen (display lag), device, touch or mouse, and how you feel — use the numbers only to compare yourself on the same device. Records stay on this device.',
        )}
      </p>
    </div>
  )
}
