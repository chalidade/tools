import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Whiteleg shrimp (vaname) pond check from a sampling: average body weight
// (ABW) from the count per kg (size), estimated survival, biomass, FCR so
// far, growth per day, today's feed from a feeding-rate table by ABW, and a
// harvest projection at a target size.

interface S {
  area: string
  density: string
  doc: string
  size: string
  prevAbw: string
  daysSince: string
  sr: string
  feed: string
  targetSize: string
  price: string
  feedPrice: string
}

const START = (): S => ({ area: '2000', density: '100', doc: '60', size: '100', prevAbw: '7', daysSince: '7', sr: '85', feed: '1500', targetSize: '50', price: '65000', feedPrice: '17000' })

// Feeding rate (% of biomass per day) by ABW in grams; interpolated.
const RATE: [number, number][] = [[1, 10], [2, 7], [3, 6], [5, 5], [7, 4.5], [10, 3.8], [15, 3], [20, 2.5], [25, 2.2], [30, 2]]
function feedRate(abw: number) {
  if (abw <= RATE[0][0]) return RATE[0][1]
  for (let i = 1; i < RATE.length; i++) {
    const [w1, r1] = RATE[i - 1]
    const [w2, r2] = RATE[i]
    if (abw <= w2) return r1 + ((abw - w1) / (w2 - w1)) * (r2 - r1)
  }
  return RATE[RATE.length - 1][1]
}

export default function Tambak() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-tambak-udang', START)
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const seed = num(s.area) * num(s.density)
  const pop = seed * (num(s.sr) / 100)
  const abw = num(s.size) ? 1000 / num(s.size) : 0
  const biomass = (pop * abw) / 1000
  const fcr = biomass ? num(s.feed) / biomass : 0
  const adg = num(s.daysSince) ? (abw - num(s.prevAbw)) / num(s.daysSince) : 0
  const rate = feedRate(abw)
  const daily = (biomass * rate) / 100
  const targetAbw = num(s.targetSize) ? 1000 / num(s.targetSize) : 0
  const daysToTarget = adg > 0 && targetAbw > abw ? Math.ceil((targetAbw - abw) / adg) : 0
  const harvestKg = (pop * targetAbw) / 1000
  const feedMore = Math.max(0, harvestKg - biomass) * (fcr || 1.4)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Luas kolam (m²)', 'Pond area (m²)')} value={s.area} onChange={set('area')} />
        <Field label={t('Padat tebar (ekor/m²)', 'Stocking (PL/m²)')} value={s.density} onChange={set('density')} />
        <Field label={t('Umur (DOC, hari)', 'Days of culture')} value={s.doc} onChange={set('doc')} />
        <Field label={t('SR perkiraan (%)', 'Estimated survival (%)')} value={s.sr} onChange={set('sr')} />
        <Field label={t('Size sampling (ekor/kg)', 'Sample size (pcs/kg)')} value={s.size} onChange={set('size')} />
        <Field label={t('ABW sampling lalu (g)', 'Previous ABW (g)')} value={s.prevAbw} onChange={set('prevAbw')} />
        <Field label={t('Jarak sampling (hari)', 'Days between samplings')} value={s.daysSince} onChange={set('daysSince')} />
        <Field label={t('Pakan kumulatif (kg)', 'Cumulative feed (kg)')} value={s.feed} onChange={set('feed')} />
      </div>
      <Stats cols={4}>
        <Stat label="ABW" value={`${fmt(abw, 2)} g`} sub={t(`size ${fmt(num(s.size), 0)}`, `size ${fmt(num(s.size), 0)}`)} />
        <Stat label={t('Populasi', 'Population')} value={fmt(pop, 0)} sub={t(`tebar ${fmt(seed, 0)}`, `stocked ${fmt(seed, 0)}`)} />
        <Stat label={t('Biomassa', 'Biomass')} value={`${fmt(biomass, 0)} kg`} sub={num(s.area) ? `${fmt((biomass / num(s.area)) * 10, 2)} t/ha` : undefined} />
        <Stat label="FCR" value={fmt(fcr, 2)} />
        <Stat label="ADG" value={`${fmt(adg, 2)} g/${t('hari', 'day')}`} tone={adg < 0.15 ? 'bad' : 'good'} />
        <Stat label={t('Feeding rate', 'Feeding rate')} value={`${fmt(rate, 1)}%`} />
        <Stat label={t('Pakan per hari', 'Feed per day')} value={`${fmt(daily, 1)} kg`} sub={t('bagi 4–5 kali', 'split 4–5 meals')} />
      </Stats>
      <p className="text-sm font-medium">{t('Proyeksi panen', 'Harvest projection')}</p>
      <div className="grid grid-cols-3 gap-3">
        <Field label={t('Target size (ekor/kg)', 'Target size (pcs/kg)')} value={s.targetSize} onChange={set('targetSize')} />
        <Field label={t('Harga per kg di size itu', 'Price per kg at that size')} value={s.price} onChange={set('price')} />
        <Field label={t('Harga pakan/kg', 'Feed price/kg')} value={s.feedPrice} onChange={set('feedPrice')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Perkiraan sampai target', 'Days to target')} value={daysToTarget ? t(`${daysToTarget} hari`, `${daysToTarget} days`) : '—'} sub={daysToTarget ? `DOC ${num(s.doc) + daysToTarget}` : undefined} />
        <Stat label={t('Panen', 'Harvest')} value={`${fmt(harvestKg, 0)} kg`} />
        <Stat label={t('Nilai panen', 'Harvest value')} value={rp(harvestKg * num(s.price))} />
        <Stat label={t('Pakan tambahan', 'More feed')} value={`${fmt(feedMore, 0)} kg`} sub={rp(feedMore * num(s.feedPrice))} />
      </Stats>
      <Note>{t('ABW = 1000 ÷ size. Biomassa = populasi × ABW. SR sebenarnya baru pasti saat panen; perkirakan dari anco dan sampling jala. Tabel feeding rate adalah patokan umum vaname, sesuaikan dengan nafsu makan di anco, cuaca dan kualitas air.', 'ABW = 1000 ÷ size. Biomass = population × ABW. True survival is only known at harvest; estimate from feeding trays and cast-net samples. The feeding-rate table is a general vannamei guide; adjust to tray checks, weather and water quality.')}</Note>
    </div>
  )
}
