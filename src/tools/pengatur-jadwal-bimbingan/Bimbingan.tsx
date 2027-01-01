import { CalendarPlus, Plus, Printer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Field, Note, Stat, Stats, inputCls } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Thesis supervision log for lecturers: each supervisee (name, ID, title,
// stage), sessions with date, time, notes and the next task with a due
// date; the dashboard shows upcoming sessions, overdue tasks and who has
// gone quiet; sessions export to a calendar (.ics) and each student's
// logbook prints with a signature column (the "kartu bimbingan").

const STAGES: [string, string][] = [['Judul', 'Topic'], ['Bab 1–3 / proposal', 'Chapters 1–3 / proposal'], ['Seminar proposal', 'Proposal defence'], ['Penelitian / data', 'Research / data'], ['Bab 4–5', 'Chapters 4–5'], ['Seminar hasil', 'Results seminar'], ['Sidang', 'Final defence'], ['Revisi akhir', 'Final revisions'], ['Selesai', 'Done']]

interface Sess { id: string; date: string; time: string; topic: string; notes: string; task: string; due: string; done: boolean }
interface Stu { id: string; name: string; nim: string; title: string; stage: number; role: string; sessions: Sess[] }
interface S { lecturer: string; quietDays: string; stus: Stu[] }

const addDays = (iso: string, d: number) => { const x = new Date(`${iso}T12:00`); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10) }
const diff = (a: string, b: string) => Math.round((new Date(`${a}T12:00`).getTime() - new Date(`${b}T12:00`).getTime()) / 864e5)

export default function Bimbingan() {
  const t = useT()
  const today = todayIso()
  const [s, setS] = useSaved<S>('pengatur-jadwal-bimbingan', () => ({
    lecturer: 'Dr. Rina Kusuma, M.Pd.', quietDays: '30',
    stus: [
      { id: rowId(), name: 'Ayu Lestari', nim: '2001001', title: 'Pengaruh PjBL terhadap Kemampuan Berpikir Kritis Siswa SD', stage: 4, role: t('Pembimbing 1', 'Supervisor 1'), sessions: [
        { id: rowId(), date: addDays(today, -40), time: '09:00', topic: 'Bab 3', notes: t('Perbaiki teknik sampling, tambah uji validitas.', 'Fix the sampling method, add validity tests.'), task: t('Revisi bab 3', 'Revise chapter 3'), due: addDays(today, -26), done: true },
        { id: rowId(), date: addDays(today, -12), time: '10:00', topic: t('Hasil analisis', 'Analysis results'), notes: t('Uji normalitas ok, lanjut uji-t.', 'Normality ok, go on with the t-test.'), task: t('Draf bab 4', 'Draft chapter 4'), due: addDays(today, 2), done: false },
        { id: rowId(), date: addDays(today, 3), time: '13:00', topic: 'Bab 4', notes: '', task: '', due: '', done: false },
      ] },
      { id: rowId(), name: 'Bima Saputra', nim: '2001014', title: 'Media Pembelajaran Interaktif Pecahan Kelas IV', stage: 1, role: t('Pembimbing 1', 'Supervisor 1'), sessions: [
        { id: rowId(), date: addDays(today, -45), time: '14:00', topic: t('Judul', 'Topic'), notes: t('Judul disetujui, susun latar belakang.', 'Topic approved, write the background.'), task: t('Draf bab 1', 'Draft chapter 1'), due: addDays(today, -31), done: false },
      ] },
      { id: rowId(), name: 'Citra Dewi', nim: '2001020', title: 'Analisis Kesulitan Membaca Permulaan Kelas I', stage: 2, role: t('Pembimbing 2', 'Supervisor 2'), sessions: [
        { id: rowId(), date: addDays(today, -5), time: '09:30', topic: t('Persiapan seminar', 'Defence prep'), notes: '', task: t('Kirim PPT seminar', 'Send defence slides'), due: addDays(today, 1), done: false },
      ] },
    ],
  }))
  const [open, setOpen] = useState<string | null>(s.stus[0]?.id ?? null)
  const quiet = Math.max(1, Number(s.quietDays) || 30)
  const upd = (id: string, p: Partial<Stu>) => setS({ ...s, stus: s.stus.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const updSess = (st: Stu, sid: string, p: Partial<Sess>) => upd(st.id, { sessions: st.sessions.map((x) => (x.id === sid ? { ...x, ...p } : x)) })
  const all = s.stus.flatMap((st) => st.sessions.map((se) => ({ st, se })))
  const upcoming = all.filter(({ se }) => se.date >= today).sort((a, b) => (a.se.date + a.se.time).localeCompare(b.se.date + b.se.time))
  const overdue = all.filter(({ se }) => se.task && se.due && !se.done && se.due < today)
  const lastMet = (st: Stu) => st.sessions.filter((x) => x.date <= today).map((x) => x.date).sort().pop()
  const quietList = s.stus.filter((st) => st.stage < STAGES.length - 1 && (() => { const l = lastMet(st); return !l || diff(today, l) > quiet })())
  const dstr = (iso: string) => (iso ? new Date(`${iso}T12:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '')
  const ics = () => {
    const esc = (v: string) => v.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, '\\n')
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)
    const ev = upcoming.map(({ st, se }) => { const d = se.date.replace(/-/g, ''); const tm = (se.time || '09:00').replace(':', '') + '00'; const endH = String(Math.min(23, Number(tm.slice(0, 2)) + 1)).padStart(2, '0'); return `BEGIN:VEVENT\r\nUID:${se.id}@toowl\r\nDTSTAMP:${stamp}Z\r\nDTSTART:${d}T${tm}\r\nDTEND:${d}T${endH}${tm.slice(2)}\r\nSUMMARY:${esc(`${t('Bimbingan', 'Supervision')}: ${st.name}`)}\r\nDESCRIPTION:${esc([se.topic, st.title].filter(Boolean).join(' · '))}\r\nBEGIN:VALARM\r\nTRIGGER:-PT30M\r\nACTION:DISPLAY\r\nDESCRIPTION:${esc(st.name)}\r\nEND:VALARM\r\nEND:VEVENT` }).join('\r\n')
    downloadBlob(new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//toowl//bimbingan//ID\r\n${ev}\r\nEND:VCALENDAR\r\n`], { type: 'text/calendar' }), 'jadwal-bimbingan.ics')
  }
  const print = (st: Stu) => printHtml(`${t('Kartu bimbingan', 'Supervision log')} ${st.name}`, `<h2 style="text-align:center;margin:0">${escapeHtml(t('KARTU BIMBINGAN SKRIPSI', 'THESIS SUPERVISION LOG'))}</h2><table style="margin:12px 0;border:none"><tr><td style="border:none">${escapeHtml(t('Nama', 'Name'))}</td><td style="border:none">: ${escapeHtml(st.name)}</td></tr><tr><td style="border:none">NIM</td><td style="border:none">: ${escapeHtml(st.nim)}</td></tr><tr><td style="border:none">${escapeHtml(t('Judul', 'Title'))}</td><td style="border:none">: ${escapeHtml(st.title)}</td></tr><tr><td style="border:none">${escapeHtml(st.role)}</td><td style="border:none">: ${escapeHtml(s.lecturer)}</td></tr></table><table><thead><tr><th>No</th><th>${escapeHtml(t('Tanggal', 'Date'))}</th><th>${escapeHtml(t('Materi', 'Topic'))}</th><th>${escapeHtml(t('Catatan / arahan', 'Notes / advice'))}</th><th style="width:90px">${escapeHtml(t('Paraf dosen', 'Lecturer’s initials'))}</th></tr></thead><tbody>${[...st.sessions].filter((x) => x.date <= today).sort((a, b) => a.date.localeCompare(b.date)).map((x, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(dstr(x.date))}</td><td>${escapeHtml(x.topic)}</td><td>${escapeHtml([x.notes, x.task && `${t('Tugas', 'Task')}: ${x.task}`].filter(Boolean).join(' — '))}</td><td style="height:34px"></td></tr>`).join('')}${Array.from({ length: 4 }, () => '<tr><td>&nbsp;</td><td></td><td></td><td></td><td style="height:34px"></td></tr>').join('')}</tbody></table>`)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3"><Field label={t('Nama dosen', 'Lecturer')} numeric={false} value={s.lecturer} onChange={(v) => setS({ ...s, lecturer: v })} /><Field label={t('Tandai tidak aktif setelah (hari)', 'Flag as quiet after (days)')} value={s.quietDays} onChange={(v) => setS({ ...s, quietDays: v })} /></div>
      <Stats cols={3}>
        <Stat label={t('Jadwal mendatang', 'Upcoming sessions')} value={upcoming.length} sub={upcoming[0] ? `${upcoming[0].st.name} · ${dstr(upcoming[0].se.date)} ${upcoming[0].se.time}` : ''} />
        <Stat label={t('Tugas lewat tenggat', 'Overdue tasks')} value={overdue.length} tone={overdue.length ? 'bad' : 'good'} sub={overdue.map((o) => o.st.name).join(', ')} />
        <Stat label={t(`Tak bimbingan > ${quiet} hari`, `No session in > ${quiet} days`)} value={quietList.length} tone={quietList.length ? 'bad' : 'good'} sub={quietList.map((x) => x.name).join(', ')} />
      </Stats>
      {upcoming.length > 0 && <div className="rounded-xl border p-3 text-sm"><div className="mb-2 flex items-center justify-between font-medium">{t('Agenda', 'Agenda')}<button type="button" onClick={ics} className="inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs"><CalendarPlus className="size-3.5" />{t('Ke kalender (.ics)', 'To calendar (.ics)')}</button></div>
        {upcoming.slice(0, 8).map(({ st, se }) => <div key={se.id} className="flex gap-3 border-t py-1.5"><span className="w-40 shrink-0 font-mono text-xs">{dstr(se.date)} {se.time}</span><span className="font-medium">{st.name}</span><span className="text-muted-foreground">{se.topic}</span>{se.date === today && <span className="ml-auto text-xs font-semibold text-brand-2">{t('hari ini', 'today')}</span>}</div>)}
      </div>}
      <div className="space-y-3">{s.stus.map((st) => {
        const last = lastMet(st)
        return (
          <div key={st.id} className="rounded-xl border">
            <button type="button" onClick={() => setOpen(open === st.id ? null : st.id)} className="flex w-full flex-wrap items-center gap-2 p-3 text-left">
              <span className="font-semibold">{st.name || t('(tanpa nama)', '(no name)')}</span><span className="text-xs text-muted-foreground">{st.nim}</span>
              <span className="rounded-full border px-2 py-0.5 text-xs">{t(...STAGES[st.stage])}</span>
              <span className="ml-auto text-xs text-muted-foreground">{last ? t(`terakhir ${diff(today, last)} hari lalu`, `last ${diff(today, last)} days ago`) : t('belum pernah', 'never')}</span>
            </button>
            {open === st.id && <div className="space-y-3 border-t p-3">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Field label={t('Nama', 'Name')} numeric={false} value={st.name} onChange={(v) => upd(st.id, { name: v })} />
                <Field label="NIM" numeric={false} value={st.nim} onChange={(v) => upd(st.id, { nim: v })} />
                <Field label={t('Peran', 'Role')} numeric={false} value={st.role} onChange={(v) => upd(st.id, { role: v })} />
                <label className="space-y-1 text-sm"><span>{t('Tahap', 'Stage')}</span><select className={inputCls} value={st.stage} onChange={(e) => upd(st.id, { stage: +e.target.value })}>{STAGES.map((x, i) => <option key={i} value={i}>{t(...x)}</option>)}</select></label>
              </div>
              <Field label={t('Judul skripsi/tesis', 'Thesis title')} numeric={false} value={st.title} onChange={(v) => upd(st.id, { title: v })} />
              <div className="space-y-2">{[...st.sessions].sort((a, b) => b.date.localeCompare(a.date)).map((se) => (
                <div key={se.id} className={`space-y-2 rounded-lg border p-2 ${se.date > today ? 'border-dashed' : ''}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <input type="date" className={`${inputCls} w-40 max-w-40`} value={se.date} onChange={(e) => updSess(st, se.id, { date: e.target.value })} aria-label={t('Tanggal', 'Date')} />
                    <input type="time" className={`${inputCls} w-28 max-w-28`} value={se.time} onChange={(e) => updSess(st, se.id, { time: e.target.value })} aria-label={t('Jam', 'Time')} />
                    <input className={`${inputCls} min-w-0 flex-1 basis-40`} value={se.topic} placeholder={t('Materi', 'Topic')} onChange={(e) => updSess(st, se.id, { topic: e.target.value })} aria-label={t('Materi', 'Topic')} />
                    <button type="button" onClick={() => upd(st.id, { sessions: st.sessions.filter((x) => x.id !== se.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-4" /></button>
                  </div>
                  <textarea rows={2} className={`${inputCls} h-auto py-2`} value={se.notes} placeholder={t('Catatan / arahan', 'Notes / advice')} onChange={(e) => updSess(st, se.id, { notes: e.target.value })} aria-label={t('Catatan', 'Notes')} />
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <input className={`${inputCls} min-w-0 flex-1 basis-40`} value={se.task} placeholder={t('Tugas berikutnya', 'Next task')} onChange={(e) => updSess(st, se.id, { task: e.target.value })} aria-label={t('Tugas', 'Task')} />
                    <input type="date" className={`${inputCls} w-40 max-w-40`} value={se.due} onChange={(e) => updSess(st, se.id, { due: e.target.value })} aria-label={t('Tenggat', 'Due')} />
                    <label className="flex items-center gap-1"><input type="checkbox" checked={se.done} onChange={(e) => updSess(st, se.id, { done: e.target.checked })} />{t('selesai', 'done')}</label>
                    {se.task && se.due && !se.done && se.due < today && <span className="text-xs font-semibold text-red-500">{t(`lewat ${diff(today, se.due)} hari`, `${diff(today, se.due)} days late`)}</span>}
                  </div>
                </div>))}</div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => upd(st.id, { sessions: [...st.sessions, { id: rowId(), date: addDays(today, 7), time: '09:00', topic: '', notes: '', task: '', due: '', done: false }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Sesi bimbingan', 'Session')}</button>
                <button type="button" onClick={() => print(st)} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak kartu bimbingan', 'Print log card')}</button>
                <button type="button" onClick={() => { if (window.confirm(t('Hapus mahasiswa ini?', 'Delete this student?'))) setS({ ...s, stus: s.stus.filter((x) => x.id !== st.id) }) }} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm text-red-500"><Trash2 className="size-4" />{t('Hapus', 'Delete')}</button>
              </div>
            </div>}
          </div>)
      })}</div>
      <button type="button" onClick={() => { const id = rowId(); setS({ ...s, stus: [...s.stus, { id, name: '', nim: '', title: '', stage: 0, role: t('Pembimbing 1', 'Supervisor 1'), sessions: [] }] }); setOpen(id) }} className="inline-flex h-10 items-center gap-1 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Mahasiswa bimbingan', 'Supervisee')}</button>
      <Note>{t('Data tersimpan hanya di peramban ini. Sesi bertanggal hari ini atau lebih awal masuk kartu bimbingan; sesi mendatang masuk agenda dan file kalender dengan pengingat 30 menit.', 'Data stays in this browser only. Sessions dated today or earlier go on the log card; future sessions go to the agenda and the calendar file with a 30-minute reminder.')}</Note>
    </div>
  )
}
