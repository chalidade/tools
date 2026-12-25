import { useEffect, useRef, useState } from 'react'
import { Download, FileUp, Plus, Play, Trash2 } from 'lucide-react'
import { Stage, useStage } from '@/components/tool/Stage'
import { TextFileButton } from '@/components/tool/TextFileButton'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { parseCsv } from '@/lib/csv'
import { useT } from '@/lib/i18n'
import { answerText, blankQuestion, parseQuiz, rowsToQuestions, type QType, type Question, type Quiz } from './quiz'

const KEY = 'toowl:kuis:v1'

function load(): Quiz {
  try {
    const q = parseQuiz(localStorage.getItem(KEY) ?? '')
    if (q) return q
  } catch {
    // Start empty.
  }
  return { title: '', questions: [blankQuestion()] }
}

export default function Kuis() {
  const t = useT()
  const stage = useStage()
  const [quiz, setQuiz] = useState<Quiz>(load)
  const [playing, setPlaying] = useState(false)
  const [teamsText, setTeamsText] = useState(() => t('Tim A\nTim B', 'Team A\nTeam B'))
  const [err, setErr] = useState('')

  useEffect(() => {
    if (playing) void stage.enter()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing])

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(quiz))
    } catch {
      // Not remembered.
    }
  }, [quiz])

  const upd = (i: number, p: Partial<Question>) => setQuiz((z) => ({ ...z, questions: z.questions.map((x, j) => (j === i ? { ...x, ...p } : x)) }))
  const valid = quiz.questions.filter((q) => q.q.trim() && (q.type !== 'mcq' || q.options.filter((o) => o.trim()).length >= 2) && (q.type !== 'text' || q.text.trim()))

  function importText(text: string, name: string) {
    setErr('')
    const asQuiz = name.endsWith('.json') ? parseQuiz(text) : null
    if (asQuiz) return setQuiz(asQuiz)
    const qs = rowsToQuestions(parseCsv(text))
    if (!qs.length) return setErr(t('Tidak ada soal yang terbaca. Kolom: soal, pilihan…, jawaban.', 'No questions found. Columns: question, choices…, answer.'))
    setQuiz((z) => ({ ...z, questions: [...z.questions.filter((q) => q.q.trim()), ...qs] }))
  }

  async function importXlsx(file: File) {
    setErr('')
    try {
      const { readSpreadsheet } = await import('../excel-to-pdf/convert')
      const book = await readSpreadsheet(file)
      const rows = book.sheets[0]?.rows.map((r) => r.map((c) => c.text)) ?? []
      const qs = rowsToQuestions(rows)
      if (!qs.length) return setErr(t('Tidak ada soal yang terbaca.', 'No questions found.'))
      setQuiz((z) => ({ ...z, questions: [...z.questions.filter((q) => q.q.trim()), ...qs] }))
    } catch {
      setErr(t('File Excel tidak bisa dibaca.', 'Could not read that Excel file.'))
    }
  }

  if (playing)
    return (
      <Stage stage={stage} title={quiz.title || t('Kuis', 'Quiz')} className="space-y-4">
        <Play_ questions={valid} teams={teamsText.split('\n').map((s) => s.trim()).filter(Boolean)} onExit={() => { setPlaying(false); stage.exit() }} />
      </Stage>
    )

  return (
    <div className="space-y-6">
      <input
        value={quiz.title}
        onChange={(e) => setQuiz({ ...quiz, title: e.target.value })}
        placeholder={t('Judul kuis', 'Quiz title')}
        aria-label={t('Judul kuis', 'Quiz title')}
        className="w-full max-w-xl rounded-xl border bg-background px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <ol className="space-y-4">
        {quiz.questions.map((q, i) => (
          <li key={i} className="space-y-2 rounded-xl border p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium">{i + 1}.</span>
              <select value={q.type} onChange={(e) => { const ty = e.target.value as QType; upd(i, { ...blankQuestion(ty), q: q.q, seconds: q.seconds }) }} className="rounded-lg border bg-background px-2 py-1 text-sm" aria-label={t('Jenis soal', 'Question type')}>
                <option value="mcq">{t('Pilihan ganda', 'Multiple choice')}</option>
                <option value="tf">{t('Benar/Salah', 'True/False')}</option>
                <option value="text">{t('Isian', 'Short answer')}</option>
              </select>
              <label className="text-xs text-muted-foreground">{t('Detik', 'Sec')} <input type="number" min={5} max={300} value={q.seconds} onChange={(e) => upd(i, { seconds: Math.min(300, Math.max(5, +e.target.value || 20)) })} className="ml-1 w-16 rounded-lg border bg-background px-2 py-1 text-sm" /></label>
              <button type="button" aria-label={t('Hapus soal', 'Delete question')} onClick={() => setQuiz({ ...quiz, questions: quiz.questions.filter((_, j) => j !== i) })} className="ml-auto text-muted-foreground hover:text-foreground"><Trash2 className="size-4" /></button>
            </div>
            <input value={q.q} onChange={(e) => upd(i, { q: e.target.value })} placeholder={t('Pertanyaan', 'Question')} className="w-full rounded-xl border bg-background px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            {q.type === 'mcq' && q.options.map((o, k) => (
              <label key={k} className="flex items-center gap-2 text-sm">
                <input type="radio" name={`a${i}`} checked={q.answer === k} onChange={() => upd(i, { answer: k })} aria-label={t('Jawaban benar', 'Right answer')} />
                <input value={o} onChange={(e) => upd(i, { options: q.options.map((x, m) => (m === k ? e.target.value : x)) })} placeholder={`${'ABCDEF'[k]}`} className="min-w-0 flex-1 rounded-lg border bg-background px-3 py-1.5 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              </label>
            ))}
            {q.type === 'tf' && <Segmented label={t('Jawaban', 'Answer')} value={q.answer} onChange={(v) => upd(i, { answer: v })} options={[{ value: 0, label: t('Benar', 'True') }, { value: 1, label: t('Salah', 'False') }]} />}
            {q.type === 'text' && <input value={q.text} onChange={(e) => upd(i, { text: e.target.value })} placeholder={t('Jawaban', 'Answer')} className="w-full rounded-xl border bg-background px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring" />}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setQuiz({ ...quiz, questions: [...quiz.questions, blankQuestion()] })} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm hover:bg-muted"><Plus className="size-4" /> {t('Tambah soal', 'Add question')}</button>
        <TextFileButton accept=".csv,.tsv,.txt,.json" onText={importText} />
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
          <FileUp className="size-4" /> Excel
          <input type="file" accept=".xlsx,.xlsm" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importXlsx(f) }} />
        </label>
        <button type="button" onClick={() => downloadBlob(new Blob([JSON.stringify(quiz, null, 2)], { type: 'application/json' }), `${(quiz.title || 'kuis').replace(/[^\w-]+/g, '-')}.json`)} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm hover:bg-muted"><Download className="size-4" /> {t('Bagikan sebagai file', 'Share as file')}</button>
      </div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <p className="text-xs text-muted-foreground">{t('Impor CSV/Excel: kolom pertama soal, lalu pilihan, kolom terakhir jawaban (huruf A–F, teks pilihan, atau Benar/Salah). Tanpa pilihan = isian.', 'Import CSV/Excel: first column the question, then choices, last column the answer (letter A–F, the choice text, or True/False). No choices = short answer.')}</p>

      <label className="block max-w-xs space-y-1 text-xs font-medium text-muted-foreground">
        {t('Tim (satu per baris)', 'Teams (one per line)')}
        <textarea value={teamsText} onChange={(e) => setTeamsText(e.target.value)} rows={3} className="w-full rounded-xl border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      </label>
      <button type="button" disabled={!valid.length} onClick={() => setPlaying(true)} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"><Play className="size-4" /> {t(`Mulai kuis (${valid.length} soal)`, `Start quiz (${valid.length} questions)`)}</button>
      <p className="text-xs text-muted-foreground">{t('Tanpa server: peserta menjawab lewat tim atau pembawa acara, bukan dari HP masing-masing. Pembawa acara menekan tim yang menjawab benar.', 'No server: players answer through their team or the host, not on their own phones. The host taps the team that got it right.')}</p>
    </div>
  )
}

function beep(f: number) {
  try {
    const ctx = new AudioContext()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.value = f
    g.gain.value = 0.15
    o.connect(g).connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + 0.25)
    window.setTimeout(() => void ctx.close(), 500)
  } catch {
    // Silent.
  }
}

function Play_({ questions, teams, onExit }: { questions: Question[]; teams: string[]; onExit: () => void }) {
  const t = useT()
  const names = teams.length ? teams : [t('Tim 1', 'Team 1')]
  const [i, setI] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [left, setLeft] = useState(questions[0].seconds)
  const [scores, setScores] = useState<number[]>(() => names.map(() => 0))
  const scored = useRef<number | null>(null)
  const q = questions[i]
  const finished = i >= questions.length

  useEffect(() => {
    if (finished || revealed) return
    const id = window.setInterval(() => setLeft((s) => s - 1), 1000)
    return () => window.clearInterval(id)
  }, [finished, revealed, i])
  useEffect(() => {
    if (!finished && !revealed && left <= 0) {
      setRevealed(true)
      beep(300)
    }
  }, [left, revealed, finished])

  function award(k: number) {
    if (scored.current === i) return
    scored.current = i
    setScores((s) => s.map((v, j) => (j === k ? v + 1 : v)))
    beep(880)
  }
  function next() {
    const n = i + 1
    setI(n)
    setRevealed(false)
    if (n < questions.length) setLeft(questions[n].seconds)
  }
  const board = names.map((n, k) => ({ n, s: scores[k], k })).sort((a, b) => b.s - a.s)

  if (finished)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <h2 className="text-3xl font-bold">{t('Papan peringkat', 'Leaderboard')}</h2>
        <ol className="w-full max-w-md space-y-2 text-xl">
          {board.map((b, r) => <li key={b.k} className="flex justify-between rounded-xl border px-4 py-2"><span>{r + 1}. {b.n}</span><b>{b.s}</b></li>)}
        </ol>
        <button type="button" onClick={onExit} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">{t('Selesai', 'Done')}</button>
      </div>
    )

  return (
    <div className="flex flex-1 flex-col justify-center gap-5 text-center">
      <p className="text-sm text-muted-foreground">{t(`Soal ${i + 1} dari ${questions.length}`, `Question ${i + 1} of ${questions.length}`)} · <b className={left <= 5 && !revealed ? 'text-destructive' : ''}>{Math.max(0, left)}s</b></p>
      <p className="mx-auto max-w-3xl text-3xl font-bold sm:text-5xl">{q.q}</p>
      {q.type === 'mcq' && (
        <ul className="mx-auto grid w-full max-w-3xl gap-2 sm:grid-cols-2">
          {q.options.map((o, k) => o.trim() && <li key={k} className={`rounded-xl border px-4 py-3 text-left text-xl ${revealed && k === q.answer ? 'border-brand-2 bg-brand-2/15 font-semibold' : ''}`}>{'ABCDEF'[k]}. {o}</li>)}
        </ul>
      )}
      {revealed && q.type !== 'mcq' && <p className="text-3xl font-semibold text-brand-2">{answerText(q, [t('Benar', 'True'), t('Salah', 'False')])}</p>}
      <div className="flex flex-wrap justify-center gap-2">
        {!revealed ? (
          <button type="button" onClick={() => setRevealed(true)} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">{t('Tampilkan jawaban', 'Reveal answer')}</button>
        ) : (
          <>
            {names.map((n, k) => <button key={k} type="button" onClick={() => award(k)} className="rounded-xl border px-4 py-2 text-sm hover:bg-muted">+1 {n}</button>)}
            <button type="button" onClick={next} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">{i + 1 < questions.length ? t('Soal berikutnya', 'Next question') : t('Lihat hasil', 'See results')}</button>
          </>
        )}
      </div>
      <p className="text-sm text-muted-foreground">{board.map((b) => `${b.n} ${b.s}`).join(' · ')}</p>
    </div>
  )
}
