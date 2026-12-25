import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { MILE, RACES, fmtTime, parseTime, riegel } from './pace'

// Running pace: any two of distance, time and pace give the third, with
// speed (treadmill km/h), splits per km or mile, and race-time predictions
// from Riegel's formula.

type Solve = 'pace' | 'time' | 'dist'
const PRESETS = [3, 5, 10, 15, 21.0975, 42.195]

export default function Pace() {
  const t = useT()
  const [solve, setSolve] = useState<Solve>('pace')
  const [unit, setUnit] = useState<'km' | 'mi'>('km')
  const [dist, setDist] = useState('10')
  const [time, setTime] = useState('55:00')
  const [pace, setPace] = useState('5:30')
  const u = unit === 'km' ? 1 : MILE
  const uName = unit === 'km' ? 'km' : t('mil', 'mi')

  let km = num(dist) * u
  let sec = parseTime(time)
  // A pace like "5:30" is minutes:seconds, which parseTime reads as m:ss.
  let pacePerUnit = parseTime(pace)
  if (solve === 'pace') pacePerUnit = sec / (km / u)
  if (solve === 'time') sec = pacePerUnit * (km / u)
  if (solve === 'dist') km = (sec / pacePerUnit) * u
  const ok = km > 0 && sec > 0 && Number.isFinite(km) && Number.isFinite(sec)
  const perKm = sec / km
  const kmh = ok ? km / (sec / 3600) : 0
  const step = unit === 'km' ? 1 : MILE
  const splits: { at: number; t: number }[] = []
  if (ok) {
    for (let d = step; d < km - 1e-9 && splits.length < 60; d += step) splits.push({ at: d, t: perKm * d })
    splits.push({ at: km, t: sec })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Hitung', 'Find')} value={solve} onChange={setSolve} options={[{ value: 'pace', label: 'Pace' }, { value: 'time', label: t('Waktu', 'Time') }, { value: 'dist', label: t('Jarak', 'Distance') }]} />
        <Segmented label={t('Satuan', 'Unit')} value={unit} onChange={setUnit} options={[{ value: 'km', label: 'km' }, { value: 'mi', label: t('mil', 'miles') }]} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {solve !== 'dist' && (
          <div className="space-y-1.5">
            <Field label={t(`Jarak (${uName})`, `Distance (${uName})`)} value={dist} onChange={setDist} />
            <div className="flex flex-wrap gap-1">{PRESETS.map((p) => <button key={p} type="button" onClick={() => { setUnit('km'); setDist(String(p).replace('.', ',')) }} className="rounded-full border px-2 py-0.5 text-xs">{p === 21.0975 ? 'HM' : p === 42.195 ? 'FM' : `${p}K`}</button>)}</div>
          </div>
        )}
        {solve !== 'time' && <Field label={t('Waktu (j:mm:dd atau mm:dd)', 'Time (h:mm:ss or mm:ss)')} numeric={false} value={time} onChange={setTime} placeholder="55:00" />}
        {solve !== 'pace' && <Field label={t(`Pace per ${uName} (mm:dd)`, `Pace per ${uName} (mm:ss)`)} numeric={false} value={pace} onChange={setPace} placeholder="5:30" />}
      </div>
      <Stats cols={4}>
        <Stat label={t(`Pace /${uName}`, `Pace /${uName}`)} value={ok ? fmtTime(perKm * u) : '–'} sub={ok && unit === 'km' ? `${fmtTime(perKm * MILE)} /${t('mil', 'mi')}` : ok ? `${fmtTime(perKm)} /km` : undefined} />
        <Stat label={t('Waktu', 'Time')} value={ok ? fmtTime(sec, sec >= 3600) : '–'} />
        <Stat label={t('Jarak', 'Distance')} value={ok ? `${fmt(km / u)} ${uName}` : '–'} />
        <Stat label={t('Kecepatan', 'Speed')} value={ok ? `${fmt(kmh, 1)} km/j` : '–'} sub={ok ? t(`${fmt(kmh / MILE, 1)} mph · treadmill`, `${fmt(kmh / MILE, 1)} mph · treadmill`) : undefined} />
      </Stats>
      {ok && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border p-3">
            <p className="mb-2 text-sm font-medium">{t('Prediksi waktu lomba (rumus Riegel)', 'Race predictions (Riegel)')}</p>
            <table className="w-full text-sm">
              <tbody className="divide-y tabular-nums">
                {RACES.map((r) => {
                  const p = riegel(sec, km, r.km)
                  return <tr key={r.km}><td className="py-1">{t(r.name[0], r.name[1])}</td><td className="text-right font-medium">{fmtTime(p, true)}</td><td className="text-right text-muted-foreground">{fmtTime(p / r.km)} /km</td></tr>
                })}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-muted-foreground">{t('Paling akurat bila jarak acuan dan target tidak terlalu jauh, dan latihanmu cukup untuk jarak target.', 'Most accurate when the two distances are not far apart and your training suits the target distance.')}</p>
          </div>
          <div className="rounded-xl border p-3">
            <p className="mb-2 text-sm font-medium">{t(`Split per ${uName} (pace rata)`, `Splits per ${uName} (even pace)`)}</p>
            <div className="max-h-64 overflow-y-auto">
              <table className="w-full text-sm">
                <tbody className="divide-y tabular-nums">
                  {splits.map((s) => <tr key={s.at}><td className="py-1">{fmt(s.at / u)} {uName}</td><td className="text-right">{fmtTime(s.t, sec >= 3600)}</td></tr>)}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      <Note>{t('Waktu bisa ditulis 1:45:30, 45:30, atau 45 (menit). Pace ditulis menit:detik, misalnya 5:30.', 'Write times as 1:45:30, 45:30, or 45 (minutes). Write pace as minutes:seconds, e.g. 5:30.')}</Note>
    </div>
  )
}
