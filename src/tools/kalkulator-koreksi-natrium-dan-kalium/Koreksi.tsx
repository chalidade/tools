import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, Warn, dec, fmt } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Sodium: total body water by age and sex, Adrogué–Madias change in serum
// Na per litre of the chosen fluid, the volume and rate to reach a target
// within the safe daily limit, plus sodium deficit or free-water deficit.
// Potassium: a rough deficit estimate and a KCl infusion check against
// the usual peripheral/central rate and concentration limits.

const FLUIDS: [string, string, number, number][] = [
  ['nacl3', 'NaCl 3%', 513, 0], ['nacl09', 'NaCl 0,9%', 154, 0], ['rl', 'Ringer laktat', 130, 4], ['nacl045', 'NaCl 0,45%', 77, 0], ['d5', 'Dekstrosa 5%', 0, 0], ['oral', 'Air minum / enteral', 0, 0],
]

export default function Koreksi() {
  const t = useT()
  const [tab, setTab] = useState<'na' | 'k'>('na')
  const [sex, setSex] = useState<'m' | 'f'>('m')
  const [age, setAge] = useState('65')
  const [kg, setKg] = useState('60')
  const [na, setNa] = useState('118')
  const [target, setTarget] = useState('124')
  const [hours, setHours] = useState('24')
  const [fluid, setFluid] = useState('nacl3')
  const [limit, setLimit] = useState('8')
  const [k, setK] = useState('2,8')
  const [kTarget, setKTarget] = useState('4,0')
  const [kcl, setKcl] = useState('25')
  const [kVol, setKVol] = useState('500')
  const [kHours, setKHours] = useState('4')
  const [line, setLine] = useState<'perifer' | 'sentral'>('perifer')
  const A = dec(age), W = dec(kg), female = sex === 'f'
  const factor = A < 18 ? 0.6 : A >= 65 ? (female ? 0.45 : 0.5) : female ? 0.5 : 0.6
  const tbw = W * factor
  const [, fname, fNa, fK] = FLUIDS.find((f) => f[0] === fluid)!
  const Na = dec(na), T = dec(target), H = dec(hours) || 24
  const perL = tbw > 0 ? (fNa + fK - Na) / (tbw + 1) : NaN
  const need = T - Na
  const liters = perL !== 0 && Math.sign(perL) === Math.sign(need) ? need / perL : NaN
  const rate = liters * 1000 / H
  const per24 = Math.abs(need) * 24 / H
  const tooFast = per24 > dec(limit)
  const naDeficit = Na < T ? tbw * (T - Na) : NaN
  const freeWater = Na > 140 ? tbw * (Na / 140 - 1) : NaN
  const wrongDir = Number.isFinite(perL) && need !== 0 && Math.sign(perL) !== Math.sign(need)
  // Potassium.
  const K = dec(k), KT = dec(kTarget)
  const kDef = KT > K ? (KT - K) * W * 0.4 : 0
  const kRate = dec(kHours) > 0 ? dec(kcl) / dec(kHours) : NaN
  const kConc = dec(kVol) > 0 ? dec(kcl) / dec(kVol) * 1000 : NaN
  const maxRate = line === 'perifer' ? 10 : 20, maxConc = line === 'perifer' ? 60 : 200
  const textNa = t(
    `${female ? 'P' : 'L'} ${fmt(A, 0)} th ${fmt(W, 0)} kg (TBW ${fmt(tbw, 1)} L), Na ${fmt(Na, 0)} → target ${fmt(T, 0)} dalam ${fmt(H, 0)} jam: ${fname} mengubah Na ${fmt(perL, 1)} mmol/L per liter → ${fmt(liters * 1000, 0)} mL, ${fmt(rate, 0)} mL/jam (Adrogué–Madias). Laju ${fmt(per24, 1)} mmol/L/24 jam.`,
    `${female ? 'F' : 'M'} ${fmt(A, 0)} y ${fmt(W, 0)} kg (TBW ${fmt(tbw, 1)} L), Na ${fmt(Na, 0)} → target ${fmt(T, 0)} over ${fmt(H, 0)} h: ${fname} changes Na by ${fmt(perL, 1)} mmol/L per litre → ${fmt(liters * 1000, 0)} mL, ${fmt(rate, 0)} mL/h (Adrogué–Madias). Rate ${fmt(per24, 1)} mmol/L/24 h.`,
  )

  return (
    <div className="space-y-5">
      <Segmented label={t('Elektrolit', 'Electrolyte')} value={tab} options={[{ value: 'na', label: t('Natrium', 'Sodium') }, { value: 'k', label: t('Kalium', 'Potassium') }]} onChange={(v) => setTab(v as 'na' | 'k')} />
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Jenis kelamin', 'Sex')} value={sex} options={[{ value: 'm', label: t('laki-laki', 'male') }, { value: 'f', label: t('perempuan', 'female') }]} onChange={(v) => setSex(v as 'm' | 'f')} />
        <div className="grid grid-cols-2 gap-3"><Field label={t('Usia (tahun)', 'Age (years)')} value={age} onChange={setAge} /><Field label={t('Berat badan (kg)', 'Weight (kg)')} value={kg} onChange={setKg} /></div>
      </div>
      {tab === 'na' ? <>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label={t('Na serum (mmol/L)', 'Serum Na (mmol/L)')} value={na} onChange={setNa} />
          <Field label={t('Target Na', 'Target Na')} value={target} onChange={setTarget} />
          <Field label={t('Dalam (jam)', 'Over (hours)')} value={hours} onChange={setHours} />
          <Field label={t('Batas aman (mmol/L/24 jam)', 'Safe limit (mmol/L/24 h)')} value={limit} onChange={setLimit} hint={t('8 bila risiko ODS tinggi', '8 if high ODS risk')} />
        </div>
        <label className="block space-y-1 text-sm"><span>{t('Cairan', 'Fluid')}</span><div className="flex flex-wrap gap-1.5">{FLUIDS.map(([id, name, n, kk]) => <button key={id} type="button" onClick={() => setFluid(id)} className={`rounded-lg border px-3 py-1.5 text-xs ${fluid === id ? 'border-transparent bg-brand-fill text-brand-ink' : ''}`}>{id === 'd5' ? t('Dekstrosa 5%', 'Dextrose 5%') : id === 'rl' ? t('Ringer laktat', "Lactated Ringer's") : id === 'oral' ? t('Air minum / enteral', 'Free water (oral/enteral)') : name} <b>{n + kk}</b></button>)}</div></label>
        <Stats cols={3}>
          <Stat label={t('Cairan tubuh total', 'Total body water')} value={Number.isFinite(tbw) ? `${fmt(tbw, 1)} L` : '–'} sub={t(`BB × ${fmt(factor, 2)}`, `weight × ${fmt(factor, 2)}`)} />
          <Stat label={t('Perubahan Na per 1 L', 'Na change per 1 L')} value={Number.isFinite(perL) ? `${perL > 0 ? '+' : ''}${fmt(perL, 1)}` : '–'} sub="mmol/L" />
          <Stat label={t('Volume & kecepatan', 'Volume & rate')} value={Number.isFinite(liters) ? `${fmt(liters * 1000, 0)} mL` : '–'} sub={Number.isFinite(rate) ? t(`${fmt(rate, 0)} mL/jam selama ${fmt(H, 0)} jam`, `${fmt(rate, 0)} mL/h over ${fmt(H, 0)} h`) : ''} />
          <Stat label={t('Laju koreksi', 'Correction rate')} value={`${fmt(per24, 1)}`} sub={t('mmol/L per 24 jam', 'mmol/L per 24 h')} tone={tooFast ? 'bad' : 'good'} />
          <Stat label={t('Defisit natrium', 'Sodium deficit')} value={Number.isFinite(naDeficit) ? `${fmt(naDeficit, 0)} mmol` : '–'} sub={t('TBW × (target − Na)', 'TBW × (target − Na)')} />
          <Stat label={t('Defisit air bebas', 'Free-water deficit')} value={Number.isFinite(freeWater) ? `${fmt(freeWater, 1)} L` : '–'} sub={t('bila Na > 140', 'when Na > 140')} />
        </Stats>
        {wrongDir && <Warn>{t('Cairan ini menggerakkan Na ke arah sebaliknya dari target. Pilih cairan lain.', 'This fluid moves Na away from the target. Choose another fluid.')}</Warn>}
        {tooFast && <Warn>{t(`Target melebihi batas ${limit} mmol/L per 24 jam: risiko sindrom demielinasi osmotik. Turunkan target atau perpanjang waktu.`, `The target exceeds ${limit} mmol/L per 24 h: risk of osmotic demyelination. Lower the target or take longer.`)}</Warn>}
        <div className="flex items-start gap-2 rounded-xl border p-3 text-sm"><p className="flex-1">{textNa}</p><CopyButton text={textNa} /></div>
        <Note>{t('Adrogué–Madias: perubahan Na per liter = (Na cairan + K cairan − Na serum) ÷ (TBW + 1). TBW = BB × 0,6 (pria dewasa, anak), 0,5 (wanita; pria ≥ 65), 0,45 (wanita ≥ 65). Rumus tidak memperhitungkan keluaran urin dan cairan lain, jadi periksa Na tiap 2–4 jam saat koreksi aktif.', 'Adrogué–Madias: Na change per litre = (fluid Na + fluid K − serum Na) ÷ (TBW + 1). TBW = weight × 0.6 (adult men, children), 0.5 (women; men ≥ 65), 0.45 (women ≥ 65). It ignores urine and other losses, so recheck Na every 2–4 hours during active correction.')}</Note>
      </> : <>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label={t('K serum (mmol/L)', 'Serum K (mmol/L)')} value={k} onChange={setK} />
          <Field label={t('Target K', 'Target K')} value={kTarget} onChange={setKTarget} />
        </div>
        <Stats cols={2}>
          <Stat label={t('Perkiraan defisit kalium', 'Estimated potassium deficit')} value={`${fmt(kDef, 0)} mEq`} sub={t('(target − K) × BB × 0,4', '(target − K) × weight × 0.4')} tone={K < 3 ? 'bad' : undefined} />
          <Stat label={t('Derajat', 'Severity')} value={K < 2.5 ? t('berat', 'severe') : K < 3 ? t('sedang', 'moderate') : K < 3.5 ? t('ringan', 'mild') : t('normal', 'normal')} sub="K < 2,5 / 2,5–2,9 / 3,0–3,4" />
        </Stats>
        <div className="space-y-3 rounded-xl border p-3">
          <div className="text-sm font-medium">{t('Cek infus KCl', 'KCl infusion check')}</div>
          <Segmented label={t('Jalur', 'Line')} value={line} options={[{ value: 'perifer', label: t('perifer', 'peripheral') }, { value: 'sentral', label: t('sentral (monitor EKG)', 'central (ECG monitored)') }]} onChange={(v) => setLine(v as 'perifer' | 'sentral')} />
          <div className="grid grid-cols-3 gap-3">
            <Field label={t('KCl (mEq)', 'KCl (mEq)')} value={kcl} onChange={setKcl} />
            <Field label={t('Dalam cairan (mL)', 'In fluid (mL)')} value={kVol} onChange={setKVol} />
            <Field label={t('Lama (jam)', 'Over (hours)')} value={kHours} onChange={setKHours} />
          </div>
          <Stats cols={3}>
            <Stat label={t('Kecepatan', 'Rate')} value={Number.isFinite(kRate) ? `${fmt(kRate, 1)} mEq/${t('jam', 'h')}` : '–'} sub={t(`batas ${maxRate}`, `limit ${maxRate}`)} tone={kRate > maxRate ? 'bad' : 'good'} />
            <Stat label={t('Konsentrasi', 'Concentration')} value={Number.isFinite(kConc) ? `${fmt(kConc, 0)} mEq/L` : '–'} sub={t(`batas ${maxConc}`, `limit ${maxConc}`)} tone={kConc > maxConc ? 'bad' : 'good'} />
            <Stat label={t('Kecepatan cairan', 'Fluid rate')} value={dec(kHours) > 0 ? `${fmt(dec(kVol) / dec(kHours), 0)} mL/${t('jam', 'h')}` : '–'} />
          </Stats>
          {(kRate > maxRate || kConc > maxConc) && <Warn>{t('Melebihi batas lazim untuk jalur ini. Encerkan, perlambat, atau gunakan jalur sentral dengan monitor EKG sesuai protokol.', 'Over the usual limit for this line. Dilute, slow down, or use a central line with ECG monitoring per protocol.')}</Warn>}
        </div>
        <Note>{t('Perkiraan defisit hanya kasar: kadar K serum tidak mencerminkan kalium tubuh total secara linear, dan dipengaruhi pH, insulin serta magnesium (koreksi Mg bila rendah). Batas lazim: perifer ≤ 10 mEq/jam dan ≤ 60 mEq/L; sentral dengan monitor ≤ 20 mEq/jam. Ikuti protokol fasilitas; KCl pekat tidak pernah diberikan bolus.', 'The deficit is rough: serum K does not track total body potassium linearly and depends on pH, insulin and magnesium (replace Mg if low). Usual limits: peripheral ≤ 10 mEq/h and ≤ 60 mEq/L; central with monitoring ≤ 20 mEq/h. Follow local protocol; concentrated KCl is never given as a bolus.')}</Note>
      </>}
      <MedDisclaimer source="Adrogué HJ, Madias NE. N Engl J Med 2000;342:1581–9 & 1493–9; Spasovski G et al. Eur J Endocrinol 2014;170:G1–47 (hyponatraemia guideline); Kardalas E et al. Endocr Connect 2018;7:R135 (hypokalaemia)." />
    </div>
  )
}
