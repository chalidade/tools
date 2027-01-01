import { FileSpreadsheet } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, dec } from '@/components/tool/Form'
import { saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { cutFill, parseGrid } from './grid'

// Earthwork from a grid of spot heights: paste the elevations (one grid row
// per line), the spacing and the design level (plus an optional slope) →
// cut, fill, net, the balance level, truck loads after swell, and a map
// coloured by cut and fill.

interface S { text: string; dx: string; dy: string; design: string; sx: string; sy: string; swell: string; shrink: string; truck: string }

export default function CutFill() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-volume-cut-dan-fill', () => ({
    text: '101.20 100.90 100.50 100.10\n100.95 100.60 100.20 99.80\n100.70 100.30 99.90 99.50\n100.40 100.00 99.60 99.20', dx: '10', dy: '10', design: '100.00', sx: '0', sy: '0', swell: '25', shrink: '10', truck: '7',
  }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const z = parseGrid(s.text)
  const dx = dec(s.dx), dy = dec(s.dy)
  const r = z && dx > 0 && dy > 0 ? cutFill(z, dx, dy, dec(s.design), dec(s.sx), dec(s.sy)) : null
  const loose = r ? r.cut * (1 + dec(s.swell) / 100) : 0
  const fillNeed = r ? r.fill * (1 + dec(s.shrink) / 100) : 0
  const surplus = r ? r.cut - fillNeed : 0
  const trips = dec(s.truck) > 0 ? Math.ceil((Math.abs(surplus) * (1 + dec(s.swell) / 100)) / dec(s.truck)) : 0
  const maxH = r ? Math.max(0.01, ...r.h.flat().map(Math.abs)) : 1

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm">
        <span>{t('Elevasi titik grid (satu baris grid per baris, dipisah spasi)', 'Grid spot heights (one grid row per line, space separated)')}</span>
        <textarea className="min-h-36 w-full rounded-lg border bg-background p-2 font-mono text-sm" value={s.text} onChange={(e) => setS({ ...s, text: e.target.value })} spellCheck={false} />
      </label>
      {!z && <p className="text-sm text-red-500">{t('Grid butuh minimal 2 baris × 2 kolom angka.', 'The grid needs at least 2 rows × 2 columns of numbers.')}</p>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Jarak grid arah X (m)', 'Grid spacing X (m)')} value={s.dx} onChange={set('dx')} />
        <Field label={t('Jarak grid arah Y (m)', 'Grid spacing Y (m)')} value={s.dy} onChange={set('dy')} />
        <Field label={t('Elevasi rencana di titik kiri atas (m)', 'Design level at top-left point (m)')} value={s.design} onChange={set('design')} />
        <Field label={t('Truk (m³ lepas)', 'Truck (loose m³)')} value={s.truck} onChange={set('truck')} />
        <Field label={t('Kemiringan rencana ke kanan (%)', 'Design slope to the right (%)')} value={s.sx} onChange={set('sx')} hint={t('positif = naik', 'positive = up')} />
        <Field label={t('Kemiringan rencana ke bawah (%)', 'Design slope downward (%)')} value={s.sy} onChange={set('sy')} hint={t('positif = turun', 'positive = falls')} />
        <Field label={t('Faktor mengembang galian (%)', 'Swell of cut (%)')} value={s.swell} onChange={set('swell')} />
        <Field label={t('Faktor susut timbunan (%)', 'Fill shrinkage (%)')} value={s.shrink} onChange={set('shrink')} />
      </div>
      {r && z && (
        <>
          <Stats cols={4}>
            <Stat label={t('Volume galian (cut)', 'Cut volume')} value={`${fmt(r.cut, 2)} m³`} sub={t(`lepas ${fmt(loose, 1)} m³`, `loose ${fmt(loose, 1)} m³`)} />
            <Stat label={t('Volume timbunan (fill)', 'Fill volume')} value={`${fmt(r.fill, 2)} m³`} sub={t(`tanah padat dibutuhkan ${fmt(fillNeed, 1)} m³`, `compacted need ${fmt(fillNeed, 1)} m³`)} />
            <Stat label={surplus >= 0 ? t('Sisa tanah dibuang', 'Surplus to haul away') : t('Kekurangan tanah didatangkan', 'Shortfall to import')} value={`${fmt(Math.abs(surplus), 2)} m³`} tone={surplus >= 0 ? 'good' : 'bad'} sub={t(`≈ ${trips} rit truk`, `≈ ${trips} truck loads`)} />
            <Stat label={t('Elevasi seimbang (datar)', 'Balance level (flat)')} value={`${fmt(r.balance, 3)} m`} sub={t(`luas ${fmt(r.area, 0)} m²`, `area ${fmt(r.area, 0)} m²`)} />
          </Stats>
          <div className="overflow-x-auto">
            <svg viewBox={`0 0 ${(z[0].length - 1) * 60 + 60} ${(z.length - 1) * 60 + 40}`} className="w-full max-w-2xl rounded-lg border bg-card" role="img" aria-label={t('Peta galian dan timbunan', 'Cut and fill map')}>
              {r.cells.map((row, i) => row.map((c, j) => {
                const net = c.cut - c.fill
                const a = Math.min(0.85, Math.abs(net) / ((dx * dy * maxH) / 1.5) + 0.12)
                return <rect key={`${i}-${j}`} x={30 + j * 60} y={20 + i * 60} width={60} height={60} fill={net >= 0 ? '#ef4444' : '#3b82f6'} fillOpacity={a} stroke="currentColor" strokeOpacity={0.25} />
              }))}
              {r.h.map((row, i) => row.map((v, j) => (
                <g key={`p${i}-${j}`}>
                  <circle cx={30 + j * 60} cy={20 + i * 60} r={2.5} fill="currentColor" />
                  <text x={30 + j * 60 + 3} y={20 + i * 60 - 4} fontSize={9} fill="currentColor">{v >= 0 ? '+' : ''}{v.toFixed(2)}</text>
                </g>
              )))}
            </svg>
            <p className="mt-1 text-xs text-muted-foreground">{t('Merah = galian, biru = timbunan; angka = tinggi tanah asli dikurangi rencana.', 'Red = cut, blue = fill; numbers = existing minus design height.')}</p>
          </div>
          <button type="button" onClick={() => saveXlsx('cut-fill.xlsx', [{ name: 'Cut Fill', rows: [[t('Baris', 'Row'), t('Kolom', 'Column'), 'Cut (m³)', 'Fill (m³)'], ...r.cells.flatMap((row, i) => row.map((c, j) => [i + 1, j + 1, +c.cut.toFixed(3), +c.fill.toFixed(3)])), [], [t('Total', 'Total'), null, +r.cut.toFixed(3), +r.fill.toFixed(3)]] }])} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><FileSpreadsheet className="size-4" />Excel</button>
        </>
      )}
      <Note>{t('Metode grid empat titik: makin rapat grid, makin teliti untuk tanah yang berombak. Baris pertama teks adalah sisi atas peta. Faktor mengembang dan susut bergantung jenis tanah (lempung mengembang sekitar 25–40%); pakai angka dari penyelidikan tanah bila ada.', 'Four-corner grid method: a denser grid is more accurate on uneven ground. The first text line is the top edge of the map. Swell and shrinkage depend on the soil (clay swells about 25–40%); use figures from a soil survey when you have them.')}</Note>
    </div>
  )
}
