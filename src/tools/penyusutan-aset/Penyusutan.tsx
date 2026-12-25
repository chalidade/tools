import { useState } from 'react'
import { FileSpreadsheet } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { saveXlsx } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'
import { GROUPS, schedule, type Method } from './depr'

export default function Penyusutan() {
  const t = useT()
  const [name, setName] = useState('')
  const [cost, setCost] = useState('100.000.000')
  const [salvage, setSalvage] = useState('0')
  const [group, setGroup] = useState('k2')
  const [custom, setCustom] = useState('5')
  const [method, setMethod] = useState<Method>('garis-lurus')
  const [year, setYear] = useState(String(new Date().getFullYear()))
  const [month, setMonth] = useState('1')
  const g = GROUPS.find((x) => x.id === group)
  const years = g ? g.years : Math.max(1, Math.round(num(custom)))
  const rate = method === 'saldo-menurun' ? (g?.db ?? 200 / years) : g?.sl ?? 100 / years
  const dbAllowed = !g || g.db !== null
  const m = !dbAllowed && method !== 'garis-lurus' ? 'garis-lurus' : method
  const rows = schedule(num(cost), g ? 0 : num(salvage), years, m, rate, Math.round(num(month)) || 1, Math.round(num(year)) || new Date().getFullYear())
  const first = rows[0]
  const thisYear = rows.find((r) => r.year === new Date().getFullYear())
  const excel = () =>
    saveXlsx(`penyusutan-${(name || 'aset').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.xlsx`, [
      { name: t('Penyusutan', 'Depreciation'), rows: [[t('Tahun', 'Year'), t('Bulan', 'Months'), t('Nilai awal', 'Opening'), t('Penyusutan', 'Depreciation'), t('Akumulasi', 'Accumulated'), t('Nilai buku', 'Book value')], ...rows.map((r) => [r.year, r.months, r.start, r.dep, num(cost) - r.end, r.end])], money: [2, 3, 4, 5] },
    ])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nama aset', 'Asset')} numeric={false} value={name} onChange={setName} placeholder={t('Mobil operasional', 'Company car')} className="col-span-2" />
        <Field label={t('Harga perolehan', 'Cost')} value={cost} onChange={setCost} />
        <Field label={t('Tahun perolehan', 'Year acquired')} value={year} onChange={setYear} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Bulan perolehan', 'Month acquired')}<select className={inputCls} value={month} onChange={(e) => setMonth(e.target.value)}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{new Date(2026, i, 1).toLocaleDateString(locale(), { month: 'long' })}</option>)}</select></label>
      </div>
      <label className="block space-y-1 text-xs font-medium text-muted-foreground">
        {t('Kelompok harta (pajak) atau umur sendiri', 'Tax asset group or your own life')}
        <select className={inputCls} value={group} onChange={(e) => setGroup(e.target.value)}>
          {GROUPS.map((x) => <option key={x.id} value={x.id}>{t(...x.label)}</option>)}
          <option value="custom">{t('Umur manfaat sendiri (akuntansi komersial)', 'Own useful life (book accounting)')}</option>
        </select>
      </label>
      {!g && (
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('Umur manfaat (tahun)', 'Useful life (years)')} value={custom} onChange={setCustom} />
          <Field label={t('Nilai sisa', 'Salvage value')} value={salvage} onChange={setSalvage} />
        </div>
      )}
      <Segmented label={t('Metode', 'Method')} value={m} onChange={setMethod} options={[{ value: 'garis-lurus', label: t('Garis lurus', 'Straight line') }, ...(dbAllowed ? [{ value: 'saldo-menurun' as Method, label: t(`Saldo menurun ${g ? `${g.db}%` : ''}`, `Declining ${g ? `${g.db}%` : ''}`) }] : []), ...(!g ? [{ value: 'ddb' as Method, label: t('Saldo menurun ganda', 'Double declining') }] : [])]} />
      {!dbAllowed && <p className="text-xs text-muted-foreground">{t('Bangunan hanya boleh garis lurus menurut aturan pajak.', 'Tax rules allow buildings straight line only.')}</p>}

      <Stats cols={3}>
        <Stat label={t('Tarif', 'Rate')} value={m === 'ddb' ? `${(200 / years).toFixed(1)}%` : `${rate}%`} sub={`${years} ${t('tahun', 'years')}`} />
        <Stat label={t('Penyusutan tahun pertama', 'First-year depreciation')} value={first ? rp(first.dep) : '—'} sub={first ? t(`${first.months} bulan`, `${first.months} months`) : undefined} />
        <Stat label={t('Penyusutan tahun ini', 'This year')} value={thisYear ? rp(thisYear.dep) : '—'} sub={thisYear ? t(`nilai buku akhir ${rp(thisYear.end)}`, `closing book value ${rp(thisYear.end)}`) : undefined} />
      </Stats>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">{t('Tahun', 'Year')}</th><th>{t('Bln', 'Mo')}</th><th className="text-right">{t('Nilai awal', 'Opening')}</th><th className="text-right">{t('Penyusutan', 'Depreciation')}</th><th className="text-right">{t('Akumulasi', 'Accumulated')}</th><th className="text-right">{t('Nilai buku', 'Book value')}</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.year} className="border-t tabular-nums"><td className="py-1">{r.year}</td><td>{r.months}</td><td className="text-right">{rp(r.start)}</td><td className="text-right">{rp(r.dep)}</td><td className="text-right">{rp(num(cost) - r.end)}</td><td className="text-right">{rp(r.end)}</td></tr>)}</tbody>
        </table>
      </div>
      <button type="button" onClick={excel} disabled={!rows.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><FileSpreadsheet className="size-4" />Excel</button>
      <Note>{t('Kelompok pajak mengikuti Pasal 11 UU PPh: penyusutan dimulai bulan perolehan, nilai sisa nol, dan pada saldo menurun sisa nilai buku dibebankan sekaligus di akhir masa manfaat. Cek jenis harta per kelompok di PMK yang berlaku.', 'Tax groups follow art. 11 of the Income Tax Law: depreciation starts in the month acquired, salvage is zero, and under declining balance the remaining book value is written off at the end of the life. Check which assets fall in each group in the current regulation.')}</Note>
    </div>
  )
}
