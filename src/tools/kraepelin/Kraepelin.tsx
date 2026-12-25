import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Play, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { locale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { digits, summarize, type ColumnResult, type Summary } from './score'

type Mode = 'kraepelin' | 'pauli'
type Phase = 'setup' | 'run' | 'done'

interface Run {
  at: number
  mode: Mode
  columns: number
  seconds: number
  cols: ColumnResult[]
}

const HISTORY = 'tools.kraepelin.history'
const COLUMN_LEN = 60

function loadHistory(): Run[] {
  try {
    const v = JSON.parse(localStorage.getItem(HISTORY) ?? '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export default function Kraepelin() {
  const t = useT()
  const [mode, setMode] = useState<Mode>('kraepelin')
  const [columns, setColumns] = useState(20)
  const [seconds, setSeconds] = useState(15)
  const [phase, setPhase] = useState<Phase>('setup')
  const [col, setCol] = useState(0)
  const [pos, setPos] = useState(0)
  const [left, setLeft] = useState(0)
  const [flash, setFlash] = useState(false)
  const [history, setHistory] = useState<Run[]>(loadHistory)
  const [last, setLast] = useState<Run | null>(null)
  const sheet = useRef<number[][]>([])
  const results = useRef<ColumnResult[]>([])
  const deadline = useRef(0)
  const colRef = useRef(0)

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY, JSON.stringify(history.slice(-30)))
    } catch {
      /* storage blocked */
    }
  }, [history])

  function start() {
    sheet.current = Array.from({ length: columns }, () => digits(COLUMN_LEN))
    results.current = Array.from({ length: columns }, () => ({ answered: 0, wrong: 0 }))
    colRef.current = 0
    setCol(0)
    setPos(0)
    setLeft(seconds)
    deadline.current = performance.now() + seconds * 1000
    setPhase('run')
  }

  const finish = useCallback(() => {
    // Stopped early: only the columns reached count.
    const run: Run = { at: Date.now(), mode, columns, seconds, cols: results.current.slice(0, colRef.current + 1) }
    setLast(run)
    setHistory((h) => [...h, run])
    setPhase('done')
  }, [mode, columns, seconds])

  // The clock: move to the next column when the time is up.
  useEffect(() => {
    if (phase !== 'run') return
    const id = setInterval(() => {
      const now = performance.now()
      const remain = Math.max(0, deadline.current - now)
      setLeft(Math.ceil(remain / 1000))
      if (remain > 0) return
      if (colRef.current + 1 >= columns) {
        clearInterval(id)
        finish()
        return
      }
      colRef.current++
      deadline.current = now + seconds * 1000
      setCol(colRef.current)
      setPos(0)
      setFlash(true)
      setTimeout(() => setFlash(false), 500)
      navigator.vibrate?.(80)
    }, 100)
    return () => clearInterval(id)
  }, [phase, columns, seconds, finish])

  const answer = useCallback(
    (d: number) => {
      if (phase !== 'run') return
      const column = sheet.current[col]
      if (pos + 1 >= column.length) return
      const right = (column[pos] + column[pos + 1]) % 10
      const r = results.current[col]
      r.answered++
      if (d !== right) r.wrong++
      setPos((p) => p + 1)
    },
    [phase, col, pos],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) answer(Number(e.key))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [answer])

  if (phase === 'run') {
    const column = sheet.current[col]
    // Digits around the current pair; the next ones lie in the direction of travel.
    const near = Array.from({ length: 7 }, (_, i) => pos - 2 + i).filter((i) => i >= 0 && i < column.length)
    const ordered = mode === 'kraepelin' ? [...near].reverse() : near
    return (
      <div className="mx-auto max-w-md space-y-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-mono">
            {t('Kolom', 'Column')} {col + 1}/{columns}
          </span>
          <span className={cn('font-mono text-lg font-semibold tabular-nums', left <= 3 && 'text-destructive')}>{left}s</span>
        </div>
        <div className={cn('relative grid place-items-center rounded-2xl border bg-card py-4 transition-colors', flash && 'border-brand-2 bg-brand-2/10')}>
          {flash && <p className="absolute top-2 text-xs font-semibold text-brand-2">{t('Pindah kolom!', 'Next column!')}</p>}
          <div className="flex items-center gap-6">
            {mode === 'kraepelin' ? <ArrowUp className="size-5 text-muted-foreground" /> : <ArrowDown className="size-5 text-muted-foreground" />}
            <ol className="space-y-1 text-center font-mono text-3xl tabular-nums">
              {ordered.map((i) => (
                <li key={i} className={cn('rounded-lg px-4', i === pos || i === pos + 1 ? 'bg-brand-fill text-brand-ink font-bold' : 'text-muted-foreground/60')}>
                  {column[i]}
                </li>
              ))}
            </ol>
            <div className="w-5" />
          </div>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          {t('Jumlahkan dua angka yang disorot, ketik digit terakhirnya (mis. 7 + 8 = 15 → 5).', 'Add the two highlighted digits and type the last digit (e.g. 7 + 8 = 15 → 5).')}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
            <PadKey key={d} d={d} onPress={answer} />
          ))}
          <button type="button" onClick={() => finish()} className="rounded-xl border text-xs text-muted-foreground hover:text-foreground">
            {t('Selesai', 'Stop')}
          </button>
          <PadKey d={0} onPress={answer} />
          <div />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {phase === 'done' && last && <Result run={last} />}

      <div className="space-y-4 rounded-2xl border bg-card p-4">
        <Segmented
          label={t('Jenis tes', 'Test')}
          value={mode}
          onChange={setMode}
          options={[
            { value: 'kraepelin', label: t('Kraepelin (bawah → atas)', 'Kraepelin (bottom → top)') },
            { value: 'pauli', label: t('Pauli (atas → bawah)', 'Pauli (top → bottom)') },
          ]}
        />
        <div className="flex flex-wrap gap-6">
          <Segmented
            label={t('Jumlah kolom', 'Columns')}
            value={columns}
            onChange={setColumns}
            options={[10, 20, 30, 40, 50].map((v) => ({ value: v, label: String(v) }))}
          />
          <Segmented
            label={t('Detik per kolom', 'Seconds per column')}
            value={seconds}
            onChange={setSeconds}
            options={[10, 15, 20, 30].map((v) => ({ value: v, label: String(v) }))}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {t(
            `Lama latihan ${Math.round((columns * seconds) / 60)} menit. Tes sungguhan biasanya 40–50 kolom, 15–30 detik per kolom.`,
            `This session lasts ${Math.round((columns * seconds) / 60)} min. Real tests usually have 40–50 columns at 15–30 seconds each.`,
          )}
        </p>
        <Button onClick={start}>
          {phase === 'done' ? <RotateCcw /> : <Play />}
          {phase === 'done' ? t('Latihan lagi', 'Practise again') : t('Mulai', 'Start')}
        </Button>
      </div>

      {history.length > 0 && (
        <div className="space-y-2 rounded-2xl border p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">{t('Riwayat latihan (di perangkat ini)', 'Practice history (this device)')}</p>
            <Button variant="ghost" size="sm" onClick={() => setHistory([])}>
              <Trash2 />
              {t('Hapus', 'Clear')}
            </Button>
          </div>
          <ul className="divide-y text-sm">
            {[...history].reverse().slice(0, 10).map((r) => {
              const s = summarize(r.cols)
              return (
                <li key={r.at} className="flex flex-wrap justify-between gap-2 py-1.5">
                  <span className="text-muted-foreground">
                    {new Date(r.at).toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' })} · {r.mode === 'kraepelin' ? 'Kraepelin' : 'Pauli'} {r.cols.length}×{r.seconds}s
                  </span>
                  <span className="font-mono">
                    {s.speed.toFixed(1)}/{t('kolom', 'col')} · {s.wrong} {t('salah', 'wrong')}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

function PadKey({ d, onPress }: { d: number; onPress: (d: number) => void }) {
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.preventDefault()
        onPress(d)
      }}
      className="h-16 rounded-xl border bg-card font-mono text-2xl font-semibold active:bg-brand-fill active:text-brand-ink"
    >
      {d}
    </button>
  )
}

function Result({ run }: { run: Run }) {
  const t = useT()
  const s: Summary = summarize(run.cols)
  const aspects = [
    {
      name: t('Kecepatan (panker)', 'Speed'),
      value: t(`${s.speed.toFixed(1)} jawaban/kolom`, `${s.speed.toFixed(1)} answers/column`),
      note: t('Rata-rata banyaknya penjumlahan per kolom. Makin tinggi makin cepat kerja.', 'Average sums per column. Higher means faster work.'),
    },
    {
      name: t('Ketelitian (tianker)', 'Accuracy'),
      value: t(`${s.wrong} salah (${(s.wrongRate * 100).toFixed(1)}%)`, `${s.wrong} wrong (${(s.wrongRate * 100).toFixed(1)}%)`),
      note: t('Jumlah jawaban yang salah. Makin sedikit makin teliti.', 'Wrong answers. Fewer means more careful.'),
    },
    {
      name: t('Keajegan (janker)', 'Steadiness'),
      value: t(`naik-turun rata-rata ${s.steadiness.toFixed(1)}, selisih tertinggi–terendah ${s.range}`, `average swing ${s.steadiness.toFixed(1)}, highest–lowest ${s.range}`),
      note: t('Seberapa rata grafikmu. Angka kecil berarti kerjamu stabil, tidak naik-turun tajam.', 'How flat your graph is. A small number means steady work without sharp swings.'),
    },
    {
      name: t('Ketahanan (hanker)', 'Endurance'),
      value: `${s.trend >= 0 ? '+' : ''}${s.trend.toFixed(2)} ${t('per kolom', 'per column')}`,
      note: t('Kemiringan garis grafik. Nol atau positif berarti kamu bertahan sampai akhir; negatif berarti makin lelah.', 'Slope of the graph. Zero or above means you held up to the end; negative means you tired.'),
    },
  ]
  return (
    <div className="space-y-4 rounded-2xl border bg-card p-4">
      <p className="font-medium">{t('Hasil latihan', 'Your result')}</p>
      <Chart cols={run.cols} />
      <p className="flex gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-brand-2" />{t('Jawaban per kolom', 'Answers per column')}</span>
        <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-destructive" />{t('Salah', 'Wrong')}</span>
      </p>
      <dl className="grid gap-3 sm:grid-cols-2">
        {aspects.map((a) => (
          <div key={a.name} className="rounded-xl border p-3">
            <dt className="text-xs text-muted-foreground">{a.name}</dt>
            <dd className="font-mono text-sm font-semibold">{a.value}</dd>
            <dd className="mt-1 text-xs text-muted-foreground">{a.note}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted-foreground">
        {t(
          'Ini umpan balik latihan, bukan skor resmi: tiap lembaga punya norma dan cara menilai sendiri.',
          'This is practice feedback, not an official score: every organisation uses its own norms and scoring.',
        )}
      </p>
    </div>
  )
}

function Chart({ cols }: { cols: ColumnResult[] }) {
  const t = useT()
  const W = 600
  const H = 180
  const P = 24
  const max = Math.max(1, ...cols.map((c) => c.answered))
  const x = (i: number) => P + (cols.length > 1 ? (i * (W - 2 * P)) / (cols.length - 1) : (W - 2 * P) / 2)
  const y = (v: number) => H - P - (v / max) * (H - 2 * P)
  const line = (key: keyof ColumnResult) => cols.map((c, i) => `${x(i)},${y(c[key])}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={t('Grafik', 'Chart')}>
      {[0, 0.5, 1].map((f) => (
        <g key={f}>
          <line x1={P} x2={W - P} y1={y(max * f)} y2={y(max * f)} className="stroke-border" strokeWidth={1} />
          <text x={4} y={y(max * f) + 4} className="fill-muted-foreground font-mono text-[10px]">
            {Math.round(max * f)}
          </text>
        </g>
      ))}
      <polyline points={line('answered')} fill="none" className="stroke-brand-2" strokeWidth={2.5} strokeLinejoin="round" />
      <polyline points={line('wrong')} fill="none" className="stroke-destructive" strokeWidth={1.5} strokeDasharray="4 3" />
    </svg>
  )
}
