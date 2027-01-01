import { FileSpreadsheet, Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Concrete strength from lab tests: each specimen's shape, age and failure
// load → strength in MPa, corrected to 28 days and to a 150 × 300 mm
// cylinder, then mean, standard deviation, characteristic strength, and the
// acceptance rules for a specified fc′ (average of 3 consecutive ≥ fc′; no
// test below fc′ − 3.5 MPa, or 0.9 fc′ above 35 MPa). Plus a K ⇄ fc′ converter.

const SPECS: Record<string, [string, string, number, number]> = {
  s15: ['Silinder 15×30 cm', 'Cylinder 150×300 mm', (Math.PI * 150 * 150) / 4, 1],
  s10: ['Silinder 10×20 cm', 'Cylinder 100×200 mm', (Math.PI * 100 * 100) / 4, 1],
  k15: ['Kubus 15 cm', 'Cube 150 mm', 150 * 150, 0.83],
  k20: ['Kubus 20 cm', 'Cube 200 mm', 200 * 200, 0.83 / 0.95],
}
// Strength gain relative to 28 days (portland cement, PBI 1971 table).
const AGE: [number, number][] = [[3, 0.4], [7, 0.65], [14, 0.88], [21, 0.95], [28, 1], [90, 1.2]]
function ageFactor(d: number) {
  if (d <= AGE[0][0]) return AGE[0][1]
  for (let i = 1; i < AGE.length; i++) if (d <= AGE[i][0]) { const [d0, f0] = AGE[i - 1], [d1, f1] = AGE[i]; return f0 + ((f1 - f0) * (d - d0)) / (d1 - d0) }
  return AGE[AGE.length - 1][1]
}
const KG = 10.197 // kg/cm² per MPa

interface Row { id: string; code: string; spec: string; age: string; kn: string }
interface S { fc: string; rows: Row[]; k: string; f: string }

export default function Beton() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-kuat-tekan-beton', () => ({
    fc: '25', k: '300', f: '',
    rows: [
      { id: rowId(), code: 'B1', spec: 's15', age: '28', kn: '520' },
      { id: rowId(), code: 'B2', spec: 's15', age: '28', kn: '495' },
      { id: rowId(), code: 'B3', spec: 's15', age: '28', kn: '470' },
      { id: rowId(), code: 'B4', spec: 's15', age: '7', kn: '330' },
    ],
  }))
  const fc = num(s.fc)
  const rows = s.rows.map((r) => {
    const sp = SPECS[r.spec]
    const raw = (num(r.kn) * 1000) / sp[2]
    const f28 = (raw * sp[3]) / ageFactor(num(r.age) || 28)
    return { r, raw, f28 }
  }).filter((x) => x.raw > 0)
  const vals = rows.map((x) => x.f28)
  const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
  const sd = vals.length > 1 ? Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / (vals.length - 1)) : 0
  const charac = mean - 1.64 * sd
  const minAllowed = fc > 35 ? 0.9 * fc : fc - 3.5
  const lowOnes = rows.filter((x) => x.f28 < minAllowed)
  const runs = vals.length >= 3 ? vals.slice(2).map((_, i) => (vals[i] + vals[i + 1] + vals[i + 2]) / 3) : []
  const runsOk = runs.every((v) => v >= fc)
  const pass = vals.length > 0 && lowOnes.length === 0 && runsOk && (runs.length > 0 || mean >= fc)
  const upd = (id: string, p: Partial<Row>) => setS({ ...s, rows: s.rows.map((r) => (r.id === id ? { ...r, ...p } : r)) })
  const kToFc = (K: number) => (K * 0.83) / KG
  const fcToK = (f: number) => (f * KG) / 0.83

  return (
    <div className="space-y-5">
      <div className="max-w-xs"><Field label={t('Mutu rencana fc\u2032 (MPa)', 'Specified fc\u2032 (MPa)')} value={s.fc} onChange={(v) => setS({ ...s, fc: v })} hint={t(`setara ±K-${fmt(fcToK(fc), 0)}`, `≈ K-${fmt(fcToK(fc), 0)}`)} /></div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm tabular-nums">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Kode', 'Code')}</th><th>{t('Benda uji', 'Specimen')}</th><th className="text-right">{t('Umur (hari)', 'Age (days)')}</th><th className="text-right">{t('Beban hancur (kN)', 'Failure load (kN)')}</th><th className="text-right">{t('Kuat tekan', 'Strength')}</th><th className="text-right">{t('Setara fc\u2032 28 hr', 'Equiv. 28-day fc\u2032')}</th><th /></tr></thead>
          <tbody className="divide-y">
            {s.rows.map((r) => {
              const x = rows.find((y) => y.r.id === r.id)
              return (
                <tr key={r.id}>
                  <td className="py-1 pr-2"><input className={`${inputCls} h-8 max-w-20 py-1`} value={r.code} onChange={(e) => upd(r.id, { code: e.target.value })} aria-label={t('Kode', 'Code')} /></td>
                  <td className="pr-2"><select className="h-8 rounded-lg border bg-background px-2" value={r.spec} onChange={(e) => upd(r.id, { spec: e.target.value })} aria-label={t('Benda uji', 'Specimen')}>{Object.entries(SPECS).map(([k, [id, en]]) => <option key={k} value={k}>{t(id, en)}</option>)}</select></td>
                  <td className="pr-2"><input className={`${inputCls} ml-auto h-8 max-w-20 py-1 text-right`} inputMode="numeric" value={r.age} onChange={(e) => upd(r.id, { age: e.target.value })} aria-label={t('Umur', 'Age')} /></td>
                  <td className="pr-2"><input className={`${inputCls} ml-auto h-8 max-w-28 py-1 text-right`} inputMode="decimal" value={r.kn} onChange={(e) => upd(r.id, { kn: e.target.value })} aria-label="kN" /></td>
                  <td className="pr-2 text-right">{x ? `${fmt(x.raw, 2)} MPa` : '–'}</td>
                  <td className={`pr-2 text-right font-medium ${x && x.f28 < minAllowed ? 'text-red-500' : ''}`}>{x ? `${fmt(x.f28, 2)} MPa` : '–'}</td>
                  <td><button type="button" onClick={() => setS({ ...s, rows: s.rows.filter((y) => y.id !== r.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={() => setS({ ...s, rows: [...s.rows, { id: rowId(), code: `B${s.rows.length + 1}`, spec: s.rows.at(-1)?.spec ?? 's15', age: '28', kn: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah benda uji', 'Add specimen')}</button>
      <Stats cols={4}>
        <Stat label={t('Rata-rata (28 hari)', 'Mean (28-day)')} value={`${fmt(mean, 2)} MPa`} sub={`≈ K-${fmt(fcToK(mean), 0)}`} />
        <Stat label={t('Simpangan baku', 'Standard deviation')} value={`${fmt(sd, 2)} MPa`} />
        <Stat label={t('Kuat tekan karakteristik', 'Characteristic strength')} value={`${fmt(charac, 2)} MPa`} sub={t('rata-rata − 1,64 s', 'mean − 1.64 s')} />
        <Stat label={t('Penerimaan', 'Acceptance')} value={vals.length ? (pass ? t('Memenuhi', 'Passes') : t('Tidak memenuhi', 'Fails')) : '–'} tone={vals.length ? (pass ? 'good' : 'bad') : undefined} sub={lowOnes.length ? t(`${lowOnes.length} hasil < ${fmt(minAllowed, 1)} MPa`, `${lowOnes.length} below ${fmt(minAllowed, 1)} MPa`) : !runsOk ? t('rata-rata 3 berurutan < fc\u2032', 'a 3-test average < fc\u2032') : undefined} />
      </Stats>
      <button type="button" disabled={!rows.length} onClick={() => saveXlsx('uji-tekan-beton.xlsx', [{ name: t('Uji tekan', 'Tests'), rows: [[t('Kode', 'Code'), t('Benda uji', 'Specimen'), t('Umur', 'Age'), 'kN', 'MPa', t('fc\u2032 28 hari', '28-day fc\u2032')], ...rows.map((x) => [x.r.code, SPECS[x.r.spec][0], num(x.r.age), num(x.r.kn), +x.raw.toFixed(2), +x.f28.toFixed(2)]), [], [t('Rata-rata', 'Mean'), null, null, null, null, +mean.toFixed(2)], [t('Simpangan baku', 'Std dev'), null, null, null, null, +sd.toFixed(2)]] }])} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><FileSpreadsheet className="size-4" />Excel</button>
      <fieldset className="space-y-3 rounded-lg border p-3">
        <legend className="px-1 text-sm font-medium">{t('Konversi mutu K ⇄ fc\u2032', 'Grade converter K ⇄ fc\u2032')}</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label={t('Mutu K (kg/cm², kubus)', 'K grade (kg/cm², cube)')} value={s.k} onChange={(v) => setS({ ...s, k: v })} />
          <Stat label="fc′" value={`${fmt(kToFc(num(s.k)), 1)} MPa`} />
          <Field label="fc′ (MPa)" value={s.f} onChange={(v) => setS({ ...s, f: v })} />
          <Stat label={t('Mutu K', 'K grade')} value={s.f ? `K-${fmt(fcToK(num(s.f)), 0)}` : '–'} />
        </div>
      </fieldset>
      <Note>{t('Konversi kubus ke silinder memakai faktor 0,83 dan koreksi umur dari tabel PBI 1971, yang lazim dipakai di lapangan; laboratorium bisa memakai faktor sendiri. Aturan penerimaan mengikuti SNI 2847:2019; idealnya satu hasil uji adalah rata-rata dua silinder dari adukan yang sama.', 'Cube-to-cylinder uses the common 0.83 factor and age correction from the PBI 1971 table used on Indonesian sites; a lab may use its own factors. Acceptance follows SNI 2847:2019 (as ACI 318); ideally one test result is the average of two cylinders from the same batch.')}</Note>
    </div>
  )
}
