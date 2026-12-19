import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// What a marketplace seller actually receives: the price after the shop's
// own discount and voucher, minus percentage fees (admin, free-shipping and
// cashback programmes, payment), fixed per-order fees and the seller's own
// shipping subsidy and packing; then profit over cost of goods. The reverse
// mode solves the listing price for a target profit.

interface S {
  price: string
  discount: string
  voucher: string
  admin: string
  program: string
  payment: string
  perOrder: string
  shipping: string
  packing: string
  hpp: string
  target: string
}

const START = (): S => ({ price: '100000', discount: '0', voucher: '5000', admin: '8', program: '4', payment: '0', perOrder: '1250', shipping: '0', packing: '1500', hpp: '60000', target: '15000' })

export default function FeeMarketplace() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-fee-marketplace', START)
  const [mode, setMode] = useState<'net' | 'price'>('net')
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })

  const pct = (num(s.admin) + num(s.program) + num(s.payment)) / 100
  const fixed = num(s.perOrder) + num(s.shipping) + num(s.packing)
  const disc = num(s.discount) / 100
  // Fees are charged on what the buyer pays for the item (after the shop's discount and voucher).
  const calc = (price: number) => {
    const sold = price * (1 - disc) - num(s.voucher)
    const fee = sold * pct
    const net = sold - fee - fixed
    return { sold, fee, net, profit: net - num(s.hpp) }
  }
  const solved = (() => {
    const need = num(s.hpp) + num(s.target) + fixed
    if (pct >= 1 || disc >= 1) return 0
    return (need / (1 - pct) + num(s.voucher)) / (1 - disc)
  })()
  const price = mode === 'net' ? num(s.price) : Math.ceil(solved / 100) * 100
  const r = calc(price)
  const margin = price ? (r.profit / price) * 100 : 0

  return (
    <div className="space-y-5">
      <Segmented label={t('Hitung', 'Find')} value={mode} onChange={setMode} options={[{ value: 'net', label: t('Uang diterima dari harga jual', 'Payout from a price') }, { value: 'price', label: t('Harga jual dari target laba', 'Price for a target profit') }]} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {mode === 'net' ? <Field label={t('Harga jual (Rp)', 'Listing price (Rp)')} value={s.price} onChange={set('price')} /> : <Field label={t('Target laba per pesanan', 'Target profit per order')} value={s.target} onChange={set('target')} />}
        <Field label={t('HPP / modal barang', 'Cost of goods')} value={s.hpp} onChange={set('hpp')} />
        <Field label={t('Diskon toko (%)', 'Shop discount (%)')} value={s.discount} onChange={set('discount')} />
        <Field label={t('Voucher toko (Rp)', 'Shop voucher (Rp)')} value={s.voucher} onChange={set('voucher')} />
      </div>
      <p className="text-sm font-medium">{t('Potongan marketplace', 'Marketplace fees')}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Biaya admin (%)', 'Admin fee (%)')} value={s.admin} onChange={set('admin')} hint={t('beda per kategori & jenis toko', 'varies by category & shop type')} />
        <Field label={t('Program gratis ongkir/cashback (%)', 'Free-shipping/cashback programme (%)')} value={s.program} onChange={set('program')} />
        <Field label={t('Biaya pembayaran (%)', 'Payment fee (%)')} value={s.payment} onChange={set('payment')} />
        <Field label={t('Biaya per pesanan (Rp)', 'Fee per order (Rp)')} value={s.perOrder} onChange={set('perOrder')} />
        <Field label={t('Subsidi ongkir dari penjual', 'Seller shipping subsidy')} value={s.shipping} onChange={set('shipping')} />
        <Field label={t('Packing / bubble wrap', 'Packing')} value={s.packing} onChange={set('packing')} />
      </div>
      <Stats cols={4}>
        <Stat label={mode === 'net' ? t('Dibayar pembeli (barang)', 'Buyer pays (item)') : t('Pasang harga', 'List at')} value={rp(mode === 'net' ? r.sold : price)} sub={mode === 'price' ? t(`pembeli bayar ${rp(r.sold)}`, `buyer pays ${rp(r.sold)}`) : undefined} />
        <Stat label={t('Total potongan', 'Total fees')} value={rp(r.fee + num(s.perOrder))} sub={`${fmt(pct * 100, 1)}% + ${rp(num(s.perOrder))}`} />
        <Stat label={t('Uang diterima', 'Payout')} value={rp(r.net + num(s.packing))} sub={t('sebelum biaya packing', 'before packing')} />
        <Stat label={t('Laba bersih', 'Net profit')} value={rp(r.profit)} tone={r.profit < 0 ? 'bad' : 'good'} sub={t(`margin ${fmt(margin, 1)}% dari harga`, `${fmt(margin, 1)}% of price`)} />
      </Stats>
      <div className="rounded-xl border p-4 text-sm">
        {[
          [t('Harga jual', 'Listing price'), price],
          [t('Diskon toko', 'Shop discount'), -price * disc],
          [t('Voucher toko', 'Shop voucher'), -num(s.voucher)],
          [t('Potongan % marketplace', 'Marketplace % fees'), -r.fee],
          [t('Biaya per pesanan', 'Per-order fee'), -num(s.perOrder)],
          [t('Subsidi ongkir', 'Shipping subsidy'), -num(s.shipping)],
          [t('Packing', 'Packing'), -num(s.packing)],
          [t('HPP', 'Cost of goods'), -num(s.hpp)],
        ].filter(([, v]) => v).map(([k, v]) => <div key={k as string} className="flex justify-between border-t py-1 first:border-0"><span>{k}</span><span className="tabular-nums">{(v as number) < 0 ? '−' : ''}{rp(Math.abs(v as number))}</span></div>)}
        <div className="flex justify-between border-t-2 pt-1 font-semibold"><span>{t('Laba', 'Profit')}</span><span className="tabular-nums">{rp(r.profit)}</span></div>
      </div>
      <Note>{t('Persentase biaya berubah-ubah dan berbeda per marketplace, kategori, jenis toko (biasa, star, mall) dan program yang diikuti. Salin angkanya dari rincian penghasilan pesanan di aplikasi penjual. Biaya persen dihitung dari harga setelah diskon dan voucher toko.', 'Fee percentages change and differ by marketplace, category, shop tier and programmes joined. Copy them from an order’s income breakdown in the seller app. Percentage fees are taken on the price after shop discount and voucher.')}</Note>
    </div>
  )
}
