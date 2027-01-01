import { Field, Note, Stat, Stats, dec, fmt, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Reorder point: average and peak daily usage, normal and longest lead
// time (or the usage spread and a service level) → safety stock, reorder
// point, the economic order quantity from ordering and holding costs, the
// maximum stock, and whether the current stock should be reordered now.

interface S { method: 'maxmin' | 'service'; avg: string; peak: string; lt: string; ltMax: string; sd: string; level: string; annual: string; orderCost: string; price: string; hold: string; stock: string }
const Z: Record<string, number> = { '90': 1.28, '95': 1.65, '97.5': 1.96, '99': 2.33 }

export default function Rop() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-reorder-point', () => ({ method: 'maxmin', avg: '40', peak: '60', lt: '7', ltMax: '10', sd: '8', level: '95', annual: '', orderCost: '150000', price: '25000', hold: '20', stock: '420' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const avg = dec(s.avg), lt = dec(s.lt)
  const safety = s.method === 'maxmin' ? Math.max(0, dec(s.peak) * dec(s.ltMax) - avg * lt) : Z[s.level] * dec(s.sd) * Math.sqrt(lt)
  const rop = avg * lt + safety
  const D = s.annual.trim() ? dec(s.annual) : avg * 365
  const H = dec(s.price) * (dec(s.hold) / 100)
  const eoq = H > 0 ? Math.sqrt((2 * D * dec(s.orderCost)) / H) : 0
  const max = rop + eoq
  const stock = dec(s.stock)
  const daysLeft = avg ? (stock - rop) / avg : 0
  const up = (x: number) => Math.ceil(x - 1e-9)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Pemakaian rata-rata per hari', 'Average daily usage')} value={s.avg} onChange={set('avg')} />
        <Field label={t('Lead time normal (hari)', 'Normal lead time (days)')} value={s.lt} onChange={set('lt')} hint={t('pesan sampai barang datang', 'order to delivery')} />
        <Field label={t('Stok sekarang', 'Current stock')} value={s.stock} onChange={set('stock')} />
      </div>
      <Segmented label={t('Cara hitung stok pengaman', 'Safety stock method')} value={s.method} options={[{ value: 'maxmin', label: t('pemakaian & lead time terburuk', 'worst usage & lead time') }, { value: 'service', label: t('tingkat layanan (statistik)', 'service level (statistical)') }]} onChange={(v) => setS({ ...s, method: v as S['method'] })} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {s.method === 'maxmin' ? <>
          <Field label={t('Pemakaian tertinggi per hari', 'Peak daily usage')} value={s.peak} onChange={set('peak')} />
          <Field label={t('Lead time terlama (hari)', 'Longest lead time (days)')} value={s.ltMax} onChange={set('ltMax')} />
        </> : <>
          <Field label={t('Simpangan baku pemakaian harian', 'Std dev of daily usage')} value={s.sd} onChange={set('sd')} />
          <label className="space-y-1 text-sm"><span>{t('Tingkat layanan', 'Service level')}</span><select className="h-10 w-full rounded-lg border bg-background px-3" value={s.level} onChange={(e) => set('level')(e.target.value)}>{Object.keys(Z).map((k) => <option key={k} value={k}>{k.replace('.', ',')}% (Z {Z[k]})</option>)}</select></label>
        </>}
      </div>
      <Stats cols={4}>
        <Stat label={t('Stok pengaman', 'Safety stock')} value={fmt(up(safety), 0)} />
        <Stat label={t('Titik pesan ulang (ROP)', 'Reorder point (ROP)')} value={fmt(up(rop), 0)} tone="good" sub={t(`${fmt(avg * lt, 0)} selama lead time + stok pengaman`, `${fmt(avg * lt, 0)} over lead time + safety stock`)} />
        <Stat label={t('Status stok', 'Stock status')} value={stock <= rop ? t('PESAN SEKARANG', 'ORDER NOW') : t('aman', 'OK')} tone={stock <= rop ? 'bad' : 'good'} sub={stock > rop ? t(`±${fmt(daysLeft, 0)} hari lagi sampai ROP`, `about ${fmt(daysLeft, 0)} days to ROP`) : t(`${fmt(stock, 0)} ≤ ${fmt(up(rop), 0)}`, `${fmt(stock, 0)} ≤ ${fmt(up(rop), 0)}`)} />
        <Stat label={t('Persediaan habis dalam', 'Stock runs out in')} value={`${fmt(avg ? stock / avg : 0, 0)} ${t('hari', 'days')}`} />
      </Stats>
      <p className="text-sm font-medium">{t('Jumlah pesan ekonomis (EOQ)', 'Economic order quantity (EOQ)')}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Kebutuhan per tahun', 'Annual demand')} value={s.annual} onChange={set('annual')} placeholder={fmt(avg * 365, 0)} hint={t('kosong = rata-rata × 365', 'empty = average × 365')} />
        <Field label={t('Biaya sekali pesan (Rp)', 'Cost per order (Rp)')} value={s.orderCost} onChange={set('orderCost')} hint={t('admin, ongkir tetap', 'admin, fixed freight')} />
        <Field label={t('Harga per unit (Rp)', 'Unit price (Rp)')} value={s.price} onChange={set('price')} />
        <Field label={t('Biaya simpan per tahun (% harga)', 'Holding cost per year (% of price)')} value={s.hold} onChange={set('hold')} />
      </div>
      <Stats cols={4}>
        <Stat label="EOQ" value={fmt(up(eoq), 0)} sub="√(2·D·S ÷ H)" />
        <Stat label={t('Pesan per tahun', 'Orders per year')} value={fmt(eoq ? D / eoq : 0, 1)} sub={t(`tiap ±${fmt(eoq && avg ? eoq / avg : 0, 0)} hari`, `every ~${fmt(eoq && avg ? eoq / avg : 0, 0)} days`)} />
        <Stat label={t('Stok maksimum', 'Maximum stock')} value={fmt(up(max), 0)} sub="ROP + EOQ" />
        <Stat label={t('Biaya pesan + simpan / tahun', 'Order + holding cost / year')} value={rp(eoq ? (D / eoq) * dec(s.orderCost) + (eoq / 2 + safety) * H : 0)} />
      </Stats>
      <Note>{t('ROP = pemakaian rata-rata × lead time + stok pengaman. Cara terburuk: stok pengaman = pemakaian tertinggi × lead time terlama − pemakaian rata-rata × lead time normal. Cara statistik: Z × simpangan baku × √lead time. Saat stok menyentuh ROP, pesan sebanyak EOQ.', 'ROP = average usage × lead time + safety stock. Worst case: safety stock = peak usage × longest lead time − average usage × normal lead time. Statistical: Z × std dev × √lead time. When stock reaches the ROP, order the EOQ.')}</Note>
    </div>
  )
}
