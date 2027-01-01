import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'

// Earth rod sizing: soil resistivity (typed or by soil type), rod length and
// diameter → resistance of one rod (Dwight: R = ρ/(2πL)·(ln(4L/d) − 1)),
// then rods in a line spaced about one rod length apart with the usual
// mutual-resistance factor, how many reach a target, and the length one
// rod alone would need.

const SOILS: [string, string, number][] = [
  ['Tanah rawa / lumpur', 'Marsh / mud', 30],
  ['Tanah liat / ladang', 'Clay / farmland', 100],
  ['Pasir basah', 'Wet sand', 200],
  ['Kerikil basah', 'Wet gravel', 500],
  ['Pasir / kerikil kering', 'Dry sand / gravel', 1000],
  ['Tanah berbatu', 'Rocky ground', 3000],
]
// Multiplier F for n rods in a line, spacing ≈ rod length: R ≈ F · R1 / n.
const F: [number, number][] = [[1, 1], [2, 1.16], [3, 1.29], [4, 1.36], [8, 1.68], [12, 1.8], [16, 1.92], [20, 2], [24, 2.16]]
function factor(n: number) {
  for (let i = 1; i < F.length; i++) if (n <= F[i][0]) { const [n0, f0] = F[i - 1], [n1, f1] = F[i]; return f0 + ((f1 - f0) * (n - n0)) / (n1 - n0) }
  return 2.16 + (n - 24) * 0.02
}
const single = (rho: number, L: number, dMm: number) => (L > 0 && dMm > 0 ? (rho / (2 * Math.PI * L)) * (Math.log((4 * L) / (dMm / 1000)) - 1) : 0)

interface S { soil: string; rho: string; L: string; d: string; target: string }

export default function Grounding() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('kalkulator-grounding', () => ({ soil: '1', rho: '100', L: '3', d: '16', target: '5' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const rho = dec(s.rho), L = dec(s.L), d = dec(s.d), target = dec(s.target)
  const r1 = single(rho, L, d)
  const rN = (n: number) => (factor(n) * r1) / n
  let n = 1
  while (target > 0 && rN(n) > target && n < 60) n++
  const reach = target > 0 && rN(n) <= target
  // Length one rod would need: solve single(L) = target by bisection.
  let lo = 0.5, hi = 200
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (single(rho, m, d) > target) lo = m; else hi = m }
  const needL = target > 0 && single(rho, 200, d) <= target ? hi : null

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm"><span>{t('Jenis tanah', 'Soil type')}</span>
        <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.soil} onChange={(e) => setS({ ...s, soil: e.target.value, rho: String(SOILS[+e.target.value][2]) })}>
          {SOILS.map(([id, e, r], i) => <option key={i} value={i}>{en ? e : id} · ±{r} Ω·m</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Resistivitas tanah ρ (Ω·m)', 'Soil resistivity ρ (Ω·m)')} value={s.rho} onChange={set('rho')} hint={t('dari ukur Wenner bila ada', 'from a Wenner test if you have one')} />
        <Field label={t('Panjang batang (m)', 'Rod length (m)')} value={s.L} onChange={set('L')} />
        <Field label={t('Diameter batang (mm)', 'Rod diameter (mm)')} value={s.d} onChange={set('d')} hint={t('5/8″ = 16 mm', '5/8″ = 16 mm')} />
        <Field label={t('Target tahanan (Ω)', 'Target resistance (Ω)')} value={s.target} onChange={set('target')} hint={t('instalasi rumah ≤ 5 Ω', 'house installation ≤ 5 Ω')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Tahanan 1 batang', 'One rod')} value={`${fmt(r1, 2)} Ω`} tone={r1 <= target ? 'good' : 'bad'} />
        <Stat label={t('Jumlah batang', 'Rods needed')} value={reach ? String(n) : '> 60'} tone={reach ? 'good' : 'bad'} sub={reach ? t(`${fmt(rN(n), 2)} Ω, jarak ≥ ${fmt(L, 1)} m`, `${fmt(rN(n), 2)} Ω, spaced ≥ ${fmt(L, 1)} m`) : t('perbaiki tanah atau pakai plat/mesh', 'treat the soil or use a plate/mesh')} />
        <Stat label={t('Atau satu batang sepanjang', 'Or one rod of length')} value={needL === null ? '–' : `${fmt(needL, 1)} m`} sub={t('ditanam dalam / disambung', 'driven deep / coupled')} />
        <Stat label={t('Kabel BC penghubung', 'Bare copper link')} value={reach && n > 1 ? `±${fmt((n - 1) * L + 2, 0)} m` : '–'} sub="BC 50 mm²" />
      </Stats>
      <div className="overflow-x-auto">
        <table className="w-full text-sm tabular-nums">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Jumlah batang', 'Rods')}</th>{[1, 2, 3, 4, 6, 8, 12].map((k) => <th key={k} className="text-right">{k}</th>)}</tr></thead>
          <tbody><tr><td className="py-1">{t('Tahanan (Ω)', 'Resistance (Ω)')}</td>{[1, 2, 3, 4, 6, 8, 12].map((k) => <td key={k} className={`text-right ${rN(k) <= target ? 'text-green-600 dark:text-green-400' : ''}`}>{fmt(rN(k), 2)}</td>)}</tr></tbody>
        </table>
      </div>
      <Note>{t('Rumus Dwight untuk batang tegak dan faktor susunan garis lurus berjarak sekitar satu panjang batang. Resistivitas berubah menurut musim (tanah kering di kemarau), jadi ukur ulang dengan earth tester setelah pemasangan. PUIL 2011 mensyaratkan tahanan pembumian sekecil mungkin; 5 Ω lazim untuk rumah, penangkal petir dan peralatan sensitif sering minta lebih rendah.', 'Dwight’s formula for vertical rods and a straight-line factor with spacing about one rod length. Resistivity changes with the season (dry soil in the dry season), so measure with an earth tester after installing. 5 Ω is common for houses; lightning protection and sensitive equipment often ask for less.')}</Note>
    </div>
  )
}
