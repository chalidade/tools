import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// AB mix dosing for hydroponics. Stock strengths differ by brand, so the
// tool works from the label's reference ("x ml A + x ml B per litre gives
// y ppm") and scales linearly, which holds well in the usual range.
// EC ↔ ppm uses the meter's conversion factor (500 or 700).

const CROPS: [string, string, number, number][] = [
  ['Selada', 'Lettuce', 560, 840],
  ['Pakcoy / sawi', 'Pak choi / mustard', 1050, 1400],
  ['Kangkung', 'Water spinach', 1050, 1400],
  ['Bayam', 'Spinach', 1260, 1610],
  ['Seledri', 'Celery', 1260, 1680],
  ['Stroberi', 'Strawberry', 1260, 1540],
  ['Cabai', 'Chilli', 1260, 1540],
  ['Tomat', 'Tomato', 1400, 3500],
  ['Timun', 'Cucumber', 1190, 1750],
  ['Melon', 'Melon', 1400, 1750],
]

export default function AbMix() {
  const t = useT()
  const [mode, setMode] = useState<'new' | 'adjust'>('new')
  const [unit, setUnit] = useState<'ppm' | 'ec'>('ppm')
  const [factor, setFactor] = useState('700')
  const [target, setTarget] = useState('1000')
  const [water, setWater] = useState('100')
  const [refMl, setRefMl] = useState('5')
  const [refPpm, setRefPpm] = useState('1000')
  const [baseWater, setBaseWater] = useState('100')
  const [current, setCurrent] = useState('700')

  const f = num(factor) || 700
  const toPpm = (v: number) => (unit === 'ec' ? v * f : v)
  const targetPpm = toPpm(num(target))
  const currentPpm = toPpm(num(current))
  const base = num(baseWater) // ppm of the plain water
  const perPpm = num(refPpm) ? num(refMl) / num(refPpm) : 0 // ml of each stock per litre per ppm
  const vol = num(water)

  const need = Math.max(0, targetPpm - (mode === 'new' ? base : currentPpm))
  const mlEach = perPpm * need * vol
  // Diluting: too strong → add plain water.
  const dilute = mode === 'adjust' && currentPpm > targetPpm && targetPpm > base ? (vol * (currentPpm - targetPpm)) / (targetPpm - base) : 0
  const show = (ppm: number) => (unit === 'ec' ? `${fmt(ppm / f, 2)} mS/cm` : `${fmt(ppm, 0)} ppm`)

  return (
    <div className="space-y-5">
      <Segmented label={t('Keperluan', 'Task')} value={mode} onChange={setMode} options={[{ value: 'new', label: t('Larutan baru', 'New solution') }, { value: 'adjust', label: t('Koreksi tandon', 'Adjust reservoir') }]} />
      <div className="flex flex-wrap gap-3">
        <Segmented label={t('Satuan alat', 'Meter reads')} value={unit} onChange={setUnit} options={[{ value: 'ppm', label: 'ppm (TDS)' }, { value: 'ec', label: 'EC (mS/cm)' }]} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Faktor konversi', 'Conversion factor')}<select className={inputCls} value={factor} onChange={(e) => setFactor(e.target.value)}><option value="500">500 (NaCl)</option><option value="640">640</option><option value="700">700 (442)</option></select></label>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t(`Target (${unit === 'ec' ? 'mS/cm' : 'ppm'})`, `Target (${unit === 'ec' ? 'mS/cm' : 'ppm'})`)} value={target} onChange={setTarget} />
        <Field label={t('Volume air di tandon (liter)', 'Water in reservoir (litres)')} value={water} onChange={setWater} />
        {mode === 'adjust' && <Field label={t(`Terbaca sekarang (${unit === 'ec' ? 'mS/cm' : 'ppm'})`, `Reading now (${unit === 'ec' ? 'mS/cm' : 'ppm'})`)} value={current} onChange={setCurrent} />}
        <Field label={t('ppm air baku (tanpa nutrisi)', 'Plain water ppm')} value={baseWater} onChange={setBaseWater} />
      </div>
      <div className="grid grid-cols-2 gap-3 rounded-xl border p-4">
        <p className="col-span-2 text-xs text-muted-foreground">{t('Patokan dari label pekatan Anda:', 'Reference from your stock’s label:')}</p>
        <Field label={t('ml pekatan A (= ml B) per liter', 'ml of stock A (= ml B) per litre')} value={refMl} onChange={setRefMl} />
        <Field label={t('… menghasilkan (ppm)', '… gives (ppm)')} value={refPpm} onChange={setRefPpm} />
      </div>
      <Stats cols={3}>
        <Stat label={t('Pekatan A', 'Stock A')} value={`${fmt(mlEach, 0)} ml`} />
        <Stat label={t('Pekatan B', 'Stock B')} value={`${fmt(mlEach, 0)} ml`} />
        <Stat label={t('Per liter air', 'Per litre')} value={`${fmt(vol ? mlEach / vol : 0, 2)} ml`} sub={t(`menaikkan ${show(need)}`, `raises ${show(need)}`)} />
      </Stats>
      {dilute > 0 && <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm">{t(`Larutan terlalu pekat: tambahkan sekitar ${fmt(dilute, 0)} liter air baku untuk turun ke ${show(targetPpm)}.`, `Too strong: add about ${fmt(dilute, 0)} litres of plain water to bring it down to ${show(targetPpm)}.`)}</p>}
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm tabular-nums">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground"><tr><th className="p-2">{t('Tanaman', 'Crop')}</th><th className="p-2">ppm (×700)</th><th className="p-2">EC</th><th /></tr></thead>
          <tbody>{CROPS.map(([id, en, lo, hi]) => <tr key={id} className="border-t"><td className="p-2">{t(id, en)}</td><td className="p-2">{lo}–{hi}</td><td className="p-2">{fmt(lo / 700, 1)}–{fmt(hi / 700, 1)}</td><td className="p-2 text-right"><button type="button" className="text-xs text-brand-2" onClick={() => { setUnit('ppm'); setFactor('700'); setTarget(String(Math.round((lo + hi) / 2))) }}>{t('Pakai', 'Use')}</button></td></tr>)}</tbody>
        </table>
      </div>
      <Note>{t('Masukkan pekatan A dan B terpisah ke air, aduk tiap kali, jangan campur A dan B dalam keadaan pekat. Ukur ulang dengan TDS/EC meter setelah diaduk, karena tiap merek berbeda. Kisaran ppm tanaman adalah panduan umum.', 'Add stocks A and B to the water separately and stir in between; never mix A and B while concentrated. Measure again after stirring, since brands differ. Crop ranges are a general guide.')}</Note>
    </div>
  )
}
