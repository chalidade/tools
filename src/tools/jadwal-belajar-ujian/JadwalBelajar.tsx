import { Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, Warn, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { plan, topicList, type Exam } from './plan'

// Exam dates and topics → a day-by-day study plan: nearest exam first, a
// review the day before each exam, subjects mixed within a day, rest days
// left free; ticks are saved, and the plan prints as a checklist.

interface S { start: string; slots: string; rest: number[]; exams: Exam[]; done: string[] }
const WD: [string, string][] = [['Min', 'Sun'], ['Sen', 'Mon'], ['Sel', 'Tue'], ['Rab', 'Wed'], ['Kam', 'Thu'], ['Jum', 'Fri'], ['Sab', 'Sat']]
const add = (iso: string, d: number) => { const x = new Date(`${iso}T12:00`); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10) }
const HUE = ['#84cc16', '#38bdf8', '#f59e0b', '#f472b6', '#a78bfa', '#2dd4bf', '#fb7185', '#facc15']

export default function JadwalBelajar() {
  const t = useT()
  const today = todayIso()
  const [s, setS] = useSaved<S>('jadwal-belajar-ujian', () => ({
    start: today, slots: '3', rest: [0], done: [],
    exams: [
      { id: rowId(), subject: 'Matematika', date: add(today, 8), topics: 'Limit fungsi, Turunan, Aplikasi turunan, Integral tak tentu', sessions: 2 },
      { id: rowId(), subject: 'Fisika', date: add(today, 10), topics: 'Gerak lurus, Hukum Newton, Usaha dan energi, Momentum', sessions: 1 },
      { id: rowId(), subject: 'Bahasa Inggris', date: add(today, 12), topics: 'Reading comprehension, Tenses, Report text', sessions: 1 },
      { id: rowId(), subject: 'Kimia', date: add(today, 13), topics: 'Stoikiometri, Termokimia, Laju reaksi, Kesetimbangan', sessions: 2 },
    ],
  }))
  const slots = Math.max(1, Math.min(8, Math.floor(Number(s.slots) || 3)))
  const r = plan(s.exams, s.start || today, slots, s.rest)
  const color = (e: Exam) => HUE[s.exams.findIndex((x) => x.id === e.id) % HUE.length]
  const keyOf = (d: string, i: number) => `${d}#${i}`
  const toggle = (k: string) => setS({ ...s, done: s.done.includes(k) ? s.done.filter((x) => x !== k) : [...s.done, k] })
  const upd = (id: string, p: Partial<Exam>) => setS({ ...s, exams: s.exams.map((e) => (e.id === id ? { ...e, ...p } : e)) })
  const dstr = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'short' })
  const slotText = (sl: { exam: Exam; topic: string; review?: boolean }) => (sl.review ? t(`Ulang semua materi ${sl.exam.subject} + latihan soal`, `Review all of ${sl.exam.subject} + practice questions`) : `${sl.exam.subject}: ${sl.topic}`)
  const doneCount = r.days.reduce((a, d) => a + d.slots.filter((_, i) => s.done.includes(keyOf(d.date, i))).length, 0)
  const allSlots = r.days.reduce((a, d) => a + d.slots.length, 0)
  const print = () => printHtml(t('Jadwal belajar', 'Study plan'), `<h1>${escapeHtml(t('Jadwal Belajar Ujian', 'Exam Study Plan'))}</h1><table><thead><tr><th style="width:150px">${escapeHtml(t('Hari', 'Day'))}</th><th>${escapeHtml(t('Belajar', 'Study'))}</th></tr></thead><tbody>${r.days.map((d) => `<tr><td>${escapeHtml(dstr(d.date))}</td><td>${d.exams.map((e) => `<b>${escapeHtml(t('UJIAN', 'EXAM'))}: ${escapeHtml(e.subject)}</b><br>`).join('')}${d.rest ? `<i>${escapeHtml(t('Istirahat', 'Rest'))}</i>` : d.slots.map((sl) => `☐ ${escapeHtml(slotText(sl))}`).join('<br>')}</td></tr>`).join('')}</tbody></table>`)

  return (
    <div className="space-y-5">
      <div className="space-y-2">{s.exams.map((e) => (
        <div key={e.id} className="space-y-2 rounded-xl border p-2" style={{ borderLeft: `4px solid ${color(e)}` }}>
          <div className="flex flex-wrap items-center gap-2">
            <input className={`${inputCls} min-w-0 flex-1 basis-40 font-medium`} value={e.subject} onChange={(ev) => upd(e.id, { subject: ev.target.value })} aria-label={t('Mata pelajaran', 'Subject')} />
            <input type="date" className={`${inputCls} w-40 max-w-40`} value={e.date} onChange={(ev) => upd(e.id, { date: ev.target.value })} aria-label={t('Tanggal ujian', 'Exam date')} />
            <label className="flex items-center gap-1 text-xs">{t('sesi/materi', 'sessions/topic')}<select className={`${inputCls} w-16 max-w-16`} value={e.sessions} onChange={(ev) => upd(e.id, { sessions: +ev.target.value })}>{[1, 2, 3].map((x) => <option key={x}>{x}</option>)}</select></label>
            <button type="button" onClick={() => setS({ ...s, exams: s.exams.filter((x) => x.id !== e.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-4" /></button>
          </div>
          <input className={inputCls} value={e.topics} onChange={(ev) => upd(e.id, { topics: ev.target.value })} placeholder={t('Materi, dipisah koma', 'Topics, comma-separated')} aria-label={t('Materi', 'Topics')} />
        </div>))}
        <button type="button" onClick={() => setS({ ...s, exams: [...s.exams, { id: rowId(), subject: '', date: add(today, 14), topics: '', sessions: 1 }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Ujian', 'Exam')}</button>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-44"><Field label={t('Mulai belajar', 'Start studying')} type="date" numeric={false} value={s.start} onChange={(v) => setS({ ...s, start: v })} /></div>
        <div className="w-36"><Field label={t('Sesi per hari', 'Sessions a day')} value={s.slots} onChange={(v) => setS({ ...s, slots: v })} hint={t('±45 menit per sesi', '±45 min each')} /></div>
        <div className="space-y-1 text-sm"><div>{t('Hari libur belajar', 'Rest days')}</div><div className="flex gap-1">{WD.map((w, i) => <button key={i} type="button" aria-pressed={s.rest.includes(i)} onClick={() => setS({ ...s, rest: s.rest.includes(i) ? s.rest.filter((x) => x !== i) : [...s.rest, i] })} className={`h-10 w-11 rounded-lg border text-xs ${s.rest.includes(i) ? 'bg-brand-fill text-brand-ink' : ''}`}>{t(...w)}</button>)}</div></div>
      </div>
      <Stats cols={3}>
        <Stat label={t('Sesi terjadwal', 'Sessions planned')} value={allSlots} sub={t(`${r.total} sesi materi + ulangan`, `${r.total} topic sessions + reviews`)} />
        <Stat label={t('Sudah dikerjakan', 'Done')} value={`${doneCount}/${allSlots}`} tone={allSlots && doneCount === allSlots ? 'good' : undefined} />
        <Stat label={t('Tidak muat', 'Did not fit')} value={r.left.length} tone={r.left.length ? 'bad' : 'good'} />
      </Stats>
      {r.left.length > 0 && <Warn>{t(`${r.left.length} sesi tidak muat sebelum ujiannya: ${r.left.slice(0, 5).map((x) => `${x.exam.subject} – ${x.topic}`).join('; ')}${r.left.length > 5 ? '…' : ''}. Tambah sesi per hari, mulai lebih awal, atau kurangi hari libur.`, `${r.left.length} sessions do not fit before their exam: ${r.left.slice(0, 5).map((x) => `${x.exam.subject} – ${x.topic}`).join('; ')}${r.left.length > 5 ? '…' : ''}. Add sessions a day, start earlier or drop a rest day.`)}</Warn>}
      <div className="space-y-2">{r.days.map((d) => (
        <div key={d.date} className={`rounded-xl border p-2 text-sm ${d.date === today ? 'border-brand-2' : ''}`}>
          <div className="flex items-center gap-2 font-medium">{dstr(d.date)}{d.date === today && <span className="text-xs text-brand-2">{t('hari ini', 'today')}</span>}</div>
          {d.exams.map((e) => <div key={e.id} className="mt-1 rounded px-2 py-0.5 text-xs font-semibold text-black" style={{ background: color(e) }}>{t('UJIAN', 'EXAM')} · {e.subject}</div>)}
          {d.rest ? <div className="text-xs text-muted-foreground italic">{t('Istirahat', 'Rest')}</div> : d.slots.map((sl, i) => (
            <label key={i} className="mt-1 flex items-start gap-2"><input type="checkbox" className="mt-1" checked={s.done.includes(keyOf(d.date, i))} onChange={() => toggle(keyOf(d.date, i))} /><span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ background: color(sl.exam) }} /><span className={s.done.includes(keyOf(d.date, i)) ? 'text-muted-foreground line-through' : ''}>{slotText(sl)}</span></label>))}
          {!d.rest && !d.slots.length && !d.exams.length && <div className="text-xs text-muted-foreground">{t('Kosong — waktu bebas atau latihan soal', 'Free — spare time or practice questions')}</div>}
        </div>))}</div>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak jadwal', 'Print plan')}</button>
      <Note>{t(`Ujian terdekat didahulukan, sehari sebelum ujian ada sesi mengulang, dan satu hari berisi paling banyak 2 sesi mata pelajaran yang sama supaya tidak jenuh. ${topicList(s.exams.map((e) => e.topics).join(',')).length} materi tercatat. Centang tersimpan di peramban ini; bila mengubah ujian, urutan sesi bisa bergeser.`, `Nearest exam first, a review session the day before each exam, and at most 2 sessions of one subject a day to keep it fresh. ${topicList(s.exams.map((e) => e.topics).join(',')).length} topics listed. Ticks are saved in this browser; editing exams may shift the sessions.`)}</Note>
    </div>
  )
}
