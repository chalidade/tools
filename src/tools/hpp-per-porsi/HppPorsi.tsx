import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Recipe costing: each ingredient's purchase pack (amount + price) and the
// amount the recipe uses give its cost; plus packaging and overhead per
// portion → cost per portion, food cost %, and a suggested price.

interface Ing {
  id: string
  name: string
  packQty: string
  packPrice: string
  use: string
  unit: string
}
interface S {
  name: string
  ings: Ing[]
  portions: string
  pack: string
  overhead: string
  target: string
  price: string
  mode: 'target' | 'price'
}

const START = (): S => ({
  name: 'Ayam geprek',
  ings: [
    ['Ayam (potong 8)', '1000', '38000', '125', 'g'],
    ['Tepung bumbu', '1000', '22000', '30', 'g'],
    ['Minyak goreng', '2000', '36000', '60', 'ml'],
    ['Cabai rawit', '1000', '60000', '20', 'g'],
    ['Bawang putih', '1000', '40000', '5', 'g'],
    ['Nasi', '1000', '14000', '150', 'g'],
  ].map(([name, packQty, packPrice, use, unit]) => ({ id: rowId(), name, packQty, packPrice, use, unit })),
  portions: '1',
  pack: '1500',
  overhead: '1000',
  target: '35',
  price: '15000',
  mode: 'target',
})

export default function HppPorsi() {
  const t = useT()
  const [s, setS] = useSaved<S>('hpp-per-porsi', START)
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const upd = (id: string, p: Partial<Ing>) => setS({ ...s, ings: s.ings.map((g) => (g.id === id ? { ...g, ...p } : g)) })
  const costOf = (g: Ing) => (num(g.packQty) ? (num(g.packPrice) / num(g.packQty)) * num(g.use) : 0)
  const recipe = s.ings.reduce((a, g) => a + costOf(g), 0)
  const portions = Math.max(1, num(s.portions))
  const food = recipe / portions
  const hpp = food + num(s.pack) + num(s.overhead)
  const suggested = num(s.target) ? Math.ceil(food / (num(s.target) / 100) / 500) * 500 : 0
  const price = s.mode === 'target' ? suggested : num(s.price)
  const fc = price ? (food / price) * 100 : 0
  const profit = price - hpp

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('Nama menu', 'Dish')} numeric={false} value={s.name} onChange={set('name')} />
        <Field label={t('Resep ini jadi berapa porsi', 'Recipe yields (portions)')} value={s.portions} onChange={set('portions')} />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="p-1">{t('Bahan', 'Ingredient')}</th><th className="p-1">{t('Isi kemasan', 'Pack size')}</th><th className="p-1">{t('Satuan', 'Unit')}</th><th className="p-1">{t('Harga kemasan', 'Pack price')}</th><th className="p-1">{t('Dipakai', 'Used')}</th><th className="p-1 text-right">{t('Biaya', 'Cost')}</th><th /></tr></thead>
          <tbody>
            {s.ings.map((g) => (
              <tr key={g.id}>
                <td className="p-1"><input className={inputCls} value={g.name} onChange={(e) => upd(g.id, { name: e.target.value })} /></td>
                <td className="p-1"><input className={`${inputCls} w-24`} inputMode="decimal" value={g.packQty} onChange={(e) => upd(g.id, { packQty: e.target.value })} /></td>
                <td className="p-1"><input className={`${inputCls} w-16`} value={g.unit} onChange={(e) => upd(g.id, { unit: e.target.value })} /></td>
                <td className="p-1"><input className={`${inputCls} w-28`} inputMode="decimal" value={g.packPrice} onChange={(e) => upd(g.id, { packPrice: e.target.value })} /></td>
                <td className="p-1"><input className={`${inputCls} w-24`} inputMode="decimal" value={g.use} onChange={(e) => upd(g.id, { use: e.target.value })} /></td>
                <td className="p-1 text-right tabular-nums">{rp(costOf(g))}</td>
                <td className="p-1"><button type="button" onClick={() => setS({ ...s, ings: s.ings.filter((x) => x.id !== g.id) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={() => setS({ ...s, ings: [...s.ings, { id: rowId(), name: '', packQty: '', packPrice: '', use: '', unit: 'g' }] })} className="inline-flex items-center gap-1 text-sm text-brand-2"><Plus className="size-4" />{t('Bahan', 'Ingredient')}</button>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Kemasan per porsi (Rp)', 'Packaging per portion')} value={s.pack} onChange={set('pack')} />
        <Field label={t('Gas, listrik, dll per porsi', 'Gas, power, etc per portion')} value={s.overhead} onChange={set('overhead')} />
      </div>
      <Segmented label={t('Harga jual', 'Selling price')} value={s.mode} onChange={(v) => setS({ ...s, mode: v })} options={[{ value: 'target', label: t('Dari target food cost', 'From target food cost') }, { value: 'price', label: t('Saya isi harganya', 'I set the price') }]} />
      <div className="w-48">{s.mode === 'target' ? <Field label={t('Target food cost (%)', 'Target food cost (%)')} value={s.target} onChange={set('target')} /> : <Field label={t('Harga jual (Rp)', 'Price (Rp)')} value={s.price} onChange={set('price')} />}</div>
      <Stats cols={4}>
        <Stat label={t('Bahan per porsi', 'Ingredients per portion')} value={rp(food)} />
        <Stat label={t('HPP per porsi', 'Cost per portion')} value={rp(hpp)} sub={t('bahan + kemasan + overhead', 'food + packaging + overhead')} />
        <Stat label={s.mode === 'target' ? t('Saran harga jual', 'Suggested price') : 'Food cost'} value={s.mode === 'target' ? rp(price) : `${fmt(fc, 1)}%`} />
        <Stat label={t('Laba per porsi', 'Profit per portion')} value={rp(profit)} tone={profit < 0 ? 'bad' : 'good'} sub={price ? t(`${fmt((profit / price) * 100, 0)}% dari harga`, `${fmt((profit / price) * 100, 0)}% of price`) : undefined} />
      </Stats>
      <Note>{t('Food cost = biaya bahan ÷ harga jual. Rumah makan umumnya menargetkan 30–40%. Isi "dipakai" dengan satuan yang sama seperti isi kemasan (misal gram dan gram). Belum termasuk sewa dan gaji; tambahkan lewat overhead bila perlu.', 'Food cost = ingredient cost ÷ price. Restaurants usually aim for 30–40%. Enter "used" in the same unit as the pack size. Rent and wages aren’t included; add them as overhead if needed.')}</Note>
    </div>
  )
}
