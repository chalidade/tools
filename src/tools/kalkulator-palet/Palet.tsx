import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { bestLayer } from './pallet'

// Palletising: pallet size, height and load limits and the carton size and
// weight → the best layer pattern (one or two orientations), cartons per
// layer, layers, cartons per pallet, load height and weight, how much of the
// pallet area is used, and a top view of the layer.

interface S { pal: string; L: string; W: string; ph: string; maxH: string; maxKg: string; l: string; w: string; h: string; kg: string; over: string }
const PALLETS: [string, string, string, string][] = [['1200x1000', '1200 × 1000 (Indonesia / Asia)', '1200', '1000'], ['1200x800', '1200 × 800 (Euro)', '1200', '800'], ['1100x1100', '1100 × 1100 (Asia)', '1100', '1100'], ['custom', 'lain', '', '']]

export default function Palet() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-palet', () => ({ pal: '1200x1000', L: '1200', W: '1000', ph: '150', maxH: '1500', maxKg: '1000', l: '400', w: '300', h: '250', kg: '12', over: '0' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const over = dec(s.over)
  const L = dec(s.L) + 2 * over, W = dec(s.W) + 2 * over
  const lay = bestLayer(L, W, dec(s.l), dec(s.w))
  const byH = dec(s.h) ? Math.floor((dec(s.maxH) - dec(s.ph)) / dec(s.h) + 1e-9) : 0
  const byKg = dec(s.kg) && lay.count ? Math.floor(dec(s.maxKg) / (dec(s.kg) * lay.count) + 1e-9) : byH
  const layers = Math.max(0, Math.min(byH, byKg))
  const total = layers * lay.count
  const used = L && W ? (lay.count * dec(s.l) * dec(s.w)) / (dec(s.L) * dec(s.W)) : 0
  const sc = 300 / Math.max(L, W, 1)

  return (
    <div className="space-y-5">
      <Segmented label={t('Ukuran palet (mm)', 'Pallet size (mm)')} value={s.pal} options={PALLETS.map(([v, l]) => ({ value: v, label: v === 'custom' ? t('lain', 'other') : l }))} onChange={(v) => { const p = PALLETS.find((x) => x[0] === v)!; setS({ ...s, pal: v, L: p[2] || s.L, W: p[3] || s.W }) }} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Field label={t('Panjang palet (mm)', 'Pallet length (mm)')} value={s.L} onChange={(v) => setS({ ...s, L: v, pal: 'custom' })} />
        <Field label={t('Lebar palet (mm)', 'Pallet width (mm)')} value={s.W} onChange={(v) => setS({ ...s, W: v, pal: 'custom' })} />
        <Field label={t('Tinggi palet (mm)', 'Pallet height (mm)')} value={s.ph} onChange={set('ph')} />
        <Field label={t('Tinggi maks. muatan (mm)', 'Max load height (mm)')} value={s.maxH} onChange={set('maxH')} hint={t('termasuk palet', 'incl. pallet')} />
        <Field label={t('Beban maks. (kg)', 'Max load (kg)')} value={s.maxKg} onChange={set('maxKg')} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Field label={t('Panjang kardus (mm)', 'Carton length (mm)')} value={s.l} onChange={set('l')} />
        <Field label={t('Lebar kardus (mm)', 'Carton width (mm)')} value={s.w} onChange={set('w')} />
        <Field label={t('Tinggi kardus (mm)', 'Carton height (mm)')} value={s.h} onChange={set('h')} />
        <Field label={t('Berat per kardus (kg)', 'Carton weight (kg)')} value={s.kg} onChange={set('kg')} />
        <Field label={t('Boleh menjorok (mm/sisi)', 'Overhang allowed (mm/side)')} value={s.over} onChange={set('over')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Kardus per palet', 'Cartons per pallet')} value={fmt(total, 0)} tone="good" sub={t(`${lay.count} per lapis × ${layers} lapis`, `${lay.count} per layer × ${layers} layers`)} />
        <Stat label={t('Tinggi muatan', 'Load height')} value={`${fmt(dec(s.ph) + layers * dec(s.h), 0)} mm`} sub={byKg < byH ? t('dibatasi berat', 'limited by weight') : t('dibatasi tinggi', 'limited by height')} />
        <Stat label={t('Berat muatan', 'Load weight')} value={`${fmt(total * dec(s.kg), 0)} kg`} />
        <Stat label={t('Luas palet terpakai', 'Pallet area used')} value={`${fmt(used * 100, 0)}%`} tone={used >= 0.85 ? 'good' : 'bad'} />
      </Stats>
      <div className="flex flex-wrap items-start gap-4">
        <svg viewBox={`-4 -4 ${L * sc + 8} ${W * sc + 8}`} className="w-full max-w-sm rounded-lg border bg-white" role="img" aria-label={t('Susunan satu lapis', 'One layer')}>
          <rect x={over * sc} y={over * sc} width={dec(s.L) * sc} height={dec(s.W) * sc} fill="#d6b98c" stroke="#8a6d3b" />
          {lay.boxes.map((b, i) => <rect key={i} x={b.x * sc + 1} y={b.y * sc + 1} width={b.w * sc - 2} height={b.h * sc - 2} fill={b.rot ? '#93c5fd' : '#c8f03c'} stroke="#333" strokeWidth="0.8" />)}
        </svg>
        <p className="max-w-xs text-sm text-muted-foreground">{t('Tampak atas satu lapis. Warna beda = kardus diputar 90°. Untuk kestabilan, balik susunan lapis berikutnya (putar 180°) agar sambungan tidak segaris.', 'Top view of one layer. A different colour = carton turned 90°. For stability, turn every other layer 180° so the seams do not line up.')}</p>
      </div>
      <Note>{t('Kardus selalu tegak (tinggi tidak diputar). Pola dicari dari satu arah, arah diputar, dan campuran dua blok. Sisakan ruang untuk stretch film dan pastikan beban palet sesuai kemampuan palet dan rak.', 'Cartons stay upright (height is not turned). Patterns tried: one orientation, turned, and two-block mixes. Leave room for stretch film and keep the load within what the pallet and racking can take.')}</Note>
    </div>
  )
}
