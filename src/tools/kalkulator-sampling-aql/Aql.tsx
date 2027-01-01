import { Field, Note, fmt, inputCls } from '@/components/tool/Form'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { AQLS, LEVELS, plan, type Level } from './aql'

// Acceptance sampling by attributes: lot size, inspection level and the
// AQL for critical, major and minor defects → code letter, how many pieces
// to inspect and the accept/reject numbers for each class (normal
// inspection, single sampling); enter the defects found to get the verdict.

interface Row { aql: string; found: string }
interface S { lot: string; level: Level; rows: Record<'crit' | 'major' | 'minor', Row> }
const CLASSES: ['crit' | 'major' | 'minor', string, string][] = [['crit', 'Kritis', 'Critical'], ['major', 'Mayor', 'Major'], ['minor', 'Minor', 'Minor']]

export default function Aql() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-sampling-aql', () => ({ lot: '5000', level: 'II', rows: { crit: { aql: '0', found: '' }, major: { aql: '2.5', found: '' }, minor: { aql: '4', found: '' } } }))
  const lot = Math.round(Number(s.lot.replace(/\D/g, '')) || 0)
  const setRow = (k: keyof S['rows'], r: Partial<Row>) => setS({ ...s, rows: { ...s.rows, [k]: { ...s.rows[k], ...r } } })
  const results = CLASSES.map(([k, id, en]) => {
    const r = s.rows[k]
    const a = Number(r.aql)
    const p = a > 0 ? plan(lot, s.level, a) : null
    const found = r.found.trim() === '' ? null : Number(r.found)
    return { k, id, en, r, a, p, found }
  })
  const main = results.find((x) => x.p)?.p ?? null
  const n = Math.max(0, ...results.map((x) => x.p?.n ?? 0))

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Ukuran lot (pcs)', 'Lot size (pcs)')} value={s.lot} onChange={(v) => setS({ ...s, lot: v })} />
        <label className="space-y-1 text-sm"><span>{t('Level inspeksi', 'Inspection level')}</span>
          <select className={inputCls} value={s.level} onChange={(e) => setS({ ...s, level: e.target.value as Level })}>{LEVELS.map((l) => <option key={l} value={l}>{l}{l === 'II' ? t(' (umum)', ' (general)') : ''}</option>)}</select>
        </label>
      </div>
      {main && <div className="rounded-lg border p-4">
        <p className="text-sm text-muted-foreground">{t('Ambil sampel acak', 'Draw a random sample of')}</p>
        <p className="text-4xl font-bold tabular-nums">{fmt(n, 0)} pcs</p>
        <p className="text-sm text-muted-foreground">{t(`dari lot ${fmt(lot, 0)} · huruf kode awal ${results.find((x) => x.p)?.p?.letter ?? ''} · inspeksi normal, sampling tunggal`, `from a lot of ${fmt(lot, 0)} · starting code letter ${results.find((x) => x.p)?.p?.letter ?? ''} · normal inspection, single sampling`)}</p>
      </div>}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-3 py-2 text-left">{t('Kelas cacat', 'Defect class')}</th><th className="text-left">AQL</th><th>{t('Sampel', 'Sample')}</th><th>{t('Terima (Ac)', 'Accept (Ac)')}</th><th>{t('Tolak (Re)', 'Reject (Re)')}</th><th>{t('Cacat ditemukan', 'Defects found')}</th><th className="px-3">{t('Hasil', 'Result')}</th></tr></thead>
          <tbody className="divide-y">
            {results.map((x) => {
              const crit0 = x.a === 0
              const ac = crit0 ? 0 : x.p?.ac
              const re = crit0 ? 1 : x.p?.re
              const verdict = x.found === null || ac === undefined ? null : x.found <= ac
              return (
                <tr key={x.k}>
                  <td className="px-3 py-1.5">{t(x.id, x.en)}</td>
                  <td><select className={`${inputCls} h-8 w-24 py-0`} value={x.r.aql} onChange={(e) => setRow(x.k, { aql: e.target.value })} aria-label={`AQL ${x.en}`}><option value="0">{t('0 (tak boleh)', '0 (none)')}</option>{AQLS.map((a) => <option key={a} value={String(a)}>{String(a).replace('.', t(',', '.'))}</option>)}</select></td>
                  <td className="text-center tabular-nums">{crit0 ? fmt(n, 0) : x.p ? `${fmt(x.p.n, 0)}${x.p.moved ? '*' : ''}` : '–'}</td>
                  <td className="text-center font-semibold tabular-nums">{ac ?? '–'}</td>
                  <td className="text-center font-semibold tabular-nums">{re ?? '–'}</td>
                  <td className="text-center"><input className={`${inputCls} mx-auto h-8 w-20 max-w-20 py-0 text-center`} inputMode="numeric" value={x.r.found} onChange={(e) => setRow(x.k, { found: e.target.value.replace(/\D/g, '') })} aria-label={t('Cacat ditemukan', 'Defects found')} /></td>
                  <td className={`px-3 font-semibold ${verdict === null ? '' : verdict ? 'text-green-500' : 'text-red-500'}`}>{verdict === null ? '' : verdict ? t('DITERIMA', 'ACCEPT') : t('DITOLAK', 'REJECT')}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {results.some((x) => x.p?.moved) && <p className="text-xs text-muted-foreground">{t('* Mengikuti panah tabel: AQL itu memakai ukuran sampel dari baris lain, jadi sampelnya beda dengan huruf kode awal.', '* Follows the table arrow: that AQL uses the sample size of another row, so it differs from the starting code letter.')}</p>}
      {results.some((x) => x.p?.all) && <p className="text-xs text-amber-500">{t('Ukuran sampel menyamai lot: periksa semua (100%).', 'The sample equals the lot: inspect every piece (100%).')}</p>}
      <Note>{t('Mengikuti tabel ISO 2859-1 (sama dengan ANSI/ASQ Z1.4 dan SNI ISO 2859-1) untuk inspeksi normal, sampling tunggal. Level II dipakai bila tidak ditentukan; level S-1 sampai S-4 untuk uji yang merusak atau mahal. Patokan umum produk konsumen: kritis 0, mayor 2,5, minor 4,0. Untuk inspeksi diperketat atau dilonggarkan, lihat standarnya.', 'Follows the ISO 2859-1 tables (same as ANSI/ASQ Z1.4) for normal inspection, single sampling. Level II is used unless specified; S-1 to S-4 for destructive or costly tests. Common consumer-goods choice: critical 0, major 2.5, minor 4.0. For tightened or reduced inspection, see the standard.')}</Note>
    </div>
  )
}
