import { useState } from 'react'
import { Field, Note, Stat, Stats, Warn, fmt, num } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'

// Stair calculator: floor-to-floor height → number of risers, riser height
// (optrede) and tread depth (antrede) by the step rule 2R + G ≈ 63 cm, run
// length, slope and stringer length, with a check against comfortable
// ranges, a side drawing, and the concrete for a cast stair.

export default function Tangga() {
  const t = useT()
  const [h, setH] = useState('320')
  const [want, setWant] = useState('17,5')
  const [rule, setRule] = useState('63')
  const [width, setWidth] = useState('100')
  const [waist, setWaist] = useState('12')
  const [landing, setLanding] = useState(false)

  const H = num(h)
  const n = Math.max(2, Math.round(H / Math.max(10, num(want))))
  const R = H / n
  const G = Math.max(15, num(rule) - 2 * R)
  const treads = n - 1
  const flights = landing ? 2 : 1
  const landingLen = landing ? num(width) : 0
  const run = treads * G + (landing ? landingLen - G : 0)
  const angle = (Math.atan(R / G) * 180) / Math.PI
  const stringer = Math.sqrt(H ** 2 + (treads * G) ** 2)
  const step = 2 * R + G
  const W = num(width) / 100
  const concrete = W * ((stringer / 100) * (num(waist) / 100) + (n * (R / 100) * (G / 100)) / 2) + (landing ? W * W * (num(waist) / 100) : 0)
  const issues = [
    (R < 15 || R > 19) && t(`Tinggi anak tangga ${fmt(R, 1)} cm di luar 15–19 cm yang nyaman.`, `Riser ${fmt(R, 1)} cm is outside the comfortable 15–19 cm.`),
    (G < 25 || G > 32) && t(`Lebar injakan ${fmt(G, 1)} cm di luar 25–32 cm.`, `Tread ${fmt(G, 1)} cm is outside 25–32 cm.`),
    (angle < 25 || angle > 38) && t(`Kemiringan ${fmt(angle, 1)}° di luar 25–38° yang umum untuk tangga rumah.`, `A ${fmt(angle, 1)}° slope is outside the usual 25–38° for houses.`),
    num(width) < 80 && t('Lebar tangga kurang dari 80 cm terasa sempit untuk dilalui sambil membawa barang.', 'A stair narrower than 80 cm is tight when carrying things.'),
  ].filter(Boolean) as string[]

  // Side view, scaled to fit.
  const vw = 520
  const vh = 300
  const sc = Math.min((vw - 40) / Math.max(1, run), (vh - 40) / Math.max(1, H))
  let path = `M20 ${vh - 20}`
  let x = 0
  let y = 0
  const half = Math.ceil(n / 2)
  for (let i = 1; i <= n; i++) {
    y += R
    path += ` L${20 + x * sc} ${vh - 20 - y * sc}`
    if (i < n) {
      x += landing && i === half ? landingLen : G
      path += ` L${20 + x * sc} ${vh - 20 - y * sc}`
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Tinggi lantai ke lantai (cm)', 'Floor to floor height (cm)')} value={h} onChange={setH} />
        <Field label={t('Tinggi anak tangga diinginkan (cm)', 'Wanted riser (cm)')} value={want} onChange={setWant} hint={t('umumnya 17–18', 'usually 17–18')} />
        <Field label={t('Rumus langkah 2R + G (cm)', 'Step rule 2R + G (cm)')} value={rule} onChange={setRule} hint="60–65" />
        <Field label={t('Lebar tangga (cm)', 'Stair width (cm)')} value={width} onChange={setWidth} />
        <Field label={t('Tebal pelat tangga beton (cm)', 'Concrete waist (cm)')} value={waist} onChange={setWaist} />
        <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={landing} onChange={(e) => setLanding(e.target.checked)} />{t('Pakai bordes di tengah', 'Landing halfway')}</label>
      </div>
      <Stats cols={4}>
        <Stat label={t('Jumlah anak tangga (optrede)', 'Risers')} value={String(n)} sub={t(`${treads} injakan`, `${treads} treads`)} />
        <Stat label={t('Tinggi anak tangga', 'Riser height')} value={`${fmt(R, 1)} cm`} />
        <Stat label={t('Lebar injakan (antrede)', 'Tread depth')} value={`${fmt(G, 1)} cm`} sub={`2R + G = ${fmt(step, 1)} cm`} />
        <Stat label={t('Kemiringan', 'Slope')} value={`${fmt(angle, 1)}°`} />
        <Stat label={t('Panjang lantai terpakai', 'Run length')} value={`${fmt(run / 100, 2)} m`} sub={landing ? t(`termasuk bordes ${fmt(landingLen / 100, 2)} m`, `incl. ${fmt(landingLen / 100, 2)} m landing`) : undefined} />
        <Stat label={t('Panjang ibu tangga', 'Stringer length')} value={`${fmt(stringer / 100, 2)} m`} sub={landing ? t(`${flights} lengan`, `${flights} flights`) : undefined} />
        <Stat label={t('Beton tangga', 'Stair concrete')} value={`${fmt(concrete, 2)} m³`} sub={t('pelat + segitiga anak tangga', 'waist + step wedges')} />
      </Stats>
      {issues.length > 0 && <Warn>{issues.join(' ')}</Warn>}
      <svg viewBox={`0 0 ${vw} ${vh}`} className="w-full max-w-xl rounded-xl border bg-muted/20" role="img" aria-label={t('Gambar samping tangga', 'Stair side view')}>
        <path d={path} fill="none" stroke="currentColor" strokeWidth="2" />
        <line x1="20" y1={vh - 20} x2={20 + run * sc} y2={vh - 20} stroke="currentColor" strokeOpacity=".3" />
        <text x={20 + (run * sc) / 2} y={vh - 5} textAnchor="middle" fontSize="12" fill="currentColor">{fmt(run / 100, 2)} m</text>
        <text x={vw - 10} y={vh - 20 - (H * sc) / 2} textAnchor="end" fontSize="12" fill="currentColor">{fmt(H / 100, 2)} m</text>
      </svg>
      <Note>{t('Rumus langkah 2R + G = 60–65 cm membuat langkah terasa alami. Hasil ini untuk perencanaan awal; tulangan dan detail struktur tangga beton tetap dihitung oleh ahli struktur.', 'The 2R + G = 60–65 cm rule makes steps feel natural. This is for early planning; reinforcement and structural details of a concrete stair are still for a structural engineer.')}</Note>
    </div>
  )
}
