import { FileSpreadsheet, Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Lubrication schedule for one machine: each oil or grease point with its
// lubricant, capacity, interval in operating hours and the hour meter at the
// last change, plus the current hour meter and hours run per day → what is
// due or overdue, hours and days left, the date it falls on, and litres to
// prepare; and the grease quantity for a bearing from its size.

interface Point { id: string; name: string; oil: string; cap: string; every: string; last: string }
interface S { unit: string; hm: string; perDay: string; pts: Point[]; D: string; B: string }

export default function Pelumas() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-pelumas', () => ({ unit: 'Excavator PC200 #3', hm: '4870', perDay: '10', D: '120', B: '31', pts: [
    { id: rowId(), name: 'Oli mesin', oil: 'SAE 15W-40', cap: '23.1', every: '250', last: '4750' },
    { id: rowId(), name: 'Oli hidrolik', oil: 'HO 46', cap: '135', every: '5000', last: '0' },
    { id: rowId(), name: 'Oli final drive (per sisi)', oil: 'SAE 90', cap: '5.4', every: '1000', last: '4000' },
    { id: rowId(), name: 'Oli swing machinery', oil: 'SAE 30', cap: '6.6', every: '1000', last: '4000' },
    { id: rowId(), name: 'Grease pin & bushing', oil: 'Grease EP2', cap: '0.5', every: '10', last: '4865' },
  ] }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const hm = dec(s.hm), perDay = dec(s.perDay)
  const rows = s.pts.map((p) => {
    const every = dec(p.every), next = dec(p.last) + every
    const left = next - hm
    const days = perDay > 0 ? left / perDay : NaN
    const date = Number.isFinite(days) ? new Date(Date.now() + Math.max(0, days) * 86400000) : null
    return { ...p, next, left, days, date, due: every > 0 && left <= Math.max(every * 0.1, perDay) }
  }).sort((a, b) => a.left - b.left)
  const dueNow = rows.filter((r) => r.left <= 0)
  const soon = rows.filter((r) => r.due && r.left > 0)
  const litres = rows.filter((r) => r.due).reduce((a, r) => a + dec(r.cap), 0)
  const grease = 0.005 * dec(s.D) * dec(s.B) // grams, D outer diameter, B width in mm
  const upd = (id: string, k: keyof Point, v: string) => setS({ ...s, pts: s.pts.map((p) => (p.id === id ? { ...p, [k]: v } : p)) })
  const done = (id: string) => setS({ ...s, pts: s.pts.map((p) => (p.id === id ? { ...p, last: String(hm) } : p)) })
  const xlsx = () => saveXlsx('jadwal-pelumasan.xlsx', [{ name: 'Pelumasan', rows: [[`Jadwal pelumasan ${s.unit}`, `HM ${hm}`], [], ['Titik', 'Pelumas', 'Kapasitas (L/kg)', 'Interval (jam)', 'HM terakhir', 'HM berikut', 'Sisa jam', 'Perkiraan tanggal'], ...rows.map((r) => [r.name, r.oil, dec(r.cap), dec(r.every), dec(r.last), r.next, r.left, r.date ? r.date.toISOString().slice(0, 10) : ''])] }])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Unit / mesin', 'Unit / machine')} numeric={false} value={s.unit} onChange={set('unit')} />
        <Field label={t('Hour meter sekarang', 'Current hour meter')} value={s.hm} onChange={set('hm')} />
        <Field label={t('Jam operasi per hari', 'Hours run per day')} value={s.perDay} onChange={set('perDay')} />
      </div>
      <Stats cols={3}>
        <Stat label={t('Lewat jadwal', 'Overdue')} value={String(dueNow.length)} tone={dueNow.length ? 'bad' : 'good'} sub={dueNow.map((r) => r.name).join(', ')} />
        <Stat label={t('Segera (≤ 10% interval)', 'Due soon (≤ 10% of interval)')} value={String(soon.length)} sub={soon.map((r) => r.name).join(', ')} />
        <Stat label={t('Pelumas disiapkan', 'Lubricant to prepare')} value={`${fmt(litres, 1)} L/kg`} sub={t('untuk yang jatuh tempo dan segera', 'for overdue and due soon')} />
      </Stats>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-2 py-1.5 text-left">{t('Titik pelumasan', 'Point')}</th><th className="text-left">{t('Pelumas', 'Lubricant')}</th><th>{t('Isi (L/kg)', 'Qty (L/kg)')}</th><th>{t('Interval (jam)', 'Every (h)')}</th><th>{t('HM terakhir', 'Last HM')}</th><th className="text-right">{t('Sisa', 'Left')}</th><th className="px-2 text-left">{t('Perkiraan', 'Expected')}</th><th /></tr></thead>
          <tbody className="divide-y">{rows.map((r) => (
            <tr key={r.id} className={r.left <= 0 ? 'bg-red-500/10' : r.due ? 'bg-amber-500/10' : ''}>
              <td className="px-2 py-1"><input className={`${inputCls} h-8 min-w-40 py-1`} value={r.name} onChange={(e) => upd(r.id, 'name', e.target.value)} aria-label={t('Titik', 'Point')} /></td>
              <td><input className={`${inputCls} h-8 w-28 max-w-28 py-1`} value={r.oil} onChange={(e) => upd(r.id, 'oil', e.target.value)} aria-label={t('Pelumas', 'Lubricant')} /></td>
              {(['cap', 'every', 'last'] as const).map((k) => <td key={k} className="px-1"><input className={`${inputCls} h-8 w-20 max-w-20 py-1 text-right`} inputMode="decimal" value={r[k]} onChange={(e) => upd(r.id, k, e.target.value)} aria-label={k} /></td>)}
              <td className={`text-right tabular-nums ${r.left <= 0 ? 'font-semibold text-red-500' : ''}`}>{fmt(r.left, 0)} {t('jam', 'h')}</td>
              <td className="px-2 text-xs">{r.left <= 0 ? t('sekarang', 'now') : r.date?.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}<br /><span className="text-muted-foreground">HM {fmt(r.next, 0)}</span></td>
              <td className="whitespace-nowrap pr-2"><button type="button" onClick={() => done(r.id)} className="mr-2 text-xs underline">{t('sudah ganti', 'done')}</button><button type="button" onClick={() => setS({ ...s, pts: s.pts.filter((x) => x.id !== r.id) })} aria-label={t('Hapus', 'Delete')} className="align-middle text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button></td>
            </tr>))}</tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setS({ ...s, pts: [...s.pts, { id: rowId(), name: '', oil: '', cap: '', every: '250', last: String(hm) }] })} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah titik', 'Add point')}</button>
        <button type="button" onClick={() => void xlsx()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <div className="space-y-3 rounded-lg border p-3">
        <p className="text-sm font-medium">{t('Takaran grease bearing', 'Bearing grease quantity')}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label={t('Diameter luar D (mm)', 'Outer diameter D (mm)')} value={s.D} onChange={set('D')} />
          <Field label={t('Lebar B (mm)', 'Width B (mm)')} value={s.B} onChange={set('B')} />
        </div>
        <Stats cols={2}><Stat label={t('Grease per isi ulang', 'Grease per relubrication')} value={`${fmt(grease, 1)} g`} sub="G = 0,005 × D × B" /><Stat label={t('Setara pompa grease gun', 'Grease gun strokes')} value={`± ${fmt(Math.ceil(grease / 1.3 - 1e-9), 0)} ${t('kali pompa', 'strokes')}`} sub={t('±1,3 g per pompa, cek alatnya', 'about 1.3 g per stroke, check your gun')} /></Stats>
      </div>
      <Note>{t('Contoh kapasitas dan interval adalah gambaran umum excavator 20 ton; selalu ikuti buku manual unit (Operation & Maintenance Manual) dan hasil analisis oli. Baris merah lewat jadwal, kuning tinggal ≤ 10% interval.', 'Sample capacities and intervals are typical of a 20-tonne excavator; always follow the unit’s Operation & Maintenance Manual and oil analysis. Red rows are overdue, yellow have ≤ 10% of the interval left.')}</Note>
    </div>
  )
}
