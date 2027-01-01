import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, Warn, dec, fmt } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Injection volume: the ordered dose (fixed or per kg), the stock as a
// solution (amount per mL) or a powder vial dissolved in a chosen volume →
// mL to draw up, the syringe to use, and, if it is diluted further, the
// final concentration and the volume of the dose in that dilution.

const UNITS = ['mg', 'mcg', 'g', 'IU'] as const
type U = (typeof UNITS)[number]
const toMg = (v: number, u: U) => (u === 'g' ? v * 1000 : u === 'mcg' ? v / 1000 : v)

export default function DosisInjeksi() {
  const t = useT()
  const [mode, setMode] = useState<'fixed' | 'kg'>('kg')
  const [dose, setDose] = useState('50')
  const [du, setDu] = useState<U>('mg')
  const [kg, setKg] = useState('14')
  const [maxDose, setMaxDose] = useState('1000')
  const [form, setForm] = useState<'liquid' | 'powder'>('powder')
  const [stockAmt, setStockAmt] = useState('1')
  const [su, setSu] = useState<U>('g')
  const [stockMl, setStockMl] = useState('10')
  const [dilute, setDilute] = useState('')
  const isIU = du === 'IU' || su === 'IU'
  const unitClash = (du === 'IU') !== (su === 'IU')
  const ordered = mode === 'kg' ? dec(dose) * dec(kg) : dec(dose)
  const orderedMg = du === 'IU' ? ordered : toMg(ordered, du)
  const capMg = dec(maxDose) > 0 ? (du === 'IU' ? dec(maxDose) : toMg(dec(maxDose), du)) : Infinity
  const capped = mode === 'kg' && orderedMg > capMg
  const giveMg = capped ? capMg : orderedMg
  const stockMg = su === 'IU' ? dec(stockAmt) : toMg(dec(stockAmt), su)
  const conc = dec(stockMl) > 0 ? stockMg / dec(stockMl) : NaN
  const ml = conc > 0 && !unitClash ? giveMg / conc : NaN
  const syringe = !Number.isFinite(ml) ? '' : ml <= 1 ? '1 mL' : ml <= 3 ? '3 mL' : ml <= 5 ? '5 mL' : ml <= 10 ? '10 mL' : ml <= 20 ? '20 mL' : '50 mL'
  const dv = dec(dilute)
  const finalConc = dv > 0 ? giveMg / dv : NaN
  const vials = stockMg > 0 ? Math.ceil(giveMg / stockMg - 1e-9) : NaN
  const show = (mg: number) => (isIU ? `${fmt(mg, 2)} IU` : mg < 1 ? `${fmt(mg * 1000, 1)} mcg` : `${fmt(mg, 2)} mg`)
  const text = t(
    `Dosis ${mode === 'kg' ? `${fmt(dec(dose), 2)} ${du}/kg × ${fmt(dec(kg), 1)} kg = ` : ''}${show(orderedMg)}${capped ? ` (dibatasi maks ${show(capMg)})` : ''}. Sediaan ${fmt(dec(stockAmt), 2)} ${su}${form === 'powder' ? ' dilarutkan' : ''} dalam ${fmt(dec(stockMl), 1)} mL = ${show(conc)}/mL → ambil ${fmt(ml, 2)} mL (spuit ${syringe}).${dv > 0 ? ` Encerkan jadi ${fmt(dv, 0)} mL → ${show(finalConc)}/mL.` : ''}`,
    `Dose ${mode === 'kg' ? `${fmt(dec(dose), 2)} ${du}/kg × ${fmt(dec(kg), 1)} kg = ` : ''}${show(orderedMg)}${capped ? ` (capped at ${show(capMg)})` : ''}. Stock ${fmt(dec(stockAmt), 2)} ${su}${form === 'powder' ? ' reconstituted' : ''} in ${fmt(dec(stockMl), 1)} mL = ${show(conc)}/mL → draw up ${fmt(ml, 2)} mL (${syringe} syringe).${dv > 0 ? ` Dilute to ${fmt(dv, 0)} mL → ${show(finalConc)}/mL.` : ''}`,
  )
  const unitSel = (v: U, set: (u: U) => void, label: string) => <label className="space-y-1 text-sm"><span>{label}</span><select className="h-10 w-full rounded-lg border bg-background px-2" value={v} onChange={(e) => set(e.target.value as U)}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select></label>

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Dosis', 'Dose')} value={mode} options={[{ value: 'kg', label: t('per kg BB', 'per kg') }, { value: 'fixed', label: t('tetap', 'fixed') }]} onChange={(v) => setMode(v as 'fixed' | 'kg')} />
        <Segmented label={t('Sediaan', 'Stock')} value={form} options={[{ value: 'powder', label: t('serbuk (dilarutkan)', 'powder (reconstitute)') }, { value: 'liquid', label: t('cairan / ampul', 'liquid / ampoule') }]} onChange={(v) => setForm(v as 'liquid' | 'powder')} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={mode === 'kg' ? t('Dosis per kg', 'Dose per kg') : t('Dosis', 'Dose')} value={dose} onChange={setDose} />
        {unitSel(du, setDu, t('Satuan dosis', 'Dose unit'))}
        {mode === 'kg' && <Field label={t('Berat badan (kg)', 'Weight (kg)')} value={kg} onChange={setKg} />}
        {mode === 'kg' && <Field label={t(`Dosis maks sekali (${du})`, `Max single dose (${du})`)} value={maxDose} onChange={setMaxDose} />}
        <Field label={form === 'powder' ? t('Isi vial', 'Vial content') : t('Kandungan', 'Amount')} value={stockAmt} onChange={setStockAmt} />
        {unitSel(su, setSu, t('Satuan sediaan', 'Stock unit'))}
        <Field label={form === 'powder' ? t('Dilarutkan dengan (mL)', 'Reconstituted with (mL)') : t('Dalam (mL)', 'In (mL)')} value={stockMl} onChange={setStockMl} hint={form === 'powder' ? t('cek volume akhir di brosur', 'check final volume on the leaflet') : ''} />
        <Field label={t('Encerkan lagi jadi (mL, opsional)', 'Dilute further to (mL, optional)')} value={dilute} onChange={setDilute} />
      </div>
      {unitClash && <Warn>{t('Satuan IU tidak bisa diubah ke mg; pakai IU untuk dosis dan sediaan.', 'IU cannot be converted to mg; use IU for both dose and stock.')}</Warn>}
      {capped && <Warn>{t(`Dosis hitung ${show(orderedMg)} melebihi dosis maksimal, dipakai ${show(capMg)}.`, `The calculated ${show(orderedMg)} exceeds the maximum; using ${show(capMg)}.`)}</Warn>}
      <Stats cols={4}>
        <Stat label={t('Dosis diberikan', 'Dose to give')} value={Number.isFinite(giveMg) ? show(giveMg) : '–'} sub={mode === 'kg' ? `${fmt(dec(dose), 2)} ${du}/kg × ${fmt(dec(kg), 1)} kg` : ''} />
        <Stat label={t('Konsentrasi sediaan', 'Stock concentration')} value={Number.isFinite(conc) ? `${show(conc)}/mL` : '–'} />
        <Stat label={t('Ambil', 'Draw up')} value={Number.isFinite(ml) ? `${fmt(ml, 2)} mL` : '–'} sub={syringe ? t(`spuit ${syringe}${vials > 1 ? ` · ${vials} vial` : ''}`, `${syringe} syringe${vials > 1 ? ` · ${vials} vials` : ''}`) : ''} tone="good" />
        <Stat label={t('Setelah diencerkan', 'After dilution')} value={Number.isFinite(finalConc) ? `${show(finalConc)}/mL` : '–'} sub={dv > 0 ? t(`total ${fmt(dv, 0)} mL`, `total ${fmt(dv, 0)} mL`) : ''} />
      </Stats>
      <div className="flex items-start gap-2 rounded-xl border p-3 text-sm"><p className="flex-1">{text}</p><CopyButton text={text} /></div>
      <Note>{t('Volume = dosis ÷ konsentrasi (jumlah obat ÷ volume). Serbuk tertentu menambah volume saat dilarutkan; bila brosur menyebut volume akhir berbeda, isi volume akhir itu. Lakukan cek ganda (prinsip 6 benar) sebelum memberikan obat kewaspadaan tinggi.', 'Volume = dose ÷ concentration (amount ÷ volume). Some powders add volume when dissolved; if the leaflet gives a different final volume, enter that. Double-check (the "rights" of medication) before giving high-alert drugs.')}</Note>
      <MedDisclaimer source="Rumus standar perhitungan dosis (D/H × V); ISMP high-alert medication practices. Dosis dan dosis maksimal ikuti formularium dan brosur obat." />
    </div>
  )
}
