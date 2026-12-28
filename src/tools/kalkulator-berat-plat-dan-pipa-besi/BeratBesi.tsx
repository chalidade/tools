import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { useLang, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { METALS, pieceKg, type Shape } from './weight'

export default function BeratBesi() {
  const t = useT()
  const lang = useLang()
  const [shape, setShape] = useState<Shape>('box')
  const [metal, setMetal] = useState('steel')
  const [a, setA] = useState('40')
  const [b, setB] = useState('40')
  const [th, setTh] = useState('1.6')
  const [len, setLen] = useState('6')
  const [qty, setQty] = useState('10')
  const [price, setPrice] = useState('16000')

  const SHAPES: { v: Shape; label: string; dims: [string, string | null, string | null]; len: boolean }[] = [
    { v: 'plate', label: t('Plat / lembaran', 'Plate / sheet'), dims: [t('Panjang (mm)', 'Length (mm)'), t('Lebar (mm)', 'Width (mm)'), t('Tebal (mm)', 'Thickness (mm)')], len: false },
    { v: 'pipe', label: t('Pipa bulat', 'Round pipe'), dims: [t('Diameter luar (mm)', 'Outside dia. (mm)'), null, t('Tebal (mm)', 'Wall (mm)')], len: true },
    { v: 'box', label: t('Hollow / pipa kotak', 'Box / RHS'), dims: [t('Sisi A (mm)', 'Side A (mm)'), t('Sisi B (mm)', 'Side B (mm)'), t('Tebal (mm)', 'Wall (mm)')], len: true },
    { v: 'angle', label: t('Besi siku (L)', 'Angle (L)'), dims: [t('Kaki A (mm)', 'Leg A (mm)'), t('Kaki B (mm)', 'Leg B (mm)'), t('Tebal (mm)', 'Thickness (mm)')], len: true },
    { v: 'flat', label: t('Strip / plat strip', 'Flat bar'), dims: [t('Lebar (mm)', 'Width (mm)'), null, t('Tebal (mm)', 'Thickness (mm)')], len: true },
    { v: 'round', label: t('As bulat', 'Round bar'), dims: [t('Diameter (mm)', 'Diameter (mm)'), null, null], len: true },
    { v: 'square', label: t('As kotak', 'Square bar'), dims: [t('Sisi (mm)', 'Side (mm)'), null, null], len: true },
  ]
  const s = SHAPES.find((x) => x.v === shape)!
  const m = METALS.find((x) => x.key === metal)!
  const one = pieceKg(shape, num(a), s.dims[1] ? num(b) : num(a), num(th), num(len), m.density)
  const perM = shape === 'plate' ? null : pieceKg(shape, num(a), s.dims[1] ? num(b) : num(a), num(th), 1, m.density)
  const n = Math.max(0, Math.floor(num(qty)))
  const total = one * n

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t('Bentuk', 'Shape')}>
        {SHAPES.map((x) => (
          <button key={x.v} type="button" role="radio" aria-checked={shape === x.v} onClick={() => setShape(x.v)} className={cn('rounded-lg border px-3 py-1.5 text-sm', shape === x.v ? 'bg-brand-fill text-brand-ink' : 'hover:bg-muted')}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={s.dims[0]} value={a} onChange={setA} />
        {s.dims[1] && <Field label={s.dims[1]} value={b} onChange={setB} />}
        {s.dims[2] && <Field label={s.dims[2]} value={th} onChange={setTh} />}
        {s.len && <Field label={t('Panjang batang (m)', 'Bar length (m)')} value={len} onChange={setLen} hint={t('Umumnya 6 m', 'Usually 6 m')} />}
        <Field label={t('Jumlah', 'Quantity')} value={qty} onChange={setQty} />
        <Field label={t('Harga per kg (Rp)', 'Price per kg (Rp)')} value={price} onChange={setPrice} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Bahan', 'Material')}
          <select value={metal} onChange={(e) => setMetal(e.target.value)} className={inputCls}>
            {METALS.map((x) => (
              <option key={x.key} value={x.key}>
                {lang === 'en' ? x.en : x.id}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Stats cols={4}>
        {perM !== null && <Stat label={t('Berat per meter', 'Weight per metre')} value={`${fmt(perM, 3)} kg`} />}
        <Stat label={shape === 'plate' ? t('Berat per lembar', 'Weight per sheet') : t('Berat per batang', 'Weight per bar')} value={`${fmt(one, 2)} kg`} />
        <Stat label={t('Total berat', 'Total weight')} value={`${fmt(total, 2)} kg`} />
        <Stat label={t('Perkiraan harga', 'Estimated cost')} value={rp(total * num(price))} />
      </Stats>
      <section className="space-y-1">
        <h3 className="text-sm font-semibold">{t('Patokan plat 1,2 × 2,4 m (4×8 kaki)', 'Reference: 1.2 × 2.4 m (4×8 ft) sheets')}</h3>
        <ul className="grid grid-cols-2 gap-1 text-sm tabular-nums sm:grid-cols-4">
          {[0.8, 1.2, 2, 3, 4, 6, 8, 10].map((x) => (
            <li key={x} className="flex justify-between rounded-lg bg-muted/40 px-3 py-1.5">
              <span className="text-muted-foreground">{fmt(x, 1)} mm</span>
              <b>{fmt(pieceKg('plate', 1200, 2400, x, 0, m.density), 1)} kg</b>
            </li>
          ))}
        </ul>
      </section>
      <Note>
        {t(
          `Berat = luas penampang × panjang × massa jenis (${m.density.toLocaleString('id-ID')} kg/m³). Sudut hollow dan siku dihitung tajam, jadi hasilnya bisa 1–3% di atas tabel pabrik. Besi "banci" atau tebal di bawah standar jauh lebih ringan: timbang bila membeli per kg.`,
          `Weight = cross-section × length × density (${m.density.toLocaleString('en-US')} kg/m³). Corners are taken as sharp, so results can be 1–3% above mill tables. Under-gauge stock is much lighter: weigh it if you buy by the kilo.`,
        )}
      </Note>
    </div>
  )
}
