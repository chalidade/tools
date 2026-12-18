import { useState } from 'react'
import { Field, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { ACTIVITY, STRESS, harris, mifflin, type Sex } from './energy'

export default function KebutuhanEnergi() {
  const t = useT()
  const [sex, setSex] = useState<Sex>('f')
  const [w, setW] = useState('55')
  const [h, setH] = useState('158')
  const [a, setA] = useState('30')
  const [act, setAct] = useState(1)
  const [stress, setStress] = useState(0)
  const [formula, setFormula] = useState<'mifflin' | 'harris'>('mifflin')
  const [macro, setMacro] = useState({ p: '15', f: '25', c: '60' })
  const W = num(w)
  const H = num(h)
  const A = num(a)
  const ree = formula === 'mifflin' ? mifflin(sex, W, H, A) : harris(sex, W, H, A)
  const tee = ree * ACTIVITY[act].f * STRESS[stress].f
  const bmi = H ? W / (H / 100) ** 2 : NaN
  const ideal = H > 0 ? (H - 100) * 0.9 : NaN // Broca modified
  const p = num(macro.p)
  const f = num(macro.f)
  const c = num(macro.c)
  const g = (pct: number, kcalPerG: number) => (tee * pct) / 100 / kcalPerG

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Jenis kelamin', 'Sex')} value={sex} onChange={setSex} options={[{ value: 'f', label: t('Perempuan', 'Female') }, { value: 'm', label: t('Laki-laki', 'Male') }]} />
        <Segmented label={t('Rumus', 'Formula')} value={formula} onChange={setFormula} options={[{ value: 'mifflin', label: 'Mifflin–St Jeor' }, { value: 'harris', label: 'Harris–Benedict' }]} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Berat (kg)', 'Weight (kg)')} value={w} onChange={setW} />
        <Field label={t('Tinggi (cm)', 'Height (cm)')} value={h} onChange={setH} />
        <Field label={t('Usia (tahun)', 'Age (years)')} value={a} onChange={setA} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">{t('Faktor aktivitas', 'Activity factor')}<select className={inputCls} value={act} onChange={(e) => setAct(Number(e.target.value))}>{ACTIVITY.map((x, i) => <option key={i} value={i}>{x.f} · {t(...x.label)}</option>)}</select></label>
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">{t('Faktor stres / penyakit', 'Stress / illness factor')}<select className={inputCls} value={stress} onChange={(e) => setStress(Number(e.target.value))}>{STRESS.map((x, i) => <option key={i} value={i}>{x.f} · {t(...x.label)}</option>)}</select></label>
      </div>
      <Stats cols={4}>
        <Stat label={t('Energi basal (REE)', 'Resting energy (REE)')} value={`${fmt(ree, 0)} kkal`} sub={formula === 'mifflin' ? `Harris–Benedict ${fmt(harris(sex, W, H, A), 0)}` : `Mifflin ${fmt(mifflin(sex, W, H, A), 0)}`} />
        <Stat label={t('Kebutuhan total', 'Total requirement')} value={`${fmt(tee, 0)} kkal`} sub={`× ${ACTIVITY[act].f} × ${STRESS[stress].f}`} />
        <Stat label="IMT" value={fmt(bmi, 1)} sub={bmi < 18.5 ? t('kurus', 'underweight') : bmi < 23 ? t('normal (Asia)', 'normal (Asian)') : bmi < 25 ? t('berisiko', 'at risk') : t('obesitas (Asia ≥ 25)', 'obese (Asian ≥ 25)')} />
        <Stat label={t('BB ideal (Broca)', 'Ideal weight (Broca)')} value={`${fmt(ideal, 1)} kg`} sub="(TB − 100) × 0,9" />
      </Stats>
      <div className="space-y-3 rounded-xl border p-4">
        <p className="text-sm font-semibold">{t('Pembagian makronutrien', 'Macronutrient split')}</p>
        <div className="grid grid-cols-3 gap-3">
          <Field label={t('Protein (%)', 'Protein (%)')} value={macro.p} onChange={(v) => setMacro({ ...macro, p: v })} />
          <Field label={t('Lemak (%)', 'Fat (%)')} value={macro.f} onChange={(v) => setMacro({ ...macro, f: v })} />
          <Field label={t('Karbohidrat (%)', 'Carbohydrate (%)')} value={macro.c} onChange={(v) => setMacro({ ...macro, c: v })} />
        </div>
        {Math.round(p + f + c) !== 100 && <p className="text-xs text-red-500">{t(`Jumlah ${fmt(p + f + c, 0)}%, seharusnya 100%.`, `Total is ${fmt(p + f + c, 0)}%, should be 100%.`)}</p>}
        <Stats cols={3}>
          <Stat label="Protein" value={`${fmt(g(p, 4), 0)} g`} sub={`${fmt(g(p, 4) / (W || 1), 2)} g/kgBB · 4 kkal/g`} />
          <Stat label={t('Lemak', 'Fat')} value={`${fmt(g(f, 9), 0)} g`} sub="9 kkal/g" />
          <Stat label={t('Karbohidrat', 'Carbohydrate')} value={`${fmt(g(c, 4), 0)} g`} sub="4 kkal/g" />
        </Stats>
      </div>
      <MedDisclaimer source="Roza AM, Shizgal HM. Am J Clin Nutr 1984;40:168–182 (Harris–Benedict revisi); Mifflin MD et al. Am J Clin Nutr 1990;51:241–247; batas IMT Asia-Pasifik WHO 2000. Faktor aktivitas/stres adalah perkiraan umum." />
    </div>
  )
}
