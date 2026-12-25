import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { LOT, ceilToTick, priceForReturn, tick, trade } from './saham'

// Stock lots and fees on IDX: lots, buy and sell price and broker fees →
// capital, fees, net profit and return, the break-even sell price and the
// price for a target return (rounded to a valid tick). A second tab works
// out how many lots a budget buys, and a third averages several buys.

export default function Saham() {
  const t = useT()
  const [tab, setTab] = useState<'trade' | 'budget' | 'avg'>('trade')
  const [lots, setLots] = useState('10')
  const [buy, setBuy] = useState('4.500')
  const [sell, setSell] = useState('4.800')
  const [feeBuy, setFeeBuy] = useState('0,15')
  const [feeSell, setFeeSell] = useState('0,25')
  const [target, setTarget] = useState('10')
  const [budget, setBudget] = useState('5.000.000')
  const [buys, setBuys] = useState([{ lots: '10', price: '4.500' }, { lots: '5', price: '4.200' }])

  const fees = { feeBuy: num(feeBuy), feeSell: num(feeSell) }
  const r = trade({ lots: num(lots), buy: num(buy), sell: num(sell), ...fees })
  const tp = priceForReturn({ lots: num(lots), buy: num(buy), ...fees }, num(target))
  const perLot = num(buy) * LOT * (1 + fees.feeBuy / 100)
  const canLots = perLot > 0 ? Math.floor(num(budget) / perLot) : 0
  const totShares = buys.reduce((a, b) => a + num(b.lots) * LOT, 0)
  const totCost = buys.reduce((a, b) => a + num(b.lots) * LOT * num(b.price) * (1 + fees.feeBuy / 100), 0)
  const avg = totShares ? buys.reduce((a, b) => a + num(b.lots) * LOT * num(b.price), 0) / totShares : 0
  const signed = (v: number) => (v >= 0 ? '+' : '−') + rp(Math.abs(v))

  return (
    <div className="space-y-5">
      <Segmented label={t('Hitung', 'Calculate')} value={tab} onChange={setTab} options={[{ value: 'trade', label: t('Untung/rugi', 'Profit/loss') }, { value: 'budget', label: t('Modal → lot', 'Budget → lots') }, { value: 'avg', label: t('Harga rata-rata', 'Average price') }]} />
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('Fee beli (%)', 'Buy fee (%)')} value={feeBuy} onChange={setFeeBuy} />
        <Field label={t('Fee jual (%, termasuk PPh 0,1%)', 'Sell fee (%, incl. 0.1% tax)')} value={feeSell} onChange={setFeeSell} />
      </div>

      {tab === 'trade' && (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Field label={t('Jumlah lot', 'Lots')} value={lots} onChange={setLots} hint={t(`${fmt(r.shares, 0)} lembar`, `${fmt(r.shares, 0)} shares`)} />
            <Field label={t('Harga beli (Rp)', 'Buy price (Rp)')} value={buy} onChange={setBuy} hint={t(`fraksi Rp${tick(num(buy))}`, `tick Rp${tick(num(buy))}`)} />
            <Field label={t('Harga jual (Rp)', 'Sell price (Rp)')} value={sell} onChange={setSell} />
          </div>
          <Stats cols={4}>
            <Stat label={t('Modal + fee beli', 'Cost + buy fee')} value={rp(r.cost)} sub={`fee ${rp(r.buyFee)}`} />
            <Stat label={t('Hasil jual bersih', 'Net proceeds')} value={rp(r.proceeds)} sub={`fee ${rp(r.sellFee)}`} />
            <Stat label={t('Untung/rugi bersih', 'Net profit/loss')} value={signed(r.profit)} tone={r.profit >= 0 ? 'good' : 'bad'} sub={`${r.pct >= 0 ? '+' : ''}${fmt(r.pct)}%`} />
            <Stat label={t('Harga impas (BEP)', 'Break-even price')} value={rp(ceilToTick(r.bep))} sub={t(`tepatnya ${fmt(r.bep)}`, `exactly ${fmt(r.bep)}`)} />
          </Stats>
          <div className="flex flex-wrap items-end gap-3 rounded-xl border p-3 text-sm">
            <div className="w-32"><Field label={t('Target untung (%)', 'Target return (%)')} value={target} onChange={setTarget} /></div>
            <p className="pb-2">{t('Jual di', 'Sell at')} <b>{rp(ceilToTick(tp))}</b> {t('atau lebih', 'or higher')} ({t('untung bersih', 'net profit')} ≈ {rp(trade({ lots: num(lots), buy: num(buy), sell: ceilToTick(tp), ...fees }).profit)})</p>
          </div>
        </>
      )}

      {tab === 'budget' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('Modal (Rp)', 'Budget (Rp)')} value={budget} onChange={setBudget} />
            <Field label={t('Harga saham (Rp)', 'Share price (Rp)')} value={buy} onChange={setBuy} />
          </div>
          <Stats cols={3}>
            <Stat label={t('Bisa beli', 'Can buy')} value={`${fmt(canLots, 0)} lot`} sub={t(`${fmt(canLots * LOT, 0)} lembar`, `${fmt(canLots * LOT, 0)} shares`)} />
            <Stat label={t('Terpakai (termasuk fee)', 'Spent (incl. fee)')} value={rp(canLots * perLot)} />
            <Stat label={t('Sisa uang', 'Left over')} value={rp(num(budget) - canLots * perLot)} />
          </Stats>
        </>
      )}

      {tab === 'avg' && (
        <>
          <div className="space-y-2">
            {buys.map((b, i) => (
              <div key={i} className="flex items-center gap-2">
                <input className={inputCls} inputMode="numeric" value={b.lots} onChange={(e) => setBuys(buys.map((x, k) => (k === i ? { ...x, lots: e.target.value } : x)))} aria-label={t('Lot', 'Lots')} />
                <span className="text-sm text-muted-foreground">lot @</span>
                <input className={inputCls} inputMode="decimal" value={b.price} onChange={(e) => setBuys(buys.map((x, k) => (k === i ? { ...x, price: e.target.value } : x)))} aria-label={t('Harga', 'Price')} />
                <button type="button" onClick={() => setBuys(buys.filter((_, k) => k !== i))} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
              </div>
            ))}
            <button type="button" onClick={() => setBuys([...buys, { lots: '', price: '' }])} className="inline-flex items-center gap-1 text-sm text-brand-2"><Plus className="size-4" />{t('Pembelian', 'Purchase')}</button>
          </div>
          <Stats cols={3}>
            <Stat label={t('Harga rata-rata', 'Average price')} value={rp(avg)} sub={t('tanpa fee, seperti di aplikasi sekuritas', 'before fees, as brokers show it')} />
            <Stat label={t('Total lot', 'Total lots')} value={fmt(totShares / LOT, 0)} />
            <Stat label={t('Total modal + fee', 'Total cost + fees')} value={rp(totCost)} sub={t(`impas di ${rp(ceilToTick(totShares ? totCost / (totShares * (1 - fees.feeSell / 100)) : 0))}`, `break-even at ${rp(ceilToTick(totShares ? totCost / (totShares * (1 - fees.feeSell / 100)) : 0))}`)} />
          </Stats>
        </>
      )}
      <Note>{t('1 lot = 100 lembar. Fee mengikuti sekuritasmu (umumnya beli 0,15% dan jual 0,25%, sudah termasuk PPh final 0,1% atas penjualan). Harga target dibulatkan ke fraksi harga BEI. Bukan rekomendasi jual-beli.', '1 lot = 100 shares. Fees depend on your broker (commonly 0.15% to buy and 0.25% to sell, including the 0.1% final tax on sales). Target prices are rounded to IDX ticks. Not investment advice.')}</Note>
    </div>
  )
}
