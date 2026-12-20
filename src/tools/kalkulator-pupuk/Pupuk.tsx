import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { UNITS, toM2 } from '../konversi-luas-lokal/luas'
import { FERTS, fert, recipe } from './pupuk'

interface Row {
  id: string
  fert: string
  dose: string
  price: string
}
interface State {
  area: string
  unit: string
  mode: 'dose' | 'target'
  rows: Row[]
  n: string
  p: string
  k: string
  npk: string
  splits: string
  bag: string
}

const START = (): State => ({
  area: '100',
  unit: 'tumbak',
  mode: 'dose',
  rows: [
    { id: rowId(), fert: 'phonska', dose: '300', price: '2300' },
    { id: rowId(), fert: 'urea', dose: '200', price: '2250' },
  ],
  n: '120',
  p: '45',
  k: '45',
  npk: 'phonska',
  splits: '3',
  bag: '50',
})

export default function Pupuk() {
  const t = useT()
  const [s, setS] = useSaved<State>('kalkulator-pupuk', START)
  const [view, setView] = useState<'kg' | 'bag'>('kg')
  const ha = toM2(num(s.area), s.unit) / 10_000
  const bag = Math.max(1, num(s.bag))
  const splits = Math.max(1, Math.round(num(s.splits)))

  const rows =
    s.mode === 'dose'
      ? s.rows.map((r) => ({ id: r.id, name: fert(r.fert).name, perHa: num(r.dose), price: num(r.price) }))
      : (() => {
          const r = recipe({ n: num(s.n), p: num(s.p), k: num(s.k) }, s.npk === 'none' ? null : s.npk)
          return [
            ...(s.npk !== 'none' ? [{ id: 'npk', name: fert(s.npk).name, perHa: r.npk, price: 0 }] : []),
            { id: 'urea', name: 'Urea', perHa: r.urea, price: 0 },
            { id: 'sp36', name: 'SP-36', perHa: r.sp36, price: 0 },
            { id: 'kcl', name: 'KCl', perHa: r.kcl, price: 0 },
          ].filter((x) => x.perHa > 0.05)
        })()
  const total = rows.reduce((a, r) => a + r.perHa * ha, 0)
  const cost = rows.reduce((a, r) => a + r.perHa * ha * r.price, 0)
  const nutrients = s.mode === 'dose' ? s.rows.reduce((a, r) => {
    const f = fert(r.fert)
    const kg = num(r.dose)
    return { n: a.n + (kg * f.n) / 100, p: a.p + (kg * f.p) / 100, k: a.k + (kg * f.k) / 100 }
  }, { n: 0, p: 0, k: 0 }) : { n: num(s.n), p: num(s.p), k: num(s.k) }
  const upd = (id: string, p: Partial<Row>) => setS({ ...s, rows: s.rows.map((r) => (r.id === id ? { ...r, ...p } : r)) })
  const show = (kg: number) => (view === 'kg' ? `${fmt(kg, 1)} kg` : t(`${fmt(kg / bag, 2)} karung`, `${fmt(kg / bag, 2)} bags`))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <Field label={t('Luas lahan', 'Field area')} value={s.area} onChange={(v) => setS({ ...s, area: v })} className="w-32" />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Satuan', 'Unit')}<select className={inputCls} value={s.unit} onChange={(e) => setS({ ...s, unit: e.target.value })}>{UNITS.filter((u) => u.id !== 'km2').map((u) => <option key={u.id} value={u.id}>{t(u.name[0], u.name[1])}</option>)}</select></label>
        <p className="pb-2 text-sm text-muted-foreground">= {fmt(ha * 10_000, 0)} m² · {fmt(ha, 4)} ha</p>
      </div>
      <Segmented label={t('Cara hitung', 'Method')} value={s.mode} onChange={(v) => setS({ ...s, mode: v })} options={[{ value: 'dose', label: t('Dosis per hektare', 'Dose per hectare') }, { value: 'target', label: t('Target hara N-P-K', 'N-P-K nutrient target') }]} />

      {s.mode === 'dose' ? (
        <div className="space-y-2">
          {s.rows.map((r) => (
            <div key={r.id} className="grid grid-cols-[1fr_7rem_7rem_auto] items-end gap-2">
              <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Pupuk', 'Fertiliser')}<select className={inputCls} value={r.fert} onChange={(e) => upd(r.id, { fert: e.target.value })}>{FERTS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
              <Field label={t('kg/ha', 'kg/ha')} value={r.dose} onChange={(v) => upd(r.id, { dose: v })} />
              <Field label={t('Harga/kg', 'Price/kg')} value={r.price} onChange={(v) => upd(r.id, { price: v })} />
              <button type="button" onClick={() => setS({ ...s, rows: s.rows.filter((x) => x.id !== r.id) })} aria-label={t('Hapus', 'Remove')} className="mb-2 text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
            </div>
          ))}
          <button type="button" onClick={() => setS({ ...s, rows: [...s.rows, { id: rowId(), fert: 'kcl', dose: '50', price: '' }] })} className="inline-flex items-center gap-1 text-sm text-brand-2"><Plus className="size-4" />{t('Pupuk', 'Fertiliser')}</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label="N (kg/ha)" value={s.n} onChange={(v) => setS({ ...s, n: v })} />
          <Field label="P₂O₅ (kg/ha)" value={s.p} onChange={(v) => setS({ ...s, p: v })} />
          <Field label="K₂O (kg/ha)" value={s.k} onChange={(v) => setS({ ...s, k: v })} />
          <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Pakai NPK majemuk', 'Compound NPK')}<select className={inputCls} value={s.npk} onChange={(e) => setS({ ...s, npk: e.target.value })}><option value="none">{t('Tanpa NPK (tunggal saja)', 'None (straight only)')}</option>{FERTS.filter((f) => f.n && f.p && f.k).map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
        </div>
      )}

      <div className="flex flex-wrap items-end gap-3">
        <Field label={t('Dibagi berapa kali pemupukan', 'Number of applications')} value={s.splits} onChange={(v) => setS({ ...s, splits: v })} className="w-48" />
        <Field label={t('Isi karung (kg)', 'Bag size (kg)')} value={s.bag} onChange={(v) => setS({ ...s, bag: v })} className="w-32" />
        <Segmented label="" value={view} onChange={setView} options={[{ value: 'kg', label: 'kg' }, { value: 'bag', label: t('karung', 'bags') }]} />
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm tabular-nums">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground"><tr><th className="p-2">{t('Pupuk', 'Fertiliser')}</th><th className="p-2">kg/ha</th><th className="p-2">{t('Untuk lahan ini', 'For this field')}</th><th className="p-2">{t(`Per aplikasi (÷${splits})`, `Per application (÷${splits})`)}</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id} className="border-t"><td className="p-2">{r.name}</td><td className="p-2">{fmt(r.perHa, 1)}</td><td className="p-2 font-semibold">{show(r.perHa * ha)}</td><td className="p-2">{show((r.perHa * ha) / splits)}</td></tr>)}</tbody>
        </table>
      </div>
      <Stats cols={3}>
        <Stat label={t('Total pupuk', 'Total fertiliser')} value={`${fmt(total, 1)} kg`} sub={t(`${fmt(total / bag, 1)} karung`, `${fmt(total / bag, 1)} bags`)} />
        <Stat label={t('Hara per hektare', 'Nutrients per hectare')} value={`${fmt(nutrients.n, 0)}-${fmt(nutrients.p, 0)}-${fmt(nutrients.k, 0)}`} sub="N-P₂O₅-K₂O" />
        {s.mode === 'dose' && <Stat label={t('Perkiraan biaya', 'Estimated cost')} value={rp(cost)} />}
      </Stats>
      <Note>{t('Dosis awal hanya contoh. Ikuti rekomendasi penyuluh/PPL, hasil uji tanah (PUTS) atau Permentan untuk lokasi Anda. Kadar hara: Urea 46% N, SP-36 36% P₂O₅, KCl 60% K₂O, ZA 21% N.', 'Starting doses are only an example. Follow your extension officer, a soil test or local recommendations. Contents: urea 46% N, SP-36 36% P₂O₅, KCl 60% K₂O, ZA 21% N.')}</Note>
    </div>
  )
}
