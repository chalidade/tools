import { Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { escapeHtml, htmlTable, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { tr, useT } from '@/lib/i18n'
import { UNITS, toM2 } from '../konversi-luas-lokal/luas'

// Farm budget for one season: costs against yield × price, with profit,
// R/C ratio and the break-even price and yield.

interface Cost {
  id: string
  label: string
  amount: string
}
interface State {
  crop: string
  area: string
  unit: string
  yieldT: string
  price: string
  costs: Cost[]
}

const START = (): State => ({
  crop: tr('Padi', 'Rice'),
  area: '1',
  unit: 'ha',
  yieldT: '6',
  price: '6500',
  costs: [
    ['Benih', 'Seed', '600000'],
    ['Pupuk', 'Fertiliser', '2500000'],
    ['Pestisida', 'Pesticides', '1200000'],
    ['Olah tanah / traktor', 'Tillage / tractor', '1500000'],
    ['Tanam (tenaga kerja)', 'Planting labour', '2000000'],
    ['Penyiangan & perawatan', 'Weeding & care', '1500000'],
    ['Panen (combine/bawon)', 'Harvest', '3000000'],
    ['Sewa lahan / pajak', 'Land rent / tax', '5000000'],
    ['Air / irigasi', 'Water / irrigation', '300000'],
  ].map(([id, en, amount]) => ({ id: rowId(), label: tr(id, en), amount })),
})

export default function UsahaTani() {
  const t = useT()
  const [s, setS] = useSaved<State>('analisa-usaha-tani', START)
  const ha = toM2(num(s.area), s.unit) / 10_000
  const yieldKg = num(s.yieldT) * 1000 * ha
  const revenue = yieldKg * num(s.price)
  const cost = s.costs.reduce((a, c) => a + num(c.amount), 0)
  const profit = revenue - cost
  const rc = cost ? revenue / cost : 0
  const bepPrice = yieldKg ? cost / yieldKg : 0
  const bepYield = num(s.price) ? cost / num(s.price) : 0
  const upd = (id: string, p: Partial<Cost>) => setS({ ...s, costs: s.costs.map((c) => (c.id === id ? { ...c, ...p } : c)) })

  const print = () =>
    printHtml(
      t('Analisa usaha tani', 'Farm budget'),
      `<h1>${t('Analisa Usaha Tani', 'Farm Budget')}: ${escapeHtml(s.crop)}</h1><p>${fmt(ha, 3)} ha · ${t('hasil', 'yield')} ${fmt(yieldKg, 0)} kg · ${rp(num(s.price))}/kg</p>` +
        htmlTable([t('Biaya', 'Cost'), t('Jumlah', 'Amount')], s.costs.filter((c) => num(c.amount)).map((c) => [c.label, num(c.amount)]), [1], [t('Total biaya', 'Total cost'), cost]) +
        htmlTable([t('Hasil', 'Result'), ''], [[t('Penerimaan', 'Revenue'), rp(revenue)], [t('Keuntungan', 'Profit'), rp(profit)], ['R/C', fmt(rc, 2)], [t('BEP harga', 'Break-even price'), `${rp(bepPrice)}/kg`], [t('BEP produksi', 'Break-even yield'), `${fmt(bepYield, 0)} kg`]]),
    )

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Field label={t('Komoditas', 'Crop')} numeric={false} value={s.crop} onChange={(v) => setS({ ...s, crop: v })} />
        <Field label={t('Luas', 'Area')} value={s.area} onChange={(v) => setS({ ...s, area: v })} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Satuan', 'Unit')}<select className={inputCls} value={s.unit} onChange={(e) => setS({ ...s, unit: e.target.value })}>{UNITS.filter((u) => u.id !== 'km2').map((u) => <option key={u.id} value={u.id}>{t(u.name[0], u.name[1])}</option>)}</select></label>
        <Field label={t('Hasil (ton/ha)', 'Yield (t/ha)')} value={s.yieldT} onChange={(v) => setS({ ...s, yieldT: v })} />
        <Field label={t('Harga jual (Rp/kg)', 'Price (Rp/kg)')} value={s.price} onChange={(v) => setS({ ...s, price: v })} />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Biaya satu musim (untuk luas ini)', 'Season costs (for this area)')}</p>
        {s.costs.map((c) => (
          <div key={c.id} className="flex gap-2">
            <input className={inputCls} value={c.label} onChange={(e) => upd(c.id, { label: e.target.value })} aria-label={t('Biaya', 'Cost')} />
            <input className={`${inputCls} w-40`} inputMode="decimal" value={c.amount} onChange={(e) => upd(c.id, { amount: e.target.value })} aria-label="Rp" />
            <button type="button" onClick={() => setS({ ...s, costs: s.costs.filter((x) => x.id !== c.id) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, costs: [...s.costs, { id: rowId(), label: '', amount: '' }] })} className="inline-flex items-center gap-1 text-sm text-brand-2"><Plus className="size-4" />{t('Biaya', 'Cost')}</button>
      </div>
      <Stats cols={3}>
        <Stat label={t('Penerimaan', 'Revenue')} value={rp(revenue)} sub={`${fmt(yieldKg, 0)} kg`} />
        <Stat label={t('Total biaya', 'Total cost')} value={rp(cost)} />
        <Stat label={t('Keuntungan', 'Profit')} value={rp(profit)} tone={profit < 0 ? 'bad' : 'good'} sub={ha ? t(`${rp(profit / ha)}/ha`, `${rp(profit / ha)}/ha`) : undefined} />
        <Stat label="R/C" value={fmt(rc, 2)} sub={rc > 1 ? t('layak (> 1)', 'viable (> 1)') : t('rugi (≤ 1)', 'loss (≤ 1)')} tone={rc > 1 ? 'good' : 'bad'} />
        <Stat label={t('BEP harga', 'Break-even price')} value={`${rp(bepPrice)}/kg`} />
        <Stat label={t('BEP produksi', 'Break-even yield')} value={`${fmt(bepYield, 0)} kg`} />
      </Stats>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak', 'Print')}</button>
      <Note>{t('Angka awal hanya contoh padi sawah 1 ha; ganti dengan biaya Anda. R/C = penerimaan ÷ biaya. BEP harga = biaya ÷ hasil; di bawah harga itu usaha merugi.', 'Starting numbers are just an example for 1 ha of rice; use your own. R/C = revenue ÷ cost. Break-even price = cost ÷ yield; below it the season loses money.')}</Note>
    </div>
  )
}
