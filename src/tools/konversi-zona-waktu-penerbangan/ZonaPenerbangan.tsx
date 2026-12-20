import { useState } from 'react'
import { Field, Note, Stat, Stats, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { todayIso } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'
import { AIRPORTS, offLabel, offsetMin, utcStamp, wall, zonedToUtc } from './tz'

const zoneOf = (code: string) => AIRPORTS.find((a) => a[0] === code)?.[2] ?? 'UTC'

function AirportSelect({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
        {AIRPORTS.map(([c, n]) => <option key={c} value={c}>{c} · {n}</option>)}
        <option value="UTC">UTC / Zulu</option>
      </select>
    </label>
  )
}

export default function ZonaPenerbangan() {
  const t = useT()
  const [mode, setMode] = useState<'duration' | 'arrival'>('duration')
  const [from, setFrom] = useState('CGK')
  const [to, setTo] = useState('JED')
  const [date, setDate] = useState(todayIso())
  const [time, setTime] = useState('08:00')
  const [h, setH] = useState('9')
  const [m, setM] = useState('30')
  const [arrDate, setArrDate] = useState(todayIso())
  const [arrTime, setArrTime] = useState('14:30')
  const zf = zoneOf(from)
  const zt = zoneOf(to)
  const loc = locale()

  const dep = zonedToUtc(date, time || '00:00', zf)
  const arr = mode === 'duration' ? dep + (num(h) * 60 + num(m)) * 60000 : zonedToUtc(arrDate, arrTime || '00:00', zt)
  const dur = Math.round((arr - dep) / 60000)
  const offF = offsetMin(zf, dep)
  const offT = offsetMin(zt, arr)
  const diff = offT - offF
  const dayShift = Math.round((new Date(new Date(arr).toLocaleDateString('en-CA', { timeZone: zt })).getTime() - new Date(new Date(dep).toLocaleDateString('en-CA', { timeZone: zf })).getTime()) / 86400000)

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <AirportSelect label={t('Berangkat dari', 'Departing from')} value={from} onChange={setFrom} />
        <AirportSelect label={t('Tiba di', 'Arriving at')} value={to} onChange={setTo} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal berangkat (lokal)', 'Departure date (local)')}<input type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Jam berangkat (lokal)', 'Departure time (local)')}<input type="time" className={inputCls} value={time} onChange={(e) => setTime(e.target.value)} /></label>
      </div>
      <Segmented label={t('Saya tahu', 'I know the')} value={mode} onChange={setMode} options={[{ value: 'duration', label: t('Lama terbang', 'Flight time') }, { value: 'arrival', label: t('Jam tiba lokal', 'Local arrival time') }]} />
      {mode === 'duration' ? (
        <div className="grid grid-cols-2 gap-3 sm:w-80">
          <Field label={t('Jam', 'Hours')} value={h} onChange={setH} />
          <Field label={t('Menit', 'Minutes')} value={m} onChange={setM} />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal tiba (lokal)', 'Arrival date (local)')}<input type="date" className={inputCls} value={arrDate} onChange={(e) => setArrDate(e.target.value)} /></label>
          <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Jam tiba (lokal)', 'Arrival time (local)')}<input type="time" className={inputCls} value={arrTime} onChange={(e) => setArrTime(e.target.value)} /></label>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border p-4">
          <p className="font-mono text-xs text-muted-foreground">{from} · {offLabel(offF)}</p>
          <p className="text-xl font-bold">{wall(dep, zf, loc)}</p>
          <p className="font-mono text-sm text-muted-foreground">{utcStamp(dep)}</p>
        </div>
        <div className="rounded-xl border p-4">
          <p className="font-mono text-xs text-muted-foreground">{to} · {offLabel(offT)}</p>
          <p className="text-xl font-bold">{wall(arr, zt, loc)}{dayShift ? <sup className="ml-1 text-sm text-brand-2">{dayShift > 0 ? `+${dayShift}` : dayShift}</sup> : null}</p>
          <p className="font-mono text-sm text-muted-foreground">{utcStamp(arr)}</p>
        </div>
      </div>
      <Stats cols={3}>
        <Stat label={t('Lama terbang', 'Flight time')} value={dur >= 0 ? `${Math.floor(dur / 60)}j ${dur % 60}m`.replace('j', t('j', 'h')) : '—'} tone={dur < 0 ? 'bad' : undefined} sub={dur < 0 ? t('jam tiba sebelum berangkat', 'arrives before departure') : undefined} />
        <Stat label={t('Selisih zona', 'Zone difference')} value={`${diff >= 0 ? '+' : '−'}${Math.floor(Math.abs(diff) / 60)}${Math.abs(diff) % 60 ? `:${String(Math.abs(diff) % 60).padStart(2, '0')}` : ''} ${t('jam', 'h')}`} />
        <Stat label={t('Hari tiba', 'Arrival day')} value={dayShift === 0 ? t('Hari yang sama', 'Same day') : dayShift > 0 ? t(`+${dayShift} hari`, `+${dayShift} day`) : t(`${dayShift} hari`, `${dayShift} day`)} />
      </Stats>
      <Note>{t('Zona waktu dan jam musim panas (DST) dihitung oleh browser dari basis data zona waktu resmi. Z = Zulu (UTC), dipakai di jadwal kru dan rencana terbang.', 'Time zones and daylight saving come from the browser’s official time-zone data. Z = Zulu (UTC), as used on crew rosters and flight plans.')}</Note>
    </div>
  )
}
