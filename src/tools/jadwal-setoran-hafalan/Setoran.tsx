import { Printer } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { SURAH_NAMES } from '@/tools/buku-prestasi-iqro-tahfidz/quran'
import { ranges, verseOrder, type V } from './setoran'

// Memorisation schedule for a santri: target juz, the order (from juz 30,
// short surahs first), new verses per setoran day or a finish date, which
// weekdays have setoran, and a murojaah (review) day each week → a dated
// list of what to recite, with ticks saved and a printable card.

interface S { name: string; from: number; to: number; desc: boolean; surahRev: boolean; mode: 'ayat' | 'target'; perDay: string; finish: string; start: string; days: number[]; muro: number; done: string[] }
const WD: [string, string][] = [['Min', 'Sun'], ['Sen', 'Mon'], ['Sel', 'Tue'], ['Rab', 'Wed'], ['Kam', 'Thu'], ['Jum', 'Fri'], ['Sab', 'Sat']]
const add = (iso: string, d: number) => { const x = new Date(`${iso}T12:00`); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10) }

export default function Setoran() {
  const t = useT()
  const today = todayIso()
  const [s, setS] = useSaved<S>('jadwal-setoran-hafalan', () => ({ name: 'Ahmad Fauzan', from: 30, to: 30, desc: true, surahRev: true, mode: 'ayat', perDay: '5', finish: add(today, 120), start: today, days: [1, 2, 3, 4, 6], muro: 5, done: [] }))
  const lo = Math.min(s.from, s.to), hi = Math.max(s.from, s.to)
  const juz = Array.from({ length: hi - lo + 1 }, (_, k) => lo + k)
  const order = verseOrder(s.desc ? [...juz].reverse() : juz, s.surahRev)
  const setDays = s.days.filter((d) => d !== s.muro)
  // count setoran days until finish to derive per-day in target mode
  const countDays = (end: string) => { let n = 0; for (let d = s.start; d <= end; d = add(d, 1)) if (setDays.includes(new Date(`${d}T12:00`).getDay())) n++; return n }
  const per = Math.max(1, s.mode === 'ayat' ? Math.floor(Number(s.perDay) || 5) : Math.ceil(order.length / Math.max(1, countDays(s.finish))))
  const plan: { date: string; kind: 'new' | 'muro'; vs: V[] }[] = []
  let i = 0, guard = 0, weekNew: V[] = []
  for (let d = s.start; i < order.length && guard < 3660; d = add(d, 1), guard++) {
    const wd = new Date(`${d}T12:00`).getDay()
    if (wd === s.muro && weekNew.length) { plan.push({ date: d, kind: 'muro', vs: weekNew }); weekNew = [] }
    else if (setDays.includes(wd)) { const chunk = order.slice(i, i + per); i += chunk.length; weekNew = [...weekNew, ...chunk]; plan.push({ date: d, kind: 'new', vs: chunk }) }
  }
  const last = plan.filter((p) => p.kind === 'new').pop()
  const label = (vs: V[]) => ranges(vs).map(([su, a, b]) => `${SURAH_NAMES[su - 1]} ${a === b ? a : `${a}–${b}`}`).join(', ')
  const dstr = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', year: '2-digit' })
  const doneNew = plan.filter((p) => p.kind === 'new' && s.done.includes(p.date)).reduce((a, p) => a + p.vs.length, 0)
  const toggle = (d: string) => setS({ ...s, done: s.done.includes(d) ? s.done.filter((x) => x !== d) : [...s.done, d] })
  const print = () => printHtml(t('Jadwal setoran', 'Memorisation schedule'), `<h1>${escapeHtml(t('Jadwal Setoran Hafalan', 'Memorisation Schedule'))}</h1><p>${escapeHtml(s.name)} · ${escapeHtml(t(`Juz ${lo === hi ? lo : `${lo}–${hi}`}, ${order.length} ayat, ${per} ayat per setoran`, `Juz ${lo === hi ? lo : `${lo}–${hi}`}, ${order.length} verses, ${per} per session`))}</p><table><thead><tr><th style="width:110px">${escapeHtml(t('Tanggal', 'Date'))}</th><th>${escapeHtml(t('Setoran', 'Recite'))}</th><th style="width:70px">${escapeHtml(t('Nilai', 'Grade'))}</th><th style="width:80px">${escapeHtml(t('Paraf ustadz', 'Teacher'))}</th></tr></thead><tbody>${plan.map((p) => `<tr><td>${escapeHtml(dstr(p.date))}</td><td>${p.kind === 'muro' ? `<i>${escapeHtml(t('Murojaah', 'Review'))}:</i> ` : ''}${escapeHtml(label(p.vs))}</td><td></td><td></td></tr>`).join('')}</tbody></table>`)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2"><Field label={t('Nama santri', 'Student')} numeric={false} value={s.name} onChange={(v) => setS({ ...s, name: v })} /></div>
        <label className="space-y-1 text-sm"><span>{t('Dari juz', 'From juz')}</span><select className={inputCls} value={s.from} onChange={(e) => setS({ ...s, from: +e.target.value })}>{Array.from({ length: 30 }, (_, k) => <option key={k} value={k + 1}>{k + 1}</option>)}</select></label>
        <label className="space-y-1 text-sm"><span>{t('Sampai juz', 'To juz')}</span><select className={inputCls} value={s.to} onChange={(e) => setS({ ...s, to: +e.target.value })}>{Array.from({ length: 30 }, (_, k) => <option key={k} value={k + 1}>{k + 1}</option>)}</select></label>
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Urutan juz', 'Juz order')} value={s.desc ? 'd' : 'a'} options={[{ value: 'd', label: t('dari juz terbesar', 'highest first') }, { value: 'a', label: t('dari juz terkecil', 'lowest first') }]} onChange={(v) => setS({ ...s, desc: v === 'd' })} />
        <Segmented label={t('Urutan surat dalam juz', 'Surahs within a juz')} value={s.surahRev ? 'r' : 'm'} options={[{ value: 'r', label: t('dari akhir (An-Nas dulu)', 'from the end (An-Nas first)') }, { value: 'm', label: t('urut mushaf', 'mushaf order') }]} onChange={(v) => setS({ ...s, surahRev: v === 'r' })} />
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Atur dengan', 'Set by')} value={s.mode} options={[{ value: 'ayat', label: t('ayat per setoran', 'verses per session') }, { value: 'target', label: t('tanggal khatam target', 'target finish date') }]} onChange={(v) => setS({ ...s, mode: v as S['mode'] })} />
        {s.mode === 'ayat' ? <div className="w-36"><Field label={t('Ayat per setoran', 'Verses per session')} value={s.perDay} onChange={(v) => setS({ ...s, perDay: v })} /></div> : <div className="w-44"><Field label={t('Target selesai', 'Finish by')} type="date" numeric={false} value={s.finish} onChange={(v) => setS({ ...s, finish: v })} /></div>}
        <div className="w-44"><Field label={t('Mulai', 'Start')} type="date" numeric={false} value={s.start} onChange={(v) => setS({ ...s, start: v })} /></div>
      </div>
      <div className="flex flex-wrap items-end gap-4 text-sm">
        <div className="space-y-1"><div>{t('Hari setoran', 'Session days')}</div><div className="flex gap-1">{WD.map((w, d) => <button key={d} type="button" aria-pressed={s.days.includes(d)} onClick={() => setS({ ...s, days: s.days.includes(d) ? s.days.filter((x) => x !== d) : [...s.days, d] })} className={`h-10 w-11 rounded-lg border text-xs ${s.days.includes(d) ? 'bg-brand-fill text-brand-ink' : ''}`}>{t(...w)}</button>)}</div></div>
        <label className="space-y-1"><span>{t('Hari murojaah pekan itu', 'Weekly review day')}</span><select className={`${inputCls} w-36 max-w-36`} value={s.muro} onChange={(e) => setS({ ...s, muro: +e.target.value })}><option value={-1}>{t('tidak ada', 'none')}</option>{WD.map((w, d) => <option key={d} value={d}>{t(...w)}</option>)}</select></label>
      </div>
      <Stats cols={4}>
        <Stat label={t('Target', 'Target')} value={t(`${order.length} ayat`, `${order.length} verses`)} sub={`juz ${lo === hi ? lo : `${lo}–${hi}`}`} />
        <Stat label={t('Per setoran', 'Per session')} value={t(`${per} ayat`, `${per} verses`)} />
        <Stat label={t('Perkiraan khatam', 'Expected finish')} value={last ? dstr(last.date) : '–'} sub={t(`${plan.filter((p) => p.kind === 'new').length} kali setoran`, `${plan.filter((p) => p.kind === 'new').length} sessions`)} tone={s.mode === 'target' && last && last.date > s.finish ? 'bad' : undefined} />
        <Stat label={t('Sudah disetor', 'Recited')} value={`${Math.round((doneNew / Math.max(1, order.length)) * 100)}%`} tone="good" sub={t(`${doneNew} ayat`, `${doneNew} verses`)} />
      </Stats>
      <div className="max-h-[32rem] space-y-1 overflow-y-auto rounded-xl border p-2">{plan.map((p) => (
        <label key={p.date} className={`flex items-start gap-3 rounded-lg px-2 py-1.5 text-sm ${p.date === today ? 'bg-brand-2/10' : ''} ${p.kind === 'muro' ? 'text-muted-foreground' : ''}`}>
          <input type="checkbox" className="mt-1" checked={s.done.includes(p.date)} onChange={() => toggle(p.date)} />
          <span className="w-32 shrink-0 font-mono text-xs leading-6">{dstr(p.date)}</span>
          <span className={s.done.includes(p.date) ? 'line-through opacity-60' : ''}>{p.kind === 'muro' && <b className="mr-1">{t('Murojaah:', 'Review:')}</b>}{label(p.vs)}</span>
        </label>))}</div>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak kartu setoran', 'Print schedule card')}</button>
      <Note>{t('Jumlah ayat mengikuti riwayat Hafs (6.236 ayat) dan pembagian juz mushaf standar. Ayat panjang (mis. Al-Baqarah) lebih berat dari ayat pendek juz 30, jadi sesuaikan jumlah ayat per setoran dengan kemampuan santri. Murojaah mengulang semua ayat baru pekan itu.', 'Verse counts follow the Hafs reading (6,236 verses) and standard juz divisions. Long verses (e.g. Al-Baqarah) weigh more than the short ones of juz 30, so set the verses per session to the student. The review day repeats all new verses of that week.')}</Note>
    </div>
  )
}
