import { Check, Shuffle, X } from 'lucide-react'
import { useState } from 'react'
import { Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { randomInt } from '@/tools/undian/draw'
import { AR_FONT } from '@/tools/kartu-huruf-hijaiyah/hijaiyah'
import { GROUPS, RULES, exampleQuiz, lamQuiz, mimQuiz, nunQuiz, type Quiz } from './tajwid'

// Tajwid lessons and practice: each rule with its meaning, letters, how to
// read it and Qur'anic examples, grouped as taught in TPQ; then a quiz that
// asks which rule applies to a letter pair or an example, with the reason.

const rnd = () => randomInt(1_000_000) / 1_000_000
type QKind = 'campur' | 'nun' | 'mim' | 'lam' | 'contoh'
const make = (k: QKind): Quiz => {
  const kind = k === 'campur' ? (['nun', 'mim', 'lam', 'contoh'] as const)[randomInt(4)] : k
  return kind === 'nun' ? nunQuiz(rnd, randomInt(2) === 1) : kind === 'mim' ? mimQuiz(rnd) : kind === 'lam' ? lamQuiz(rnd) : exampleQuiz(rnd)
}

export default function Tajwid() {
  const t = useT()
  const [mode, setMode] = useState<'belajar' | 'latihan'>('belajar')
  const [group, setGroup] = useState('nun')
  const [qk, setQk] = useState<QKind>('campur')
  const [q, setQ] = useState<Quiz>(() => make('campur'))
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState({ ok: 0, n: 0 })
  const next = (k = qk) => { setQ(make(k)); setPicked(null) }

  return (
    <div className="space-y-5">
      <Segmented label={t('Mode', 'Mode')} value={mode} options={[{ value: 'belajar', label: t('Belajar', 'Learn') }, { value: 'latihan', label: t('Latihan', 'Practice') }]} onChange={(v) => setMode(v as 'belajar' | 'latihan')} />
      {mode === 'belajar' ? <>
        <div className="flex flex-wrap gap-2">{GROUPS.map(([k, i, e]) => <button key={k} type="button" aria-pressed={group === k} onClick={() => setGroup(k)} className={`rounded-full border px-3 py-1 text-sm ${group === k ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{t(i, e)}</button>)}</div>
        <div className="grid gap-3 md:grid-cols-2">{RULES.filter((r) => r.group === group).map((r) => (
          <div key={r.id} className="space-y-2 rounded-xl border p-3">
            <div><span className="font-semibold">{r.name}</span> <span className="text-sm text-muted-foreground">· {t(...r.meaning)}</span></div>
            <p className="text-sm">{t(...r.how)}</p>
            {r.letters && <div className="flex flex-wrap gap-1" dir="rtl">{[...r.letters].map((l) => <span key={l} className="flex size-9 items-center justify-center rounded-lg border text-xl" style={{ fontFamily: AR_FONT }}>{l}</span>)}</div>}
            <div className="flex flex-wrap gap-3" dir="rtl">{r.examples.map((ex) => <span key={ex} className="rounded-lg bg-muted/50 px-3 py-1 text-2xl leading-[1.8]" style={{ fontFamily: AR_FONT }}>{ex}</span>)}</div>
          </div>))}</div>
      </> : <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <Segmented label={t('Jenis soal', 'Question type')} value={qk} options={[{ value: 'campur', label: t('Campur', 'Mixed') }, { value: 'nun', label: t('Nun/tanwin', 'Nun/tanween') }, { value: 'mim', label: t('Mim sukun', 'Mim sakinah') }, { value: 'lam', label: t('Alif lam', 'Al-') }, { value: 'contoh', label: t('Contoh ayat', 'Examples') }]} onChange={(v) => { setQk(v as QKind); next(v as QKind) }} />
          <span className="text-sm text-muted-foreground">{t(`Benar ${score.ok} dari ${score.n}`, `${score.ok} of ${score.n} right`)}</span>
        </div>
        <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-2xl border-2 p-4">
          <span className="text-xs text-muted-foreground">{q.prompt === 'waqaf' ? t('dibaca berhenti (waqaf) di akhir', 'read stopping at the end') : t('Hukum bacaan yang tepat?', 'Which rule applies?')}</span>
          <span className="text-6xl leading-[1.8]" style={{ fontFamily: AR_FONT }} dir="rtl">{q.ar}</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">{q.options.map((o) => { const right = o === q.answer, chosen = picked === o; return <button key={o} type="button" disabled={!!picked} onClick={() => { setPicked(o); setScore({ ok: score.ok + (right ? 1 : 0), n: score.n + 1 }) }} className={`flex h-12 items-center justify-center gap-2 rounded-xl border font-medium ${picked && right ? 'border-emerald-500 bg-emerald-500/15' : chosen ? 'border-red-500 bg-red-500/15' : ''}`}>{picked && right && <Check className="size-4 text-emerald-500" />}{chosen && !right && <X className="size-4 text-red-500" />}{o}</button> })}</div>
        {picked && <div className="space-y-2"><p className="text-sm text-muted-foreground" dir="auto">{picked === q.answer ? t('Benar! ', 'Right! ') : t(`Jawaban: ${q.answer}. `, `Answer: ${q.answer}. `)}{q.how ? t(...q.how) : <span style={{ fontFamily: AR_FONT }}>{q.explain}</span>}</p>
          <button type="button" onClick={() => next()} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Shuffle className="size-4" />{t('Soal berikutnya', 'Next question')}</button></div>}
      </div>}
      <Note>{t('Ringkasan hukum tajwid dasar seperti diajarkan di TPQ, dengan contoh dari ayat Al-Qur’an. Panjang mad dihitung dalam harakat (ketukan). Praktik bacaan tetap perlu didengar dan dikoreksi langsung oleh ustadz.', 'A summary of basic tajwid as taught in TPQ, with examples from the Qur’an. Madd length is counted in harakat (beats). Recitation still needs to be heard and corrected by a teacher.')}</Note>
    </div>
  )
}
