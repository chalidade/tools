import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Heat stress index (ISBB / WBGT) from natural wet bulb, globe and dry
// bulb temperatures, indoors or outdoors in the sun → the index, and the
// work–rest pattern allowed for the workload under the limit values of
// Permenaker 5/2018 (acclimatised workers), with the workload estimated
// from typical tasks.

// rows: share of work per hour; columns: light, moderate, heavy, very heavy (°C ISBB)
const NAB: [string, string, (number | null)[]][] = [
  ['75–100%', '75–100%', [31.0, 28.0, null, null]],
  ['50–75%', '50–75%', [31.0, 29.0, 27.5, null]],
  ['25–50%', '25–50%', [32.0, 30.0, 29.0, 28.0]],
  ['0–25%', '0–25%', [32.5, 31.5, 30.5, 30.0]],
]
const LOAD: [string, string, string, string][] = [
  ['Ringan', 'Light', '≤ 200 kkal/jam', 'duduk, mengemudi, kerja tangan ringan'],
  ['Sedang', 'Moderate', '200–350 kkal/jam', 'berjalan sambil mengangkat, mengecat, menggergaji'],
  ['Berat', 'Heavy', '350–500 kkal/jam', 'menyekop, menggali, memalu, mendorong beban'],
  ['Sangat berat', 'Very heavy', '> 500 kkal/jam', 'menyekop cepat, naik tangga membawa beban'],
]
const LOAD_EN = ['sitting, driving, light hand work', 'walking with lifting, painting, sawing', 'shovelling, digging, hammering, pushing loads', 'fast shovelling, climbing with loads']
const WORK = [['45–60 menit kerja/jam', '45–60 min work/h'], ['30–45 menit kerja/jam', '30–45 min work/h'], ['15–30 menit kerja/jam', '15–30 min work/h'], ['≤ 15 menit kerja/jam', '≤ 15 min work/h']]

/** ISBB in °C; outdoor in sun uses the dry bulb, indoor (no sun) does not. */
export const isbb = (nwb: number, globe: number, dry: number, outdoor: boolean) => (outdoor ? 0.7 * nwb + 0.2 * globe + 0.1 * dry : 0.7 * nwb + 0.3 * globe)

interface S { place: 'luar' | 'dalam'; nwb: string; globe: string; dry: string; load: string }

export default function Isbb() {
  const t = useT()
  const [s, setS] = useSaved<S>('heat-stress-isbb-wbgt', () => ({ place: 'luar', nwb: '26', globe: '38', dry: '33', load: '1' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const v = isbb(dec(s.nwb), dec(s.globe), dec(s.dry), s.place === 'luar')
  const col = Number(s.load)
  const ok = NAB.findIndex((r) => r[2][col] !== null && v <= (r[2][col] as number))
  const L = LOAD[col]

  return (
    <div className="space-y-5">
      <Segmented label={t('Lokasi kerja', 'Workplace')} value={s.place} options={[{ value: 'luar', label: t('Luar ruang, kena matahari', 'Outdoors in sun') }, { value: 'dalam', label: t('Dalam ruang / teduh', 'Indoors / shade') }]} onChange={set('place')} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Suhu basah alami (°C)', 'Natural wet bulb (°C)')} value={s.nwb} onChange={set('nwb')} />
        <Field label={t('Suhu bola / globe (°C)', 'Globe (°C)')} value={s.globe} onChange={set('globe')} />
        {s.place === 'luar' && <Field label={t('Suhu kering (°C)', 'Dry bulb (°C)')} value={s.dry} onChange={set('dry')} />}
        <label className="block space-y-1 text-sm"><span>{t('Beban kerja', 'Workload')}</span>
          <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.load} onChange={(e) => setS({ ...s, load: e.target.value })}>
            {LOAD.map(([id, en, k], i) => <option key={i} value={i}>{t(id, en)} ({k})</option>)}
          </select>
        </label>
      </div>
      <Stats cols={3}>
        <Stat label="ISBB / WBGT" value={`${fmt(v, 1)} °C`} sub={s.place === 'luar' ? '0,7 Tnwb + 0,2 Tg + 0,1 Ta' : '0,7 Tnwb + 0,3 Tg'} />
        <Stat label={t('Pengaturan kerja', 'Work pattern')} value={ok >= 0 ? t(WORK[ok][0], WORK[ok][1]) : t('hentikan kerja', 'stop work')} tone={ok === 0 ? 'good' : 'bad'} sub={ok > 0 ? t('sisanya istirahat di tempat sejuk', 'rest the remainder somewhere cool') : ok < 0 ? t('di atas semua NAB untuk beban ini', 'above every limit for this load') : t('kerja normal dengan minum cukup', 'normal work with enough water')} />
        <Stat label={t('Beban kerja', 'Workload')} value={t(L[0], L[1])} sub={t(L[3], LOAD_EN[col])} />
      </Stats>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm tabular-nums">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-2 py-1.5 text-left">{t('Waktu kerja per jam', 'Work per hour')}</th>{LOAD.map(([id, en], i) => <th key={i} className={`px-2 text-right ${i === col ? 'text-brand-2' : ''}`}>{t(id, en)}</th>)}</tr></thead>
          <tbody className="divide-y">{NAB.map(([id, en, vals], i) => <tr key={i} className={i === ok ? 'bg-brand-fill/20 font-medium' : ''}><td className="px-2 py-1">{t(id, en)}</td>{vals.map((x, j) => <td key={j} className={`px-2 text-right ${x !== null && j === col && v > x ? 'text-red-500' : ''}`}>{x === null ? '–' : fmt(x, 1)}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <Note>{t('NAB iklim kerja panas mengikuti lampiran Permenaker No. 5 Tahun 2018 untuk pekerja yang sudah teraklimatisasi (°C ISBB). Ukur dengan alat WBGT (heat stress monitor) setinggi perut pekerja. Sediakan air minum sejuk, tempat teduh, dan perhatikan tanda heat stroke: bingung, kulit panas kering, pingsan.', 'Heat limits follow the appendix of Permenaker No. 5 of 2018 for acclimatised workers (°C WBGT). Measure with a WBGT heat stress monitor at the worker’s waist height. Provide cool drinking water and shade, and watch for heat stroke: confusion, hot dry skin, collapse.')}</Note>
    </div>
  )
}
