import { Field, Note, Stat, Stats, dec, fmt, num, rp } from '@/components/tool/Form'
import { useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'

// Wood finishing materials: surface area (typed, or from a cabinet's size
// counting both faces) and a finishing system — each system a list of
// coats with coverage per litre per coat and thinner ratio → litres and
// cans per coat, thinner, sandpaper and cost.

interface Coat { id: string; en: string; m2: number; coats: number; thin: number; price: number }
const SYSTEMS: Record<string, { name: [string, string]; coats: Coat[] }> = {
  melamin: { name: ['Melamin (natural, transparan)', 'Melamine lacquer (clear)'], coats: [
    { id: 'Wood filler / dempul', en: 'Wood filler', m2: 12, coats: 1, thin: 0, price: 65000 },
    { id: 'Sanding sealer', en: 'Sanding sealer', m2: 8, coats: 2, thin: 1, price: 85000 },
    { id: 'Top coat clear (gloss/dof)', en: 'Clear top coat (gloss/matt)', m2: 8, coats: 2, thin: 1, price: 95000 } ] },
  nc: { name: ['NC / duco (warna solid)', 'NC / duco (solid colour)'], coats: [
    { id: 'Dempul', en: 'Putty', m2: 10, coats: 1, thin: 0, price: 55000 },
    { id: 'Primer surfacer', en: 'Primer surfacer', m2: 8, coats: 2, thin: 1, price: 75000 },
    { id: 'Cat warna duco', en: 'Duco colour', m2: 8, coats: 2, thin: 1.2, price: 110000 },
    { id: 'Clear coat', en: 'Clear coat', m2: 8, coats: 1, thin: 1, price: 95000 } ] },
  plitur: { name: ['Plitur / politur (shellac)', 'French polish (shellac)'], coats: [
    { id: 'Plitur', en: 'Shellac polish', m2: 10, coats: 4, thin: 0.5, price: 70000 } ] },
  pu: { name: ['Polyurethane (PU) clear', 'Polyurethane (PU) clear'], coats: [
    { id: 'PU sanding sealer', en: 'PU sanding sealer', m2: 9, coats: 2, thin: 0.5, price: 150000 },
    { id: 'PU top coat + hardener', en: 'PU top coat + hardener', m2: 9, coats: 2, thin: 0.3, price: 190000 } ] },
  waterbase: { name: ['Water-based (rendah bau)', 'Water-based (low odour)'], coats: [
    { id: 'Water-based sealer', en: 'Water-based sealer', m2: 10, coats: 2, thin: 0.1, price: 140000 },
    { id: 'Water-based top coat', en: 'Water-based top coat', m2: 10, coats: 2, thin: 0.1, price: 160000 } ] },
  cat: { name: ['Cat kayu & besi (solvent)', 'Wood & metal enamel (solvent)'], coats: [
    { id: 'Meni / dasar kayu', en: 'Wood primer', m2: 10, coats: 1, thin: 0.1, price: 60000 },
    { id: 'Cat kayu', en: 'Enamel', m2: 12, coats: 2, thin: 0.1, price: 80000 } ] },
}

interface S { mode: 'luas' | 'ukuran'; area: string; w: string; h: string; d: string; sys: string; can: string; thinPrice: string; loss: string }

export default function Finishing() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('kalkulator-finishing-kayu', () => ({ mode: 'ukuran', area: '10', w: '120', h: '200', d: '55', sys: 'melamin', can: '1', thinPrice: '45000', loss: '20' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  // A cabinet's outside plus doors' inside faces ≈ 2 × outside box area (without the back).
  const box = (2 * (dec(s.w) * dec(s.h)) + 2 * (dec(s.h) * dec(s.d)) + 2 * (dec(s.w) * dec(s.d))) / 10000
  const area = s.mode === 'luas' ? dec(s.area) : box * 1.5
  const loss = 1 + dec(s.loss) / 100
  const sys = SYSTEMS[s.sys]
  const rows = sys.coats.map((c) => {
    const L = (area * c.coats * loss) / c.m2
    const cans = Math.ceil(L / (dec(s.can) || 1))
    return { c, L, cans, thin: L * c.thin, cost: cans * c.price }
  })
  const thinner = rows.reduce((a, r) => a + r.thin, 0)
  const thinCans = Math.ceil(thinner)
  const sand = Math.ceil(area / 1.5) * (sys.coats.length + 1)
  const total = rows.reduce((a, r) => a + r.cost, 0) + thinCans * num(s.thinPrice)

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-sm"><span>{t('Sistem finishing', 'Finishing system')}</span>
          <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.sys} onChange={(e) => setS({ ...s, sys: e.target.value })}>
            {Object.entries(SYSTEMS).map(([k, v]) => <option key={k} value={k}>{en ? v.name[1] : v.name[0]}</option>)}
          </select>
        </label>
        <label className="block space-y-1 text-sm"><span>{t('Hitung luas dari', 'Area from')}</span>
          <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.mode} onChange={(e) => setS({ ...s, mode: e.target.value as S['mode'] })}>
            <option value="ukuran">{t('Ukuran lemari/meja (L × T × D)', 'Cabinet/table size (W × H × D)')}</option><option value="luas">{t('Luas permukaan langsung (m²)', 'Surface area (m²)')}</option>
          </select>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {s.mode === 'luas' ? <Field label={t('Luas permukaan (m²)', 'Surface area (m²)')} value={s.area} onChange={set('area')} /> : <>
          <Field label={t('Lebar (cm)', 'Width (cm)')} value={s.w} onChange={set('w')} />
          <Field label={t('Tinggi (cm)', 'Height (cm)')} value={s.h} onChange={set('h')} />
          <Field label={t('Dalam (cm)', 'Depth (cm)')} value={s.d} onChange={set('d')} />
        </>}
        <Field label={t('Isi kaleng (liter)', 'Can size (litres)')} value={s.can} onChange={set('can')} />
        <Field label={t('Susut semprot/kuas (%)', 'Spray/brush loss (%)')} value={s.loss} onChange={set('loss')} hint={t('spray gun 20–40%', 'spray gun 20–40%')} />
        <Field label={t('Harga thinner per liter', 'Thinner per litre')} value={s.thinPrice} onChange={set('thinPrice')} />
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm tabular-nums">
          <thead className="bg-muted/50 text-left text-xs"><tr><th className="px-2 py-1.5">{t('Lapisan', 'Coat')}</th><th className="text-right">{t('Lapis', 'Coats')}</th><th className="text-right">m²/L</th><th className="text-right">{t('Liter', 'Litres')}</th><th className="text-right">{t('Kaleng', 'Cans')}</th><th className="px-2 text-right">{t('Biaya', 'Cost')}</th></tr></thead>
          <tbody className="divide-y">{rows.map((r) => <tr key={r.c.id}><td className="px-2 py-1">{en ? r.c.en : r.c.id}</td><td className="text-right">{r.c.coats}</td><td className="text-right">{r.c.m2}</td><td className="text-right">{fmt(r.L, 2)}</td><td className="text-right">{r.cans}</td><td className="px-2 text-right">{rp(r.cost)}</td></tr>)}</tbody>
        </table>
      </div>
      <Stats cols={4}>
        <Stat label={t('Luas dihitung', 'Area')} value={`${fmt(area, 2)} m²`} sub={s.mode === 'ukuran' ? t('luar + dalam pintu, tanpa belakang', 'outside + door insides, no back') : undefined} />
        <Stat label="Thinner" value={`${fmt(thinner, 1)} L`} sub={t(`${thinCans} liter dibeli`, `${thinCans} L to buy`)} />
        <Stat label={t('Amplas', 'Sandpaper')} value={t(`±${sand} lembar`, `≈ ${sand} sheets`)} sub="#180, #240, #400" />
        <Stat label={t('Biaya bahan', 'Material cost')} value={rp(total)} tone="good" />
      </Stats>
      <Note>{t('Daya sebar per liter per lapis adalah angka umum; kayu berpori besar (jati, mahoni) menyerap lebih banyak di lapis pertama. Ikuti perbandingan thinner di kaleng masing-masing merek. Harga hanya contoh.', 'Coverage per litre per coat is a typical figure; open-grain wood (teak, mahogany) soaks up more on the first coat. Follow each brand’s thinner ratio on the can. Prices are examples only.')}</Note>
    </div>
  )
}
