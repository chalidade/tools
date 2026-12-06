import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, ChevronRight, Play, RotateCcw, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { locale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { makeQuestions, SUBTESTS, type Figure, type Question, type SubtestId } from './questions'

type Phase = 'setup' | 'run' | 'done'

interface Part {
  id: SubtestId
  questions: Question[]
  picked: (number | null)[]
  seconds: number
  used: number
}

interface Past {
  at: number
  parts: { id: SubtestId; right: number; total: number; used: number }[]
}

const HISTORY = 'tools.latihan-psikotes.history'
/** Seconds allowed per question, by subtest. */
const PACE: Record<SubtestId, number> = { 'deret-angka': 40, 'deret-huruf': 30, sinonim: 15, antonim: 15, analogi: 20, silogisme: 45, hitung: 30, pola: 40 }

function loadHistory(): Past[] {
  try {
    const v = JSON.parse(localStorage.getItem(HISTORY) ?? '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export default function LatihanPsikotes() {
  const t = useT()
  const [chosen, setChosen] = useState<SubtestId[]>(SUBTESTS.map((s) => s.id))
  const [perPart, setPerPart] = useState(10)
  const [phase, setPhase] = useState<Phase>('setup')
  const [parts, setParts] = useState<Part[]>([])
  const [pi, setPi] = useState(0)
  const [qi, setQi] = useState(0)
  const [left, setLeft] = useState(0)
  const [history, setHistory] = useState<Past[]>(loadHistory)
  const started = useRef(0)

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY, JSON.stringify(history.slice(-30)))
    } catch {
      /* storage blocked */
    }
  }, [history])

  function start() {
    const ps = SUBTESTS.filter((s) => chosen.includes(s.id)).map((s) => ({
      id: s.id,
      questions: makeQuestions(s.id, perPart),
      picked: Array.from({ length: perPart }, () => null),
      seconds: PACE[s.id] * perPart,
      used: 0,
    }))
    if (!ps.length) return
    setParts(ps)
    setPi(0)
    setQi(0)
    setLeft(ps[0].seconds)
    started.current = performance.now()
    setPhase('run')
  }

  const nextPart = useCallback(
    (list: Part[], index: number) => {
      const used = Math.min(list[index].seconds, Math.round((performance.now() - started.current) / 1000))
      const updated = list.map((p, i) => (i === index ? { ...p, used } : p))
      setParts(updated)
      if (index + 1 >= updated.length) {
        setHistory((h) => [
          ...h,
          { at: Date.now(), parts: updated.map((p) => ({ id: p.id, right: p.picked.filter((x, i) => x === p.questions[i].answer).length, total: p.questions.length, used: p.used })) },
        ])
        setPhase('done')
        return
      }
      setPi(index + 1)
      setQi(0)
      setLeft(updated[index + 1].seconds)
      started.current = performance.now()
    },
    [],
  )

  // Per-subtest clock.
  useEffect(() => {
    if (phase !== 'run') return
    const id = setInterval(() => {
      const remain = parts[pi].seconds - (performance.now() - started.current) / 1000
      setLeft(Math.max(0, Math.ceil(remain)))
      if (remain <= 0) {
        clearInterval(id)
        nextPart(parts, pi)
      }
    }, 250)
    return () => clearInterval(id)
  }, [phase, parts, pi, nextPart])

  function choose(option: number) {
    const updated = parts.map((p, i) => (i === pi ? { ...p, picked: p.picked.map((x, j) => (j === qi ? option : x)) } : p))
    setParts(updated)
    if (qi + 1 < updated[pi].questions.length) setQi(qi + 1)
    else nextPart(updated, pi)
  }

  const name = (id: SubtestId) => {
    const s = SUBTESTS.find((x) => x.id === id)!
    return t(s.name[0], s.name[1])
  }

  if (phase === 'run') {
    const part = parts[pi]
    const q = part.questions[qi]
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between text-sm">
          <span>
            <span className="font-medium">{name(part.id)}</span>
            <span className="text-muted-foreground">
              {' '}
              · {qi + 1}/{part.questions.length} · {t('bagian', 'part')} {pi + 1}/{parts.length}
            </span>
          </span>
          <span className={cn('font-mono text-lg font-semibold tabular-nums', left <= 10 && 'text-destructive')}>
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
          </span>
        </div>
        <div className="space-y-4 rounded-2xl border bg-card p-5">
          <p className="text-lg font-medium">{q.prompt}</p>
          {q.frames && (
            <div className="flex flex-wrap items-center gap-2">
              {q.frames.map((f, i) => (
                <FigureBox key={i} f={f} />
              ))}
              <span className="grid size-16 place-items-center rounded-xl border border-dashed text-2xl text-muted-foreground">?</span>
            </div>
          )}
        </div>
        <div className={cn('grid gap-2', q.figures ? 'grid-cols-4' : 'sm:grid-cols-2')}>
          {q.options.map((o, i) => (
            <button
              key={i}
              type="button"
              onClick={() => choose(i)}
              className="flex items-center gap-3 rounded-xl border bg-card p-3 text-left hover:border-brand-2/60 active:bg-brand-fill active:text-brand-ink"
            >
              {q.figures ? (
                <span className="mx-auto space-y-1 text-center">
                  <FigureBox f={q.figures[i]} />
                  <span className="font-mono text-xs">{o}</span>
                </span>
              ) : (
                <>
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg border font-mono text-xs">{String.fromCharCode(65 + i)}</span>
                  <span>{o}</span>
                </>
              )}
            </button>
          ))}
        </div>
        <div className="flex justify-between">
          <Button variant="ghost" size="sm" onClick={() => (qi + 1 < part.questions.length ? setQi(qi + 1) : nextPart(parts, pi))}>
            {t('Lewati', 'Skip')}
            <ChevronRight />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => nextPart(parts, pi)}>
            {t('Akhiri bagian ini', 'End this part')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {phase === 'done' && <Review parts={parts} name={name} />}

      <div className="space-y-4 rounded-2xl border bg-card p-4">
        <p className="text-xs font-medium text-muted-foreground">{t('Subtes', 'Subtests')}</p>
        <div className="flex flex-wrap gap-2">
          {SUBTESTS.map((s) => {
            const on = chosen.includes(s.id)
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => setChosen((c) => (on ? c.filter((x) => x !== s.id) : [...c, s.id]))}
                className={cn('rounded-lg border px-3 py-1.5 text-sm', on ? 'border-brand-2/60 bg-background font-medium' : 'text-muted-foreground')}
              >
                {t(s.name[0], s.name[1])}
              </button>
            )
          })}
        </div>
        <Segmented label={t('Soal per subtes', 'Questions per subtest')} value={perPart} onChange={setPerPart} options={[5, 10, 15, 20].map((v) => ({ value: v, label: String(v) }))} />
        <p className="text-xs text-muted-foreground">
          {t(
            `Total sekitar ${Math.round(chosen.reduce((s, id) => s + PACE[id] * perPart, 0) / 60)} menit. Setiap subtes punya waktunya sendiri; soal diacak ulang tiap sesi.`,
            `About ${Math.round(chosen.reduce((s, id) => s + PACE[id] * perPart, 0) / 60)} minutes in all. Each subtest has its own time limit; questions are new every session.`,
          )}
        </p>
        <Button onClick={start} disabled={!chosen.length}>
          {phase === 'done' ? <RotateCcw /> : <Play />}
          {phase === 'done' ? t('Sesi baru', 'New session') : t('Mulai', 'Start')}
        </Button>
      </div>

      {history.length > 0 && (
        <div className="space-y-2 rounded-2xl border p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">{t('Riwayat (di perangkat ini)', 'History (this device)')}</p>
            <Button variant="ghost" size="sm" onClick={() => setHistory([])}>
              <Trash2 />
              {t('Hapus', 'Clear')}
            </Button>
          </div>
          <ul className="divide-y text-sm">
            {[...history].reverse().slice(0, 10).map((h) => {
              const right = h.parts.reduce((s, p) => s + p.right, 0)
              const total = h.parts.reduce((s, p) => s + p.total, 0)
              return (
                <li key={h.at} className="flex justify-between gap-2 py-1.5">
                  <span className="text-muted-foreground">{new Date(h.at).toLocaleString(locale(), { dateStyle: 'medium', timeStyle: 'short' })}</span>
                  <span className="font-mono">
                    {right}/{total} {t('benar', 'right')}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        {t(
          'Semua soal buatan sendiri untuk latihan. Hasilnya jumlah benar dan waktu, bukan skor IQ: angka IQ butuh tes baku dan norma populasi.',
          'All questions are our own, for practice. You get right answers and time, not an IQ score: that needs a standardised test and population norms.',
        )}
      </p>
    </div>
  )
}

function Review({ parts, name }: { parts: Part[]; name: (id: SubtestId) => string }) {
  const t = useT()
  const [open, setOpen] = useState<SubtestId | null>(null)
  return (
    <div className="space-y-3 rounded-2xl border bg-card p-4">
      <p className="font-medium">{t('Hasil', 'Results')}</p>
      <ul className="space-y-2">
        {parts.map((p) => {
          const right = p.picked.filter((x, i) => x === p.questions[i].answer).length
          return (
            <li key={p.id} className="rounded-xl border">
              <button type="button" onClick={() => setOpen(open === p.id ? null : p.id)} className="flex w-full items-center justify-between gap-3 p-3 text-left text-sm">
                <span className="font-medium">{name(p.id)}</span>
                <span className="font-mono">
                  {right}/{p.questions.length} · {Math.floor(p.used / 60)}:{String(p.used % 60).padStart(2, '0')}
                </span>
              </button>
              {open === p.id && (
                <ol className="space-y-3 border-t p-3 text-sm">
                  {p.questions.map((q, i) => {
                    const ok = p.picked[i] === q.answer
                    return (
                      <li key={i} className="space-y-1">
                        <p className="flex items-start gap-2">
                          {ok ? <Check className="mt-0.5 size-4 shrink-0 text-brand-2" /> : <X className="mt-0.5 size-4 shrink-0 text-destructive" />}
                          <span>
                            {i + 1}. {q.prompt}
                          </span>
                        </p>
                        {q.frames && (
                          <div className="flex gap-1 pl-6">
                            {q.frames.map((f, k) => (
                              <FigureBox key={k} f={f} small />
                            ))}
                            <span className="px-1">→</span>
                            <FigureBox f={q.figures![q.answer]} small />
                          </div>
                        )}
                        <p className="pl-6 text-muted-foreground">
                          {t('Jawaban', 'Answer')}: <span className="font-medium text-foreground">{q.options[q.answer]}</span>
                          {p.picked[i] !== null && !ok && (
                            <>
                              {' '}
                              · {t('kamu', 'you')}: {q.options[p.picked[i]!]}
                            </>
                          )}
                          {p.picked[i] === null && <> · {t('tidak dijawab', 'not answered')}</>}
                        </p>
                        <p className="pl-6 text-xs text-muted-foreground">{q.why}</p>
                      </li>
                    )
                  })}
                </ol>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** One frame of a figure series: a shape turned by `rotation` with `dots` dots beside it. */
function FigureBox({ f, small }: { f: Figure; small?: boolean }) {
  const path =
    f.shape === 'arrow'
      ? 'M0,-24 L12,-8 L4,-8 L4,22 L-4,22 L-4,-8 L-12,-8 Z'
      : f.shape === 'flag'
        ? 'M-4,22 L-4,-24 L18,-14 L2,-4 L2,22 Z'
        : 'M-14,-22 L-4,-22 L-4,12 L16,12 L16,22 L-14,22 Z'
  return (
    <svg viewBox="-32 -32 64 64" className={cn('rounded-xl border bg-background', small ? 'size-10' : 'size-16')} aria-hidden>
      <path d={path} transform={`rotate(${f.rotation})`} className="fill-foreground" />
      {Array.from({ length: f.dots }, (_, i) => (
        <circle key={i} cx={-24 + i * 7} cy={27} r={2.4} className="fill-brand-2" />
      ))}
    </svg>
  )
}
