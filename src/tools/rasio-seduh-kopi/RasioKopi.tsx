import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Coffee to water by brew method, with grind, temperature and time as a
// starting point, and a pour schedule for pour-over.

const METHODS: { id: string; name: [string, string]; ratio: number; grind: [string, string]; temp: string; time: [string, string]; espresso?: boolean }[] = [
  { id: 'v60', name: ['V60 / pour over', 'V60 / pour-over'], ratio: 15, grind: ['Sedang-halus', 'Medium-fine'], temp: '90–94 °C', time: ['2:30–3:30', '2:30–3:30'] },
  { id: 'french', name: ['French press', 'French press'], ratio: 15, grind: ['Kasar', 'Coarse'], temp: '93–96 °C', time: ['4 menit', '4 min'] },
  { id: 'aeropress', name: ['AeroPress', 'AeroPress'], ratio: 14, grind: ['Halus-sedang', 'Fine-medium'], temp: '85–92 °C', time: ['1:30–2:00', '1:30–2:00'] },
  { id: 'tubruk', name: ['Kopi tubruk', 'Tubruk (unfiltered)'], ratio: 12, grind: ['Halus', 'Fine'], temp: '92–96 °C', time: ['3–4 menit, tunggu ampas turun', '3–4 min, let grounds settle'] },
  { id: 'vietnam', name: ['Vietnam drip', 'Vietnamese phin'], ratio: 8, grind: ['Sedang', 'Medium'], temp: '92–96 °C', time: ['4–5 menit', '4–5 min'] },
  { id: 'cold', name: ['Cold brew (konsentrat)', 'Cold brew (concentrate)'], ratio: 8, grind: ['Sangat kasar', 'Extra coarse'], temp: '4–25 °C', time: ['12–18 jam di kulkas', '12–18 h in the fridge'] },
  { id: 'espresso', name: ['Espresso', 'Espresso'], ratio: 2, grind: ['Sangat halus', 'Very fine'], temp: '90–94 °C', time: ['25–30 detik', '25–30 s'], espresso: true },
]

export default function RasioKopi() {
  const t = useT()
  const [method, setMethod] = useState('v60')
  const [by, setBy] = useState<'coffee' | 'water' | 'cups'>('coffee')
  const [val, setVal] = useState('15')
  const [cupMl, setCupMl] = useState('200')
  const m = METHODS.find((x) => x.id === method)!
  const [ratio, setRatio] = useState(String(m.ratio))
  const r = num(ratio) || m.ratio
  const coffee = by === 'coffee' ? num(val) : by === 'water' ? num(val) / r : (num(val) * num(cupMl)) / r
  const water = coffee * r
  // Pour-over: bloom with 2× coffee weight, then pour in 3 even stages.
  const bloom = coffee * 2
  const stages = [1 / 3, 2 / 3, 1].map((f) => Math.round(bloom + (water - bloom) * f))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {METHODS.map((x) => <button key={x.id} type="button" onClick={() => { setMethod(x.id); setRatio(String(x.ratio)); if (x.espresso) { setBy('coffee'); setVal('18') } }} className={`rounded-full border px-3 py-1 text-sm ${method === x.id ? 'bg-brand-fill text-brand-ink' : ''}`}>{t(x.name[0], x.name[1])}</button>)}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        {!m.espresso && <Segmented label={t('Saya tahu', 'I know')} value={by} onChange={(v) => { setBy(v); setVal(v === 'coffee' ? '15' : v === 'water' ? '250' : '2') }} options={[{ value: 'coffee', label: t('Gram kopi', 'Coffee (g)') }, { value: 'water', label: t('ml air', 'Water (ml)') }, { value: 'cups', label: t('Jumlah cangkir', 'Cups') }]} />}
        <Field label={by === 'coffee' ? t('Kopi (g)', 'Coffee (g)') : by === 'water' ? t('Air (ml)', 'Water (ml)') : t('Cangkir', 'Cups')} value={val} onChange={setVal} className="w-32" />
        {by === 'cups' && <Field label={t('ml per cangkir', 'ml per cup')} value={cupMl} onChange={setCupMl} className="w-32" />}
        <Field label={m.espresso ? t('Rasio hasil (1 : x)', 'Yield ratio (1 : x)') : t('Rasio (1 : x)', 'Ratio (1 : x)')} value={ratio} onChange={setRatio} className="w-32" />
      </div>
      <Stats cols={3}>
        <Stat label={t('Kopi', 'Coffee')} value={`${fmt(coffee, 1)} g`} sub={t(`≈ ${fmt(coffee / 10, 1)} sdm munjung`, `≈ ${fmt(coffee / 10, 1)} heaped tbsp`)} />
        <Stat label={m.espresso ? t('Hasil espresso', 'Espresso yield') : t('Air', 'Water')} value={`${fmt(water, 0)} ${m.espresso ? 'g' : 'ml'}`} />
        <Stat label={t('Rasio', 'Ratio')} value={`1 : ${fmt(r, 1)}`} />
      </Stats>
      <div className="grid gap-2 rounded-xl border p-4 text-sm sm:grid-cols-3">
        <p><span className="text-muted-foreground">{t('Gilingan', 'Grind')}:</span> <b>{t(m.grind[0], m.grind[1])}</b></p>
        <p><span className="text-muted-foreground">{t('Suhu air', 'Water temp')}:</span> <b>{m.temp}</b></p>
        <p><span className="text-muted-foreground">{t('Waktu', 'Time')}:</span> <b>{t(m.time[0], m.time[1])}</b></p>
      </div>
      {method === 'v60' && coffee > 0 && (
        <ol className="space-y-1 rounded-xl border p-4 text-sm">
          <li className="flex justify-between"><span>0:00 · {t('Blooming', 'Bloom')}</span><b className="tabular-nums">{fmt(bloom, 0)} ml</b></li>
          <li className="flex justify-between"><span>0:45 · {t('Tuang ke', 'Pour to')}</span><b className="tabular-nums">{fmt(stages[0], 0)} ml</b></li>
          <li className="flex justify-between"><span>1:15 · {t('Tuang ke', 'Pour to')}</span><b className="tabular-nums">{fmt(stages[1], 0)} ml</b></li>
          <li className="flex justify-between"><span>1:45 · {t('Tuang ke', 'Pour to')}</span><b className="tabular-nums">{fmt(stages[2], 0)} ml</b></li>
          <li className="text-muted-foreground">{t('Selesai menetes sekitar 2:45–3:30. Terlalu pahit: gilingan lebih kasar; terlalu asam/encer: lebih halus.', 'Drawdown done around 2:45–3:30. Too bitter: grind coarser; too sour/thin: finer.')}</li>
        </ol>
      )}
      {method === 'cold' && <p className="text-sm">{t(`Konsentrat ${fmt(water, 0)} ml: sajikan 1 bagian konsentrat + 1–2 bagian air/susu/es.`, `${fmt(water, 0)} ml of concentrate: serve 1 part concentrate + 1–2 parts water/milk/ice.`)}</p>}
      <Note>{t('Rasio adalah titik awal yang umum dipakai barista; sesuaikan dengan biji, roasting dan selera. Timbangan digital membuat hasil lebih konsisten daripada sendok.', 'Ratios are common barista starting points; adjust to the beans, roast and taste. A scale gives more consistent cups than spoons.')}</Note>
    </div>
  )
}
