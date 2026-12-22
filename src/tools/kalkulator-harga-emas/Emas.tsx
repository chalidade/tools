import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Gold value: grams × purity × the price of fine gold per gram, plus the
// making charge when selling jewellery and the deduction when buying back.

const PURITY: { label: string; pct: number }[] = [
  { label: '24K · 99,9%', pct: 99.9 },
  { label: '23K · 95,8%', pct: 95.8 },
  { label: '22K · 91,6%', pct: 91.6 },
  { label: '21K · 87,5%', pct: 87.5 },
  { label: '18K · 75%', pct: 75 },
  { label: '17K · 70%', pct: 70 },
  { label: '16K · 66,7%', pct: 66.7 },
  { label: '10K · 42%', pct: 42 },
  { label: '9K · 37,5%', pct: 37.5 },
  { label: '8K · 33,3%', pct: 33.3 },
]

export default function Emas() {
  const t = useT()
  const [mode, setMode] = useState<'jual' | 'beli'>('jual')
  const [gram, setGram] = useState('5')
  const [pct, setPct] = useState('75')
  const [price, setPrice] = useState('')
  const [making, setMaking] = useState('50000')
  const [cut, setCut] = useState('10')
  const g = num(gram)
  const p = Math.min(100, num(pct))
  const fine = num(price)
  const pure = (g * p) / 100
  const metal = pure * fine
  const sell = metal + g * num(making)
  const buy = metal * (1 - num(cut) / 100)
  const karat = (p / 100) * 24

  return (
    <div className="space-y-5">
      <Segmented label={t('Hitung untuk', 'Calculate for')} value={mode} onChange={setMode} options={[{ value: 'jual', label: t('Menjual perhiasan', 'Selling jewellery') }, { value: 'beli', label: t('Membeli kembali (buyback)', 'Buying back') }]} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Berat (gram)', 'Weight (g)')} value={gram} onChange={setGram} />
        <Field label={t('Kadar (%)', 'Purity (%)')} value={pct} onChange={setPct} hint={`≈ ${fmt(karat, 1)} ${t('karat', 'karat')}`} />
        <Field label={t('Harga emas murni per gram', 'Fine gold price per gram')} value={price} onChange={setPrice} placeholder="1.500.000" hint={t('isi harga hari ini dari toko/acuanmu', 'enter today’s price from your reference')} />
        {mode === 'jual' ? <Field label={t('Ongkos bikin per gram', 'Making charge per gram')} value={making} onChange={setMaking} /> : <Field label={t('Potongan buyback (%)', 'Buyback deduction (%)')} value={cut} onChange={setCut} />}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {PURITY.map((x) => <button key={x.pct} type="button" onClick={() => setPct(String(x.pct).replace('.', ','))} className={`rounded-lg border px-2 py-1 text-xs ${p === x.pct ? 'border-brand-2 bg-brand-fill/20' : ''}`}>{x.label}</button>)}
      </div>
      <Stats cols={3}>
        <Stat label={t('Emas murni terkandung', 'Fine gold content')} value={`${fmt(pure, 3)} g`} />
        <Stat label={t('Nilai logam', 'Metal value')} value={fine ? rp(metal) : '—'} />
        {mode === 'jual' ? <Stat label={t('Harga jual (logam + ongkos)', 'Selling price (metal + making)')} value={fine ? rp(sell) : '—'} sub={fine && g ? `${rp(sell / g)} / g` : undefined} /> : <Stat label={t('Harga beli kembali', 'Buyback price')} value={fine ? rp(buy) : '—'} sub={fine && g ? `${rp(buy / g)} / g` : undefined} tone="good" />}
      </Stats>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">{t('Kadar', 'Purity')}</th><th className="text-right">{t('Harga per gram', 'Per gram')}</th><th className="text-right">{t(`${fmt(g, 2)} gram`, `${fmt(g, 2)} g`)}</th></tr></thead>
          <tbody>{PURITY.map((x) => <tr key={x.pct} className="border-t"><td className="py-1">{x.label}</td><td className="text-right tabular-nums">{fine ? rp((fine * x.pct) / 100) : '—'}</td><td className="text-right tabular-nums">{fine ? rp((fine * x.pct * g) / 100) : '—'}</td></tr>)}</tbody>
        </table>
      </div>
      <Note>{t('Harga tidak diambil dari internet: isi harga emas murni (24K) per gram sendiri. Kadar 16K–17K di toko emas Indonesia sering memakai angka lokal (mis. 70%); pakai kadar yang tertera di surat atau hasil uji.', 'Prices are not fetched from the internet: enter the fine (24K) gold price per gram yourself. Shops label local purities differently (e.g. 17K = 70%); use the purity on the receipt or a test result.')}</Note>
    </div>
  )
}
