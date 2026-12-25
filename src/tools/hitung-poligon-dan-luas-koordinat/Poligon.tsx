import { FileSpreadsheet, Image as ImageIcon } from 'lucide-react'
import { Note, Stat, Stats, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { downloadBlob } from '@/lib/download'
import { saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { dms, parsePoints, traverse } from './polygon'

// Area and perimeter of a plot from its corner coordinates: plane X/Y in
// metres (local or UTM) or latitude/longitude from a GPS or map app → area
// in m², ha and are, each side's length and bearing, interior angles, and a
// drawing to scale with point names; side table to Excel, drawing to SVG.

interface S { mode: 'xy' | 'geo'; text: string }

export default function Poligon() {
  const t = useT()
  const [s, setS] = useSaved<S>('hitung-poligon-dan-luas-koordinat', () => ({ mode: 'xy', text: 'P1, 1000.00, 2000.00\nP2, 1024.50, 2003.20\nP3, 1028.10, 2031.80\nP4, 1001.70, 2027.40' }))
  const { pts, bad, zone } = parsePoints(s.text, s.mode === 'geo')
  const ok = pts.length >= 3
  const r = ok ? traverse(pts) : null
  const sumAngles = r ? r.angles.reduce((a, b) => a + b, 0) : 0

  // Drawing: fit to 400 × 300, y up.
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y)
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys)
  const k = ok ? Math.min(360 / (maxX - minX || 1), 260 / (maxY - minY || 1)) : 1
  const P = (x: number, y: number) => [20 + (x - minX) * k + (360 - (maxX - minX) * k) / 2, 280 - (y - minY) * k - (260 - (maxY - minY) * k) / 2]
  const svg = ok && r
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" font-family="Helvetica, Arial, sans-serif"><rect width="400" height="300" fill="#fff"/><polygon points="${pts.map((p) => P(p.x, p.y).map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="#d9f99d" fill-opacity="0.5" stroke="#3f6212" stroke-width="1.5"/>${r.sides
        .map((sd, i) => {
          const a = P(pts[i].x, pts[i].y), b = P(pts[(i + 1) % pts.length].x, pts[(i + 1) % pts.length].y)
          return `<text x="${((a[0] + b[0]) / 2).toFixed(1)}" y="${((a[1] + b[1]) / 2).toFixed(1)}" font-size="9" fill="#333" text-anchor="middle">${sd.length.toFixed(2)} m</text>`
        })
        .join('')}${pts.map((p) => { const [x, y] = P(p.x, p.y); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.5" fill="#111"/><text x="${(x + 4).toFixed(1)}" y="${(y - 4).toFixed(1)}" font-size="10" font-weight="700" fill="#111">${p.name.replace(/[<&>"]/g, '')}</text>` }).join('')}<text x="385" y="22" font-size="11" text-anchor="middle" font-weight="700">U/N</text><path d="M385 26 L380 40 L385 36 L390 40 Z" fill="#111"/></svg>`
    : ''
  const xlsx = () =>
    r && saveXlsx('poligon.xlsx', [
      { name: t('Sisi', 'Sides'), rows: [[t('Dari', 'From'), t('Ke', 'To'), t('Jarak (m)', 'Distance (m)'), t('Azimut (°)', 'Bearing (°)'), t('Azimut', 'Bearing'), t('Sudut dalam di titik awal', 'Interior angle at start')], ...r.sides.map((sd, i) => [sd.from, sd.to, +sd.length.toFixed(3), +sd.bearing.toFixed(4), dms(sd.bearing), dms(r.angles[i])]), [], [t('Luas (m²)', 'Area (m²)'), +r.area.toFixed(3)], [t('Keliling (m)', 'Perimeter (m)'), +r.perimeter.toFixed(3)]] },
      { name: t('Titik', 'Points'), rows: [[t('Nama', 'Name'), 'X / Easting', 'Y / Northing'], ...pts.map((p) => [p.name, +p.x.toFixed(3), +p.y.toFixed(3)])] },
    ])

  return (
    <div className="space-y-5">
      <Segmented label={t('Jenis koordinat', 'Coordinate type')} value={s.mode} options={[{ value: 'xy', label: t('X, Y meter (lokal/UTM)', 'X, Y metres (local/UTM)') }, { value: 'geo', label: t('Lintang, bujur (GPS)', 'Latitude, longitude (GPS)') }]} onChange={(v) => setS({ ...s, mode: v as S['mode'] })} />
      <label className="block space-y-1 text-sm">
        <span>{s.mode === 'xy' ? t('Satu titik per baris: nama, X, Y', 'One point per line: name, X, Y') : t('Satu titik per baris: nama, lintang, bujur (mis. -6.2001, 106.8166)', 'One point per line: name, latitude, longitude (e.g. -6.2001, 106.8166)')}</span>
        <textarea className="min-h-40 w-full rounded-lg border bg-background p-2 font-mono text-sm" value={s.text} onChange={(e) => setS({ ...s, text: e.target.value })} spellCheck={false} />
      </label>
      {bad.length > 0 && <p className="text-sm text-red-500">{t(`Baris tidak terbaca: ${bad.join(', ')}`, `Unreadable lines: ${bad.join(', ')}`)}</p>}
      {!ok && <p className="text-sm text-muted-foreground">{t('Butuh minimal 3 titik.', 'At least 3 points are needed.')}</p>}
      {r && (
        <>
          <Stats cols={4}>
            <Stat label={t('Luas', 'Area')} value={`${fmt(r.area, 2)} m²`} tone="good" sub={`${fmt(r.area / 10000, 4)} ha · ${fmt(r.area / 100, 2)} are`} />
            <Stat label={t('Keliling', 'Perimeter')} value={`${fmt(r.perimeter, 2)} m`} />
            <Stat label={t('Jumlah titik', 'Points')} value={String(pts.length)} sub={s.mode === 'geo' ? t(`diproyeksikan ke UTM zona ${zone}`, `projected to UTM zone ${zone}`) : undefined} />
            <Stat label={t('Jumlah sudut dalam', 'Sum of interior angles')} value={`${fmt(sumAngles, 2)}°`} sub={t(`harusnya ${(pts.length - 2) * 180}° bila tidak berpotongan`, `should be ${(pts.length - 2) * 180}° if not self-crossing`)} tone={Math.abs(sumAngles - (pts.length - 2) * 180) < 0.01 ? 'good' : 'bad'} />
          </Stats>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="overflow-hidden rounded-lg border" dangerouslySetInnerHTML={{ __html: svg }} />
            <div className="overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Sisi', 'Side')}</th><th className="text-right">{t('Jarak', 'Length')}</th><th className="text-right">{t('Azimut', 'Bearing')}</th><th className="text-right">{t('Sudut', 'Angle')}</th></tr></thead>
                <tbody className="divide-y">{r.sides.map((sd, i) => <tr key={i}><td className="py-1">{sd.from}–{sd.to}</td><td className="text-right">{fmt(sd.length, 3)} m</td><td className="text-right">{dms(sd.bearing)}</td><td className="text-right">{dms(r.angles[i])}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={xlsx} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><FileSpreadsheet className="size-4" />Excel</button>
            <button type="button" onClick={() => downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), 'poligon.svg')} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><ImageIcon className="size-4" />SVG</button>
            <CopyButton text={`${t('Luas', 'Area')}: ${r.area.toFixed(2)} m² (${(r.area / 10000).toFixed(4)} ha), ${t('keliling', 'perimeter')}: ${r.perimeter.toFixed(2)} m`} label={t('Salin hasil', 'Copy result')} />
          </div>
        </>
      )}
      <Note>{t('Koordinat GPS ponsel biasanya meleset 3–10 m per titik, jadi luas dari GPS hanya perkiraan; untuk sertifikat pakai ukuran juru ukur BPN. Titik harus berurutan mengelilingi bidang (searah atau berlawanan jarum jam). Azimut dihitung dari utara grid searah jarum jam.', 'Phone GPS is usually 3–10 m off per point, so an area from GPS is an estimate; for land titles use a licensed survey. Points must go around the plot in order (either direction). Bearings are from grid north, clockwise.')}</Note>
    </div>
  )
}
