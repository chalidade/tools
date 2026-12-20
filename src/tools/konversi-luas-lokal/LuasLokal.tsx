import { useState } from 'react'
import { Field, Note, fmt, inputCls, num } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'
import { UNITS, fromM2, toM2 } from './luas'

export default function LuasLokal() {
  const t = useT()
  const [value, setValue] = useState('100')
  const [unit, setUnit] = useState('tumbak')
  const [custom, setCustom] = useState('')
  const m2 = toM2(num(value), unit)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <Field label={t('Luas', 'Area')} value={value} onChange={setValue} className="w-40" />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Satuan', 'Unit')}
          <select className={inputCls} value={unit} onChange={(e) => setUnit(e.target.value)}>{UNITS.map((u) => <option key={u.id} value={u.id}>{t(u.name[0], u.name[1])}</option>)}</select>
        </label>
      </div>
      <ul className="divide-y rounded-xl border">
        {UNITS.map((u) => (
          <li key={u.id} className={`flex items-baseline justify-between gap-3 p-3 ${u.id === unit ? 'bg-muted/50' : ''}`}>
            <span className="text-sm">{t(u.name[0], u.name[1])}{u.note && <span className="ml-2 text-xs text-muted-foreground">{t(u.note[0], u.note[1])} · {fmt(u.m2, 3)} m²</span>}</span>
            <b className="tabular-nums">{fmt(fromM2(m2, u.id), u.m2 >= 10_000 ? 4 : 2)}</b>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-end gap-3 rounded-xl border p-4">
        <Field label={t('Satuan daerah Anda: 1 satuan = … m²', 'Your local unit: 1 unit = … m²')} value={custom} onChange={setCustom} className="w-64" />
        {num(custom) > 0 && <p className="pb-2 text-sm">= <b className="tabular-nums">{fmt(m2 / num(custom), 2)}</b> {t('satuan', 'units')}</p>}
      </div>
      <Note>{t('Ukuran satuan lokal bisa berbeda antardaerah, bahkan antardesa. Pakai kolom satuan daerah bila angkanya lain, dan untuk urusan jual beli pegang luas di sertifikat (m²).', 'Local units vary between regions and even villages. Use the custom unit if yours differs, and for a sale rely on the certificate’s area in m².')}</Note>
    </div>
  )
}
