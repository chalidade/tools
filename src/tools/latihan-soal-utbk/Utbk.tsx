import { Check, RotateCcw, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Note, Stat, Stats } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useNow } from '@/lib/alarm'
import { useT } from '@/lib/i18n'
import { makeSet, type Kind, type Q } from './gen'

// UTBK-style reasoning drill: a fresh set of generated questions
// (quantitative reasoning, general reasoning or both), a countdown, one
// question at a time with navigation, then the score per topic and every
// explanation. Questions are built on the fly, so each set is new.

type Phase = 'setup' | 'run' | 'done'
const LETTERS = 'ABCDE'

export default function Utbk() {
  const t = useT()
  const [kinds, setKinds] = useState<Kind[]>(['pk', 'pu'])
  const [count, setCount] = useState(10)
  const [perQ, setPerQ] = useState(90)
  const [phase, setPhase] = useState<Phase>('setup')
  const [qs, setQs] = useState<Q[]>([])
  const [ans, setAns] = useState<(number | null)[]>([])
  const [i, setI] = useState(0)
  const [end, setEnd] = useState(0)
  const now = useNow(500, phase === 'run')
  const left = Math.max(0, Math.round((end - now) / 1000))
  useEffect(() => { if (phase === 'run' && end && now >= end) setPhase('done') }, [now, end, phase])
  const start = () => { const set = makeSet(kinds.length ? kinds : ['pk'], count); setQs(set); setAns(set.map(() => null)); setI(0); setEnd(Date.now() + count * perQ * 1000); setPhase('run') }
  const right = qs.filter((q, k) => ans[k] === q.answer).length
  const topics = [...new Set(qs.map((q) => q.topic))].map((tp) => ({ tp, n: qs.filter((q) => q.topic === tp).length, ok: qs.filter((q, k) => q.topic === tp && ans[k] === q.answer).length }))
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  if (phase === 'setup') return (
    <div className="space-y-5">
      <div className="space-y-1 text-sm"><div>{t('Jenis soal', 'Question types')}</div><div className="flex flex-wrap gap-2">{([['pk', 'Penalaran kuantitatif', 'Quantitative reasoning'], ['pu', 'Penalaran umum (logika)', 'General reasoning (logic)']] as [Kind, string, string][]).map(([k, i2, e]) => <button key={k} type="button" aria-pressed={kinds.includes(k)} onClick={() => setKinds(kinds.includes(k) ? kinds.filter((x) => x !== k) : [...kinds, k])} className={`rounded-full border px-3 py-1 ${kinds.includes(k) ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{t(i2, e)}</button>)}</div></div>
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Jumlah soal', 'Questions')} value={String(count)} options={['5', '10', '20', '30'].map((x) => ({ value: x, label: x }))} onChange={(v) => setCount(+v)} />
        <Segmented label={t('Waktu per soal', 'Time per question')} value={String(perQ)} options={[['60', '60 dtk', '60 s'], ['90', '90 dtk', '90 s'], ['120', '2 mnt', '2 min']].map(([v, i2, e]) => ({ value: v, label: t(i2, e) }))} onChange={(v) => setPerQ(+v)} />
      </div>
      <button type="button" onClick={start} disabled={!kinds.length} className="h-11 rounded-lg bg-brand-fill px-6 font-medium text-brand-ink disabled:opacity-50">{t(`Mulai ${count} soal · ${mmss(count * perQ)}`, `Start ${count} questions · ${mmss(count * perQ)}`)}</button>
      <Note>{t('Soal dibuat acak oleh alat ini dengan gaya tes penalaran UTBK (deret, perbandingan kuantitatif, persentase, kecepatan, logika silogisme dan implikasi), bukan soal asli UTBK. Setiap set berbeda, lengkap dengan pembahasan.', 'Questions are generated here in the style of UTBK reasoning tests (series, quantitative comparison, percentages, speed, syllogisms and implication), not real past papers. Every set is new and comes with explanations.')}</Note>
    </div>
  )

  if (phase === 'run') { const q = qs[i]; return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm"><span>{t(`Soal ${i + 1} dari ${qs.length}`, `Question ${i + 1} of ${qs.length}`)} · <span className="text-muted-foreground">{q.topic}</span></span><span className={`font-mono text-lg ${left < 60 ? 'text-red-500' : ''}`}>{mmss(left)}</span></div>
      <div className="flex flex-wrap gap-1">{qs.map((_, k) => <button key={k} type="button" onClick={() => setI(k)} className={`size-8 rounded border text-xs ${k === i ? 'border-brand-2' : ''} ${ans[k] !== null ? 'bg-brand-fill text-brand-ink' : ''}`}>{k + 1}</button>)}</div>
      <p className="text-lg whitespace-pre-line">{q.q}</p>
      <div className="space-y-2">{q.options.map((o, k) => <button key={k} type="button" onClick={() => setAns(ans.map((a, j) => (j === i ? k : a)))} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left ${ans[i] === k ? 'border-brand-2 bg-brand-2/10' : ''}`}><span className="flex size-7 shrink-0 items-center justify-center rounded-full border font-mono text-sm">{LETTERS[k]}</span>{o}</button>)}</div>
      <div className="flex gap-2">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="h-10 flex-1 rounded-lg border text-sm disabled:opacity-40">← {t('Sebelumnya', 'Previous')}</button>
        {i < qs.length - 1 ? <button type="button" onClick={() => setI(i + 1)} className="h-10 flex-1 rounded-lg bg-brand-fill text-sm font-medium text-brand-ink">{t('Berikutnya', 'Next')} →</button>
          : <button type="button" onClick={() => setPhase('done')} className="h-10 flex-1 rounded-lg bg-brand-fill text-sm font-medium text-brand-ink">{t(`Selesai (${ans.filter((a) => a !== null).length}/${qs.length} dijawab)`, `Finish (${ans.filter((a) => a !== null).length}/${qs.length} answered)`)}</button>}
      </div>
    </div>) }

  return (
    <div className="space-y-5">
      <Stats cols={3}>
        <Stat label={t('Benar', 'Correct')} value={`${right}/${qs.length}`} tone={right / qs.length >= 0.7 ? 'good' : 'bad'} sub={`${Math.round((right / qs.length) * 100)}%`} />
        <Stat label={t('Salah', 'Wrong')} value={ans.filter((a, k) => a !== null && a !== qs[k].answer).length} />
        <Stat label={t('Kosong', 'Blank')} value={ans.filter((a) => a === null).length} sub={left === 0 ? t('waktu habis', 'time up') : ''} />
      </Stats>
      <div className="flex flex-wrap gap-2 text-sm">{topics.map((x) => <span key={x.tp} className="rounded-full border px-3 py-1">{x.tp}: {x.ok}/{x.n}</span>)}</div>
      <div className="space-y-3">{qs.map((q, k) => { const ok = ans[k] === q.answer; return (
        <div key={k} className={`rounded-xl border p-3 text-sm ${ok ? 'border-emerald-500/50' : 'border-red-500/50'}`}>
          <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">{ok ? <Check className="size-4 text-emerald-500" /> : <X className="size-4 text-red-500" />}{k + 1}. {q.topic}</div>
          <p className="whitespace-pre-line">{q.q}</p>
          <p className="mt-1">{t('Jawaban', 'Answer')}: <b>{LETTERS[q.answer]}. {q.options[q.answer]}</b>{ans[k] !== null && !ok && <span className="text-red-500"> · {t('kamu', 'yours')}: {LETTERS[ans[k]!]}. {q.options[ans[k]!]}</span>}</p>
          <p className="mt-1 text-muted-foreground">{q.explain}</p>
        </div>) })}</div>
      <button type="button" onClick={() => setPhase('setup')} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><RotateCcw className="size-4" />{t('Set soal baru', 'New set')}</button>
    </div>
  )
}
