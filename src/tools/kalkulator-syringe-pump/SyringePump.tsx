import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Syringe pump: drug amount in a syringe volume → concentration, then dose
// (mcg/kg/min, mcg/min, mg/h, units/h…) ⇄ mL/h either way, a titration
// table, and how long the syringe lasts at that rate.

type DU = 'mcg/kg/menit' | 'mcg/menit' | 'mg/jam' | 'mg/kg/jam' | 'unit/jam' | 'unit/kg/jam'
const DUS: DU[] = ['mcg/kg/menit', 'mcg/menit', 'mg/jam', 'mg/kg/jam', 'unit/jam', 'unit/kg/jam']
const EN: Record<DU, string> = { 'mcg/kg/menit': 'mcg/kg/min', 'mcg/menit': 'mcg/min', 'mg/jam': 'mg/h', 'mg/kg/jam': 'mg/kg/h', 'unit/jam': 'units/h', 'unit/kg/jam': 'units/kg/h' }
const isUnit = (u: DU) => u.startsWith('unit')
/** Dose in the chosen unit → amount per hour in the drug's base (mg, or units). */
function perHour(d: number, u: DU, kg: number) {
  switch (u) {
    case 'mcg/kg/menit': return (d * kg * 60) / 1000
    case 'mcg/menit': return (d * 60) / 1000
    case 'mg/jam': return d
    case 'mg/kg/jam': return d * kg
    case 'unit/jam': return d
    case 'unit/kg/jam': return d * kg
  }
}

export default function SyringePump() {
  const t = useT()
  const [dir, setDir] = useState<'toRate' | 'toDose'>('toRate')
  const [amt, setAmt] = useState('4')
  const [vol, setVol] = useState('50')
  const [du, setDu] = useState<DU>('mcg/kg/menit')
  const [kg, setKg] = useState('60')
  const [dose, setDose] = useState('0,1')
  const [rate, setRate] = useState('4,5')
  const unit = isUnit(du)
  const A = dec(amt), V = dec(vol), W = dec(kg)
  const conc = V > 0 ? A / V : NaN // mg or units per mL
  const needKg = du.includes('/kg/')
  const mlh = dir === 'toRate' ? perHour(dec(dose), du, W) / conc : dec(rate)
  const doseOut = dir === 'toDose' ? dec(rate) * conc / perHour(1, du, W) : dec(dose)
  const hours = mlh > 0 ? V / mlh : NaN
  const base = unit ? t('unit', 'units') : 'mg'
  const uLabel = t(du, EN[du])
  const steps = [0.25, 0.5, 0.75, 1, 1.5, 2, 3].map((f) => doseOut * f).filter((x) => x > 0)
  const text = t(
    `${fmt(A, 2)} ${base} dalam ${fmt(V, 0)} mL (${fmt(conc * (unit ? 1 : 1000), 2)} ${unit ? 'unit' : 'mcg'}/mL)${needKg ? `, BB ${fmt(W, 1)} kg` : ''}: ${fmt(doseOut, 3)} ${du} = ${fmt(mlh, 2)} mL/jam; spuit habis dalam ${fmt(hours, 1)} jam.`,
    `${fmt(A, 2)} ${base} in ${fmt(V, 0)} mL (${fmt(conc * (unit ? 1 : 1000), 2)} ${unit ? 'units' : 'mcg'}/mL)${needKg ? `, weight ${fmt(W, 1)} kg` : ''}: ${fmt(doseOut, 3)} ${EN[du]} = ${fmt(mlh, 2)} mL/h; syringe lasts ${fmt(hours, 1)} h.`,
  )

  return (
    <div className="space-y-5">
      <Segmented label={t('Hitung', 'Calculate')} value={dir} options={[{ value: 'toRate', label: t('dosis → mL/jam', 'dose → mL/h') }, { value: 'toDose', label: t('mL/jam → dosis', 'mL/h → dose') }]} onChange={(v) => setDir(v as typeof dir)} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t(`Jumlah obat (${base})`, `Drug amount (${base})`)} value={amt} onChange={setAmt} />
        <Field label={t('Diencerkan jadi (mL)', 'Made up to (mL)')} value={vol} onChange={setVol} />
        <label className="space-y-1 text-sm"><span>{t('Satuan dosis', 'Dose unit')}</span><select className="h-10 w-full rounded-lg border bg-background px-2" value={du} onChange={(e) => setDu(e.target.value as DU)}>{DUS.map((u) => <option key={u} value={u}>{t(u, EN[u])}</option>)}</select></label>
        {needKg && <Field label={t('Berat badan (kg)', 'Weight (kg)')} value={kg} onChange={setKg} />}
        {dir === 'toRate' ? <Field label={t(`Dosis (${uLabel})`, `Dose (${uLabel})`)} value={dose} onChange={setDose} /> : <Field label={t('Kecepatan (mL/jam)', 'Rate (mL/h)')} value={rate} onChange={setRate} />}
      </div>
      <Stats cols={3}>
        <Stat label={t('Konsentrasi', 'Concentration')} value={Number.isFinite(conc) ? `${fmt(conc * (unit ? 1 : 1000), 2)} ${unit ? t('unit', 'units') : 'mcg'}/mL` : '–'} sub={unit ? '' : `${fmt(conc, 3)} mg/mL`} />
        {dir === 'toRate' ? <Stat label={t('Kecepatan pompa', 'Pump rate')} value={Number.isFinite(mlh) ? `${fmt(mlh, 2)} mL/${t('jam', 'h')}` : '–'} tone="good" />
          : <Stat label={t('Dosis berjalan', 'Dose running')} value={Number.isFinite(doseOut) ? `${fmt(doseOut, 3)}` : '–'} sub={uLabel} tone="good" />}
        <Stat label={t('Spuit habis dalam', 'Syringe lasts')} value={Number.isFinite(hours) ? `${fmt(hours, 1)} ${t('jam', 'h')}` : '–'} />
      </Stats>
      {steps.length > 0 && Number.isFinite(conc) && <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="p-1">{t(`Dosis (${uLabel})`, `Dose (${uLabel})`)}</th><th className="p-1 text-right">mL/{t('jam', 'h')}</th></tr></thead><tbody>{steps.map((d, i) => <tr key={i} className={`border-b ${i === 3 ? 'bg-brand-2/10 font-semibold' : ''}`}><td className="p-1">{fmt(d, 3)}</td><td className="p-1 text-right font-mono">{fmt(perHour(d, du, W) / conc, 2)}</td></tr>)}</tbody></table></div>}
      <div className="flex items-start gap-2 rounded-xl border p-3 text-sm"><p className="flex-1">{text}</p><CopyButton text={text} /></div>
      <Note>{t('mL/jam = dosis per jam ÷ konsentrasi. Untuk mcg/kg/menit: mL/jam = dosis × BB × 60 ÷ konsentrasi (mcg/mL). Tabel titrasi menunjukkan ¼ sampai 3 kali dosis saat ini. Konsentrasi dan rentang dosis ikuti protokol obat kewaspadaan tinggi di fasilitasmu.', 'mL/h = dose per hour ÷ concentration. For mcg/kg/min: mL/h = dose × weight × 60 ÷ concentration (mcg/mL). The titration table shows ¼ to 3 times the current dose. Use your facility\'s high-alert drug protocol for concentrations and dose ranges.')}</Note>
      <MedDisclaimer source="Rumus konversi laju infus standar (dosis × BB × 60 ÷ konsentrasi); ISMP guidelines for safe infusion pump use." />
    </div>
  )
}
