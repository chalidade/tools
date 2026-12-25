import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'

// Break-even: fixed costs ÷ contribution margin per unit, the sales needed
// for a target profit, the margin of safety at planned sales, and a chart
// of revenue against total cost.

export default function Bep() {
  const t = useT()
  const [v, setV] = useState({ fixed: '15.000.000', varCost: '12.000', price: '25.000', target: '5.000.000', plan: '2.000' })
  const set = (k: keyof typeof v) => (x: string) => setV({ ...v, [k]: x })
  const F = num(v.fixed)
  const vc = num(v.varCost)
  const p = num(v.price)
  const cm = p - vc
  const ok = cm > 0
  const bepU = ok ? F / cm : NaN
  const bepRp = bepU * p
  const targetU = ok ? (F + num(v.target)) / cm : NaN
  const plan = num(v.plan)
  const profit = plan * cm - F
  const mos = plan ? ((plan - bepU) / plan) * 100 : NaN
  const cmr = p ? (cm / p) * 100 : 0

  // chart
  const W = 560
  const H = 260
  const maxU = Math.max(plan, targetU || 0, (bepU || 0) * 1.6, 1) * 1.1
  const maxRp = Math.max(maxU * p, F + maxU * vc)
  const x = (u: number) => 40 + (u / maxU) * (W - 60)
  const y = (r: number) => H - 30 - (r / maxRp) * (H - 50)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Biaya tetap per bulan', 'Fixed costs per month')} value={v.fixed} onChange={set('fixed')} hint={t('sewa, gaji, cicilan, listrik dasar', 'rent, salaries, loans, base utilities')} />
        <Field label={t('Biaya variabel per unit', 'Variable cost per unit')} value={v.varCost} onChange={set('varCost')} hint={t('bahan, kemasan, komisi', 'materials, packaging, commission')} />
        <Field label={t('Harga jual per unit', 'Price per unit')} value={v.price} onChange={set('price')} />
        <Field label={t('Target laba per bulan', 'Target profit per month')} value={v.target} onChange={set('target')} />
        <Field label={t('Rencana penjualan (unit)', 'Planned sales (units)')} value={v.plan} onChange={set('plan')} />
      </div>
      {!ok && p > 0 && <p className="text-sm text-red-500">{t('Harga jual harus lebih besar dari biaya variabel per unit, kalau tidak setiap penjualan rugi.', 'The price must be above the variable cost per unit, or every sale loses money.')}</p>}
      <Stats cols={3}>
        <Stat label={t('BEP unit', 'Break-even units')} value={ok ? fmt(Math.ceil(bepU), 0) : '—'} sub={ok ? t(`≈ ${fmt(Math.ceil(bepU / 30), 0)} per hari (30 hari)`, `≈ ${fmt(Math.ceil(bepU / 30), 0)} a day (30 days)`) : undefined} />
        <Stat label={t('BEP rupiah', 'Break-even sales')} value={ok ? rp(bepRp) : '—'} sub={t(`margin kontribusi ${rp(cm)} (${fmt(cmr, 1)}%)`, `contribution ${rp(cm)} (${fmt(cmr, 1)}%)`)} />
        <Stat label={t('Unit untuk target laba', 'Units for target profit')} value={ok ? fmt(Math.ceil(targetU), 0) : '—'} sub={ok ? rp(targetU * p) : undefined} />
      </Stats>
      {plan > 0 && ok && (
        <Stats cols={2}>
          <Stat label={t(`Laba pada ${fmt(plan, 0)} unit`, `Profit at ${fmt(plan, 0)} units`)} value={rp(profit)} tone={profit >= 0 ? 'good' : 'bad'} />
          <Stat label={t('Margin of safety', 'Margin of safety')} value={`${fmt(mos, 1)}%`} sub={t('penjualan boleh turun sebanyak ini sebelum rugi', 'how far sales can fall before a loss')} tone={mos < 0 ? 'bad' : undefined} />
        </Stats>
      )}
      {ok && (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-2xl" role="img" aria-label={t('Grafik titik impas', 'Break-even chart')}>
          <line x1={40} y1={H - 30} x2={W - 20} y2={H - 30} stroke="currentColor" opacity={0.3} />
          <line x1={40} y1={20} x2={40} y2={H - 30} stroke="currentColor" opacity={0.3} />
          <line x1={x(0)} y1={y(F)} x2={x(maxU)} y2={y(F)} stroke="#f59e0b" strokeDasharray="4 4" />
          <line x1={x(0)} y1={y(F)} x2={x(maxU)} y2={y(F + maxU * vc)} stroke="#ef4444" strokeWidth={2} />
          <line x1={x(0)} y1={y(0)} x2={x(maxU)} y2={y(maxU * p)} stroke="#22c55e" strokeWidth={2} />
          <circle cx={x(bepU)} cy={y(bepRp)} r={5} fill="currentColor" />
          <text x={x(bepU) + 8} y={y(bepRp) - 8} fontSize={12} fill="currentColor">BEP {fmt(Math.ceil(bepU), 0)}</text>
          {plan > 0 && <line x1={x(plan)} y1={20} x2={x(plan)} y2={H - 30} stroke="currentColor" opacity={0.4} strokeDasharray="2 3" />}
          <text x={W - 20} y={H - 12} fontSize={11} textAnchor="end" fill="currentColor" opacity={0.6}>{t('unit', 'units')} → {fmt(maxU, 0)}</text>
          <g fontSize={11}>
            <text x={50} y={16} fill="#22c55e">{t('Pendapatan', 'Revenue')}</text>
            <text x={140} y={16} fill="#ef4444">{t('Total biaya', 'Total cost')}</text>
            <text x={230} y={16} fill="#f59e0b">{t('Biaya tetap', 'Fixed cost')}</text>
          </g>
        </svg>
      )}
      <Note>BEP (unit) = {t('biaya tetap ÷ (harga − biaya variabel per unit)', 'fixed costs ÷ (price − variable cost per unit)')}. {t('Untuk banyak produk, pakai harga dan biaya variabel rata-rata tertimbang.', 'For several products, use weighted average price and variable cost.')}</Note>
    </div>
  )
}
