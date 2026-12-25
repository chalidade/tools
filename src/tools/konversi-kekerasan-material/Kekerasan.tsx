import { Field, Note, Stat, Stats, fmt, dec } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Hardness conversion for steel: Rockwell C ⇄ Vickers ⇄ Brinell, by linear
// interpolation in an approximate ASTM E140-style table for non-austenitic
// steels, with an estimated tensile strength (≈ 3.45 × HB MPa) and what
// the level usually means (soft, tool steel, file-hard).

// HRC, HV, HB (null where Brinell is outside its range)
const T: [number, number, number | null][] = [
  [20, 238, 226], [22, 248, 237], [25, 266, 253], [28, 286, 271], [30, 302, 286], [32, 318, 301], [35, 345, 327], [38, 372, 353],
  [40, 392, 371], [42, 412, 390], [45, 446, 421], [48, 484, 456], [50, 513, 481], [52, 544, 512], [55, 595, 560], [58, 653, 615],
  [60, 697, 654], [62, 746, null], [65, 832, null], [68, 940, null],
]
type Scale = 'hrc' | 'hv' | 'hb'
const col: Record<Scale, number> = { hrc: 0, hv: 1, hb: 2 }

function convert(v: number, from: Scale) {
  const c = col[from]
  const rows = T.filter((r) => r[c] !== null)
  if (v < (rows[0][c] as number) || v > (rows[rows.length - 1][c] as number)) return null
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i]
    const bc = b[c] as number, ac = a[c] as number
    if (v <= bc) {
      const k = (v - ac) / (bc - ac)
      const lerp = (j: number) => { const x = a[j], y = b[j]; return x === null || y === null ? null : x + k * (y - x) }
      return { hrc: lerp(0)!, hv: lerp(1)!, hb: lerp(2) }
    }
  }
  return null
}

const meaning = (hrc: number): [string, string] =>
  hrc < 25 ? ['Baja lunak/dinormalisasi, mudah dibubut', 'Soft/normalised steel, easy to machine'] : hrc < 40 ? ['Baja dikeraskan-temper (poros, baut 10.9)', 'Quenched and tempered (shafts, 10.9 bolts)'] : hrc < 55 ? ['Keras: pegas, pahat kayu, cetakan', 'Hard: springs, chisels, dies'] : hrc < 62 ? ['Sangat keras: pisau, bantalan, mata bor', 'Very hard: knives, bearings, drills'] : ['Setara kikir/perkakas potong keras', 'File-hard / cutting tools']

export default function Kekerasan() {
  const t = useT()
  const [s, setS] = useSaved<{ from: Scale; v: string }>('konversi-kekerasan-material', () => ({ from: 'hrc', v: '45' }))
  const r = convert(dec(s.v), s.from)
  const m = r ? meaning(r.hrc) : null
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Dari skala', 'From scale')} value={s.from} options={[{ value: 'hrc', label: 'Rockwell C (HRC)' }, { value: 'hv', label: 'Vickers (HV)' }, { value: 'hb', label: 'Brinell (HB)' }]} onChange={(v) => setS({ ...s, from: v as Scale })} />
        <div className="w-40"><Field label={t('Nilai', 'Value')} value={s.v} onChange={(v) => setS({ ...s, v })} /></div>
      </div>
      {r ? (
        <Stats cols={4}>
          <Stat label="HRC" value={fmt(r.hrc, 1)} tone={s.from === 'hrc' ? undefined : 'good'} />
          <Stat label="HV" value={fmt(r.hv, 0)} tone={s.from === 'hv' ? undefined : 'good'} />
          <Stat label="HB" value={r.hb === null ? t('di luar rentang', 'out of range') : fmt(r.hb, 0)} tone={s.from === 'hb' || r.hb === null ? undefined : 'good'} />
          <Stat label={t('Perkiraan kuat tarik', 'Approx. tensile strength')} value={r.hb === null ? '–' : `${fmt(r.hb * 3.45, 0)} MPa`} sub={m ? t(m[0], m[1]) : undefined} />
        </Stats>
      ) : (
        <p className="text-sm text-red-500">{t('Di luar rentang tabel (HRC 20–68, HV 238–940, HB 226–654).', 'Outside the table range (HRC 20–68, HV 238–940, HB 226–654).')}</p>
      )}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm tabular-nums">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-2 py-1.5 text-right">HRC</th><th className="text-right">HV</th><th className="px-2 text-right">HB</th></tr></thead>
          <tbody className="divide-y">{T.map(([c, v, b]) => <tr key={c} className={r && Math.abs(r.hrc - c) < 1.5 ? 'bg-brand-fill/20' : ''}><td className="px-2 py-1 text-right">{c}</td><td className="text-right">{v}</td><td className="px-2 text-right">{b ?? '–'}</td></tr>)}</tbody>
        </table>
      </div>
      <Note>{t('Konversi antar skala kekerasan selalu perkiraan dan hanya berlaku untuk baja karbon dan baja paduan rendah (bukan stainless austenitik, besi tuang atau logam non-besi). Untuk sertifikat, uji langsung dengan skala yang diminta.', 'Converting between hardness scales is always approximate and holds only for carbon and low-alloy steels (not austenitic stainless, cast iron or non-ferrous metals). For certificates, test directly on the required scale.')}</Note>
    </div>
  )
}
