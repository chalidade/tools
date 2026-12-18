import { useState } from 'react'
import { Field, Stat, Stats, fmt, num } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { useT } from '@/lib/i18n'
import { iwl, metabolic } from './fluid'

const IN: [string, [string, string]][] = [
  ['drink', ['Minum', 'Oral fluids']],
  ['food', ['Makanan (cair/kuah)', 'Food (liquid)']],
  ['iv', ['Infus', 'IV fluids']],
  ['drug', ['Obat injeksi / drip', 'IV medication']],
  ['ngt', ['Sonde / NGT', 'Tube feeding']],
  ['blood', ['Transfusi', 'Transfusion']],
]
const OUT: [string, [string, string]][] = [
  ['urine', ['Urin', 'Urine']],
  ['stool', ['Feses (cair)', 'Stool (liquid)']],
  ['vomit', ['Muntah', 'Vomit']],
  ['drain', ['Drain / WSD', 'Drain']],
  ['ngtout', ['Cairan NGT', 'NG aspirate']],
  ['bleed', ['Perdarahan', 'Bleeding']],
]

export default function BalanceCairan() {
  const t = useT()
  const [kg, setKg] = useState('60')
  const [age, setAge] = useState('40')
  const [temp, setTemp] = useState('37,8')
  const [hours, setHours] = useState(24)
  const [useMeta, setUseMeta] = useState(true)
  const [v, setV] = useState<Record<string, string>>({ drink: '800', iv: '1500', drug: '100', urine: '1600' })
  const set = (k: string, x: string) => setV({ ...v, [k]: x })

  const W = num(kg)
  const A = num(age)
  const T = num(temp)
  const meta = useMeta ? metabolic(W, A, hours) : 0
  const insensible = iwl(W, A, T, hours)
  const intake = IN.reduce((a, [k]) => a + num(v[k] ?? ''), 0) + meta
  const output = OUT.reduce((a, [k]) => a + num(v[k] ?? ''), 0) + insensible
  const bal = intake - output
  const urine = num(v.urine ?? '')
  const uo = W && hours ? urine / W / hours : NaN
  const sign = (x: number) => (x > 0 ? '+' : x < 0 ? '−' : '') + fmt(Math.abs(x), 0)
  const text = t(
    `Balance cairan ${hours} jam: intake ${fmt(intake, 0)} mL (air metabolisme ${fmt(meta, 0)}), output ${fmt(output, 0)} mL (IWL ${fmt(insensible, 0)}), balance ${sign(bal)} mL. Diuresis ${fmt(uo, 2)} mL/kg/jam.`,
    `${hours}-hour fluid balance: intake ${fmt(intake, 0)} mL (metabolic water ${fmt(meta, 0)}), output ${fmt(output, 0)} mL (IWL ${fmt(insensible, 0)}), balance ${sign(bal)} mL. Urine output ${fmt(uo, 2)} mL/kg/h.`,
  )

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Berat badan (kg)', 'Weight (kg)')} value={kg} onChange={setKg} />
        <Field label={t('Usia (tahun)', 'Age (years)')} value={age} onChange={setAge} />
        <Field label={t('Suhu tertinggi (°C)', 'Highest temperature (°C)')} value={temp} onChange={setTemp} />
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Periode', 'Period')} value={hours} onChange={setHours} options={[6, 7, 8, 12, 24].map((h) => ({ value: h, label: `${h} ${t('jam', 'h')}` }))} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={useMeta} onChange={(e) => setUseMeta(e.target.checked)} />
          {t('Hitung air metabolisme', 'Include metabolic water')}
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 rounded-xl border p-4">
          <p className="text-sm font-semibold">Intake (mL)</p>
          <div className="grid grid-cols-2 gap-2">
            {IN.map(([k, l]) => <Field key={k} label={t(...l)} value={v[k] ?? ''} onChange={(x) => set(k, x)} />)}
          </div>
          {useMeta && <p className="text-xs text-muted-foreground">+ {t('air metabolisme', 'metabolic water')} {fmt(meta, 0)} mL</p>}
        </div>
        <div className="space-y-2 rounded-xl border p-4">
          <p className="text-sm font-semibold">Output (mL)</p>
          <div className="grid grid-cols-2 gap-2">
            {OUT.map(([k, l]) => <Field key={k} label={t(...l)} value={v[k] ?? ''} onChange={(x) => set(k, x)} />)}
          </div>
          <p className="text-xs text-muted-foreground">+ IWL {fmt(insensible, 0)} mL</p>
        </div>
      </div>
      <Stats cols={4}>
        <Stat label="Intake" value={`${fmt(intake, 0)} mL`} />
        <Stat label="Output" value={`${fmt(output, 0)} mL`} />
        <Stat label="Balance" value={`${sign(bal)} mL`} tone={Math.abs(bal) > 500 ? 'bad' : undefined} sub={bal > 0 ? t('positif (cairan masuk lebih banyak)', 'positive (more in than out)') : bal < 0 ? t('negatif (cairan keluar lebih banyak)', 'negative (more out than in)') : ''} />
        <Stat label={t('Diuresis', 'Urine output')} value={Number.isFinite(uo) ? `${fmt(uo, 2)} mL/kg/${t('jam', 'h')}` : '—'} tone={uo < 0.5 ? 'bad' : undefined} sub={uo < 0.5 ? t('< 0,5: oliguria', '< 0.5: oliguria') : undefined} />
      </Stats>
      <div className="flex items-start gap-2 rounded-xl border bg-muted/40 p-3 text-sm">
        <p className="flex-1">{text}</p>
        <CopyButton text={text} />
      </div>
      <MedDisclaimer
        source={t(
          'IWL dewasa 15 mL/kgBB/24 jam + 200 mL tiap °C di atas 36,8 °C; anak (30 − usia) mL/kgBB/24 jam; air metabolisme dewasa 5 mL/kgBB/24 jam, anak 5,5–8,5 mL/kgBB menurut usia — rumus yang lazim di pendidikan keperawatan Indonesia, dihitung sebanding untuk periode yang dipilih.',
          'IWL adult 15 mL/kg/24 h + 200 mL per °C above 36.8 °C; child (30 − age) mL/kg/24 h; metabolic water adult 5 mL/kg/24 h, child 5.5–8.5 mL/kg by age — formulas common in Indonesian nursing education, prorated to the period.',
        )}
      />
    </div>
  )
}
