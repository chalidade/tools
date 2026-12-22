import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { irr, npv, payback } from './invest'

export default function Investasi() {
  const t = useT()
  const [period, setPeriod] = useState<'tahun' | 'bulan'>('tahun')
  const [rate, setRate] = useState('10')
  const [initial, setInitial] = useState('100.000.000')
  const [flows, setFlows] = useState(['30.000.000', '35.000.000', '40.000.000', '45.000.000'])
  const [same, setSame] = useState({ amount: '', count: '5' })
  const yearly = num(rate) / 100
  const r = period === 'tahun' ? yearly : (1 + yearly) ** (1 / 12) - 1
  const cf = [-num(initial), ...flows.map((f) => num(f, true))]
  const N = npv(r, cf)
  const I = irr(cf)
  const Iy = period === 'tahun' ? I : (1 + I) ** 12 - 1
  const pb = payback(cf)
  const dpb = payback(cf, r)
  const pvIn = npv(r, [0, ...cf.slice(1)])
  const pi = num(initial) ? pvIn / num(initial) : NaN
  const unit = period === 'tahun' ? t('tahun', 'years') : t('bulan', 'months')
  let cum = 0
  let dcum = 0

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Periode arus kas', 'Cash-flow period')} value={period} onChange={setPeriod} options={[{ value: 'tahun', label: t('Tahunan', 'Yearly') }, { value: 'bulan', label: t('Bulanan', 'Monthly') }]} />
        <Field label={t('Tingkat diskonto per tahun (%)', 'Discount rate per year (%)')} value={rate} onChange={setRate} className="w-56" />
        <Field label={t('Investasi awal', 'Initial investment')} value={initial} onChange={setInitial} className="w-56" />
      </div>
      <div className="space-y-2">
        {flows.map((f, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-24 shrink-0 text-sm text-muted-foreground">{period === 'tahun' ? t('Tahun', 'Year') : t('Bulan', 'Month')} {i + 1}</span>
            <input inputMode="decimal" className={`${inputCls} py-1.5`} value={f} onChange={(e) => setFlows(flows.map((x, j) => (j === i ? e.target.value : x)))} aria-label={`${t('Arus kas', 'Cash flow')} ${i + 1}`} />
            <button type="button" onClick={() => setFlows(flows.filter((_, j) => j !== i))} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <div className="flex flex-wrap items-end gap-2">
          <button type="button" onClick={() => setFlows([...flows, flows.at(-1) ?? ''])} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Periode', 'Period')}</button>
          <span className="px-2 text-xs text-muted-foreground">{t('atau isi sama rata:', 'or fill evenly:')}</span>
          <Field label={t('Arus kas per periode', 'Cash flow each')} value={same.amount} onChange={(v) => setSame({ ...same, amount: v })} className="w-44" />
          <Field label={t('Jumlah periode', 'Periods')} value={same.count} onChange={(v) => setSame({ ...same, count: v })} className="w-28" />
          <button type="button" onClick={() => num(same.amount) && setFlows(Array.from({ length: Math.min(600, Math.max(1, Math.round(num(same.count)))) }, () => same.amount))} className="h-10 rounded-lg border px-3 text-sm">{t('Isi', 'Fill')}</button>
        </div>
        <p className="text-xs text-muted-foreground">{t('Arus kas negatif (biaya tambahan) boleh ditulis dengan tanda minus.', 'Negative flows (extra spending) can be written with a minus sign.')}</p>
      </div>

      <Stats cols={3}>
        <Stat label="NPV" value={rp(N)} tone={N >= 0 ? 'good' : 'bad'} sub={N >= 0 ? t('layak pada tingkat diskonto ini', 'worth doing at this rate') : t('tidak layak pada tingkat diskonto ini', 'not worth it at this rate')} />
        <Stat label={t('IRR per tahun', 'IRR per year')} value={Number.isFinite(Iy) ? `${fmt(Iy * 100, 2)}%` : '—'} sub={Number.isFinite(Iy) ? (Iy >= yearly ? t('di atas tingkat diskonto', 'above the discount rate') : t('di bawah tingkat diskonto', 'below the discount rate')) : t('arus kas tidak berganti tanda', 'flows never change sign')} tone={Number.isFinite(Iy) ? (Iy >= yearly ? 'good' : 'bad') : undefined} />
        <Stat label={t('Profitability index', 'Profitability index')} value={Number.isFinite(pi) ? fmt(pi, 2) : '—'} />
        <Stat label={t('Payback period', 'Payback period')} value={Number.isFinite(pb) ? `${fmt(pb, 2)} ${unit}` : t('tidak kembali', 'never')} />
        <Stat label={t('Discounted payback', 'Discounted payback')} value={Number.isFinite(dpb) ? `${fmt(dpb, 2)} ${unit}` : t('tidak kembali', 'never')} />
        <Stat label={t('Total arus kas masuk', 'Total inflows')} value={rp(cf.slice(1).reduce((a, c) => a + c, 0))} />
      </Stats>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">{period === 'tahun' ? t('Tahun', 'Year') : t('Bulan', 'Month')}</th><th className="text-right">{t('Arus kas', 'Cash flow')}</th><th className="text-right">{t('Nilai kini', 'Present value')}</th><th className="text-right">{t('Kumulatif', 'Cumulative')}</th><th className="text-right">{t('Kumulatif PV', 'Cumulative PV')}</th></tr></thead>
          <tbody>
            {cf.map((c, i) => {
              const pv = c / (1 + r) ** i
              cum += c
              dcum += pv
              return <tr key={i} className="border-t tabular-nums"><td className="py-1">{i}</td><td className="text-right">{rp(c)}</td><td className="text-right">{rp(pv)}</td><td className={`text-right ${cum < 0 ? 'text-red-500' : ''}`}>{rp(cum)}</td><td className={`text-right ${dcum < 0 ? 'text-red-500' : ''}`}>{rp(dcum)}</td></tr>
            })}
          </tbody>
        </table>
      </div>
      <Note>{t('NPV = Σ arus kas ÷ (1 + r)^t. IRR adalah tingkat diskonto yang membuat NPV nol. Untuk arus kas bulanan, tingkat diskonto tahunan diubah ke bulanan setara dan IRR ditampilkan per tahun.', 'NPV = Σ cash flow ÷ (1 + r)^t. IRR is the rate that makes NPV zero. For monthly flows the yearly rate is converted to its monthly equivalent and IRR is shown per year.')}</Note>
    </div>
  )
}
