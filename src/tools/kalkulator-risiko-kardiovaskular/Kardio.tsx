import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, Warn, dec, fmt } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { MMOL_TO_MGDL, heartAge, risk, type In } from './framingham'

// 10-year general cardiovascular risk (Framingham 2008, lipid model) with
// a risk band, heart age, and what the number would be if one modifiable
// factor changed (quit smoking, SBP 120, total cholesterol 180).

export default function Kardio() {
  const t = useT()
  const [sex, setSex] = useState<'m' | 'f'>('m')
  const [age, setAge] = useState('55')
  const [unit, setUnit] = useState<'mg' | 'mmol'>('mg')
  const [tc, setTc] = useState('213')
  const [hdl, setHdl] = useState('50')
  const [sbp, setSbp] = useState('140')
  const [treated, setTreated] = useState(false)
  const [smoker, setSmoker] = useState(true)
  const [dm, setDm] = useState(false)
  const k = unit === 'mg' ? 1 : MMOL_TO_MGDL
  const x: In = { female: sex === 'f', age: dec(age), tc: dec(tc) * k, hdl: dec(hdl) * k, sbp: dec(sbp), treated, smoker, diabetes: dm }
  const r = risk(x)
  const ha = heartAge(x)
  const band = !Number.isFinite(r) ? null : r < 0.1 ? { id: 'rendah', en: 'low', tone: 'good' as const } : r < 0.2 ? { id: 'sedang', en: 'intermediate', tone: undefined } : { id: 'tinggi', en: 'high', tone: 'bad' as const }
  const outAge = x.age < 30 || x.age > 74
  const what: [string, string, In][] = [
    ...(smoker ? [['Berhenti merokok', 'Quit smoking', { ...x, smoker: false }] as [string, string, In]] : []),
    ...(x.sbp > 120 ? [['Tekanan sistolik 120', 'Systolic 120', { ...x, sbp: 120 }] as [string, string, In]] : []),
    ...(x.tc > 180 ? [['Kolesterol total 180 mg/dL', 'Total cholesterol 180 mg/dL', { ...x, tc: 180 }] as [string, string, In]] : []),
  ]
  const all = what.length > 1 ? [['Semua di atas', 'All of the above', what.reduce((a, [, , y]) => ({ ...a, smoker: a.smoker && y.smoker, sbp: Math.min(a.sbp, y.sbp), tc: Math.min(a.tc, y.tc) }), x)] as [string, string, In]] : []
  const text = t(
    `${x.female ? 'P' : 'L'} ${fmt(x.age, 0)} th, TC ${fmt(x.tc, 0)}, HDL ${fmt(x.hdl, 0)} mg/dL, TDS ${fmt(x.sbp, 0)}${treated ? ' (diobati)' : ''}${smoker ? ', merokok' : ''}${dm ? ', DM' : ''}: risiko KV 10 tahun ${fmt(r * 100, 1)}% (${band?.id ?? '–'}, Framingham 2008), usia jantung ${fmt(ha, 0)} th.`,
    `${x.female ? 'F' : 'M'} ${fmt(x.age, 0)} y, TC ${fmt(x.tc, 0)}, HDL ${fmt(x.hdl, 0)} mg/dL, SBP ${fmt(x.sbp, 0)}${treated ? ' (treated)' : ''}${smoker ? ', smoker' : ''}${dm ? ', diabetes' : ''}: 10-year CVD risk ${fmt(r * 100, 1)}% (${band?.en ?? '–'}, Framingham 2008), heart age ${fmt(ha, 0)} y.`,
  )
  const check = (v: boolean, set: (b: boolean) => void, id: string, en: string) => <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} />{t(id, en)}</label>

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Jenis kelamin', 'Sex')} value={sex} options={[{ value: 'm', label: t('laki-laki', 'male') }, { value: 'f', label: t('perempuan', 'female') }]} onChange={(v) => setSex(v as 'm' | 'f')} />
        <Segmented label={t('Satuan kolesterol', 'Cholesterol unit')} value={unit} options={[{ value: 'mg', label: 'mg/dL' }, { value: 'mmol', label: 'mmol/L' }]} onChange={(v) => { const u = v as 'mg' | 'mmol'; if (u !== unit) { const c = (s: string) => fmt(u === 'mmol' ? dec(s) / MMOL_TO_MGDL : dec(s) * MMOL_TO_MGDL, u === 'mmol' ? 2 : 0); setTc(c(tc)); setHdl(c(hdl)) } setUnit(u) }} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Usia (30–74)', 'Age (30–74)')} value={age} onChange={setAge} />
        <Field label={t(`Kolesterol total (${unit === 'mg' ? 'mg/dL' : 'mmol/L'})`, `Total cholesterol (${unit === 'mg' ? 'mg/dL' : 'mmol/L'})`)} value={tc} onChange={setTc} />
        <Field label={t(`HDL (${unit === 'mg' ? 'mg/dL' : 'mmol/L'})`, `HDL (${unit === 'mg' ? 'mg/dL' : 'mmol/L'})`)} value={hdl} onChange={setHdl} />
        <Field label={t('Tekanan sistolik (mmHg)', 'Systolic BP (mmHg)')} value={sbp} onChange={setSbp} />
      </div>
      <div className="flex flex-wrap gap-4">{check(treated, setTreated, 'Minum obat hipertensi', 'On BP medication')}{check(smoker, setSmoker, 'Perokok aktif', 'Current smoker')}{check(dm, setDm, 'Diabetes', 'Diabetes')}</div>
      {outAge && <Warn>{t('Rumus divalidasi untuk usia 30–74 tahun; hasil di luar rentang itu hanya perkiraan kasar.', 'The equation was validated for ages 30–74; results outside that range are rough only.')}</Warn>}
      <Stats cols={2}>
        <Stat label={t('Risiko kardiovaskular 10 tahun', '10-year cardiovascular risk')} value={Number.isFinite(r) ? `${fmt(r * 100, 1)}%` : '–'} sub={band ? t(`risiko ${band.id}`, `${band.en} risk`) : ''} tone={band?.tone} />
        <Stat label={t('Usia jantung', 'Heart age')} value={Number.isFinite(ha) ? (ha > 80 ? '> 80' : ha < 30 ? '< 30' : fmt(ha, 0)) : '–'} sub={Number.isFinite(ha) ? t(`usia kalender ${fmt(x.age, 0)}`, `actual age ${fmt(x.age, 0)}`) : ''} />
      </Stats>
      {what.length > 0 && <div className="space-y-1 rounded-xl border p-3 text-sm"><div className="font-medium">{t('Bila faktor yang bisa diubah diperbaiki', 'If modifiable factors improve')}</div>{[...what, ...all].map(([i, e, y]) => <div key={i} className="flex justify-between"><span>{t(i, e)}</span><span className="font-mono">{fmt(risk(y) * 100, 1)}%</span></div>)}</div>}
      <div className="flex items-start gap-2 rounded-xl border p-3 text-sm"><p className="flex-1">{text}</p><CopyButton text={text} /></div>
      <Note>{t('Kejadian yang dihitung: penyakit jantung koroner, stroke, penyakit arteri perifer dan gagal jantung dalam 10 tahun. Pita risiko: < 10% rendah, 10–20% sedang, > 20% tinggi. Rumus dibuat dari populasi Framingham (AS) dan bisa meleset pada populasi Asia; usia jantung memakai pembanding faktor risiko normal (TC 180, HDL 45, TDS 125 tanpa obat, tidak merokok, tanpa diabetes). Tidak untuk pasien yang sudah memiliki penyakit kardiovaskular.', 'Events counted: coronary heart disease, stroke, peripheral artery disease and heart failure within 10 years. Bands: < 10% low, 10–20% intermediate, > 20% high. The equation comes from the (US) Framingham cohort and may be off in Asian populations; heart age compares with normal factors (TC 180, HDL 45, untreated SBP 125, non-smoker, no diabetes). Not for patients who already have cardiovascular disease.')}</Note>
      <MedDisclaimer source="D'Agostino RB Sr et al. General cardiovascular risk profile for use in primary care: the Framingham Heart Study. Circulation 2008;117:743–53." />
    </div>
  )
}
