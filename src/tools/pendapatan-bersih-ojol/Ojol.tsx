import { useState } from 'react'
import { Save, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Net earnings for ride-hailing drivers: what the app pays (either the
// fares minus the app's cut, or the payout already net of it), plus bonus
// and tips, minus fuel, food, parking, data and the wear on the vehicle.

interface Inputs {
  mode: 'gross' | 'net'
  fares: string
  cut: string
  bonus: string
  tips: string
  orders: string
  hours: string
  km: string
  kmpl: string
  fuel: string
  food: string
  parking: string
  data: string
  wear: string
}
interface LogRow {
  id: string
  date: string
  net: number
  hours: number
  orders: number
}

const START: Inputs = { mode: 'gross', fares: '350000', cut: '20', bonus: '40000', tips: '10000', orders: '18', hours: '10', km: '120', kmpl: '40', fuel: '10000', food: '30000', parking: '5000', data: '5000', wear: '150' }

function earnings(i: Inputs) {
  const fares = num(i.fares)
  const cutRp = i.mode === 'gross' ? (fares * num(i.cut)) / 100 : 0
  const income = fares - cutRp + num(i.bonus) + num(i.tips)
  const km = num(i.km)
  const fuelRp = num(i.kmpl) ? (km / num(i.kmpl)) * num(i.fuel) : 0
  const wearRp = km * num(i.wear)
  const costs = fuelRp + num(i.food) + num(i.parking) + num(i.data) + wearRp
  const net = income - costs
  return { cutRp, income, fuelRp, wearRp, costs, net }
}

export default function Ojol() {
  const t = useT()
  const [i, setI] = useSaved<Inputs>('pendapatan-bersih-ojol', () => START)
  const [log, setLog] = useSaved<LogRow[]>('pendapatan-bersih-ojol-log', () => [])
  const [date, setDate] = useState(todayIso())
  const set = (k: keyof Inputs) => (v: string) => setI({ ...i, [k]: v })
  const r = earnings(i)
  const hours = num(i.hours)
  const orders = num(i.orders)
  const km = num(i.km)

  const save = () => setLog([{ id: rowId(), date, net: r.net, hours, orders }, ...log.filter((x) => x.date !== date)].sort((a, b) => b.date.localeCompare(a.date)))
  const week = log.slice(0, 7)
  const wNet = week.reduce((a, x) => a + x.net, 0)
  const wHours = week.reduce((a, x) => a + x.hours, 0)

  return (
    <div className="space-y-5">
      <Segmented label={t('Angka dari aplikasi', 'Figure from the app')} value={i.mode} onChange={(v) => setI({ ...i, mode: v })} options={[{ value: 'gross', label: t('Total tarif (sebelum potongan)', 'Total fares (before cut)') }, { value: 'net', label: t('Pendapatan diterima (sudah dipotong)', 'Payout (after cut)') }]} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={i.mode === 'gross' ? t('Total tarif (Rp)', 'Total fares (Rp)') : t('Pendapatan diterima (Rp)', 'Payout (Rp)')} value={i.fares} onChange={set('fares')} />
        {i.mode === 'gross' && <Field label={t('Potongan aplikasi (%)', 'App commission (%)')} value={i.cut} onChange={set('cut')} />}
        <Field label={t('Bonus / insentif (Rp)', 'Bonus / incentives (Rp)')} value={i.bonus} onChange={set('bonus')} />
        <Field label={t('Tip (Rp)', 'Tips (Rp)')} value={i.tips} onChange={set('tips')} />
        <Field label={t('Jumlah order', 'Orders')} value={i.orders} onChange={set('orders')} />
        <Field label={t('Jam online', 'Hours online')} value={i.hours} onChange={set('hours')} />
        <Field label={t('Jarak tempuh (km)', 'Distance (km)')} value={i.km} onChange={set('km')} />
      </div>
      <p className="text-sm font-medium">{t('Biaya hari ini', 'Today’s costs')}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Irit kendaraan (km/liter)', 'Fuel economy (km/l)')} value={i.kmpl} onChange={set('kmpl')} />
        <Field label={t('Harga BBM per liter', 'Fuel price per litre')} value={i.fuel} onChange={set('fuel')} />
        <Field label={t('Makan & minum', 'Food & drinks')} value={i.food} onChange={set('food')} />
        <Field label={t('Parkir', 'Parking')} value={i.parking} onChange={set('parking')} />
        <Field label={t('Kuota / pulsa', 'Mobile data')} value={i.data} onChange={set('data')} />
        <Field label={t('Servis & penyusutan per km', 'Wear & service per km')} value={i.wear} onChange={set('wear')} hint={t('oli, ban, servis, cicilan dibagi km', 'oil, tyres, service, loan per km')} />
      </div>

      <Stats cols={4}>
        <Stat label={t('Pendapatan bersih', 'Net earnings')} value={rp(r.net)} tone={r.net < 0 ? 'bad' : 'good'} />
        <Stat label={t('Per jam', 'Per hour')} value={hours ? rp(r.net / hours) : '—'} />
        <Stat label={t('Per order', 'Per order')} value={orders ? rp(r.net / orders) : '—'} />
        <Stat label={t('Per km', 'Per km')} value={km ? rp(r.net / km) : '—'} />
      </Stats>
      <div className="rounded-xl border p-4 text-sm">
        <div className="flex justify-between"><span>{t('Pemasukan (setelah potongan + bonus + tip)', 'Income (after cut + bonus + tips)')}</span><b className="tabular-nums">{rp(r.income)}</b></div>
        {i.mode === 'gross' && <div className="flex justify-between text-muted-foreground"><span>{t('Potongan aplikasi', 'App commission')}</span><span className="tabular-nums">−{rp(r.cutRp)}</span></div>}
        <div className="flex justify-between text-muted-foreground"><span>{t(`BBM (${fmt(num(i.kmpl) ? km / num(i.kmpl) : 0, 1)} liter)`, `Fuel (${fmt(num(i.kmpl) ? km / num(i.kmpl) : 0, 1)} l)`)}</span><span className="tabular-nums">−{rp(r.fuelRp)}</span></div>
        <div className="flex justify-between text-muted-foreground"><span>{t('Makan, parkir, kuota', 'Food, parking, data')}</span><span className="tabular-nums">−{rp(num(i.food) + num(i.parking) + num(i.data))}</span></div>
        <div className="flex justify-between text-muted-foreground"><span>{t('Servis & penyusutan', 'Wear & service')}</span><span className="tabular-nums">−{rp(r.wearRp)}</span></div>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal', 'Date')}<input type="date" className="block rounded-xl border bg-background px-3 py-2 text-base text-foreground" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <button type="button" onClick={save} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Save className="size-4" />{t('Simpan ke catatan harian', 'Save to daily log')}</button>
      </div>
      {log.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">{t(`7 hari tercatat terakhir: ${rp(wNet)}`, `Last 7 logged days: ${rp(wNet)}`)}{wHours ? t(` · ${rp(wNet / wHours)}/jam`, ` · ${rp(wNet / wHours)}/h`) : ''}</p>
          <ul className="divide-y rounded-xl border text-sm">
            {log.slice(0, 30).map((x) => (
              <li key={x.id} className="flex items-center gap-3 p-2">
                <span className="flex-1">{new Date(`${x.date}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                <span className="text-muted-foreground">{x.orders} order · {fmt(x.hours, 1)} {t('jam', 'h')}</span>
                <b className={`w-28 text-right tabular-nums ${x.net < 0 ? 'text-red-500' : ''}`}>{rp(x.net)}</b>
                <button type="button" onClick={() => setLog(log.filter((y) => y.id !== x.id))} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Note>{t('Potongan aplikasi ojol yang diatur Kemenhub paling banyak 20% (15% + 5% penunjang); cek angka di rincian aplikasi Anda. Penyusutan per km membuat biaya motor yang tidak terasa harian ikut terhitung.', 'Indonesia caps ride-hailing commission at 20% (15% + 5% support); check your app’s breakdown. Wear per km counts the vehicle costs you don’t pay daily.')}</Note>
    </div>
  )
}
