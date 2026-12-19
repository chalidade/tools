import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Broiler performance: livability, average weight, FCR and the European
// Production Index used in Indonesian partnership contracts:
//   IP = (daya hidup % × bobot rata-rata kg) ÷ (FCR × umur hari) × 100

interface S {
  doc: string
  dead: string
  weightKg: string
  feedKg: string
  age: string
  docPrice: string
  feedPrice: string
  other: string
  sellPrice: string
}

const START = (): S => ({ doc: '5000', dead: '200', weightKg: '9600', feedKg: '14400', age: '33', docPrice: '7000', feedPrice: '8500', other: '5000000', sellPrice: '20000' })

const ipGrade = (ip: number): [string, string] =>
  ip > 400 ? ['Istimewa', 'Excellent'] : ip > 350 ? ['Sangat baik', 'Very good'] : ip > 325 ? ['Baik', 'Good'] : ip >= 300 ? ['Cukup', 'Fair'] : ['Kurang', 'Poor']

export default function Broiler() {
  const t = useT()
  const [s, setS] = useSaved<S>('fcr-dan-ip-broiler', START)
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const doc = num(s.doc)
  const alive = Math.max(0, doc - num(s.dead))
  const live = doc ? (alive / doc) * 100 : 0
  const total = num(s.weightKg)
  const avg = alive ? total / alive : 0
  const fcr = total ? num(s.feedKg) / total : 0
  const age = num(s.age)
  const ip = fcr && age ? ((live * avg) / (fcr * age)) * 100 : 0
  const grade = ipGrade(ip)
  const cost = doc * num(s.docPrice) + num(s.feedKg) * num(s.feedPrice) + num(s.other)
  const revenue = total * num(s.sellPrice)
  const profit = revenue - cost

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Field label={t('DOC masuk (ekor)', 'Chicks placed')} value={s.doc} onChange={set('doc')} />
        <Field label={t('Mati + afkir (ekor)', 'Dead + culled')} value={s.dead} onChange={set('dead')} />
        <Field label={t('Total bobot panen (kg)', 'Total harvest weight (kg)')} value={s.weightKg} onChange={set('weightKg')} />
        <Field label={t('Total pakan (kg)', 'Total feed (kg)')} value={s.feedKg} onChange={set('feedKg')} />
        <Field label={t('Umur panen (hari)', 'Age at harvest (days)')} value={s.age} onChange={set('age')} hint={t('rata-rata umur bila panen bertahap', 'mean age if harvested in stages')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Daya hidup', 'Livability')} value={`${fmt(live, 1)}%`} sub={t(`deplesi ${fmt(100 - live, 1)}%`, `depletion ${fmt(100 - live, 1)}%`)} />
        <Stat label={t('Bobot rata-rata', 'Average weight')} value={`${fmt(avg, 2)} kg`} />
        <Stat label="FCR" value={fmt(fcr, 3)} />
        <Stat label={t('Indeks performa (IP)', 'Performance index (EPI)')} value={fmt(ip, 0)} sub={t(grade[0], grade[1])} tone={ip >= 300 ? 'good' : 'bad'} />
      </Stats>
      <p className="text-sm font-medium">{t('Hitungan rugi laba (opsional)', 'Profit and loss (optional)')}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Harga DOC/ekor', 'Chick price')} value={s.docPrice} onChange={set('docPrice')} />
        <Field label={t('Harga pakan/kg', 'Feed price/kg')} value={s.feedPrice} onChange={set('feedPrice')} />
        <Field label={t('OVK, listrik, sekam, tenaga', 'Vaccines, power, litter, labour')} value={s.other} onChange={set('other')} />
        <Field label={t('Harga jual/kg hidup', 'Sale price/kg live')} value={s.sellPrice} onChange={set('sellPrice')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Biaya', 'Cost')} value={rp(cost)} />
        <Stat label={t('Penjualan', 'Sales')} value={rp(revenue)} />
        <Stat label={t('Laba', 'Profit')} value={rp(profit)} tone={profit < 0 ? 'bad' : 'good'} />
        <Stat label={t('Laba per ekor', 'Per bird')} value={alive ? rp(profit / alive) : '—'} sub={total ? t(`HPP ${rp(cost / total)}/kg`, `cost ${rp(cost / total)}/kg`) : undefined} />
      </Stats>
      <Note>{t('FCR = pakan ÷ total bobot panen. IP = (daya hidup % × bobot rata-rata kg) ÷ (FCR × umur) × 100. Patokan umum IP: < 300 kurang, 300–325 cukup, 326–350 baik, 351–400 sangat baik, > 400 istimewa.', 'FCR = feed ÷ total harvest weight. EPI = (livability % × average kg) ÷ (FCR × age) × 100. Rough grades: < 300 poor, 300–325 fair, 326–350 good, 351–400 very good, > 400 excellent.')}</Note>
    </div>
  )
}
