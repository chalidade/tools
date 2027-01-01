import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { UMOL_PER_MGDL, adjBw, bsa, ckdEpi2021, cockcroftGault, gStage, ibw } from './renal'

// eGFR (CKD-EPI 2021, race-free) with the KDIGO G category, the same value
// de-indexed to the patient's BSA for drug dosing, and Cockcroft–Gault
// creatinine clearance with actual, ideal or adjusted body weight.

export default function Ginjal() {
  const t = useT()
  const [sex, setSex] = useState<'m' | 'f'>('m')
  const [age, setAge] = useState('60')
  const [scr, setScr] = useState('1,4')
  const [unit, setUnit] = useState<'mg' | 'umol'>('mg')
  const [kg, setKg] = useState('70')
  const [cm, setCm] = useState('168')
  const [wt, setWt] = useState<'auto' | 'actual' | 'ideal' | 'adjusted'>('auto')
  const female = sex === 'f'
  const S = unit === 'mg' ? dec(scr) : dec(scr) / UMOL_PER_MGDL
  const A = dec(age), W = dec(kg), H = dec(cm)
  const egfr = ckdEpi2021(S, A, female)
  const st = gStage(egfr)
  const area = bsa(H, W)
  const ideal = ibw(H, female)
  const adjusted = Number.isFinite(ideal) ? adjBw(W, ideal) : NaN
  const auto = !Number.isFinite(ideal) ? 'actual' : W < ideal ? 'actual' : W > 1.2 * ideal ? 'adjusted' : 'ideal'
  const used = wt === 'auto' ? auto : wt
  const wUsed = used === 'actual' ? W : used === 'ideal' ? ideal : adjusted
  const cg = cockcroftGault(S, A, wUsed, female)
  const deIdx = egfr * area / 1.73
  const wName = { actual: t('aktual', 'actual'), ideal: t('ideal', 'ideal'), adjusted: t('disesuaikan', 'adjusted') }[used]
  const text = t(
    `${female ? 'P' : 'L'} ${fmt(A, 0)} th, kreatinin ${fmt(S, 2)} mg/dL: eGFR CKD-EPI 2021 ${fmt(egfr, 0)} mL/menit/1,73 m² (${st.code}); eGFR non-indeks ${fmt(deIdx, 0)} mL/menit (LPT ${fmt(area, 2)} m²); CrCl Cockcroft-Gault ${fmt(cg, 0)} mL/menit (BB ${wName} ${fmt(wUsed, 1)} kg).`,
    `${female ? 'F' : 'M'} ${fmt(A, 0)} y, creatinine ${fmt(S, 2)} mg/dL: eGFR CKD-EPI 2021 ${fmt(egfr, 0)} mL/min/1.73 m² (${st.code}); non-indexed eGFR ${fmt(deIdx, 0)} mL/min (BSA ${fmt(area, 2)} m²); Cockcroft-Gault CrCl ${fmt(cg, 0)} mL/min (${wName} weight ${fmt(wUsed, 1)} kg).`,
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Jenis kelamin', 'Sex')} value={sex} options={[{ value: 'm', label: t('laki-laki', 'male') }, { value: 'f', label: t('perempuan', 'female') }]} onChange={(v) => setSex(v as 'm' | 'f')} />
        <Segmented label={t('Satuan kreatinin', 'Creatinine unit')} value={unit} options={[{ value: 'mg', label: 'mg/dL' }, { value: 'umol', label: 'µmol/L' }]} onChange={(v) => { const u = v as 'mg' | 'umol'; if (u !== unit && dec(scr)) setScr(fmt(u === 'umol' ? dec(scr) * UMOL_PER_MGDL : dec(scr) / UMOL_PER_MGDL, u === 'umol' ? 0 : 2)); setUnit(u) }} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Usia (tahun)', 'Age (years)')} value={age} onChange={setAge} />
        <Field label={t(`Kreatinin serum (${unit === 'mg' ? 'mg/dL' : 'µmol/L'})`, `Serum creatinine (${unit === 'mg' ? 'mg/dL' : 'µmol/L'})`)} value={scr} onChange={setScr} />
        <Field label={t('Berat badan (kg)', 'Weight (kg)')} value={kg} onChange={setKg} />
        <Field label={t('Tinggi badan (cm)', 'Height (cm)')} value={cm} onChange={setCm} />
      </div>
      <Stats cols={3}>
        <Stat label="eGFR CKD-EPI 2021" value={Number.isFinite(egfr) ? fmt(egfr, 0) : '–'} sub={t(`mL/menit/1,73 m² · ${st.code} ${st.id}`, `mL/min/1.73 m² · ${st.code} ${st.en}`)} tone={st.tone} />
        <Stat label={t('eGFR non-indeks (untuk dosis)', 'Non-indexed eGFR (dosing)')} value={Number.isFinite(deIdx) ? fmt(deIdx, 0) : '–'} sub={t(`mL/menit · LPT ${fmt(area, 2)} m²`, `mL/min · BSA ${fmt(area, 2)} m²`)} />
        <Stat label="CrCl Cockcroft–Gault" value={Number.isFinite(cg) ? fmt(cg, 0) : '–'} sub={t(`mL/menit · BB ${wName} ${fmt(wUsed, 1)} kg`, `mL/min · ${wName} weight ${fmt(wUsed, 1)} kg`)} />
      </Stats>
      <Segmented label={t('Berat untuk Cockcroft–Gault', 'Weight for Cockcroft–Gault')} value={wt} options={[{ value: 'auto', label: t('otomatis', 'auto') }, { value: 'actual', label: t(`aktual ${fmt(W, 1)}`, `actual ${fmt(W, 1)}`) }, { value: 'ideal', label: t(`ideal ${fmt(ideal, 1)}`, `ideal ${fmt(ideal, 1)}`) }, { value: 'adjusted', label: t(`disesuaikan ${fmt(adjusted, 1)}`, `adjusted ${fmt(adjusted, 1)}`) }]} onChange={(v) => setWt(v as typeof wt)} />
      <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="p-1">KDIGO</th><th className="p-1">eGFR</th><th className="p-1">{t('Keterangan', 'Description')}</th></tr></thead><tbody>
        {[['G1', '≥ 90', 'normal atau tinggi', 'normal or high'], ['G2', '60–89', 'menurun ringan', 'mildly decreased'], ['G3a', '45–59', 'menurun ringan–sedang', 'mildly to moderately decreased'], ['G3b', '30–44', 'menurun sedang–berat', 'moderately to severely decreased'], ['G4', '15–29', 'menurun berat', 'severely decreased'], ['G5', '< 15', 'gagal ginjal', 'kidney failure']].map(([c, r, i, e]) => <tr key={c} className={`border-b ${c === st.code ? 'bg-brand-2/10 font-semibold' : ''}`}><td className="p-1">{c}</td><td className="p-1">{r}</td><td className="p-1">{t(i, e)}</td></tr>)}
      </tbody></table></div>
      <div className="flex items-start gap-2 rounded-xl border p-3 text-sm"><p className="flex-1">{text}</p><CopyButton text={text} /></div>
      <Note>{t('Otomatis: BB aktual bila di bawah BB ideal, BB ideal bila sampai 120% BB ideal, BB disesuaikan bila lebih (obesitas). Kedua rumus mengasumsikan kreatinin stabil; tidak cocok untuk cedera ginjal akut, amputasi, massa otot sangat rendah/tinggi, atau kehamilan. Untuk dosis obat, ikuti satuan yang dipakai label obat (CrCl atau eGFR).', 'Auto: actual weight if below ideal, ideal weight up to 120% of ideal, adjusted weight above that (obesity). Both formulas assume stable creatinine; not for acute kidney injury, amputation, very low/high muscle mass or pregnancy. For drug doses, use the measure the label uses (CrCl or eGFR).')}</Note>
      <MedDisclaimer source="Inker LA et al. N Engl J Med 2021;385:1737–49 (CKD-EPI 2021); Cockcroft DW, Gault MH. Nephron 1976;16:31–41; KDIGO 2012 CKD Guideline; Devine BJ 1974 (IBW)." />
    </div>
  )
}
