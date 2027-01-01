import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Electrolyte arithmetic: anion gap (with or without K), albumin-corrected
// gap, delta ratio, calculated and effective osmolality, osmolal gap, and
// sodium corrected for glucose (Katz 1.6 and Hillier 2.4 per 100 mg/dL).

export default function AnionGap() {
  const t = useT()
  const [na, setNa] = useState('138')
  const [k, setK] = useState('4,0')
  const [cl, setCl] = useState('100')
  const [hco3, setHco3] = useState('14')
  const [alb, setAlb] = useState('2,5')
  const [glu, setGlu] = useState('350')
  const [bun, setBun] = useState('28')
  const [meas, setMeas] = useState('320')
  const [useK, setUseK] = useState(false)
  const [gu, setGu] = useState<'mg' | 'mmol'>('mg')
  const [normal, setNormal] = useState('12')
  const Na = dec(na), K = dec(k), Cl = dec(cl), H = dec(hco3), A = dec(alb), N = dec(normal) || 12
  const gluMg = gu === 'mg' ? dec(glu) : dec(glu) * 18
  const bunMg = gu === 'mg' ? dec(bun) : dec(bun) * 2.8
  const ok = Na > 0 && Cl > 0 && H > 0
  const ag = ok ? Na + (useK ? K : 0) - Cl - H : NaN
  const agc = A > 0 ? ag + 2.5 * (4 - A) : NaN
  const agUse = Number.isFinite(agc) ? agc : ag
  const delta = H < 24 ? (agUse - N) / (24 - H) : NaN
  const osm = Na > 0 ? 2 * Na + gluMg / 18 + bunMg / 2.8 : NaN
  const eff = Na > 0 ? 2 * Na + gluMg / 18 : NaN
  const gap = dec(meas) > 0 ? dec(meas) - osm : NaN
  const katz = Na > 0 && gluMg > 100 ? Na + 1.6 * (gluMg - 100) / 100 : Na
  const hillier = Na > 0 && gluMg > 100 ? Na + 2.4 * (gluMg - 100) / 100 : Na
  const agHigh = agUse > N + 4
  const deltaText = !Number.isFinite(delta) ? '' : delta < 0.4 ? t('asidosis metabolik gap normal (hiperkloremik)', 'normal-gap (hyperchloraemic) acidosis') : delta < 1 ? t('campuran gap tinggi + gap normal', 'mixed high-gap and normal-gap acidosis') : delta <= 2 ? t('asidosis metabolik gap tinggi murni', 'pure high-gap acidosis') : t('gap tinggi + alkalosis metabolik (atau asidosis respiratorik kronik terkompensasi)', 'high-gap acidosis plus metabolic alkalosis (or compensated chronic respiratory acidosis)')
  const text = t(
    `Na ${fmt(Na, 0)}, Cl ${fmt(Cl, 0)}, HCO₃ ${fmt(H, 1)}${useK ? `, K ${fmt(K, 1)}` : ''}: AG ${fmt(ag, 1)}${Number.isFinite(agc) ? `, AG koreksi albumin ${fmt(agc, 1)}` : ''}${Number.isFinite(delta) ? `, rasio delta ${fmt(delta, 2)}` : ''}; osmolalitas hitung ${fmt(osm, 0)} mOsm/kg${Number.isFinite(gap) ? `, gap osmolal ${fmt(gap, 0)}` : ''}; Na koreksi glukosa ${fmt(katz, 1)} (Katz) / ${fmt(hillier, 1)} (Hillier).`,
    `Na ${fmt(Na, 0)}, Cl ${fmt(Cl, 0)}, HCO₃ ${fmt(H, 1)}${useK ? `, K ${fmt(K, 1)}` : ''}: AG ${fmt(ag, 1)}${Number.isFinite(agc) ? `, albumin-corrected AG ${fmt(agc, 1)}` : ''}${Number.isFinite(delta) ? `, delta ratio ${fmt(delta, 2)}` : ''}; calculated osmolality ${fmt(osm, 0)} mOsm/kg${Number.isFinite(gap) ? `, osmolal gap ${fmt(gap, 0)}` : ''}; glucose-corrected Na ${fmt(katz, 1)} (Katz) / ${fmt(hillier, 1)} (Hillier).`,
  )

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="Na⁺ (mmol/L)" value={na} onChange={setNa} />
        <Field label="K⁺ (mmol/L)" value={k} onChange={setK} />
        <Field label="Cl⁻ (mmol/L)" value={cl} onChange={setCl} />
        <Field label="HCO₃⁻ (mmol/L)" value={hco3} onChange={setHco3} />
        <Field label={t('Albumin (g/dL, opsional)', 'Albumin (g/dL, optional)')} value={alb} onChange={setAlb} />
        <Field label={t(`Glukosa (${gu === 'mg' ? 'mg/dL' : 'mmol/L'})`, `Glucose (${gu === 'mg' ? 'mg/dL' : 'mmol/L'})`)} value={glu} onChange={setGlu} />
        <Field label={gu === 'mg' ? 'BUN (mg/dL)' : t('Urea (mmol/L)', 'Urea (mmol/L)')} value={bun} onChange={setBun} hint={gu === 'mg' ? t('ureum ÷ 2,14 = BUN', 'urea ÷ 2.14 = BUN') : ''} />
        <Field label={t('Osmolalitas terukur (opsional)', 'Measured osmolality (optional)')} value={meas} onChange={setMeas} />
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Satuan glukosa & urea', 'Glucose & urea units')} value={gu} options={[{ value: 'mg', label: 'mg/dL' }, { value: 'mmol', label: 'mmol/L' }]} onChange={(v) => setGu(v as 'mg' | 'mmol')} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={useK} onChange={(e) => setUseK(e.target.checked)} />{t('Sertakan K⁺ dalam anion gap', 'Include K⁺ in the anion gap')}</label>
        <label className="space-y-1 text-sm"><span>{t('AG normal lab', 'Lab normal AG')}</span><input className="h-10 w-20 rounded-lg border bg-background px-3" value={normal} onChange={(e) => setNormal(e.target.value)} inputMode="decimal" /></label>
      </div>
      <Stats cols={3}>
        <Stat label={t('Anion gap', 'Anion gap')} value={Number.isFinite(ag) ? fmt(ag, 1) : '–'} sub={t(`normal ±${fmt(N, 0)} (${useK ? 'dengan' : 'tanpa'} K)`, `normal ±${fmt(N, 0)} (${useK ? 'with' : 'without'} K)`)} tone={Number.isFinite(ag) ? (ag > N + 4 ? 'bad' : 'good') : undefined} />
        <Stat label={t('AG koreksi albumin', 'Albumin-corrected AG')} value={Number.isFinite(agc) ? fmt(agc, 1) : '–'} sub={agHigh ? t('tinggi', 'high') : ''} tone={agHigh ? 'bad' : undefined} />
        <Stat label={t('Rasio delta', 'Delta ratio')} value={Number.isFinite(delta) ? fmt(delta, 2) : '–'} sub={deltaText} />
        <Stat label={t('Osmolalitas hitung', 'Calculated osmolality')} value={Number.isFinite(osm) ? fmt(osm, 0) : '–'} sub={t(`mOsm/kg · efektif ${fmt(eff, 0)}`, `mOsm/kg · effective ${fmt(eff, 0)}`)} />
        <Stat label={t('Gap osmolal', 'Osmolal gap')} value={Number.isFinite(gap) ? fmt(gap, 0) : '–'} sub={Number.isFinite(gap) ? (gap > 10 ? t('> 10: curigai alkohol toksik, dll.', '> 10: think toxic alcohols etc.') : t('normal (≤ 10)', 'normal (≤ 10)')) : t('isi osmolalitas terukur', 'enter measured osmolality')} tone={gap > 10 ? 'bad' : undefined} />
        <Stat label={t('Na koreksi glukosa', 'Glucose-corrected Na')} value={Number.isFinite(katz) ? fmt(katz, 1) : '–'} sub={`Katz · Hillier ${fmt(hillier, 1)}`} />
      </Stats>
      <div className="flex items-start gap-2 rounded-xl border p-3 text-sm"><p className="flex-1">{text}</p><CopyButton text={text} /></div>
      <Note>{t('AG = Na − (Cl + HCO₃) [+ K]. AG koreksi = AG + 2,5 × (4 − albumin g/dL). Rasio delta = (AG − normal) ÷ (24 − HCO₃), dihitung bila HCO₃ < 24. Osmolalitas = 2Na + glukosa/18 + BUN/2,8 (mg/dL) atau 2Na + glukosa + urea (mmol/L). Na koreksi = Na + 1,6 (Katz) atau 2,4 (Hillier) per 100 mg/dL glukosa di atas 100. Nilai normal AG berbeda antar laboratorium.', 'AG = Na − (Cl + HCO₃) [+ K]. Corrected AG = AG + 2.5 × (4 − albumin g/dL). Delta ratio = (AG − normal) ÷ (24 − HCO₃), when HCO₃ < 24. Osmolality = 2Na + glucose/18 + BUN/2.8 (mg/dL) or 2Na + glucose + urea (mmol/L). Corrected Na = Na + 1.6 (Katz) or 2.4 (Hillier) per 100 mg/dL of glucose above 100. Normal AG varies by laboratory.')}</Note>
      <MedDisclaimer source="Figge J et al. Crit Care Med 1998;26:1807 (albumin correction); Wrenn K. Ann Emerg Med 1990;19:1310 (delta gap); Katz MA. N Engl J Med 1973;289:843; Hillier TA et al. Am J Med 1999;106:399–403." />
    </div>
  )
}
