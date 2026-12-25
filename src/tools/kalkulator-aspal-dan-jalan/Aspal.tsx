import { Field, Note, Stat, Stats, fmt, num, rp, dec } from '@/components/tool/Form'
import { useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'

// Road paving quantities: length × width and the layers (hot-mix wearing,
// binder and base courses, aggregate base) each with its thickness and
// compacted density → tonnes per layer with waste, truck loads, prime coat
// on the aggregate base and tack coat between asphalt layers, and the cost
// from the prices per tonne / m³ / litre.

interface Layer { on: boolean; cm: string; dens: string; price: string }
interface S { len: string; wid: string; waste: string; truck: string; prime: string; tack: string; primePrice: string; tackPrice: string; wc: Layer; bc: Layer; base: Layer; lpa: Layer }

const NAMES: Record<'wc' | 'bc' | 'base' | 'lpa', [string, string]> = {
  wc: ['Laston lapis aus (AC-WC)', 'Wearing course (AC-WC)'],
  bc: ['Laston lapis antara (AC-BC)', 'Binder course (AC-BC)'],
  base: ['Laston lapis pondasi (AC-Base)', 'Asphalt base (AC-Base)'],
  lpa: ['Lapis pondasi agregat kelas A', 'Aggregate base (class A)'],
}

export default function Aspal() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('kalkulator-aspal-dan-jalan', () => ({
    len: '200', wid: '4', waste: '3', truck: '10', prime: '0.8', tack: '0.25', primePrice: '14000', tackPrice: '14000',
    wc: { on: true, cm: '4', dens: '2.32', price: '1650000' },
    bc: { on: false, cm: '6', dens: '2.32', price: '1550000' },
    base: { on: false, cm: '7.5', dens: '2.35', price: '1450000' },
    lpa: { on: true, cm: '15', dens: '2.2', price: '450000' },
  }))
  const A = dec(s.len) * dec(s.wid)
  const w = 1 + dec(s.waste) / 100
  const keys = ['wc', 'bc', 'base', 'lpa'] as const
  const res = keys.map((k) => {
    const l = s[k]
    const vol = l.on ? A * (dec(l.cm) / 100) : 0
    const ton = vol * dec(l.dens) * w
    // Aggregate base is priced per compacted m³; asphalt per tonne.
    const cost = k === 'lpa' ? vol * w * num(l.price) : ton * num(l.price)
    return { k, l, vol, ton, cost }
  })
  const asphaltT = res.filter((r) => r.k !== 'lpa').reduce((a, r) => a + r.ton, 0)
  const asphaltLayers = res.filter((r) => r.k !== 'lpa' && r.l.on).length
  const primeL = s.lpa.on && asphaltLayers ? A * dec(s.prime) : 0
  const tackL = Math.max(0, asphaltLayers - 1) * A * dec(s.tack)
  const trips = dec(s.truck) > 0 ? Math.ceil(asphaltT / dec(s.truck)) : 0
  const total = res.reduce((a, r) => a + r.cost, 0) + primeL * num(s.primePrice) + tackL * num(s.tackPrice)
  const setL = (k: (typeof keys)[number], p: Partial<Layer>) => setS({ ...s, [k]: { ...s[k], ...p } })

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Panjang jalan (m)', 'Road length (m)')} value={s.len} onChange={(v) => setS({ ...s, len: v })} />
        <Field label={t('Lebar perkerasan (m)', 'Paved width (m)')} value={s.wid} onChange={(v) => setS({ ...s, wid: v })} />
        <Field label={t('Susut/tercecer (%)', 'Waste (%)')} value={s.waste} onChange={(v) => setS({ ...s, waste: v })} />
        <Field label={t('Muatan truk (ton)', 'Truck load (t)')} value={s.truck} onChange={(v) => setS({ ...s, truck: v })} />
      </div>
      <div className="space-y-2">
        {res.map(({ k, l, ton, vol }) => (
          <div key={k} className={`grid items-end gap-3 rounded-lg border p-3 sm:grid-cols-[1.4fr_repeat(3,1fr)_1fr] ${l.on ? '' : 'opacity-60'}`}>
            <label className="inline-flex h-10 items-center gap-2 text-sm font-medium"><input type="checkbox" checked={l.on} onChange={(e) => setL(k, { on: e.target.checked })} />{en ? NAMES[k][1] : NAMES[k][0]}</label>
            <Field label={t('Tebal padat (cm)', 'Compacted (cm)')} value={l.cm} onChange={(v) => setL(k, { cm: v })} />
            <Field label={t('Berat isi (t/m³)', 'Density (t/m³)')} value={l.dens} onChange={(v) => setL(k, { dens: v })} />
            <Field label={k === 'lpa' ? t('Harga per m³ (Rp)', 'Price per m³ (Rp)') : t('Harga per ton (Rp)', 'Price per t (Rp)')} value={l.price} onChange={(v) => setL(k, { price: v })} />
            <p className="pb-2 text-right text-sm tabular-nums">{l.on ? (k === 'lpa' ? `${fmt(vol * w, 1)} m³ · ${fmt(ton, 1)} t` : `${fmt(ton, 2)} t`) : '–'}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Prime coat (L/m²)', 'Prime coat (L/m²)')} value={s.prime} onChange={(v) => setS({ ...s, prime: v })} hint={t('di atas agregat, 0,4–1,3', 'on aggregate, 0.4–1.3')} />
        <Field label={t('Harga prime (Rp/L)', 'Prime price (Rp/L)')} value={s.primePrice} onChange={(v) => setS({ ...s, primePrice: v })} />
        <Field label={t('Tack coat (L/m²)', 'Tack coat (L/m²)')} value={s.tack} onChange={(v) => setS({ ...s, tack: v })} hint={t('antar lapis aspal, 0,15–0,35', 'between asphalt layers, 0.15–0.35')} />
        <Field label={t('Harga tack (Rp/L)', 'Tack price (Rp/L)')} value={s.tackPrice} onChange={(v) => setS({ ...s, tackPrice: v })} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Luas perkerasan', 'Paved area')} value={`${fmt(A, 1)} m²`} />
        <Stat label={t('Total campuran aspal', 'Total hot mix')} value={`${fmt(asphaltT, 2)} ton`} tone="good" sub={A ? t(`${fmt((asphaltT * 1000) / A, 0)} kg/m²`, `${fmt((asphaltT * 1000) / A, 0)} kg/m²`) : undefined} />
        <Stat label={t('Rit truk aspal', 'Asphalt truck loads')} value={String(trips)} />
        <Stat label={t('Prime + tack coat', 'Prime + tack coat')} value={`${fmt(primeL, 0)} + ${fmt(tackL, 0)} L`} />
        <Stat label={t('Perkiraan biaya', 'Estimated cost')} value={rp(total)} tone="good" sub={A ? t(`${rp(total / A)} per m²`, `${rp(total / A)} per m²`) : undefined} />
      </Stats>
      <Note>{t('Berat isi padat umum: AC-WC dan AC-BC sekitar 2,32 t/m³, AC-Base 2,35, agregat kelas A 2,2. Tebal minimum menurut Spesifikasi Umum Bina Marga: AC-WC 4 cm, AC-BC 6 cm, AC-Base 7,5 cm. Harga hanya contoh; pakai harga AMP atau HSPK setempat. Tonase dihitung dari tebal padat, belum termasuk perataan permukaan lama yang tidak rata.', 'Typical compacted densities: AC-WC and AC-BC about 2.32 t/m³, AC-Base 2.35, class A aggregate 2.2. Minimum thicknesses in the Indonesian highways spec: AC-WC 4 cm, AC-BC 6 cm, AC-Base 7.5 cm. Prices are examples only; use your asphalt plant’s or local prices. Tonnage is from compacted thickness, without levelling an uneven old surface.')}</Note>
    </div>
  )
}
