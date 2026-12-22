import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Market-stall price scale: price per kg × weight in kg, ons or grams, with
// quick weights, rounding to the nearest coin, a running basket and change.

type Unit = 'kg' | 'ons' | 'g'
const PER_KG: Record<Unit, number> = { kg: 1, ons: 10, g: 1000 }
const QUICK: [number, string][] = [
  [0.1, '1 ons'],
  [0.25, '¼ kg'],
  [0.5, '½ kg'],
  [0.75, '¾ kg'],
  [1, '1 kg'],
  [2, '2 kg'],
]

export default function Timbangan() {
  const t = useT()
  const [price, setPrice] = useState('')
  const [w, setW] = useState('')
  const [unit, setUnit] = useState<Unit>('kg')
  const [round, setRound] = useState(500)
  const [name, setName] = useState('')
  const [basket, setBasket] = useState<{ name: string; kg: number; price: number; total: number }[]>([])
  const [cash, setCash] = useState('')
  const kg = num(w) / PER_KG[unit]
  const raw = kg * num(price)
  const rounded = round ? Math.round(raw / round) * round : Math.round(raw)
  const total = basket.reduce((a, x) => a + x.total, 0)
  const change = num(cash) - total

  const add = () => {
    if (!rounded) return
    setBasket([...basket, { name: name.trim() || t('Barang', 'Item'), kg, price: num(price), total: rounded }])
    setW('')
    setName('')
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('Harga per kg', 'Price per kg')} value={price} onChange={setPrice} placeholder="32000" />
        <Field label={t(`Berat (${unit})`, `Weight (${unit})`)} value={w} onChange={setW} placeholder={unit === 'kg' ? '1,5' : unit === 'ons' ? '3' : '750'} />
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Satuan berat', 'Weight unit')} value={unit} onChange={(u) => { setW(w && kg ? String(+(kg * PER_KG[u]).toFixed(3)).replace('.', ',') : w); setUnit(u) }} options={[{ value: 'kg', label: 'kg' }, { value: 'ons', label: 'ons' }, { value: 'g', label: 'gram' }]} />
        <Segmented label={t('Bulatkan ke', 'Round to')} value={round} onChange={setRound} options={[{ value: 0, label: t('Tidak', 'None') }, { value: 100, label: 'Rp100' }, { value: 500, label: 'Rp500' }, { value: 1000, label: 'Rp1.000' }]} />
      </div>
      <div className="flex flex-wrap gap-2">
        {QUICK.map(([k, label]) => <button key={label} type="button" onClick={() => setW(String(+(k * PER_KG[unit]).toFixed(3)).replace('.', ','))} className="h-11 min-w-16 rounded-lg border px-3 text-sm font-medium">{label}</button>)}
      </div>

      <div className="rounded-2xl border bg-muted/40 p-5 text-center">
        <p className="text-sm text-muted-foreground">{fmt(kg, 3)} kg × {rp(num(price))}{round && raw && rounded !== Math.round(raw) ? ` = ${rp(raw)}` : ''}</p>
        <p className="text-5xl font-bold tabular-nums sm:text-6xl">{rp(rounded)}</p>
        <p className="mt-1 text-sm text-muted-foreground">{num(price) ? t(`1 ons = ${rp(num(price) / 10)} · ¼ kg = ${rp(num(price) / 4)}`, `100 g = ${rp(num(price) / 10)} · ¼ kg = ${rp(num(price) / 4)}`) : ''}</p>
      </div>
      <div className="flex gap-2">
        <input className="h-11 min-w-0 flex-1 rounded-xl border bg-background px-3" value={name} placeholder={t('Nama barang (opsional)', 'Item name (optional)')} onChange={(e) => setName(e.target.value)} />
        <button type="button" onClick={add} disabled={!rounded} className="inline-flex h-11 items-center gap-1 rounded-xl bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50"><Plus className="size-4" />{t('Masukkan', 'Add')}</button>
      </div>

      {basket.length > 0 && (
        <div className="space-y-3">
          <ul className="divide-y rounded-xl border text-sm">
            {basket.map((x, i) => <li key={i} className="flex items-center gap-2 p-2"><span className="flex-1">{x.name} <span className="text-muted-foreground">{fmt(x.kg, 3)} kg × {rp(x.price)}</span></span><b className="tabular-nums">{rp(x.total)}</b><button type="button" onClick={() => setBasket(basket.filter((_, j) => j !== i))} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button></li>)}
            <li className="flex justify-between p-2 text-base font-bold"><span>Total</span><span className="tabular-nums">{rp(total)}</span></li>
          </ul>
          <div className="grid grid-cols-2 items-end gap-3">
            <Field label={t('Uang diterima', 'Cash received')} value={cash} onChange={setCash} />
            <div><p className="text-xs text-muted-foreground">{t('Kembalian', 'Change')}</p><p className={`text-3xl font-bold tabular-nums ${change < 0 ? 'text-red-500' : ''}`}>{num(cash) ? rp(change) : '—'}</p></div>
          </div>
          <div className="flex flex-wrap gap-2">
            {[20000, 50000, 100000].map((v) => <button key={v} type="button" onClick={() => setCash(String(v))} className="h-9 rounded-lg border px-3 text-sm">{rp(v)}</button>)}
            <button type="button" onClick={() => { setBasket([]); setCash('') }} className="ml-auto h-9 rounded-lg border px-3 text-sm">{t('Pembeli baru', 'Next customer')}</button>
          </div>
        </div>
      )}
      <Note>{t('1 kg = 10 ons = 1.000 gram. Harga dibulatkan ke pecahan terdekat agar mudah memberi kembalian.', '1 kg = 10 ons (100 g each) = 1,000 g. Prices round to the nearest coin so change is easy.')}</Note>
    </div>
  )
}
