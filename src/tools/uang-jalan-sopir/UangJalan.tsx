import { Plus, Printer, Trash2 } from 'lucide-react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { escapeHtml, htmlTable, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Trip money for truck drivers: diesel for the distance, tolls, meals and
// lodging per day, levies (retribusi, weighbridge, parking), loading crew,
// and any other line, per trip and for several trips, less any advance.

interface Extra {
  id: string
  label: string
  amount: string
}
interface Trip {
  date: string
  driver: string
  plate: string
  from: string
  to: string
  km: string
  roundTrip: boolean
  kmpl: string
  diesel: string
  toll: string
  days: string
  meal: string
  lodging: string
  levy: string
  crew: string
  trips: string
  advance: string
  extras: Extra[]
}

const START = (): Trip => ({ date: todayIso(), driver: '', plate: '', from: 'Jakarta', to: 'Surabaya', km: '780', roundTrip: true, kmpl: '4', diesel: '6800', toll: '900000', days: '3', meal: '100000', lodging: '0', levy: '100000', crew: '200000', trips: '1', advance: '0', extras: [] })

export default function UangJalan() {
  const t = useT()
  const [d, setD] = useSaved<Trip>('uang-jalan-sopir', START)
  const set = (k: keyof Trip) => (v: string) => setD({ ...d, [k]: v })

  const dist = num(d.km) * (d.roundTrip ? 2 : 1)
  const litres = num(d.kmpl) ? dist / num(d.kmpl) : 0
  const lines: [string, number][] = [
    [t(`Solar ${fmt(litres, 1)} L × ${rp(num(d.diesel))}`, `Diesel ${fmt(litres, 1)} l × ${rp(num(d.diesel))}`), litres * num(d.diesel)],
    [t('Tol', 'Tolls'), num(d.toll)],
    [t(`Makan ${fmt(num(d.days), 1)} hari × ${rp(num(d.meal))}`, `Meals ${fmt(num(d.days), 1)} days × ${rp(num(d.meal))}`), num(d.days) * num(d.meal)],
    [t('Penginapan / uang inap', 'Lodging'), num(d.lodging) * Math.max(0, Math.ceil(num(d.days)) - 1)],
    [t('Retribusi, timbangan, parkir', 'Levies, weighbridge, parking'), num(d.levy)],
    [t('Kuli muat / bongkar', 'Loading crew'), num(d.crew)],
    ...d.extras.filter((e) => num(e.amount)).map((e) => [e.label || t('Lainnya', 'Other'), num(e.amount)] as [string, number]),
  ]
  const perTrip = lines.reduce((a, [, v]) => a + v, 0)
  const trips = Math.max(1, num(d.trips))
  const total = perTrip * trips
  const due = total - num(d.advance)

  const updExtra = (id: string, p: Partial<Extra>) => setD({ ...d, extras: d.extras.map((e) => (e.id === id ? { ...e, ...p } : e)) })
  const route = `${d.from || '?'} → ${d.to || '?'}${d.roundTrip ? ` → ${d.from || '?'}` : ''}`
  const text = [
    t(`Uang jalan ${d.date}`, `Trip money ${d.date}`),
    [d.driver, d.plate].filter(Boolean).join(' · '),
    `${route} (${fmt(dist, 0)} km)`,
    ...lines.filter(([, v]) => v).map(([k, v]) => `- ${k}: ${rp(v)}`),
    t(`Per rit: ${rp(perTrip)}`, `Per trip: ${rp(perTrip)}`),
    trips > 1 ? t(`${trips} rit: ${rp(total)}`, `${trips} trips: ${rp(total)}`) : '',
    num(d.advance) ? t(`Panjar: −${rp(num(d.advance))}`, `Advance: −${rp(num(d.advance))}`) : '',
    num(d.advance) ? t(`Sisa dibayar: ${rp(due)}`, `Balance: ${rp(due)}`) : '',
  ].filter(Boolean).join('\n')

  const print = () =>
    printHtml(
      t('Slip uang jalan', 'Trip money slip'),
      `<h1>${t('Slip Uang Jalan', 'Trip Money Slip')}</h1><p>${escapeHtml(d.date)} · ${escapeHtml([d.driver, d.plate].filter(Boolean).join(' · '))}</p><p>${escapeHtml(route)} · ${fmt(dist, 0)} km</p>` +
        htmlTable([t('Rincian', 'Item'), t('Jumlah', 'Amount')], lines.filter(([, v]) => v).map(([k, v]) => [k, v]), [1], [t('Per rit', 'Per trip'), perTrip]) +
        htmlTable([t('Ringkasan', 'Summary'), ''], [[t(`${trips} rit`, `${trips} trip(s)`), total], [t('Panjar', 'Advance'), -num(d.advance)], [t('Sisa dibayar', 'Balance'), due]], [1]) +
        `<table style="margin-top:40px"><tr><td>${t('Sopir', 'Driver')}<br><br><br>(${escapeHtml(d.driver || '..................')})</td><td>${t('Admin / pemilik', 'Admin / owner')}<br><br><br>(..................)</td></tr></table>`,
    )

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal', 'Date')}<input type="date" className={inputCls} value={d.date} onChange={(e) => setD({ ...d, date: e.target.value })} /></label>
        <Field label={t('Sopir', 'Driver')} numeric={false} value={d.driver} onChange={set('driver')} />
        <Field label={t('No. polisi', 'Plate')} numeric={false} value={d.plate} onChange={set('plate')} />
        <Field label={t('Jumlah rit', 'Trips')} value={d.trips} onChange={set('trips')} />
        <Field label={t('Dari', 'From')} numeric={false} value={d.from} onChange={set('from')} />
        <Field label={t('Tujuan', 'To')} numeric={false} value={d.to} onChange={set('to')} />
        <Field label={t('Jarak sekali jalan (km)', 'One-way distance (km)')} value={d.km} onChange={set('km')} />
        <label className="flex items-center gap-2 pt-5 text-sm"><input type="checkbox" checked={d.roundTrip} onChange={(e) => setD({ ...d, roundTrip: e.target.checked })} />{t('Pulang-pergi', 'Round trip')}</label>
        <Field label={t('Konsumsi (km/liter)', 'Economy (km/l)')} value={d.kmpl} onChange={set('kmpl')} />
        <Field label={t('Harga solar / liter', 'Diesel per litre')} value={d.diesel} onChange={set('diesel')} />
        <Field label={t('Tol per rit', 'Tolls per trip')} value={d.toll} onChange={set('toll')} />
        <Field label={t('Lama perjalanan (hari)', 'Trip length (days)')} value={d.days} onChange={set('days')} />
        <Field label={t('Uang makan per hari', 'Meals per day')} value={d.meal} onChange={set('meal')} />
        <Field label={t('Inap per malam', 'Lodging per night')} value={d.lodging} onChange={set('lodging')} />
        <Field label={t('Retribusi, timbangan, parkir', 'Levies & parking')} value={d.levy} onChange={set('levy')} />
        <Field label={t('Kuli muat/bongkar', 'Loading crew')} value={d.crew} onChange={set('crew')} />
      </div>

      <div className="space-y-2">
        {d.extras.map((e) => (
          <div key={e.id} className="flex gap-2">
            <input className={inputCls} placeholder={t('Biaya lain (pengawalan, cuci, ban…)', 'Other cost (escort, wash, tyre…)')} value={e.label} onChange={(x) => updExtra(e.id, { label: x.target.value })} />
            <input className={`${inputCls} w-40`} inputMode="decimal" placeholder="Rp" value={e.amount} onChange={(x) => updExtra(e.id, { amount: x.target.value })} />
            <button type="button" onClick={() => setD({ ...d, extras: d.extras.filter((y) => y.id !== e.id) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setD({ ...d, extras: [...d.extras, { id: rowId(), label: '', amount: '' }] })} className="inline-flex items-center gap-1 text-sm text-brand-2"><Plus className="size-4" />{t('Biaya lain', 'Other cost')}</button>
      </div>

      <Stats cols={3}>
        <Stat label={t('Uang jalan per rit', 'Per trip')} value={rp(perTrip)} sub={dist ? t(`${rp(perTrip / dist)}/km`, `${rp(perTrip / dist)}/km`) : undefined} />
        <Stat label={t(`Total ${trips} rit`, `Total, ${trips} trip(s)`)} value={rp(total)} />
        <Stat label={t('Sisa setelah panjar', 'After advance')} value={rp(due)} tone={due < 0 ? 'bad' : undefined} />
      </Stats>
      <Field label={t('Panjar / kasbon sudah diberikan', 'Advance already given')} value={d.advance} onChange={set('advance')} className="max-w-xs" />

      <ul className="divide-y rounded-xl border text-sm">
        {lines.filter(([, v]) => v).map(([k, v]) => <li key={k} className="flex justify-between p-2"><span>{k}</span><span className="tabular-nums">{rp(v)}</span></li>)}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak slip', 'Print slip')}</button>
        <CopyButton text={text} label={t('Salin untuk WA', 'Copy for WhatsApp')} variant="outline" />
      </div>
      <Note>{t('Penginapan dihitung per malam (lama hari dikurangi satu). Isi tarif tol dari aplikasi tol atau rute biasa; konsumsi solar truk umumnya 3–6 km/liter tergantung muatan.', 'Lodging is per night (days minus one). Take tolls from a toll app or your usual route; trucks typically do 3–6 km/l depending on load.')}</Note>
    </div>
  )
}
