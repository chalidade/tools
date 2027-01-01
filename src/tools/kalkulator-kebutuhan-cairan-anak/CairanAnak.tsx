import { useState } from 'react'
import { Field, Note, Stat, Stats, Warn, dec, fmt } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Holliday–Segar maintenance fluid: 100 mL/kg/day for the first 10 kg,
// 50 for the next 10, 20 for each kg above 20 (hourly 4-2-1), capped at the
// usual adult 2,400 mL/day. Optional fever increase and a dehydration
// deficit replaced over 24 h (half in the first 8 h).

export function hollidaySegar(kg: number) {
  const day = kg <= 10 ? kg * 100 : kg <= 20 ? 1000 + (kg - 10) * 50 : 1500 + (kg - 20) * 20
  const hour = kg <= 10 ? kg * 4 : kg <= 20 ? 40 + (kg - 10) * 2 : 60 + (kg - 20)
  return { day, hour }
}
const CAP = 2400

export default function CairanAnak() {
  const t = useT()
  const [w, setW] = useState('14')
  const [temp, setTemp] = useState('')
  const [deh, setDeh] = useState<0 | 3 | 5 | 10>(0)
  const [restrict, setRestrict] = useState<'100' | '70'>('100')
  const [drop, setDrop] = useState<'20' | '60'>('60')
  const kg = dec(w)
  const ok = kg > 0 && kg <= 150
  const base = hollidaySegar(kg)
  const capped = base.day > CAP
  const fever = Math.max(0, dec(temp) - 37)
  const feverPct = temp && fever > 0 ? Math.min(fever, 4) * 12 : 0
  const maint = Math.min(base.day, CAP) * (1 + feverPct / 100) * (Number(restrict) / 100)
  const deficit = kg * deh * 10
  const first8 = (maint / 3 + deficit / 2) / 8
  const next16 = ((maint * 2) / 3 + deficit / 2) / 16
  const gtt = (mlh: number) => (mlh * Number(drop)) / 60

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Berat badan (kg)', 'Weight (kg)')} value={w} onChange={setW} />
        <Field label={t('Suhu tubuh °C (opsional)', 'Temperature °C (optional)')} value={temp} onChange={setTemp} placeholder="38,5" hint={t('+12% per °C di atas 37', '+12% per °C above 37')} />
        <Segmented label={t('Set infus', 'Giving set')} value={drop} onChange={setDrop} options={[{ value: '60', label: t('Mikro 60 tts/mL', 'Micro 60 gtt/mL') }, { value: '20', label: t('Makro 20 tts/mL', 'Macro 20 gtt/mL') }]} />
      </div>
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Dehidrasi (perkiraan)', 'Dehydration (estimate)')} value={deh} onChange={setDeh} options={[{ value: 0, label: t('Tidak', 'None') }, { value: 3, label: t('Ringan 3%', 'Mild 3%') }, { value: 5, label: t('Sedang 5%', 'Moderate 5%') }, { value: 10, label: t('Berat 10%', 'Severe 10%') }]} />
        <Segmented label={t('Pembatasan', 'Restriction')} value={restrict} onChange={setRestrict} options={[{ value: '100', label: '100%' }, { value: '70', label: t('70% (risiko SIADH)', '70% (SIADH risk)') }]} />
      </div>
      {!ok ? <Warn>{t('Isi berat badan yang masuk akal.', 'Enter a sensible weight.')}</Warn> : (
        <>
          <Stats cols={3}>
            <Stat label={t('Rumatan per hari', 'Maintenance per day')} value={`${fmt(maint, 0)} mL`} sub={t(`Holliday–Segar ${fmt(base.day, 0)} mL${feverPct ? ` + demam ${fmt(feverPct, 0)}%` : ''}${restrict === '70' ? ' × 70%' : ''}`, `Holliday–Segar ${fmt(base.day, 0)} mL${feverPct ? ` + fever ${fmt(feverPct, 0)}%` : ''}${restrict === '70' ? ' × 70%' : ''}`)} />
            <Stat label={t('Kecepatan rumatan', 'Maintenance rate')} value={`${fmt(maint / 24, 1)} mL/${t('jam', 'h')}`} sub={`≈ ${fmt(gtt(maint / 24), 0)} ${t('tts/mnt', 'gtt/min')} · 4-2-1: ${fmt(Math.min(base.hour, 100), 0)} mL/${t('jam', 'h')}`} />
            <Stat label={t('Rumatan per kg', 'Per kg')} value={`${fmt(maint / kg, 0)} mL/kg/${t('hari', 'day')}`} />
          </Stats>
          {capped && <Note>{t('Hasil dibatasi 2.400 mL/hari (kebutuhan dewasa); untuk anak besar bandingkan dengan kebutuhan dewasa.', 'Capped at 2,400 mL/day (adult need); for older children compare with adult requirements.')}</Note>}
          {deh > 0 && (
            <div className="rounded-xl border p-4">
              <p className="text-sm font-medium">{t('Defisit + rumatan dalam 24 jam', 'Deficit + maintenance over 24 h')}</p>
              <p className="text-xs text-muted-foreground">{t(`Defisit = ${fmt(kg, 1)} kg × ${deh}% × 10 = ${fmt(deficit, 0)} mL; setengah diberikan 8 jam pertama`, `Deficit = ${fmt(kg, 1)} kg × ${deh}% × 10 = ${fmt(deficit, 0)} mL; half given in the first 8 h`)}</p>
              <table className="mt-2 w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th>{t('Periode', 'Period')}</th><th>{t('Volume', 'Volume')}</th><th>mL/{t('jam', 'h')}</th><th>{t('tts/mnt', 'gtt/min')}</th></tr></thead><tbody>
                <tr className="border-t"><td>0–8 {t('jam', 'h')}</td><td>{fmt(first8 * 8, 0)} mL</td><td>{fmt(first8, 1)}</td><td>{fmt(gtt(first8), 0)}</td></tr>
                <tr className="border-t"><td>8–24 {t('jam', 'h')}</td><td>{fmt(next16 * 16, 0)} mL</td><td>{fmt(next16, 1)}</td><td>{fmt(gtt(next16), 0)}</td></tr>
              </tbody></table>
              {deh === 10 && <Warn>{t('Dehidrasi berat / syok: resusitasi cairan bolus dulu sesuai protokol (mis. 20 mL/kg kristaloid, atau rencana C WHO untuk diare), baru hitung sisa defisit.', 'Severe dehydration / shock: give bolus resuscitation first per protocol (e.g. 20 mL/kg crystalloid, or WHO plan C for diarrhoea), then work out the remaining deficit.')}</Warn>}
            </div>
          )}
          <Note>{t('Pedoman terbaru (AAP 2018, NICE NG29) menganjurkan cairan isotonik dengan dekstrosa untuk rumatan anak, serta pemantauan elektrolit dan balans cairan. Kebutuhan bayi baru lahir (< 28 hari) dihitung berbeda.', 'Current guidance (AAP 2018, NICE NG29) recommends isotonic fluid with dextrose for maintenance in children, plus electrolyte and fluid-balance monitoring. Newborns (< 28 days) are calculated differently.')}</Note>
        </>
      )}
      <MedDisclaimer source="Holliday MA, Segar WE. Pediatrics 1957;19:823–32; Feld LG et al. Clinical Practice Guideline: Maintenance IV Fluids in Children. Pediatrics 2018;142:e20183083; NICE NG29 (2015, diperbarui 2020). Tambahan demam 12%/°C mengikuti Holliday–Segar." />
    </div>
  )
}
