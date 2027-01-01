import { FileSpreadsheet, Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls, rp } from '@/components/tool/Form'
import { saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Diesel use for a fleet: each unit's hours per day and litres per hour (or
// an estimate from engine horsepower and load) → litres per day and month,
// cost at the diesel price, and the fleet total; plus a check of litres
// actually filled against hour-meter hours.

interface Unit { id: string; name: string; hm: string; lph: string; hp: string; load: string }
interface S { days: string; price: string; units: Unit[]; filled: string; hours: string }
const LOAD: [string, string, string][] = [['0.5', 'ringan', 'light'], ['0.65', 'sedang', 'medium'], ['0.8', 'berat', 'heavy']]
const est = (u: Unit) => dec(u.hp) * 0.18 * dec(u.load) // ≈ 0.18 L per hp-hour at full load

export default function Bbm() {
  const t = useT()
  const [s, setS] = useSaved<S>('konsumsi-bbm-alat-berat', () => ({ days: '26', price: '12500', filled: '1650', hours: '96', units: [
    { id: rowId(), name: 'Excavator 20 t', hm: '10', lph: '', hp: '148', load: '0.65' },
    { id: rowId(), name: 'Bulldozer D6', hm: '8', lph: '', hp: '200', load: '0.65' },
    { id: rowId(), name: 'Dump truck 10 m³', hm: '10', lph: '9', hp: '', load: '0.65' },
  ] }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const rows = s.units.map((u) => { const lph = u.lph.trim() ? dec(u.lph) : est(u); const day = lph * dec(u.hm); return { ...u, lphUsed: lph, estimated: !u.lph.trim(), day, month: day * dec(s.days) } })
  const day = rows.reduce((a, r) => a + r.day, 0), month = day * dec(s.days)
  const price = dec(s.price)
  const actual = dec(s.hours) ? dec(s.filled) / dec(s.hours) : 0
  const upd = (id: string, k: keyof Unit, v: string) => setS({ ...s, units: s.units.map((u) => (u.id === id ? { ...u, [k]: v } : u)) })
  const xlsx = () => saveXlsx('konsumsi-bbm.xlsx', [{ name: 'BBM', rows: [['Unit', 'Jam/hari', 'L/jam', 'L/hari', 'L/bulan', 'Biaya/bulan'], ...rows.map((r) => [r.name, dec(r.hm), Math.round(r.lphUsed * 10) / 10, Math.round(r.day), Math.round(r.month), Math.round(r.month * price)]), ['Total', '', '', Math.round(day), Math.round(month), Math.round(month * price)]] }])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Hari kerja per bulan', 'Working days per month')} value={s.days} onChange={set('days')} />
        <Field label={t('Harga solar (Rp/L)', 'Diesel price (Rp/L)')} value={s.price} onChange={set('price')} hint={t('industri/non-subsidi', 'industrial rate')} />
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-2 py-1.5 text-left">Unit</th><th>{t('Jam/hari', 'h/day')}</th><th>{t('L/jam', 'L/h')}</th><th>{t('atau HP mesin', 'or engine hp')}</th><th>{t('Beban', 'Load')}</th><th className="text-right">{t('L/hari', 'L/day')}</th><th className="px-2 text-right">{t('L/bulan', 'L/month')}</th><th /></tr></thead>
          <tbody className="divide-y">{rows.map((r) => (
            <tr key={r.id}>
              <td className="px-2 py-1"><input className={`${inputCls} h-8 min-w-36 py-1`} value={r.name} onChange={(e) => upd(r.id, 'name', e.target.value)} aria-label="Unit" /></td>
              <td className="px-1"><input className={`${inputCls} h-8 w-16 max-w-16 py-1 text-right`} inputMode="decimal" value={r.hm} onChange={(e) => upd(r.id, 'hm', e.target.value)} aria-label={t('Jam per hari', 'Hours per day')} /></td>
              <td className="px-1"><input className={`${inputCls} h-8 w-20 max-w-20 py-1 text-right`} inputMode="decimal" value={r.lph} placeholder={r.estimated ? fmt(r.lphUsed, 1) : ''} onChange={(e) => upd(r.id, 'lph', e.target.value)} aria-label={t('Liter per jam', 'Litres per hour')} /></td>
              <td className="px-1"><input className={`${inputCls} h-8 w-20 max-w-20 py-1 text-right`} inputMode="decimal" value={r.hp} onChange={(e) => upd(r.id, 'hp', e.target.value)} aria-label="HP" disabled={!r.estimated} /></td>
              <td><select className={`${inputCls} h-8 w-24 py-0`} value={r.load} onChange={(e) => upd(r.id, 'load', e.target.value)} disabled={!r.estimated} aria-label={t('Beban', 'Load')}>{LOAD.map(([v, id, en]) => <option key={v} value={v}>{t(id, en)}</option>)}</select></td>
              <td className="text-right tabular-nums">{fmt(r.day, 0)}</td>
              <td className="px-2 text-right tabular-nums">{fmt(r.month, 0)}</td>
              <td className="pr-2"><button type="button" onClick={() => setS({ ...s, units: s.units.filter((x) => x.id !== r.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button></td>
            </tr>))}</tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setS({ ...s, units: [...s.units, { id: rowId(), name: '', hm: '8', lph: '', hp: '', load: '0.65' }] })} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah unit', 'Add unit')}</button>
        <button type="button" onClick={() => void xlsx()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Stats cols={4}>
        <Stat label={t('Solar per hari', 'Diesel per day')} value={`${fmt(day, 0)} L`} />
        <Stat label={t('Solar per bulan', 'Diesel per month')} value={`${fmt(month, 0)} L`} sub={t(`≈ ${fmt(month / 5000, 1)} tangki 5.000 L`, `≈ ${fmt(month / 5000, 1)} × 5,000 L tanks`)} />
        <Stat label={t('Biaya per hari', 'Cost per day')} value={rp(day * price)} />
        <Stat label={t('Biaya per bulan', 'Cost per month')} value={rp(month * price)} tone="bad" />
      </Stats>
      <div className="space-y-3 rounded-lg border p-3">
        <p className="text-sm font-medium">{t('Cek pemakaian nyata', 'Check actual use')}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label={t('Total solar diisi (L)', 'Diesel filled (L)')} value={s.filled} onChange={set('filled')} />
          <Field label={t('Jam HM dalam periode itu', 'Hour-meter hours in that period')} value={s.hours} onChange={set('hours')} />
        </div>
        <Stats cols={2}><Stat label={t('Rata-rata nyata', 'Actual average')} value={`${fmt(actual, 1)} L/${t('jam', 'h')}`} sub={t('bandingkan dengan angka unit di atas; selisih besar = cek kebocoran, idle, atau pencurian', 'compare with the unit figure above; a big gap = check leaks, idling or theft')} /></Stats>
      </div>
      <Note>{t('Bila L/jam unit tidak diisi, dipakai perkiraan 0,18 L per HP per jam × faktor beban (ringan 0,5, sedang 0,65, berat 0,8). Angka sebenarnya ada di buku spesifikasi atau dari catatan pengisian; pakai itu bila ada.', 'When a unit’s L/h is empty, it is estimated as 0.18 L per hp-hour × load factor (light 0.5, medium 0.65, heavy 0.8). The real figure is in the spec sheet or your refuelling records; use that when you have it.')}</Note>
    </div>
  )
}
