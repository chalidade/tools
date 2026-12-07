import { useCallback, useEffect, useRef, useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { analyze, expected, makeColumn, pairAt, type Analysis, type ColumnResult, type Mode } from './engine'

const KEY = 'tools:kraepelin'

interface Run {
  at: number
  mode: Mode
  seconds: number
  speed: number
  accuracy: number
  wrong: number
  columns: number
}

const load = (): Run[] => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (Array.isArray(s)) return s
  } catch {
    /* storage blocked or empty */
  }
  return []
}

interface Done {
  cols: ColumnResult[]
  mode: Mode
  seconds: number
}

export default function Kraepelin() {
  const t = useT()
  const [mode, setMode] = useState<Mode>('kraepelin')
  const [seconds, setSeconds] = useState(20)
  const [columns, setColumns] = useState(10)
  const [phase, setPhase] = useState<'setup' | 'run' | 'done'>('setup')
  const [col, setCol] = useState<number[]>([])
  const [colIdx, setColIdx] = useState(0)
  const [step, setStep] = useState(0)
  const [left, setLeft] = useState(0)
  const [done, setDone] = useState<Done | null>(null)
  const [history, setHistory] = useState<Run[]>(load)

  const results = useRef<ColumnResult[]>([])
  const startedAt = useRef(0)
  const live = useRef({ col: [] as number[], colIdx: 0, step: 0, mode, seconds, columns })
  live.current = { col, colIdx, step, mode, seconds, columns }

  const finish = useCallback(() => {
    const { mode: m, seconds: s } = live.current
    const cols = results.current.slice()
    setDone({ cols, mode: m, seconds: s })
    setPhase('done')
    const a = analyze(cols)
    const run: Run = { at: Date.now(), mode: m, seconds: s, speed: Math.round(a.speed * 10) / 10, accuracy: Math.round(a.accuracy * 10) / 10, wrong: a.wrong, columns: cols.length }
    setHistory((h) => {
      const next = [run, ...h].slice(0, 30)
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        /* storage blocked */
      }
      return next
    })
  }, [])

  const nextColumn = useCallback(() => {
    const { colIdx: i, columns: n } = live.current
    if (i + 1 >= n) {
      finish()
      return
    }
    results.current.push({ answered: 0, wrong: 0 })
    setCol(makeColumn())
    setColIdx(i + 1)
    setStep(0)
    startedAt.current = performance.now()
    setLeft(live.current.seconds)
  }, [finish])

  const start = () => {
    results.current = [{ answered: 0, wrong: 0 }]
    setCol(makeColumn())
    setColIdx(0)
    setStep(0)
    setLeft(seconds)
    startedAt.current = performance.now()
    setPhase('run')
  }

  // The clock reads performance.now(), so a throttled background tab cannot stretch a column.
  useEffect(() => {
    if (phase !== 'run') return
    const id = window.setInterval(() => {
      const elapsed = (performance.now() - startedAt.current) / 1000
      if (elapsed >= live.current.seconds) nextColumn()
      else setLeft(Math.ceil(live.current.seconds - elapsed))
    }, 100)
    return () => window.clearInterval(id)
  }, [phase, nextColumn])

  const answer = useCallback(
    (d: number) => {
      const { col: c, step: s, mode: m } = live.current
      const want = expected(c, s, m)
      if (want === null) return
      const r = results.current[results.current.length - 1]
      r.answered++
      if (d !== want) r.wrong++
      if (pairAt(c.length, s + 1, m) === null) nextColumn()
      else setStep(s + 1)
    },
    [nextColumn],
  )

  useEffect(() => {
    if (phase !== 'run') return
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault()
        answer(Number(e.key))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, answer])

  const modeName = (m: Mode) => (m === 'kraepelin' ? t('Kraepelin (bawah ke atas)', 'Kraepelin (bottom to top)') : t('Pauli (atas ke bawah)', 'Pauli (top to bottom)'))

  if (phase === 'setup') {
    return (
      <div className="space-y-5">
        <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
          {t(
            'Jumlahkan dua angka bersebelahan dan ketik digit terakhirnya (7 + 8 = 15 → ketik 5). Setiap beberapa detik kolom berganti, jadi usahakan secepat dan seteliti mungkin. Ini latihan untuk terbiasa, bukan tes resmi: kolom angkanya acak dan hasilnya tidak bisa dibandingkan dengan norma tes sungguhan.',
            'Add two neighbouring digits and type the last digit (7 + 8 = 15 → type 5). The column changes every few seconds, so work as fast and as carefully as you can. This is practice, not an official test: the columns are random and the result cannot be compared with real test norms.',
          )}
        </p>
        <div className="flex flex-wrap items-end gap-4">
          <Segmented
            label={t('Arah', 'Direction')}
            value={mode}
            options={[
              { value: 'kraepelin', label: t('Kraepelin: bawah ke atas', 'Kraepelin: bottom to top') },
              { value: 'pauli', label: t('Pauli: atas ke bawah', 'Pauli: top to bottom') },
            ]}
            onChange={setMode}
          />
          <Segmented label={t('Detik per kolom', 'Seconds per column')} value={seconds} options={[15, 20, 25, 30].map((s) => ({ value: s, label: String(s) }))} onChange={setSeconds} />
          <Segmented label={t('Jumlah kolom', 'Columns')} value={columns} options={[5, 10, 20, 30].map((s) => ({ value: s, label: String(s) }))} onChange={setColumns} />
        </div>
        <p className="text-sm text-muted-foreground">
          {t('Lama latihan', 'Session length')}: {Math.round((seconds * columns) / 60 * 10) / 10} {t('menit', 'min')}
        </p>
        <Button onClick={start}>
          <Play /> {t('Mulai', 'Start')}
        </Button>
        <Records history={history} modeName={modeName} />
      </div>
    )
  }

  if (phase === 'done' && done) {
    const a = analyze(done.cols)
    return (
      <div className="space-y-5">
        <Result a={a} cols={done.cols} />
        <div className="flex gap-2">
          <Button onClick={start}>
            <RotateCcw /> {t('Ulangi dengan setelan sama', 'Again, same settings')}
          </Button>
          <Button variant="outline" onClick={() => setPhase('setup')}>
            {t('Ubah setelan', 'Change settings')}
          </Button>
        </div>
        <Records history={history} modeName={modeName} />
      </div>
    )
  }

  // run
  const p = pairAt(col.length, step, mode)
  const lo = p ? Math.min(...p) : 0
  const hi = p ? Math.max(...p) : 0
  const from = Math.max(0, lo - 3)
  const to = Math.min(col.length - 1, hi + 3)
  const rows: number[] = []
  for (let i = from; i <= to; i++) rows.push(i)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm">
        <p className="font-mono">
          {t('Kolom', 'Column')} {colIdx + 1}/{columns}
        </p>
        <p className="font-mono text-3xl tabular-nums" aria-live="off">
          {left}
        </p>
      </div>
      <div className="mx-auto w-40 rounded-xl border bg-card py-3 text-center font-mono text-3xl" aria-label={t('Kolom angka', 'Column of digits')}>
        {rows.map((i) => {
          const on = i === lo || i === hi
          return (
            <div key={i} className={on ? 'rounded bg-brand-2/15 text-brand-2 ring-1 ring-brand-2/40' : 'text-muted-foreground'}>
              {col[i]}
            </div>
          )
        })}
      </div>
      <p className="text-center text-xs text-muted-foreground">
        {mode === 'kraepelin' ? t('Mulai dari bawah, naik ke atas', 'Start at the bottom and go up') : t('Mulai dari atas, turun ke bawah', 'Start at the top and go down')}
      </p>
      <div className="mx-auto grid max-w-xs grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => answer(d)}
            className="h-14 rounded-xl border bg-card font-mono text-2xl active:bg-brand-2/20"
            aria-label={String(d)}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="text-center">
        <Button variant="outline" size="sm" onClick={finish}>
          {t('Selesai sekarang', 'Stop now')}
        </Button>
      </div>
    </div>
  )
}

function Records({ history, modeName }: { history: Run[]; modeName: (m: Mode) => string }) {
  const t = useT()
  if (!history.length) return null
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{t('Riwayat latihan di perangkat ini', 'Practice history on this device')}</p>
      <ul className="divide-y rounded-xl border text-sm">
        {history.slice(0, 8).map((r) => (
          <li key={r.at} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
            <span className="text-muted-foreground">
              {new Date(r.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · {modeName(r.mode)} · {r.columns}×{r.seconds}s
            </span>
            <span className="font-mono">
              {r.speed}/{t('kolom', 'col')} · {r.accuracy}% · {r.wrong} {t('salah', 'wrong')}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Result({ a, cols }: { a: Analysis; cols: ColumnResult[] }) {
  const t = useT()
  const max = Math.max(1, ...cols.map((c) => c.answered))
  const W = 320
  const H = 120
  const bw = W / Math.max(1, cols.length)
  const pts = cols.map((c, i) => `${i * bw + bw / 2},${H - (c.answered / max) * (H - 8)}`).join(' ')
  const steady = { steady: t('Stabil: jumlah per kolom hampir sama', 'Steady: similar count in each column'), moderate: t('Cukup stabil', 'Fairly steady'), uneven: t('Naik turun: jumlah per kolom berbeda jauh', 'Uneven: the count differs a lot between columns') }[a.steadiness]
  const endure = { rising: t('Meningkat di kolom-kolom akhir', 'Rises towards the last columns'), flat: t('Tetap sepanjang latihan', 'Holds steady throughout'), falling: t('Menurun di kolom-kolom akhir (tanda lelah)', 'Falls towards the last columns (tiring)') }[a.endurance]
  return (
    <div className="space-y-4 rounded-xl border bg-card p-5">
      <svg viewBox={`0 0 ${W} ${H + 16}`} className="w-full" role="img" aria-label={t('Grafik jumlah jawaban per kolom', 'Chart of answers per column')}>
        {cols.map((c, i) => {
          const h = (c.answered / max) * (H - 8)
          return <rect key={i} x={i * bw + 1} y={H - h} width={Math.max(1, bw - 2)} height={h} className="fill-brand-2/30" />
        })}
        {cols.length > 1 && <polyline points={pts} fill="none" className="stroke-brand-2" strokeWidth="1.5" />}
        <text x="0" y={H + 12} className="fill-muted-foreground" fontSize="9">
          {t('kolom 1', 'column 1')}
        </text>
        <text x={W} y={H + 12} textAnchor="end" className="fill-muted-foreground" fontSize="9">
          {t('kolom', 'column')} {cols.length}
        </text>
      </svg>
      <div className="grid grid-cols-3 gap-3 text-center">
        <Stat label={t('Kecepatan (rata-rata/kolom)', 'Speed (mean/column)')} value={a.speed.toFixed(1)} />
        <Stat label={t('Ketelitian', 'Accuracy')} value={`${a.accuracy.toFixed(1)}%`} />
        <Stat label={t('Salah', 'Wrong')} value={`${a.wrong}/${a.total}`} />
      </div>
      <dl className="space-y-3 text-sm">
        <Aspect name={t('Kecepatan', 'Speed')} body={t(`Rata-rata ${a.speed.toFixed(1)} jawaban per kolom. Makin tinggi, makin cepat kamu menghitung; bandingkan dengan latihanmu sendiri dari waktu ke waktu.`, `${a.speed.toFixed(1)} answers per column on average. Higher means faster; compare with your own earlier sessions.`)} />
        <Aspect name={t('Ketelitian', 'Accuracy')} body={t(`${a.wrong} jawaban salah dari ${a.total} (${a.accuracy.toFixed(1)}% benar). Salah yang sedikit dengan kecepatan tinggi adalah kombinasi yang dicari.`, `${a.wrong} wrong out of ${a.total} (${a.accuracy.toFixed(1)}% right). Few mistakes at a high speed is the combination to aim for.`)} />
        <Aspect name={t('Keajegan', 'Steadiness')} body={`${steady}. ${t('Selisih kolom tercepat dan terlambat', 'Gap between best and worst column')}: ${a.range}; ${t('variasi', 'variation')} ${(a.variation * 100).toFixed(0)}%.`} />
        <Aspect name={t('Ketahanan', 'Endurance')} body={`${endure}. ${t('Perubahan garis tren dari kolom pertama ke terakhir', 'Change of the trend line from first to last column')}: ${a.trend >= 0 ? '+' : ''}${(a.trend * 100).toFixed(0)}%.`} />
      </dl>
    </div>
  )
}

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="font-mono text-2xl tabular-nums">{value}</p>
    <p className="text-xs text-muted-foreground">{label}</p>
  </div>
)

const Aspect = ({ name, body }: { name: string; body: string }) => (
  <div>
    <dt className="font-medium">{name}</dt>
    <dd className="text-muted-foreground">{body}</dd>
  </div>
)
