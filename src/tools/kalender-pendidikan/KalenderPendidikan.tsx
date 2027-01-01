import { Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { MONTHS, SUPPORTED_YEARS, WEEKDAYS, monthCells, monthGrid, yearHolidays, type Cell } from '@/tools/kalender-cetak/calendar'

// School-year calendar (kaldik): July to June, national holidays and cuti
// bersama from the site's holiday data, the school's own events (holidays,
// assessments, activities) as date ranges, a 5- or 6-day week; effective
// school days counted per month and per semester; prints on one landscape
// A4 with the legend, the event list and the effective-day table.

type Kind = 'libur' | 'ujian' | 'kegiatan' | 'mulai'
interface Ev { id: string; from: string; to: string; kind: Kind; name: string }
interface S { school: string; start: number; six: boolean; cuti: boolean; events: Ev[] }
const KIND: Record<Kind, { label: [string, string]; color: string; off: boolean }> = {
  libur: { label: ['Libur sekolah', 'School holiday'], color: '#fca5a5', off: true },
  ujian: { label: ['Asesmen / ujian', 'Assessment / exam'], color: '#fde047', off: false },
  kegiatan: { label: ['Kegiatan sekolah', 'School activity'], color: '#93c5fd', off: false },
  mulai: { label: ['Hari pertama / MPLS', 'First day / orientation'], color: '#86efac', off: false },
}
const sample = (y: number): Ev[] => [
  ['mulai', `${y}-07-13`, `${y}-07-15`, 'Hari pertama & MPLS'],
  ['ujian', `${y}-09-21`, `${y}-09-25`, 'Asesmen tengah semester ganjil'],
  ['kegiatan', `${y}-10-28`, `${y}-10-28`, 'Peringatan Sumpah Pemuda'],
  ['ujian', `${y}-11-30`, `${y}-12-05`, 'Asesmen akhir semester ganjil'],
  ['kegiatan', `${y}-12-18`, `${y}-12-18`, 'Pembagian rapor'],
  ['libur', `${y}-12-21`, `${y + 1}-01-02`, 'Libur semester ganjil'],
  ['ujian', `${y + 1}-03-22`, `${y + 1}-03-26`, 'Asesmen tengah semester genap'],
  ['ujian', `${y + 1}-06-01`, `${y + 1}-06-08`, 'Asesmen akhir tahun'],
  ['kegiatan', `${y + 1}-06-19`, `${y + 1}-06-19`, 'Pembagian rapor'],
  ['libur', `${y + 1}-06-22`, `${y + 1}-07-10`, 'Libur akhir tahun pelajaran'],
].map(([kind, from, to, name]) => ({ id: rowId(), kind: kind as Kind, from, to, name }))

export default function KalenderPendidikan() {
  const t = useT()
  const years = SUPPORTED_YEARS.filter((y) => SUPPORTED_YEARS.includes(y + 1))
  const [s, setS] = useSaved<S>('kalender-pendidikan', () => { const y = years.includes(2026) ? 2026 : years[0]; return { school: 'SMP Negeri 1 Harapan', start: y, six: false, cuti: true, events: sample(y) } })
  const y = s.start
  const months = Array.from({ length: 12 }, (_, i) => ({ year: i < 6 ? y : y + 1, m: ((i + 6) % 12) + 1 }))
  const hol = new Map([...yearHolidays(y), ...yearHolidays(y + 1)])
  const evOn = (iso: string) => s.events.filter((e) => e.from <= iso && iso <= (e.to || e.from))
  const info = (c: Cell) => {
    const h = hol.get(c.iso)
    const evs = evOn(c.iso)
    const weekend = c.weekday === 0 || (!s.six && c.weekday === 6)
    const holiday = !!h && (!h.cuti || s.cuti)
    const off = weekend || holiday || evs.some((e) => KIND[e.kind].off)
    return { h, evs, weekend, holiday, off }
  }
  const stats = months.map(({ year, m }) => { const cells = monthCells(year, m, { hijri: false, pasaran: false }, hol); return { year, m, cells, eff: cells.filter((c) => !info(c).off).length } })
  const sem1 = stats.slice(0, 6).reduce((a, x) => a + x.eff, 0)
  const sem2 = stats.slice(6).reduce((a, x) => a + x.eff, 0)
  const setEv = (id: string, patch: Partial<Ev>) => setS({ ...s, events: s.events.map((e) => (e.id === id ? { ...e, ...patch } : e)) })
  const bg = (c: Cell) => { const i = info(c); if (i.holiday) return '#ef4444'; const ev = i.evs[0]; if (ev) return KIND[ev.kind].color; return '' }
  const fg = (c: Cell) => { const i = info(c); return i.holiday ? '#fff' : i.weekend ? '#dc2626' : '' }
  const monthTitle = (x: { year: number; m: number }) => `${t(...MONTHS[x.m - 1])} ${x.year}`

  const print = () => {
    const e = escapeHtml
    const grid = (x: (typeof stats)[number]) => `<div class="mo"><b>${monthTitle(x)}</b><table><tr>${WEEKDAYS.map((w, i) => `<th${i === 0 ? ' style="color:#dc2626"' : ''}>${t(...w)}</th>`).join('')}</tr>${monthGrid(x.cells, false).map((r) => `<tr>${r.map((c) => (c ? `<td style="background:${bg(c) || 'transparent'};color:${fg(c) || '#000'}">${c.day}</td>` : '<td></td>')).join('')}</tr>`).join('')}</table><small>${x.eff} ${t('hari efektif', 'school days')}</small></div>`
    const evs = [...s.events].sort((a, b) => a.from.localeCompare(b.from))
    const fmtD = (d: string) => d.split('-').reverse().slice(0, 2).join('/')
    printHtml(t('Kalender pendidikan', 'School calendar'), `<style>@page{size:A4 landscape;margin:8mm}body{font-size:9px}.top{display:grid;grid-template-columns:repeat(6,1fr);gap:3mm}.mo b{font-size:10px}.mo table{margin:1mm 0}.mo td,.mo th{border:0;padding:.6mm;text-align:center;font-size:8.5px}.mo th{background:none}.bot{display:grid;grid-template-columns:2fr 1fr;gap:5mm;margin-top:3mm}.bot td{padding:.6mm 2mm;font-size:8.5px}h1{font-size:15px;text-align:center}.lg span{display:inline-block;width:9px;height:9px;margin:0 3px 0 10px;vertical-align:middle}</style><h1>${t('KALENDER PENDIDIKAN', 'SCHOOL CALENDAR')} ${y}/${y + 1} · ${e(s.school)}</h1><p class="lg" style="text-align:center"><span style="background:#ef4444"></span>${t('Libur nasional', 'Public holiday')}${Object.values(KIND).map((k) => `<span style="background:${k.color}"></span>${t(...k.label)}`).join('')}</p><div class="top">${stats.map(grid).join('')}</div><div class="bot"><table>${evs.map((ev) => `<tr><td style="width:18%">${fmtD(ev.from)}${ev.to && ev.to !== ev.from ? ` – ${fmtD(ev.to)}` : ''}</td><td><span style="display:inline-block;width:8px;height:8px;background:${KIND[ev.kind].color}"></span> ${e(ev.name)}</td></tr>`).join('')}</table><table><tr><th>${t('Bulan', 'Month')}</th><th>${t('Hari efektif', 'School days')}</th></tr>${stats.map((x, i) => `${i === 6 ? `<tr><td><b>${t('Semester ganjil', 'Semester 1')}</b></td><td><b>${sem1}</b></td></tr>` : ''}<tr><td>${monthTitle(x)}</td><td>${x.eff}</td></tr>`).join('')}<tr><td><b>${t('Semester genap', 'Semester 2')}</b></td><td><b>${sem2}</b></td></tr></table></div>`)
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2"><Field label={t('Sekolah', 'School')} numeric={false} value={s.school} onChange={(v) => setS({ ...s, school: v })} /></div>
        <label className="space-y-1 text-sm"><span>{t('Tahun pelajaran', 'School year')}</span><select className={inputCls} value={y} onChange={(ev) => { const ny = +ev.target.value; setS({ ...s, start: ny, events: sample(ny) }) }}>{years.map((yy) => <option key={yy} value={yy}>{yy}/{yy + 1}</option>)}</select></label>
        <Segmented label={t('Hari sekolah', 'School week')} value={s.six ? '6' : '5'} options={[{ value: '5', label: t('5 hari', '5 days') }, { value: '6', label: t('6 hari', '6 days') }]} onChange={(v) => setS({ ...s, six: v === '6' })} />
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.cuti} onChange={(ev) => setS({ ...s, cuti: ev.target.checked })} />{t('Cuti bersama juga libur sekolah', 'Cuti bersama days are school holidays too')}</label>
      <Stats cols={3}>
        <Stat label={t('Hari efektif semester ganjil', 'Semester 1 school days')} value={sem1} />
        <Stat label={t('Hari efektif semester genap', 'Semester 2 school days')} value={sem2} />
        <Stat label={t('Setahun', 'Whole year')} value={sem1 + sem2} sub={t(`≈ ${Math.round((sem1 + sem2) / (s.six ? 6 : 5))} minggu efektif`, `≈ ${Math.round((sem1 + sem2) / (s.six ? 6 : 5))} school weeks`)} />
      </Stats>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {stats.map((x) => (
          <div key={`${x.year}-${x.m}`} className="rounded-xl border p-2">
            <p className="flex justify-between text-sm font-medium"><span>{monthTitle(x)}</span><span className="text-xs text-muted-foreground">{x.eff} {t('efektif', 'days')}</span></p>
            <div className="mt-1 grid grid-cols-7 gap-0.5 text-center text-[11px]">
              {WEEKDAYS.map((w, i) => <span key={i} className={i === 0 ? 'text-red-500' : 'text-muted-foreground'}>{t(...w)}</span>)}
              {monthGrid(x.cells, false).flat().map((c, i) => c ? <span key={i} title={[info(c).h?.name, ...info(c).evs.map((ev) => ev.name)].filter(Boolean).join(' · ')} className="rounded py-0.5" style={{ background: bg(c) || undefined, color: fg(c) || (bg(c) ? '#000' : undefined) }}>{c.day}</span> : <span key={i} />)}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 text-xs"><span><span className="mr-1 inline-block size-3 rounded-sm bg-red-500 align-middle" />{t('Libur nasional', 'Public holiday')}</span>{Object.values(KIND).map((k) => <span key={k.color}><span className="mr-1 inline-block size-3 rounded-sm align-middle" style={{ background: k.color }} />{t(...k.label)}</span>)}</div>
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Agenda sekolah', 'School events')}</p>
        {[...s.events].sort((a, b) => a.from.localeCompare(b.from)).map((ev) => (
          <div key={ev.id} className="flex flex-wrap items-center gap-2">
            <input type="date" className={`${inputCls} w-40 max-w-40`} value={ev.from} onChange={(x) => setEv(ev.id, { from: x.target.value })} aria-label={t('Dari', 'From')} />
            <input type="date" className={`${inputCls} w-40 max-w-40`} value={ev.to} onChange={(x) => setEv(ev.id, { to: x.target.value })} aria-label={t('Sampai', 'To')} />
            <select className={`${inputCls} w-44 max-w-44`} value={ev.kind} onChange={(x) => setEv(ev.id, { kind: x.target.value as Kind })} aria-label={t('Jenis', 'Kind')}>{(Object.keys(KIND) as Kind[]).map((k) => <option key={k} value={k}>{t(...KIND[k].label)}</option>)}</select>
            <input className={`${inputCls} min-w-0 flex-1 basis-48`} value={ev.name} onChange={(x) => setEv(ev.id, { name: x.target.value })} aria-label={t('Nama agenda', 'Event name')} />
            <button type="button" onClick={() => setS({ ...s, events: s.events.filter((x) => x.id !== ev.id) })} aria-label={t('Hapus', 'Delete')} className="text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, events: [...s.events, { id: rowId(), from: `${y}-08-17`, to: '', kind: 'kegiatan', name: '' }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah agenda', 'Add event')}</button>
      </div>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak kalender (A4 lanskap)', 'Print calendar (A4 landscape)')}</button>
      <Note>{t('Libur nasional dan cuti bersama diambil dari data hari libur situs ini (SKB tiga menteri). Agenda contoh hanyalah perkiraan: samakan dengan kalender pendidikan dari dinas pendidikan daerahmu. Hari efektif = hari sekolah dikurangi libur nasional dan libur sekolah.', 'Public holidays and cuti bersama come from this site\u2019s holiday data (the joint ministerial decree). The sample events are only a guess: match them to your regional education office\u2019s calendar. School days = school weekdays minus public and school holidays.')}</Note>
    </div>
  )
}
