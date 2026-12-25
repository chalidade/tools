import { FileSpreadsheet } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, dec } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Slope and elevation: from two elevations and the horizontal distance (or
// from a slope given as %, degrees or 1:n) → slope in every form, the
// sloped length, and an elevation at every station along the line, ready to
// stake out; with the usual limits for ramps, drains and roads.

interface S { by: 'elev' | 'pct' | 'deg' | 'ratio'; z1: string; z2: string; dist: string; value: string; step: string }

const LIMITS: [string, string, number][] = [
  ['Saluran/pipa air limbah min.', 'Drain/sewer pipe min.', 1],
  ['Lantai kamar mandi ke floor drain', 'Bathroom floor to drain', 2],
  ['Ramp kursi roda maks. (1:12)', 'Wheelchair ramp max. (1:12)', 8.33],
  ['Jalan lingkungan maks. umum', 'Local road, usual max.', 12],
  ['Ramp parkir maks. umum', 'Parking ramp, usual max.', 15],
]

export default function Kemiringan() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-kemiringan-dan-elevasi', () => ({ by: 'elev', z1: '100.00', z2: '101.25', dist: '50', value: '2', step: '10' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const D = dec(s.dist)
  const v = dec(s.value)
  const pct = s.by === 'elev' ? (D ? ((dec(s.z2) - dec(s.z1)) / D) * 100 : 0) : s.by === 'pct' ? v : s.by === 'deg' ? Math.tan((v * Math.PI) / 180) * 100 : v ? 100 / v : 0
  const rise = (pct / 100) * D
  const deg = (Math.atan(pct / 100) * 180) / Math.PI
  const z1 = dec(s.z1)
  const z2 = s.by === 'elev' ? dec(s.z2) : z1 + rise
  const step = Math.max(0.01, dec(s.step))
  const stations: [number, number][] = []
  if (D > 0) {
    for (let x = 0; x < D - 1e-9 && stations.length < 500; x += step) stations.push([x, z1 + (pct / 100) * x])
    stations.push([D, z2])
  }
  const sta = (m: number) => `${Math.floor(m / 1000)}+${(m % 1000).toFixed(m % 1 ? 2 : 0).padStart(3, '0')}`

  return (
    <div className="space-y-5">
      <Segmented label={t('Hitung dari', 'Work from')} value={s.by} options={[{ value: 'elev', label: t('Dua elevasi', 'Two elevations') }, { value: 'pct', label: t('Kemiringan %', 'Slope %') }, { value: 'deg', label: t('Sudut °', 'Angle °') }, { value: 'ratio', label: '1 : n' }]} onChange={set('by')} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Elevasi awal (m)', 'Start elevation (m)')} value={s.z1} onChange={set('z1')} />
        {s.by === 'elev' ? <Field label={t('Elevasi akhir (m)', 'End elevation (m)')} value={s.z2} onChange={set('z2')} /> : <Field label={s.by === 'pct' ? t('Kemiringan (%)', 'Slope (%)') : s.by === 'deg' ? t('Sudut (°)', 'Angle (°)') : t('n pada 1 : n', 'n in 1 : n')} value={s.value} onChange={set('value')} hint={t('negatif = turun', 'negative = down')} />}
        <Field label={t('Jarak datar (m)', 'Horizontal distance (m)')} value={s.dist} onChange={set('dist')} />
        <Field label={t('Interval patok (m)', 'Station interval (m)')} value={s.step} onChange={set('step')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Kemiringan', 'Slope')} value={`${fmt(pct, 3)}%`} tone="good" sub={pct ? `1 : ${fmt(Math.abs(100 / pct), 1)}` : t('datar', 'level')} />
        <Stat label={t('Sudut', 'Angle')} value={`${fmt(deg, 3)}°`} sub={`${fmt(pct * 10, 1)} ‰`} />
        <Stat label={t('Beda tinggi', 'Height difference')} value={`${fmt(rise, 3)} m`} sub={t(`elevasi akhir ${fmt(z2, 3)} m`, `end elevation ${fmt(z2, 3)} m`)} />
        <Stat label={t('Panjang miring', 'Sloped length')} value={`${fmt(Math.hypot(D, rise), 3)} m`} />
      </Stats>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="max-h-96 overflow-auto rounded-lg border">
          <table className="w-full text-sm tabular-nums">
            <thead className="sticky top-0 bg-muted text-left text-xs"><tr><th className="px-2 py-1">STA</th><th className="text-right">{t('Jarak (m)', 'Distance (m)')}</th><th className="px-2 text-right">{t('Elevasi (m)', 'Elevation (m)')}</th></tr></thead>
            <tbody className="divide-y">{stations.map(([x, z]) => <tr key={x}><td className="px-2 py-1">{sta(x)}</td><td className="text-right">{fmt(x, 2)}</td><td className="px-2 text-right">{fmt(z, 3)}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">{t('Batas yang umum dipakai', 'Commonly used limits')}</p>
          {LIMITS.map(([id, en, lim]) => {
            const within = id.includes('min') ? Math.abs(pct) >= lim : Math.abs(pct) <= lim
            return <div key={id} className="flex justify-between gap-2 rounded-lg border px-3 py-2 text-sm"><span>{t(id, en)} {lim}%</span><span className={within ? 'text-green-600 dark:text-green-400' : 'text-red-500'}>{within ? t('memenuhi', 'OK') : t('tidak', 'no')}</span></div>
          })}
        </div>
      </div>
      <button type="button" disabled={!stations.length} onClick={() => saveXlsx('elevasi-patok.xlsx', [{ name: 'Patok', rows: [['STA', t('Jarak (m)', 'Distance (m)'), t('Elevasi (m)', 'Elevation (m)')], ...stations.map(([x, z]) => [sta(x), +x.toFixed(3), +z.toFixed(3)])] }])} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><FileSpreadsheet className="size-4" />{t('Tabel patok ke Excel', 'Stations to Excel')}</button>
      <Note>{t('Kemiringan 1% berarti naik 1 m tiap 100 m datar (10 ‰). Batas di samping adalah angka yang umum dipakai; ikuti spesifikasi proyek dan peraturan setempat.', 'A 1% slope rises 1 m every 100 m horizontally (10 ‰). The limits shown are commonly used figures; follow the project specification and local rules.')}</Note>
    </div>
  )
}
