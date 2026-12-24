import { useState } from 'react'
import { Note, inputCls } from '@/components/tool/Form'
import { todayIso } from '@/lib/ledger'
import { locale, useLang, useT } from '@/lib/i18n'
import { DEFAULT_SPOT, LocationPicker, type Spot } from '../jadwal-sholat/Location'
import { clock, sunDay } from '../jadwal-sholat/prayer'

// Golden and blue hour for a place and date: the sun between 6° above and 4°
// below the horizon gives warm, soft light; 4° to 6° below gives the deep blue
// sky. Sunrise/sunset times and directions, a day timeline, and the next
// seven days. Computed on the device from the sun's position.

const GOLD = 6
const BLUE_TOP = -4
const BLUE_LOW = -6
const HORIZON = -0.833

const compass = (az: number | null, en: boolean) => {
  if (az === null) return '—'
  const id = ['utara', 'timur laut', 'timur', 'tenggara', 'selatan', 'barat daya', 'barat', 'barat laut']
  const e = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return `${Math.round(az)}° ${(en ? e : id)[Math.round(az / 45) % 8]}`
}

function day(iso: string, s: Spot) {
  const [y, m, d] = iso.split('-').map(Number)
  const sd = sunDay(y, m, d, s)
  const g = sd.cross(GOLD)
  const b = sd.cross(BLUE_TOP)
  const bl = sd.cross(BLUE_LOW)
  const h = sd.cross(HORIZON)
  return {
    blueAm: [bl.rise, b.rise] as const,
    goldAm: [b.rise, g.rise] as const,
    rise: h.rise,
    noon: sd.noon,
    goldPm: [g.set, b.set] as const,
    set: h.set,
    bluePm: [b.set, bl.set] as const,
    riseAz: sd.riseAz,
    setAz: sd.setAz,
  }
}

export default function GoldenHour() {
  const t = useT()
  const en = useLang() === 'en'
  const [spot, setSpot] = useState<Spot>(DEFAULT_SPOT)
  const [date, setDate] = useState(todayIso())
  const x = day(date, spot)
  const span = (r: readonly [number | null, number | null]) => (r[0] === null || r[1] === null ? '—' : `${clock(r[0])}–${clock(r[1])}`)
  const tz = spot.tz === 7 ? 'WIB' : spot.tz === 8 ? 'WITA' : spot.tz === 9 ? 'WIT' : `UTC${spot.tz >= 0 ? '+' : ''}${spot.tz}`

  // Timeline from 04:00 to 20:00 local.
  const A = 4 * 60
  const B = 20 * 60
  const pct = (v: number | null) => (v === null ? 0 : Math.max(0, Math.min(100, ((v - A) / (B - A)) * 100)))
  const band = (r: readonly [number | null, number | null], cls: string, key: string) =>
    r[0] !== null && r[1] !== null ? <div key={key} className={`absolute inset-y-0 ${cls}`} style={{ left: `${pct(r[0])}%`, width: `${pct(r[1]) - pct(r[0])}%` }} /> : null

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(`${date}T12:00:00`)
    d.setDate(d.getDate() + i + 1)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    return { iso, d: day(iso, spot) }
  })
  const fmtD = (iso: string, long = false) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), long ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short' })

  const cards: [string, string, string][] = [
    [t('Blue hour pagi', 'Morning blue hour'), span(x.blueAm), 'bg-sky-600/15 border-sky-600/30'],
    [t('Golden hour pagi', 'Morning golden hour'), span(x.goldAm), 'bg-amber-500/15 border-amber-500/30'],
    [t('Golden hour sore', 'Evening golden hour'), span(x.goldPm), 'bg-amber-500/15 border-amber-500/30'],
    [t('Blue hour sore', 'Evening blue hour'), span(x.bluePm), 'bg-sky-600/15 border-sky-600/30'],
  ]

  return (
    <div className="space-y-5">
      <LocationPicker spot={spot} onChange={setSpot} />
      <label className="block max-w-xs space-y-1 text-xs font-medium text-muted-foreground">
        {t('Tanggal', 'Date')}
        <input type="date" className={inputCls} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
      </label>
      <p className="text-sm text-muted-foreground">{spot.name} · {fmtD(date, true)} · {tz}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {cards.map(([label, v, cls]) => (
          <div key={label} className={`rounded-xl border p-3 ${cls}`}>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-xl font-semibold tabular-nums">{v}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 text-sm">
        <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">{t('Matahari terbit', 'Sunrise')}</p><p className="text-lg font-semibold tabular-nums">{clock(x.rise)}</p><p className="text-xs text-muted-foreground">{t('arah', 'direction')} {compass(x.riseAz, en)}</p></div>
        <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">{t('Tengah hari (cahaya keras)', 'Solar noon (harsh light)')}</p><p className="text-lg font-semibold tabular-nums">{clock(x.noon)}</p></div>
        <div className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">{t('Matahari terbenam', 'Sunset')}</p><p className="text-lg font-semibold tabular-nums">{clock(x.set)}</p><p className="text-xs text-muted-foreground">{t('arah', 'direction')} {compass(x.setAz, en)}</p></div>
      </div>
      <div>
        <div className="relative h-8 overflow-hidden rounded-lg border bg-muted/40" role="img" aria-label={t('Garis waktu cahaya 04.00–20.00', 'Light timeline 04:00–20:00')}>
          {x.rise !== null && x.set !== null && <div className="absolute inset-y-0 bg-yellow-200/20" style={{ left: `${pct(x.rise)}%`, width: `${pct(x.set) - pct(x.rise)}%` }} />}
          {band(x.blueAm, 'bg-sky-600/60', 'b1')}
          {band(x.goldAm, 'bg-amber-500/70', 'g1')}
          {band(x.goldPm, 'bg-amber-500/70', 'g2')}
          {band(x.bluePm, 'bg-sky-600/60', 'b2')}
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-muted-foreground tabular-nums">{[4, 8, 12, 16, 20].map((h) => <span key={h}>{String(h).padStart(2, '0')}:00</span>)}</div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Tanggal', 'Date')}</th><th>{t('Golden pagi', 'Golden AM')}</th><th>{t('Golden sore', 'Golden PM')}</th><th>{t('Blue sore', 'Blue PM')}</th></tr></thead>
          <tbody className="divide-y tabular-nums">
            {week.map((w) => (
              <tr key={w.iso}><td className="py-1">{fmtD(w.iso)}</td><td>{span(w.d.goldAm)}</td><td>{span(w.d.goldPm)}</td><td>{span(w.d.bluePm)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <Note>{t('Golden hour: matahari 6° di atas sampai 4° di bawah cakrawala. Blue hour: 4°–6° di bawah cakrawala. Waktu dihitung untuk cakrawala datar; gunung, gedung dan awan bisa memajukan atau memundurkannya beberapa menit. Lokasi tidak dikirim ke mana pun.', 'Golden hour: the sun 6° above to 4° below the horizon. Blue hour: 4°–6° below. Times assume a flat horizon; mountains, buildings and clouds can shift them by minutes. Your location is never sent anywhere.')}</Note>
    </div>
  )
}
