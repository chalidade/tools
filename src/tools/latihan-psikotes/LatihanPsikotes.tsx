import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Play, RotateCcw, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { Figure } from './Figure'
import { KINDS, makeSession, type Kind, type Question } from './psikotes'

const KEY = 'tools:latihan-psikotes'
type Pick = Kind | 'campuran'

interface Run {
  at: number
  kind: Pick
  correct: number
  total: number
  seconds: number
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

interface Finished {
  questions: Question[]
  answers: (number | null)[]
  used: number
  limit: number
  kind: Pick
}

export default function LatihanPsikotes() {
  const t = useT()
  const [kind, setKind] = useState<Pick>('deret-angka')
  const [count, setCount] = useState(10)
  const [perQ, setPerQ] = useState(30)
  const [phase, setPhase] = useState<'setup' | 'run' | 'done'>('setup')
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<(number | null)[]>([])
  const [idx, setIdx] = useState(0)
  const [left, setLeft] = useState(0)
  const [finished, setFinished] = useState<Finished | null>(null)
  const [history, setHistory] = useState<Run[]>(load)
  const startedAt = useRef(0)
  const live = useRef({ questions, answers, kind, perQ, count })
  live.current = { questions, answers, kind, perQ, count }

  const label = (k: Pick): string =>
    ({
      'deret-angka': t('Deret angka', 'Number series'),
      'deret-huruf': t('Deret huruf', 'Letter series'),
      sinonim: t('Sinonim', 'Synonyms'),
      antonim: t('Antonim', 'Antonyms'),
      analogi: t('Analogi kata', 'Word analogies'),
      silogisme: t('Silogisme', 'Syllogisms'),
      hitung: t('Hitung cepat', 'Quick maths'),
      pola: t('Pola gambar', 'Figure patterns'),
      campuran: t('Campuran (semua subtes)', 'Mixed (all subtests)'),
    })[k]

  const finish = useCallback(() => {
    const { questions: qs, answers: ans, kind: k, perQ: p, count: c } = live.current
    const limit = p * c
    const used = Math.min(limit, Math.round((performance.now() - startedAt.current) / 1000))
    setFinished({ questions: qs, answers: ans, used, limit, kind: k })
    setPhase('done')
    const correct = qs.filter((q, i) => ans[i] === q.correct).length
    setHistory((h) => {
      const next = [{ at: Date.now(), kind: k, correct, total: qs.length, seconds: used }, ...h].slice(0, 30)
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        /* storage blocked */
      }
      return next
    })
  }, [])

  const start = () => {
    const qs = makeSession(kind, count)
    setQuestions(qs)
    setAnswers(qs.map(() => null))
    setIdx(0)
    setLeft(perQ * count)
    startedAt.current = performance.now()
    setPhase('run')
  }

  // Each subtest has one clock for all its questions, read from performance.now().
  useEffect(() => {
    if (phase !== 'run') return
    const id = window.setInterval(() => {
      const total = live.current.perQ * live.current.count
      const elapsed = (performance.now() - startedAt.current) / 1000
      if (elapsed >= total) finish()
      else setLeft(Math.ceil(total - elapsed))
    }, 250)
    return () => window.clearInterval(id)
  }, [phase, finish])

  const choose = (o: number | null) => {
    const next = answers.map((a, i) => (i === idx ? o : a))
    setAnswers(next)
    live.current.answers = next
    if (idx + 1 >= questions.length) finish()
    else setIdx(idx + 1)
  }

  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  if (phase === 'setup') {
    const best = (k: Pick) => {
      const rs = history.filter((r) => r.kind === k)
      return rs.length ? Math.max(...rs.map((r) => Math.round((r.correct / r.total) * 100))) : null
    }
    return (
      <div className="space-y-5">
        <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
          {t(
            'Soal dibuat sendiri dan diacak tiap sesi, lengkap dengan pembahasan. Ini latihan untuk terbiasa dengan jenis soal dan tekanan waktu, bukan tes IQ: tidak ada skor IQ, hanya jumlah benar dan waktu. Soal kosakata memakai bahasa Indonesia.',
            'The questions are our own and shuffled every session, with an explanation for each. This is practice for getting used to the question types and the time pressure, not an IQ test: there is no IQ score, only the number right and the time. The vocabulary questions are in Indonesian.',
          )}
        </p>
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{t('Subtes', 'Subtest')}</p>
          <div role="radiogroup" className="grid gap-2 sm:grid-cols-3">
            {([...KINDS, 'campuran'] as Pick[]).map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={kind === k}
                onClick={() => setKind(k)}
                className={`rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${kind === k ? 'border-brand-2 bg-brand-2/10' : 'hover:bg-muted/60'}`}
              >
                <span className="block font-medium">{label(k)}</span>
                {best(k) !== null && (
                  <span className="text-xs text-muted-foreground">
                    {t('Terbaik', 'Best')}: {best(k)}%
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <Segmented label={t('Jumlah soal', 'Questions')} value={count} options={[10, 15, 20].map((n) => ({ value: n, label: String(n) }))} onChange={setCount} />
          <Segmented label={t('Waktu per soal', 'Time per question')} value={perQ} options={[20, 30, 45, 60].map((n) => ({ value: n, label: `${n} ${t('dtk', 's')}` }))} onChange={setPerQ} />
        </div>
        <p className="text-sm text-muted-foreground">
          {t('Batas waktu subtes', 'Subtest time limit')}: {mmss(count * perQ)}
        </p>
        <Button onClick={start}>
          <Play /> {t('Mulai', 'Start')}
        </Button>
      </div>
    )
  }

  if (phase === 'done' && finished) {
    const correct = finished.questions.filter((q, i) => finished.answers[i] === q.correct).length
    const answered = finished.answers.filter((a) => a !== null).length
    const total = finished.questions.length
    return (
      <div className="space-y-5">
        <div className="space-y-3 rounded-xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">{label(finished.kind)}</p>
          <div className="grid grid-cols-3 gap-3 text-center">
            <Stat label={t('Benar', 'Right')} value={`${correct}/${total}`} />
            <Stat label={t('Salah', 'Wrong')} value={String(answered - correct)} />
            <Stat label={t('Waktu', 'Time')} value={`${mmss(finished.used)} / ${mmss(finished.limit)}`} />
          </div>
          {answered < total && (
            <p className="text-sm text-muted-foreground">
              {total - answered} {t('soal tidak dijawab (dilewati atau waktu habis).', 'questions unanswered (skipped or out of time).')}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button onClick={start}>
            <RotateCcw /> {t('Sesi baru', 'New session')}
          </Button>
          <Button variant="outline" onClick={() => setPhase('setup')}>
            {t('Ganti subtes', 'Change subtest')}
          </Button>
        </div>
        <ol className="space-y-3">
          {finished.questions.map((q, i) => {
            const a = finished.answers[i]
            const ok = a === q.correct
            return (
              <li key={i} className="space-y-2 rounded-xl border bg-card p-4 text-sm">
                <p className="flex items-start gap-2">
                  {ok ? <Check className="mt-0.5 size-4 shrink-0 text-brand-2" /> : <X className="mt-0.5 size-4 shrink-0 text-destructive" />}
                  <span>
                    <span className="font-medium">{i + 1}. </span>
                    {q.prompt} {q.stem && <span className="font-mono">{q.stem}</span>}
                  </span>
                </p>
                {q.shown && (
                  <div className="flex flex-wrap gap-2">
                    {q.shown.map((f, k) => (
                      <Figure key={k} fig={f} size={48} />
                    ))}
                    <Figure fig={q.figOptions![q.correct]} size={48} />
                  </div>
                )}
                <p className="text-muted-foreground">
                  {t('Jawabanmu', 'Your answer')}: {a === null ? t('(kosong)', '(none)') : q.options[a]} · {t('Benar', 'Right')}: {q.options[q.correct]}
                </p>
                <p className="text-muted-foreground">{q.explain}</p>
              </li>
            )
          })}
        </ol>
      </div>
    )
  }

  const q = questions[idx]
  if (!q) return null
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {label(kind === 'campuran' ? q.kind : kind)} · {idx + 1}/{questions.length}
        </p>
        <p className={`font-mono text-2xl tabular-nums ${left <= 10 ? 'text-destructive' : ''}`}>{mmss(left)}</p>
      </div>
      <div className="space-y-3 rounded-xl border bg-card p-5">
        <p>{q.prompt}</p>
        {q.stem && <p className="font-mono text-xl leading-relaxed">{q.stem}</p>}
        {q.shown && (
          <div className="flex flex-wrap items-center gap-2">
            {q.shown.map((f, k) => (
              <Figure key={k} fig={f} />
            ))}
            <Figure fig={null} />
          </div>
        )}
      </div>
      {q.figOptions ? (
        <div className="flex flex-wrap gap-3">
          {q.figOptions.map((f, i) => (
            <button key={i} type="button" onClick={() => choose(i)} className="space-y-1 rounded-xl border p-2 text-center hover:bg-muted/60" aria-label={q.options[i]}>
              <Figure fig={f} />
              <span className="block font-mono text-sm">{q.options[i]}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {q.options.map((o, i) => (
            <button key={i} type="button" onClick={() => choose(i)} className="rounded-xl border bg-card px-4 py-3 text-left text-sm hover:bg-muted/60 active:bg-brand-2/15">
              <span className="mr-2 font-mono text-muted-foreground">{String.fromCharCode(65 + i)}.</span>
              {o}
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => choose(null)}>
          {t('Lewati', 'Skip')}
        </Button>
        <Button variant="outline" size="sm" onClick={finish}>
          {t('Selesai sekarang', 'Finish now')}
        </Button>
      </div>
    </div>
  )
}

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="font-mono text-2xl tabular-nums">{value}</p>
    <p className="text-xs text-muted-foreground">{label}</p>
  </div>
)
