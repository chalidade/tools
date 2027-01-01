import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Gutter and downpipe sizing: roof plan area (plus a share of the slope),
// design rainfall intensity → runoff, how many downpipes of each size are
// needed (Wyly–Eaton, pipe one third full), and whether a half-round or box
// gutter carries the flow to each outlet (level-gutter formula of
// EN 12056-3).

// half-round nominal widths (mm) and box gutters w × h (mm)
const HALF = [100, 125, 150, 180]
const BOX: [number, number][] = [[100, 75], [150, 100], [200, 125], [250, 150], [300, 200]]
const PIPES: [string, number][] = [['2″', 55], ['2½″', 69], ['3″', 82], ['4″', 107], ['5″', 132], ['6″', 158]]

/** Downpipe capacity in L/s, d inside diameter mm, fill ratio r. */
export const downpipe = (d: number, r = 0.33) => 2.5e-4 * r ** (5 / 3) * d ** (8 / 3)
/** Level gutter capacity in L/s from its wetted cross-section in mm². */
export const gutter = (aMm2: number) => 2.78e-5 * aMm2 ** 1.25

interface S { area: string; pitch: string; rain: string; outlets: string; shape: 'half' | 'box' }

export default function Talang() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-talang-air', () => ({ area: '80', pitch: '30', rain: '150', outlets: '2', shape: 'half' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  // EN 12056-3 effective area: plan area plus half the vertical projection.
  const A = dec(s.area) * (1 + Math.tan((Math.min(dec(s.pitch), 60) * Math.PI) / 180) / 2)
  const Q = (A * dec(s.rain)) / 3600 // L/s
  const outlets = Math.max(1, Math.round(dec(s.outlets)))
  const perOutlet = Q / outlets
  // A gutter feeding an outlet in the middle carries half its flow each way; at the end, all of it.
  const gutters = s.shape === 'half'
    ? HALF.map((w) => ({ label: t(`Setengah lingkaran ${w} mm`, `Half-round ${w} mm`), cap: gutter((Math.PI * (w / 2) ** 2) / 2) }))
    : BOX.map(([w, h]) => ({ label: t(`Kotak ${w} × ${h} mm`, `Box ${w} × ${h} mm`), cap: gutter(w * h * 0.8) }))
  const g = gutters.find((x) => x.cap >= perOutlet)
  const pipes = PIPES.map(([l, d]) => ({ l, d, cap: downpipe(d), n: Math.max(outlets, Math.ceil(Q / downpipe(d))) }))
  const p = pipes.find((x) => x.cap >= perOutlet)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Luas atap denah (m²)', 'Roof plan area (m²)')} value={s.area} onChange={set('area')} hint={t('bidang yang mengalir ke talang ini', 'area draining to this gutter')} />
        <Field label={t('Kemiringan atap (°)', 'Roof pitch (°)')} value={s.pitch} onChange={set('pitch')} />
        <Field label={t('Intensitas hujan (mm/jam)', 'Rainfall intensity (mm/h)')} value={s.rain} onChange={set('rain')} hint={t('hujan lebat 5 menit: 120–200', '5-min heavy rain: 120–200')} />
        <Field label={t('Jumlah pipa tegak', 'Number of downpipes')} value={s.outlets} onChange={set('outlets')} />
      </div>
      <Segmented label={t('Bentuk talang', 'Gutter shape')} value={s.shape} options={[{ value: 'half', label: t('Setengah lingkaran (PVC)', 'Half-round (PVC)') }, { value: 'box', label: t('Kotak / jurai dalam', 'Box / valley') }]} onChange={set('shape')} />
      <Stats cols={4}>
        <Stat label={t('Luas efektif', 'Effective area')} value={`${fmt(A, 1)} m²`} />
        <Stat label={t('Debit hujan', 'Runoff')} value={`${fmt(Q, 2)} L/s`} sub={t(`${fmt(perOutlet, 2)} L/s per pipa`, `${fmt(perOutlet, 2)} L/s per downpipe`)} />
        <Stat label={t('Talang', 'Gutter')} value={g ? g.label : t('terlalu besar, tambah pipa tegak', 'too much, add downpipes')} tone={g ? 'good' : 'bad'} sub={g ? t(`kapasitas ${fmt(g.cap, 2)} L/s`, `capacity ${fmt(g.cap, 2)} L/s`) : undefined} />
        <Stat label={t('Pipa tegak', 'Downpipe')} value={p ? `${p.l} × ${outlets}` : t('tambah jumlah pipa', 'add downpipes')} tone={p ? 'good' : 'bad'} sub={p ? t(`kapasitas ${fmt(p.cap, 2)} L/s per pipa`, `capacity ${fmt(p.cap, 2)} L/s each`) : undefined} />
      </Stats>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm tabular-nums">
          <thead className="bg-muted/50 text-left text-xs"><tr><th className="px-2 py-1.5">{t('Pipa tegak', 'Downpipe')}</th><th className="text-right">{t('Kapasitas', 'Capacity')}</th><th className="text-right">{t('Atap per pipa', 'Roof per pipe')}</th><th className="px-2 text-right">{t('Pipa perlu', 'Pipes needed')}</th></tr></thead>
          <tbody className="divide-y">{pipes.map((x) => <tr key={x.l} className={x === p ? 'bg-brand-fill/20 font-medium' : ''}><td className="px-2 py-1">{x.l}</td><td className="text-right">{fmt(x.cap, 2)} L/s</td><td className="text-right">{fmt((x.cap * 3600) / Math.max(dec(s.rain), 1), 0)} m²</td><td className="px-2 text-right">{x.n}</td></tr>)}</tbody>
        </table>
      </div>
      <Note>{t('Luas efektif menambah setengah proyeksi tegak atap karena hujan miring (EN 12056-3). Talang dihitung datar; kemiringan 0,5–1% menambah kapasitas. Jarak antarpipa tegak sebaiknya tidak lebih dari 12–15 m, dan saringan daun di setiap lubang talang.', 'Effective area adds half the roof’s vertical projection for wind-driven rain (EN 12056-3). Gutters are taken as level; a 0.5–1% fall adds capacity. Keep downpipes no more than 12–15 m apart, with a leaf guard at every outlet.')}</Note>
    </div>
  )
}
