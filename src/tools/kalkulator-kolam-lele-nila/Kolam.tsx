import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Pond planner for catfish (lele) and tilapia (nila): water volume, how many
// fry to stock at a chosen density, expected harvest from survival and size,
// feed from FCR, today's ration from biomass × feeding rate, and margin.

type Fish = 'lele' | 'nila'
interface S {
  fish: Fish
  shape: 'round' | 'rect'
  d: string
  l: string
  w: string
  depth: string
  density: string
  sr: string
  perKg: string
  fcr: string
  seedPrice: string
  feedPrice: string
  sellPrice: string
  nowG: string
  rate: string
}

const PRESET: Record<Fish, Partial<S>> = {
  lele: { density: '300', sr: '80', perKg: '8', fcr: '1.1', seedPrice: '250', sellPrice: '22000', nowG: '50', rate: '4' },
  nila: { density: '30', sr: '85', perKg: '4', fcr: '1.4', seedPrice: '300', sellPrice: '30000', nowG: '50', rate: '3' },
}
const START = (): S => ({ fish: 'lele', shape: 'round', d: '3', l: '4', w: '2', depth: '1', feedPrice: '12000', ...PRESET.lele } as S)

export default function Kolam() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-kolam-lele-nila', START)
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const area = s.shape === 'round' ? Math.PI * (num(s.d) / 2) ** 2 : num(s.l) * num(s.w)
  const vol = area * num(s.depth)
  const seed = Math.round(vol * num(s.density))
  const alive = seed * (num(s.sr) / 100)
  const harvestKg = num(s.perKg) ? alive / num(s.perKg) : 0
  const feedKg = harvestKg * num(s.fcr)
  const cost = seed * num(s.seedPrice) + feedKg * num(s.feedPrice)
  const revenue = harvestKg * num(s.sellPrice)
  const biomassNow = (alive * num(s.nowG)) / 1000
  const ration = (biomassNow * num(s.rate)) / 100

  return (
    <div className="space-y-5">
      <Segmented label={t('Ikan', 'Fish')} value={s.fish} onChange={(v) => setS({ ...s, fish: v, ...PRESET[v] })} options={[{ value: 'lele', label: t('Lele', 'Catfish') }, { value: 'nila', label: t('Nila', 'Tilapia') }]} />
      <Segmented label={t('Bentuk kolam', 'Pond shape')} value={s.shape} onChange={(v) => setS({ ...s, shape: v })} options={[{ value: 'round', label: t('Bulat (terpal/bioflok)', 'Round (tarp/biofloc)') }, { value: 'rect', label: t('Persegi', 'Rectangular') }]} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {s.shape === 'round' ? <Field label={t('Diameter (m)', 'Diameter (m)')} value={s.d} onChange={set('d')} /> : (
          <>
            <Field label={t('Panjang (m)', 'Length (m)')} value={s.l} onChange={set('l')} />
            <Field label={t('Lebar (m)', 'Width (m)')} value={s.w} onChange={set('w')} />
          </>
        )}
        <Field label={t('Tinggi air (m)', 'Water depth (m)')} value={s.depth} onChange={set('depth')} />
        <Field label={t('Padat tebar (ekor/m³)', 'Stocking (fish/m³)')} value={s.density} onChange={set('density')} hint={s.fish === 'lele' ? t('terpal 100–300, bioflok 500–1.000', 'tarp 100–300, biofloc 500–1,000') : t('kolam 10–30, intensif 50+', 'pond 10–30, intensive 50+')} />
        <Field label={t('Kelulusan hidup (%)', 'Survival (%)')} value={s.sr} onChange={set('sr')} />
        <Field label={t('Ukuran panen (ekor/kg)', 'Harvest size (fish/kg)')} value={s.perKg} onChange={set('perKg')} />
        <Field label="FCR" value={s.fcr} onChange={set('fcr')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Volume air', 'Water volume')} value={`${fmt(vol, 2)} m³`} sub={`${fmt(vol * 1000, 0)} L · ${fmt(area, 2)} m²`} />
        <Stat label={t('Benih ditebar', 'Fry to stock')} value={fmt(seed, 0)} />
        <Stat label={t('Perkiraan panen', 'Expected harvest')} value={`${fmt(harvestKg, 0)} kg`} sub={t(`${fmt(alive, 0)} ekor hidup`, `${fmt(alive, 0)} fish`)} />
        <Stat label={t('Pakan total', 'Total feed')} value={`${fmt(feedKg, 0)} kg`} sub={t(`${fmt(feedKg / 30, 1)} sak 30 kg`, `${fmt(feedKg / 30, 1)} × 30 kg bags`)} />
      </Stats>
      <p className="text-sm font-medium">{t('Biaya & hasil', 'Costs & returns')}</p>
      <div className="grid grid-cols-3 gap-3">
        <Field label={t('Harga benih/ekor', 'Fry price')} value={s.seedPrice} onChange={set('seedPrice')} />
        <Field label={t('Harga pakan/kg', 'Feed price/kg')} value={s.feedPrice} onChange={set('feedPrice')} />
        <Field label={t('Harga jual/kg', 'Sale price/kg')} value={s.sellPrice} onChange={set('sellPrice')} />
      </div>
      <Stats cols={3}>
        <Stat label={t('Benih + pakan', 'Fry + feed')} value={rp(cost)} />
        <Stat label={t('Penjualan', 'Sales')} value={rp(revenue)} />
        <Stat label={t('Selisih', 'Margin')} value={rp(revenue - cost)} tone={revenue - cost < 0 ? 'bad' : 'good'} sub={t('belum termasuk listrik, probiotik, tenaga', 'before power, probiotics, labour')} />
      </Stats>
      <div className="grid grid-cols-2 gap-3 rounded-xl border p-4 sm:grid-cols-3">
        <p className="text-sm font-medium sm:col-span-3">{t('Pakan hari ini', 'Today’s feed')}</p>
        <Field label={t('Bobot rata-rata sekarang (gram)', 'Average weight now (g)')} value={s.nowG} onChange={set('nowG')} />
        <Field label={t('Tingkat pemberian (% bobot/hari)', 'Feeding rate (% body weight/day)')} value={s.rate} onChange={set('rate')} hint={t('benih 5–10%, besar 2–3%', 'fry 5–10%, grow-out 2–3%')} />
        <Stat label={t('Pakan per hari', 'Feed per day')} value={`${fmt(ration, 2)} kg`} sub={t(`biomassa ${fmt(biomassNow, 0)} kg · bagi 2–3 kali`, `biomass ${fmt(biomassNow, 0)} kg · split 2–3 meals`)} />
      </div>
      <Note>{t('Angka bawaan adalah patokan umum budidaya rakyat. Padat tebar tinggi butuh aerasi dan pengelolaan air yang baik; sesuaikan dengan pengalaman dan kondisi kolam Anda. Kurangi pakan bila ikan tidak lahap atau air berbau.', 'Defaults are common smallholder figures. High densities need aeration and good water management; adjust to your experience and pond. Feed less if the fish don’t eat eagerly or the water smells.')}</Note>
    </div>
  )
}
