import { Field, Note, Stat, Stats, fmt, num } from '@/components/tool/Form'
import { useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'
import { todayIso } from '@/lib/ledger'
import { DEFAULT_SPOT, LocationPicker, type Spot } from '@/tools/jadwal-sholat/Location'
import { compass, shadow, sunAt } from './sun'

// Sun path and shadows for a site: for a date and place, the sun's altitude
// and azimuth through the day, sunrise/noon/sunset, a sun-path diagram seen
// from above, and the length and direction of the shadow of an object of a
// given height at any hour — for facade orientation, overhangs and
// shading studies.

interface S { spot: Spot; date: string; h: string; hour: string; facade: string }

const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`

export default function Matahari() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('arah-matahari-dan-bayangan', () => ({ spot: DEFAULT_SPOT, date: todayIso(), h: '3', hour: '9', facade: '0' }))
  const [y, mo, d] = s.date.split('-').map(Number)
  const at = (localMin: number) => sunAt(Date.UTC(y, mo - 1, d) + (localMin - s.spot.tz * 60) * 60000, s.spot.lat, s.spot.lng)
  // Sunrise / sunset by scanning the day minute by minute (alt crosses −0.833°).
  let rise: number | null = null, set: number | null = null, noon = 0, noonAlt = -90
  for (let m = 0; m <= 1440; m += 2) {
    const a = at(m).alt
    if (a > noonAlt) { noonAlt = a; noon = m }
    const prev = m ? at(m - 2).alt : a
    if (prev < -0.833 && a >= -0.833) rise = m
    if (prev >= -0.833 && a < -0.833) set = m
  }
  const H = num(s.h)
  const hours = Array.from({ length: 15 }, (_, i) => 5 + i)
  const rows = hours.map((hr) => { const p = at(hr * 60); return { hr, ...p, sh: shadow(H, p.alt, p.az) } })
  const hourMin = Math.round(num(s.hour) * 60)
  const cur = at(hourMin)
  const curSh = shadow(H, cur.alt, cur.az)
  // Facade facing direction: angle between the sun and the facade normal.
  const fac = num(s.facade)
  const hitsFacade = (az: number, alt: number) => alt > 0 && Math.cos(((az - fac) * Math.PI) / 180) > 0

  // Polar diagram: centre = zenith, ring = horizon, north up.
  const R = 120
  const P = (alt: number, az: number) => { const r = R * (1 - Math.max(0, alt) / 90); const a = (az * Math.PI) / 180; return [140 + r * Math.sin(a), 140 - r * Math.cos(a)] }
  const path = Array.from({ length: 289 }, (_, i) => at(i * 5)).filter((p) => p.alt > 0).map((p, i) => `${i ? 'L' : 'M'}${P(p.alt, p.az).map((v) => v.toFixed(1)).join(',')}`).join(' ')
  const [sx, sy] = P(cur.alt, cur.az)
  const shLen = curSh ? Math.min(R, (curSh.length / Math.max(H, 0.1)) * 30) : 0
  const shA = curSh ? (curSh.dir * Math.PI) / 180 : 0

  return (
    <div className="space-y-5">
      <LocationPicker spot={s.spot} onChange={(spot) => setS({ ...s, spot })} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={s.date} onChange={(v) => setS({ ...s, date: v || todayIso() })} />
        <Field label={t('Tinggi benda (m)', 'Object height (m)')} value={s.h} onChange={(v) => setS({ ...s, h: v })} hint={t('tiang, dinding, pohon', 'pole, wall, tree')} />
        <Field label={t('Arah hadap fasad (°)', 'Facade faces (°)')} value={s.facade} onChange={(v) => setS({ ...s, facade: v })} hint={t('0 utara, 90 timur, 180 selatan, 270 barat', '0 north, 90 east, 180 south, 270 west')} />
        <label className="block space-y-1 text-sm">
          <span>{t('Jam', 'Time')}: <b className="tabular-nums">{hm(hourMin)}</b></span>
          <input type="range" min={5} max={19} step={0.25} value={s.hour} onChange={(e) => setS({ ...s, hour: e.target.value })} className="w-full accent-[var(--brand-2)]" aria-label={t('Jam', 'Time')} />
        </label>
      </div>
      <Stats cols={4}>
        <Stat label={t('Terbit', 'Sunrise')} value={rise === null ? '–' : hm(rise)} />
        <Stat label={t('Tengah hari', 'Solar noon')} value={hm(noon)} sub={t(`tinggi ${fmt(noonAlt, 1)}° di ${compass(at(noon).az, false)}`, `altitude ${fmt(noonAlt, 1)}° to the ${compass(at(noon).az, true)}`)} />
        <Stat label={t('Terbenam', 'Sunset')} value={set === null ? '–' : hm(set)} />
        <Stat label={t('Deklinasi', 'Declination')} value={`${fmt(cur.decl, 2)}°`} sub={cur.decl > s.spot.lat ? t('matahari di utara', 'sun to the north') : t('matahari di selatan', 'sun to the south')} />
        <Stat label={t('Tinggi matahari', 'Sun altitude')} value={`${fmt(cur.alt, 1)}°`} sub={hm(hourMin)} />
        <Stat label={t('Azimut matahari', 'Sun azimuth')} value={`${fmt(cur.az, 1)}°`} sub={compass(cur.az, en)} />
        <Stat label={t('Panjang bayangan', 'Shadow length')} value={curSh ? `${fmt(curSh.length, 2)} m` : '–'} tone="good" sub={curSh ? t(`ke arah ${compass(curSh.dir, false)} (${fmt(curSh.dir, 0)}°)`, `towards ${compass(curSh.dir, true)} (${fmt(curSh.dir, 0)}°)`) : t('matahari di bawah ufuk', 'sun below the horizon')} />
        <Stat label={t('Fasad kena sinar langsung', 'Facade in direct sun')} value={hitsFacade(cur.az, cur.alt) ? t('Ya', 'Yes') : t('Tidak', 'No')} tone={hitsFacade(cur.az, cur.alt) ? 'bad' : 'good'} />
      </Stats>
      <div className="grid gap-4 md:grid-cols-[300px_1fr]">
        <svg viewBox="0 0 280 280" className="w-full max-w-[300px] rounded-lg border bg-card" role="img" aria-label={t('Diagram lintasan matahari', 'Sun path diagram')}>
          {[0, 30, 60].map((a) => <circle key={a} cx={140} cy={140} r={R * (1 - a / 90)} fill="none" stroke="currentColor" strokeOpacity={0.15} />)}
          <line x1={140} y1={20} x2={140} y2={260} stroke="currentColor" strokeOpacity={0.15} /><line x1={20} y1={140} x2={260} y2={140} stroke="currentColor" strokeOpacity={0.15} />
          {(en ? ['N', 'E', 'S', 'W'] : ['U', 'T', 'S', 'B']).map((c, i) => { const [x, yy] = P(-5, i * 90); return <text key={c} x={x} y={yy + 4} fontSize={11} textAnchor="middle" fill="currentColor" fontWeight={600}>{c}</text> })}
          <line x1={140} y1={140} x2={140 + 40 * Math.sin((fac * Math.PI) / 180)} y2={140 - 40 * Math.cos((fac * Math.PI) / 180)} stroke="#60a5fa" strokeWidth={3} strokeLinecap="round" />
          <path d={path} fill="none" stroke="var(--brand-2)" strokeWidth={2} />
          {curSh && <line x1={140} y1={140} x2={140 + shLen * Math.sin(shA)} y2={140 - shLen * Math.cos(shA)} stroke="currentColor" strokeOpacity={0.55} strokeWidth={4} strokeLinecap="round" />}
          {cur.alt > 0 && <circle cx={sx} cy={sy} r={7} fill="#facc15" stroke="#000" strokeOpacity={0.3} />}
          <circle cx={140} cy={140} r={3} fill="currentColor" />
        </svg>
        <div className="overflow-x-auto">
          <table className="w-full text-sm tabular-nums">
            <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Jam', 'Time')}</th><th className="text-right">{t('Tinggi', 'Altitude')}</th><th className="text-right">{t('Azimut', 'Azimuth')}</th><th className="text-right">{t('Bayangan', 'Shadow')}</th><th className="text-right">{t('Arah', 'Points')}</th><th className="text-right">{t('Fasad', 'Facade')}</th></tr></thead>
            <tbody className="divide-y">
              {rows.map((r) => (
                <tr key={r.hr} className={r.alt <= 0 ? 'text-muted-foreground' : ''}>
                  <td className="py-1">{hm(r.hr * 60)}</td>
                  <td className="text-right">{fmt(r.alt, 1)}°</td>
                  <td className="text-right">{fmt(r.az, 0)}° {compass(r.az, en)}</td>
                  <td className="text-right">{r.sh ? `${fmt(r.sh.length, 2)} m` : '–'}</td>
                  <td className="text-right">{r.sh ? compass(r.sh.dir, en) : ''}</td>
                  <td className="text-right">{hitsFacade(r.az, r.alt) ? '☀' : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Note>{t('Garis biru di diagram adalah arah hadap fasad, garis abu-abu bayangan benda pada jam terpilih. Di Indonesia matahari ada di utara sekitar April–Agustus dan di selatan sekitar Oktober–Februari, jadi cek dua tanggal ekstrem (21 Juni dan 21 Desember) saat merancang tritisan atau sirip peneduh. Waktu memakai zona waktu kota terpilih.', 'The blue line is the way the facade faces, the grey line the object’s shadow at the chosen time. Near the equator the sun is to the north around April–August and to the south around October–February, so check both extremes (21 June and 21 December) when designing overhangs or fins. Times use the chosen city’s time zone.')}</Note>
    </div>
  )
}
