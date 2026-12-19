import { useEffect, useRef, useState } from 'react'
import { Star, Volume2 } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { SYLLABLES, WORDS, makeQuestion, stars, type Op, type Question } from './quiz'

type Tab = 'count' | 'table' | 'read'
const ROUND = 10
const SECONDS = 60

type Records = Record<string, number>

export default function HitungCepat() {
  const t = useT()
  const [tab, setTab] = useState<Tab>('count')
  return (
    <div className="space-y-5">
      <Segmented
        label={t('Belajar', 'Learn')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'count', label: t('Hitung cepat', 'Quick maths') },
          { value: 'table', label: t('Tabel perkalian', 'Times table') },
          { value: 'read', label: t('Belajar baca', 'Learn to read') },
        ]}
      />
      {tab === 'count' && <Practice />}
      {tab === 'table' && <Table />}
      {tab === 'read' && <Reading />}
      <p className="text-xs text-muted-foreground">{t('Rekor tersimpan di perangkat ini saja. Suara memakai suara bawaan perangkat.', 'Records stay on this device. Voices are the ones built into your device.')}</p>
    </div>
  )
}

function Practice() {
  const t = useT()
  const [op, setOp] = useState<Op>('+')
  const [level, setLevel] = useState<1 | 2 | 3>(1)
  const [records, setRecords] = useSaved<Records>('hitung-cepat:records', () => ({}))
  const [q, setQ] = useState<Question | null>(null)
  const [n, setN] = useState(0)
  const [right, setRight] = useState(0)
  const [input, setInput] = useState('')
  const [left, setLeft] = useState(SECONDS)
  const [over, setOver] = useState(false)
  const [flash, setFlash] = useState<'ok' | 'no' | null>(null)
  const ref = useRef<HTMLInputElement>(null)
  const playing = q !== null && !over
  const key = `${op}${level}`

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(id)
  }, [playing])
  useEffect(() => {
    if (playing && left <= 0) finish(right, n)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left])

  const start = () => {
    setQ(makeQuestion(op, level))
    setN(0)
    setRight(0)
    setLeft(SECONDS)
    setOver(false)
    setInput('')
    setTimeout(() => ref.current?.focus(), 0)
  }
  const finish = (r: number, total: number) => {
    setOver(true)
    if (r > (records[key] ?? 0)) setRecords({ ...records, [key]: r })
    void total
  }
  const submit = () => {
    if (!q || input === '') return
    const ok = Number(input) === q.answer
    const r = right + (ok ? 1 : 0)
    const total = n + 1
    setFlash(ok ? 'ok' : 'no')
    setTimeout(() => setFlash(null), 350)
    setRight(r)
    setN(total)
    setInput('')
    if (total >= ROUND) {
      finish(r, total)
    } else {
      setQ(makeQuestion(op, level))
    }
  }

  const best = records[key] ?? 0
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Hitungan', 'Operation')} value={op} onChange={setOp} disabled={playing} options={(['+', '-', '×', '÷', 'mix'] as Op[]).map((o) => ({ value: o, label: o === 'mix' ? t('Campur', 'Mixed') : o }))} />
        <Segmented label={t('Tingkat', 'Level')} value={level} onChange={setLevel} disabled={playing} options={[1, 2, 3].map((l) => ({ value: l as 1 | 2 | 3, label: String(l) }))} />
      </div>
      {!playing && (
        <div className="space-y-3">
          {over && (
            <div role="status" className="rounded-xl border p-4">
              <div className="flex gap-1">
                {[1, 2, 3].map((s) => <Star key={s} className={`size-8 ${s <= stars(right, ROUND) ? 'fill-yellow-400 text-yellow-500' : 'text-muted-foreground/40'}`} />)}
              </div>
              <p className="mt-2 text-sm">{t(`Benar ${right} dari ${ROUND} soal.`, `${right} of ${ROUND} right.`)}</p>
            </div>
          )}
          <button type="button" onClick={start} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">{over ? t('Main lagi', 'Play again') : t('Mulai', 'Start')}</button>
          <p className="text-sm text-muted-foreground">{t('Rekor tingkat ini', 'Best at this level')}: <b>{best}/{ROUND}</b></p>
        </div>
      )}
      {playing && q && (
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span>{n + 1}/{ROUND}</span>
            <span className={left <= 10 ? 'font-bold text-destructive' : ''}>{left}s</span>
          </div>
          <p className={`text-5xl font-bold tabular-nums ${flash === 'no' ? 'text-destructive' : flash === 'ok' ? 'text-green-600' : ''}`}>{q.a} {q.op} {q.b} = ?</p>
          <form onSubmit={(e) => { e.preventDefault(); submit() }} className="flex gap-2">
            <input ref={ref} inputMode="numeric" pattern="[0-9]*" value={input} onChange={(e) => setInput(e.target.value.replace(/\D/g, ''))} aria-label={t('Jawaban', 'Answer')} className="w-32 rounded-xl border bg-background px-3 py-2 text-2xl" />
            <button type="submit" className="rounded-xl bg-primary px-5 py-2 font-medium text-primary-foreground">OK</button>
          </form>
        </div>
      )}
    </div>
  )
}

function Table() {
  const t = useT()
  const [k, setK] = useState(7)
  return (
    <div className="space-y-3">
      <Segmented label={t('Tabel', 'Table')} value={k} onChange={setK} options={Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: String(i + 1) }))} />
      <ul className="grid max-w-md gap-1 sm:grid-cols-2">
        {Array.from({ length: 12 }, (_, i) => i + 1).map((i) => (
          <li key={i} className="rounded-lg border bg-muted/40 px-3 py-1.5 text-lg tabular-nums">{k} × {i} = <b>{k * i}</b></li>
        ))}
      </ul>
    </div>
  )
}

function say(text: string, lang = 'id-ID') {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang
  u.rate = 0.8
  speechSynthesis.speak(u)
}

function Reading() {
  const t = useT()
  const [kind, setKind] = useState<'letters' | 'numbers' | 'syllables' | 'words'>('letters')
  const items =
    kind === 'letters' ? Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))
    : kind === 'numbers' ? Array.from({ length: 21 }, (_, i) => String(i))
    : kind === 'syllables' ? SYLLABLES
    : WORDS
  const [cur, setCur] = useState<string | null>(null)
  const noSpeech = typeof window !== 'undefined' && !('speechSynthesis' in window)
  return (
    <div className="space-y-4">
      <Segmented
        label={t('Kenali', 'Learn')}
        value={kind}
        onChange={(k) => { setKind(k); setCur(null) }}
        options={[
          { value: 'letters', label: t('Huruf', 'Letters') },
          { value: 'numbers', label: t('Angka', 'Numbers') },
          { value: 'syllables', label: t('Suku kata', 'Syllables') },
          { value: 'words', label: t('Kata', 'Words') },
        ]}
      />
      {cur && (
        <div className="grid h-40 place-items-center rounded-2xl border bg-muted/40 text-7xl font-bold" aria-live="polite">
          {kind === 'letters' ? `${cur} ${cur.toLowerCase()}` : cur}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {items.map((it) => (
          <button
            key={it}
            type="button"
            onClick={() => { setCur(it); say(kind === 'letters' ? it.toLowerCase() : it) }}
            className={`min-w-14 rounded-xl border px-4 py-3 text-2xl font-semibold ${cur === it ? 'border-primary bg-primary/10' : 'bg-muted/40'}`}
          >
            {it}
          </button>
        ))}
      </div>
      {cur && !noSpeech && (
        <button type="button" onClick={() => say(cur)} className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm"><Volume2 className="size-4" /> {t('Ucapkan lagi', 'Say again')}</button>
      )}
      {noSpeech && <p className="text-sm text-muted-foreground">{t('Perangkat ini tidak punya suara bawaan.', 'This device has no built-in voice.')}</p>}
    </div>
  )
}
