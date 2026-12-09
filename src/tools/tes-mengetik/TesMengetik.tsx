import { useEffect, useMemo, useRef, useState } from 'react'
import { RotateCcw, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { getLang, useT } from '@/lib/i18n'
import { WORDS_EN, WORDS_ID } from './words'
import { pickWords, score, type Score } from './typing'

const KEY = 'tools:tes-mengetik'
type Lang = 'id' | 'en'
interface Run extends Score {
  at: number
  seconds: number
  lang: Lang
}
interface Saved {
  history: Run[]
}

const load = (): Saved => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (s && Array.isArray(s.history)) return s
  } catch {
    /* storage blocked or empty */
  }
  return { history: [] }
}

export interface TesMengetikProps {
  /** Keep the score history in localStorage between visits (default true). */
  persist?: boolean
}

export default function TesMengetik({ persist = true }: TesMengetikProps = {}) {
  const t = useT()
  const [seconds, setSeconds] = useState(30)
  // Words in the language the page is shown in; the visitor can switch.
  const [lang, setLang] = useState<Lang>(getLang)
  const [words, setWords] = useState(() => pickWords(lang === 'id' ? WORDS_ID : WORDS_EN, 200))
  const [typed, setTyped] = useState('')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [left, setLeft] = useState(30)
  const [result, setResult] = useState<Score | null>(null)
  const [history, setHistory] = useState<Run[]>(() => (persist ? load().history : []))
  const inputRef = useRef<HTMLInputElement>(null)
  const typedRef = useRef('')
  typedRef.current = typed

  const reset = (l: Lang = lang, s: number = seconds) => {
    setWords(pickWords(l === 'id' ? WORDS_ID : WORDS_EN, 200))
    setTyped('')
    setStartedAt(null)
    setLeft(s)
    setResult(null)
    inputRef.current?.focus()
  }

  // The clock is read from performance.now(), not counted by an interval, so a
  // throttled background tab cannot make the test last longer.
  useEffect(() => {
    if (startedAt === null || result) return
    const id = window.setInterval(() => {
      const elapsed = (performance.now() - startedAt) / 1000
      if (elapsed >= seconds) {
        window.clearInterval(id)
        const sc = score(words, typedRef.current, seconds)
        setLeft(0)
        setResult(sc)
        setHistory((h) => {
          const next = [{ ...sc, at: Date.now(), seconds, lang }, ...h].slice(0, 50)
          if (persist) try {
            localStorage.setItem(KEY, JSON.stringify({ history: next }))
          } catch {
            /* storage blocked */
          }
          return next
        })
      } else setLeft(Math.ceil(seconds - elapsed))
    }, 100)
    return () => window.clearInterval(id)
  }, [startedAt, result, seconds, words, lang, persist])

  const typedWords = typed.split(' ')
  const cur = typedWords.length - 1
  // Show a window of words around the one being typed.
  const from = Math.max(0, cur - (cur % 12))
  const shown = words.slice(from, from + 24)

  const best = useMemo(() => {
    const m = new Map<string, number>()
    for (const r of history) {
      const k = `${r.lang}-${r.seconds}`
      m.set(k, Math.max(m.get(k) ?? 0, r.wpm))
    }
    return m
  }, [history])
  const bestNow = best.get(`${lang}-${seconds}`) ?? 0
  const isRecord = result !== null && result.wpm > 0 && result.wpm >= bestNow

  function onType(v: string) {
    if (result) return
    if (startedAt === null && v.length > 0) setStartedAt(performance.now())
    setTyped(v.replace(/\s+/g, (_m, i) => (i === 0 ? '' : ' ')))
  }

  const fmtDate = (n: number) => new Date(n).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label={t('Durasi', 'Duration')}
          value={seconds}
          disabled={startedAt !== null && !result}
          options={[15, 30, 60].map((s) => ({ value: s, label: `${s} ${t('detik', 'sec')}` }))}
          onChange={(s) => {
            setSeconds(s)
            reset(lang, s)
          }}
        />
        <Segmented
          label={t('Bahasa kata', 'Word language')}
          value={lang}
          disabled={startedAt !== null && !result}
          options={[
            { value: 'id', label: 'Indonesia' },
            { value: 'en', label: 'English' },
          ]}
          onChange={(l) => {
            setLang(l)
            reset(l, seconds)
          }}
        />
        <Button variant="outline" onClick={() => reset()}>
          <RotateCcw /> {t('Ulangi', 'Restart')}
        </Button>
        <p className="ml-auto font-mono text-3xl tabular-nums" aria-live="off">
          {left}
        </p>
      </div>

      {!result ? (
        <div className="space-y-3" onClick={() => inputRef.current?.focus()}>
          <p className="rounded-xl border bg-card p-4 font-mono text-lg leading-relaxed" aria-label={t('Teks yang diketik', 'Text to type')}>
            {shown.map((w, i) => {
              const idx = from + i
              const done = idx < cur
              const typedW = typedWords[idx] ?? ''
              const wrong = done ? typedW !== w : idx === cur && typedW.length > 0 && !w.startsWith(typedW)
              return (
                <span key={idx} className={`mr-2 inline-block rounded px-0.5 ${idx === cur ? 'bg-brand-2/15 ring-1 ring-brand-2/40' : ''} ${done ? (wrong ? 'text-destructive underline decoration-destructive' : 'text-muted-foreground') : wrong ? 'text-destructive' : ''}`}>
                  {idx === cur && typedW ? (
                    <>
                      {[...w].map((ch, c) => (
                        <span key={c} className={c < typedW.length ? (typedW[c] === ch ? 'text-brand-2' : 'bg-destructive/20 text-destructive') : ''}>
                          {ch}
                        </span>
                      ))}
                      {typedW.length > w.length && <span className="bg-destructive/20 text-destructive">{typedW.slice(w.length)}</span>}
                    </>
                  ) : (
                    w
                  )}
                </span>
              )
            })}
          </p>
          <input
            ref={inputRef}
            value={typed}
            onChange={(e) => onType(e.target.value)}
            autoFocus
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder={t('Mulai mengetik di sini — waktu berjalan sejak huruf pertama', 'Start typing here — the clock starts on the first letter')}
            className="w-full rounded-xl border bg-background px-4 py-3 font-mono text-lg outline-none focus-visible:ring-2 focus-visible:ring-brand-2"
          />
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border bg-card p-5">
          {isRecord && (
            <p className="flex items-center gap-2 text-sm font-medium text-brand-2">
              <Trophy className="size-4" /> {t('Rekor baru untuk durasi dan bahasa ini!', 'New record for this duration and language!')}
            </p>
          )}
          <div className="grid grid-cols-3 gap-3 text-center">
            <Stat label={t('Kata/menit', 'WPM')} value={String(result.wpm)} big />
            <Stat label={t('Akurasi', 'Accuracy')} value={`${result.accuracy}%`} />
            <Stat label={t('Mentah', 'Raw')} value={String(result.raw)} />
          </div>
          <Button onClick={() => reset()}>{t('Coba lagi', 'Try again')}</Button>
        </div>
      )}

      {history.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            {t('Rekor di perangkat ini', 'Records on this device')}:{' '}
            {[...best.entries()].map(([k, v]) => `${k.replace('-', ' · ')}s ${v}`).join('  |  ')}
          </p>
          <ul className="divide-y rounded-xl border text-sm">
            {history.slice(0, 8).map((r) => (
              <li key={r.at} className="flex items-center justify-between px-3 py-2">
                <span className="text-muted-foreground">
                  {fmtDate(r.at)} · {r.seconds}s · {r.lang.toUpperCase()}
                </span>
                <span className="font-mono">
                  {r.wpm} {t('kpm', 'wpm')} · {r.accuracy}%
                </span>
              </li>
            ))}
          </ul>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setHistory([])
              if (persist) try {
                localStorage.removeItem(KEY)
              } catch {
                /* storage blocked */
              }
            }}
          >
            {t('Hapus riwayat', 'Clear history')}
          </Button>
        </div>
      )}
    </div>
  )
}

function Stat({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div>
      <p className={`font-mono tabular-nums ${big ? 'text-4xl text-brand-2' : 'text-2xl'}`}>{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}
