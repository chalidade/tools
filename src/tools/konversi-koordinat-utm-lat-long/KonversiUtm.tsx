import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { convertLine, r2, r7 } from './batch'
import { bandOf, fromUtm, parseAngle, toDms, toUtm, zoneOf } from './utm'

export default function KonversiUtm() {
  const t = useT()
  const [dir, setDir] = useState<'toUtm' | 'toGeo'>('toUtm')
  const [lat, setLat] = useState('-6.175392')
  const [lon, setLon] = useState('106.827153')
  const [zone, setZone] = useState('48')
  const [hemi, setHemi] = useState<'N' | 'S'>('S')
  const [east, setEast] = useState('702178.12')
  const [north, setNorth] = useState('9317060.29')
  const [batch, setBatch] = useState('')

  const la = parseAngle(lat)
  const lo = parseAngle(lon)
  const okGeo = Number.isFinite(la) && Number.isFinite(lo) && Math.abs(la) <= 84 && Math.abs(lo) <= 180
  const u = okGeo ? toUtm(la, lo) : null
  const z = Math.round(num(zone))
  const okUtm = z >= 1 && z <= 60 && num(east) > 0 && num(north) > 0
  const g = okUtm ? fromUtm({ zone: z, hemi, easting: num(east), northing: num(north) }) : null

  const out = batch
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .map((l) => convertLine(l, dir, z || 48, hemi) ?? `# ${t('tidak terbaca', 'unreadable')}: ${l}`)
  const header = dir === 'toUtm' ? 'lat,lon,zone,easting,northing' : 'zone,easting,northing,lat,lon'

  const row = (k: string, v: string) => (
    <li className="flex items-center justify-between gap-3 rounded-lg bg-muted/40 px-3 py-1.5">
      <span className="text-muted-foreground">{k}</span>
      <span className="flex items-center gap-2 font-mono font-semibold">
        {v}
        <CopyButton text={v} />
      </span>
    </li>
  )

  return (
    <div className="space-y-6">
      <Segmented
        label={t('Arah', 'Direction')}
        value={dir}
        onChange={setDir}
        options={[
          { value: 'toUtm', label: t('Lat/Long → UTM', 'Lat/Long → UTM') },
          { value: 'toGeo', label: t('UTM → Lat/Long', 'UTM → Lat/Long') },
        ]}
      />

      {dir === 'toUtm' ? (
        <div className="space-y-3">
          <div className="grid max-w-xl gap-3 sm:grid-cols-2">
            <Field numeric={false} label={t('Lintang (latitude)', 'Latitude')} value={lat} onChange={setLat} hint={t('Desimal atau 6°10\'31"S; selatan = minus', 'Decimal or 6°10\'31"S; south = minus')} />
            <Field numeric={false} label={t('Bujur (longitude)', 'Longitude')} value={lon} onChange={setLon} hint={t('Desimal atau 106°49\'38"E', 'Decimal or 106°49\'38"E')} />
          </div>
          {u ? (
            <ul className="max-w-xl space-y-1 text-sm tabular-nums">
              {row(t('Zona', 'Zone'), `${u.zone}${bandOf(la)} (${u.zone}${u.hemi})`)}
              {row('Easting (X)', `${r2(u.easting)} m`)}
              {row('Northing (Y)', `${r2(u.northing)} m`)}
              {row('DMS', `${toDms(la, 'N', 'S')} ${toDms(lo, 'E', 'W')}`)}
            </ul>
          ) : (
            <p className="text-sm text-red-600 dark:text-red-400">{t('Koordinat tidak terbaca atau di luar 84°LU–84°LS.', 'Unreadable, or outside 84°N–84°S.')}</p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label={t('Zona (1–60)', 'Zone (1–60)')} value={zone} onChange={setZone} hint={t('Indonesia: 46–54', 'Indonesia: 46–54')} />
            <Segmented label={t('Belahan', 'Hemisphere')} value={hemi} onChange={setHemi} options={[{ value: 'N', label: t('Utara', 'North') }, { value: 'S', label: t('Selatan', 'South') }]} />
            <Field label="Easting (X)" value={east} onChange={setEast} />
            <Field label="Northing (Y)" value={north} onChange={setNorth} />
          </div>
          {g ? (
            <ul className="max-w-xl space-y-1 text-sm tabular-nums">
              {row(t('Lintang', 'Latitude'), r7(g.lat))}
              {row(t('Bujur', 'Longitude'), r7(g.lon))}
              {row('DMS', `${toDms(g.lat, 'N', 'S')} ${toDms(g.lon, 'E', 'W')}`)}
              <li className="px-3 pt-1">
                <a href={`https://www.openstreetmap.org/?mlat=${r7(g.lat)}&mlon=${r7(g.lon)}#map=17/${r7(g.lat)}/${r7(g.lon)}`} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-2 underline">
                  {t('Lihat di peta', 'Show on a map')}
                </a>
                {zoneOf(g.lon) !== z && <span className="ml-2 text-xs text-muted-foreground">{t(`(titik ini sebenarnya di zona ${zoneOf(g.lon)})`, `(this point is actually in zone ${zoneOf(g.lon)})`)}</span>}
              </li>
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t('Isi zona, easting dan northing.', 'Fill in zone, easting and northing.')}</p>
          )}
        </div>
      )}

      <section className="space-y-2">
        <h3 className="font-semibold">{t('Banyak titik sekaligus', 'Many points at once')}</h3>
        <textarea
          value={batch}
          onChange={(e) => setBatch(e.target.value)}
          rows={5}
          className={inputCls + ' font-mono text-sm'}
          placeholder={dir === 'toUtm' ? '-6.2 106.8\n-7.25,112.75' : t('49M 612345 9212345\natau easting northing (pakai zona di atas)', '49M 612345 9212345\nor easting northing (uses the zone above)')}
          aria-label={t('Daftar koordinat', 'Coordinate list')}
        />
        {out.length > 0 && (
          <>
            <pre className="max-h-64 overflow-auto rounded-lg bg-muted/40 p-3 text-xs">{[header, ...out].join('\n')}</pre>
            <div className="flex gap-2">
              <CopyButton text={[header, ...out].join('\n')} />
              <button type="button" onClick={() => downloadBlob(new Blob([[header, ...out].join('\n')], { type: 'text/csv' }), t('koordinat.csv', 'coordinates.csv'))} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
                CSV
              </button>
            </div>
          </>
        )}
      </section>

      <Note>
        {t(
          'Datum WGS84 (sama dengan GPS dan SRGI2013 untuk keperluan lapangan). Rumus Krüger orde tiga, ketelitian di bawah 1 mm di dalam zona. Indonesia ada di zona 46 (Aceh) sampai 54 (Papua); wilayah di selatan khatulistiwa memakai belahan Selatan (northing ditambah 10.000.000 m).',
          'WGS84 datum (as used by GPS). Krüger series to the third order, better than 1 mm inside a zone. Indonesia spans zones 46 (Aceh) to 54 (Papua); south of the equator uses the southern hemisphere (northing plus 10,000,000 m).',
        )}
      </Note>
    </div>
  )
}
