import { useRef } from 'react'
import { FileSpreadsheet, ImageDown, Minus, Plus, Trash2 } from 'lucide-react'
import { Field, Note } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { ParetoChart, svgToPngBlob } from '@/tools/diagram-pareto/ParetoChart'
import { pareto } from '@/tools/diagram-pareto/pareto'

interface State {
  title: string
  line: string
  date: string
  defects: { id: string; name: string }[]
  slots: string[]
  counts: Record<string, number>
  checked: Record<string, string>
}

const blank = (): State => ({
  title: 'Check sheet cacat',
  line: '',
  date: todayIso(),
  defects: ['Gores', 'Penyok', 'Warna belang', 'Ukuran tidak pas', 'Kotor'].map((name) => ({ id: rowId(), name })),
  slots: ['07–09', '09–11', '11–13', '13–15', '15–17'],
  counts: {},
  checked: {},
})

/** Tally marks in groups of five (𝍸 style: four bars and a slash). */
function Tally({ n }: { n: number }) {
  const groups = Math.floor(n / 5)
  const rest = n % 5
  return (
    <span className="font-mono text-xs tracking-tighter text-muted-foreground" aria-hidden>
      {'卌 '.repeat(groups)}
      {'|'.repeat(rest)}
    </span>
  )
}

export default function CheckSheet() {
  const t = useT()
  const [s, setS] = useSaved<State>('lembar-periksa-check-sheet', blank)
  const ref = useRef<SVGSVGElement>(null)
  const k = (d: string, i: number) => `${d}:${i}`
  const bump = (d: string, i: number, by: number) => setS({ ...s, counts: { ...s.counts, [k(d, i)]: Math.max(0, (s.counts[k(d, i)] ?? 0) + by) } })
  const rowTotal = (d: string) => s.slots.reduce((a, _, i) => a + (s.counts[k(d, i)] ?? 0), 0)
  const colTotal = (i: number) => s.defects.reduce((a, d) => a + (s.counts[k(d.id, i)] ?? 0), 0)
  const total = s.defects.reduce((a, d) => a + rowTotal(d.id), 0)
  const checkedTotal = s.slots.reduce((a, _, i) => a + (Number(s.checked[i]) || 0), 0)
  const bars = pareto(s.defects.map((d) => ({ label: d.name || '?', value: rowTotal(d.id) })))

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field numeric={false} label={t('Judul', 'Title')} value={s.title} onChange={(v) => setS({ ...s, title: v })} />
        <Field numeric={false} label={t('Line / produk / operator', 'Line / product / operator')} value={s.line} onChange={(v) => setS({ ...s, line: v })} />
        <Field numeric={false} type="date" label={t('Tanggal', 'Date')} value={s.date} onChange={(v) => setS({ ...s, date: v })} />
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[36rem] text-sm">
          <thead className="bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="p-2 text-left font-medium">{t('Jenis cacat', 'Defect')}</th>
              {s.slots.map((sl, i) => (
                <th key={i} className="p-1 font-medium">
                  <input value={sl} onChange={(e) => setS({ ...s, slots: s.slots.map((x, j) => (j === i ? e.target.value : x)) })} className="w-16 rounded border bg-background px-1 py-0.5 text-center text-xs" aria-label={t('Jam', 'Time slot')} />
                </th>
              ))}
              <th className="p-2 font-medium">{t('Total', 'Total')}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {s.defects.map((d) => (
              <tr key={d.id} className="border-t">
                <td className="p-1">
                  <input value={d.name} onChange={(e) => setS({ ...s, defects: s.defects.map((x) => (x.id === d.id ? { ...x, name: e.target.value } : x)) })} className="w-full bg-transparent px-1 py-1 outline-none" aria-label={t('Jenis cacat', 'Defect')} />
                </td>
                {s.slots.map((_, i) => {
                  const n = s.counts[k(d.id, i)] ?? 0
                  return (
                    <td key={i} className="p-1 text-center">
                      <div className="flex items-center justify-center gap-0.5">
                        <button type="button" onClick={() => bump(d.id, i, -1)} className="rounded p-1 text-muted-foreground hover:bg-muted" aria-label={t('Kurangi', 'Minus')}>
                          <Minus className="size-3" />
                        </button>
                        <button type="button" onClick={() => bump(d.id, i, 1)} className="min-w-9 rounded-lg border px-2 py-1 font-semibold tabular-nums hover:bg-muted" aria-label={`${d.name} +1`}>
                          {n}
                        </button>
                      </div>
                      <Tally n={n} />
                    </td>
                  )
                })}
                <td className="p-2 text-center font-semibold tabular-nums">{rowTotal(d.id)}</td>
                <td>
                  <button type="button" onClick={() => setS({ ...s, defects: s.defects.filter((x) => x.id !== d.id) })} className="p-1 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Remove')}>
                    <Trash2 className="size-4" />
                  </button>
                </td>
              </tr>
            ))}
            <tr className="border-t bg-muted/30 font-semibold tabular-nums">
              <td className="p-2">{t('Total cacat', 'Total defects')}</td>
              {s.slots.map((_, i) => (
                <td key={i} className="p-2 text-center">
                  {colTotal(i)}
                </td>
              ))}
              <td className="p-2 text-center">{total}</td>
              <td />
            </tr>
            <tr className="border-t text-xs">
              <td className="p-2 text-muted-foreground">{t('Jumlah diperiksa', 'Units checked')}</td>
              {s.slots.map((_, i) => (
                <td key={i} className="p-1 text-center">
                  <input inputMode="numeric" value={s.checked[i] ?? ''} onChange={(e) => setS({ ...s, checked: { ...s.checked, [i]: e.target.value } })} className="w-16 rounded border bg-background px-1 py-0.5 text-center" aria-label={t('Jumlah diperiksa', 'Units checked')} />
                </td>
              ))}
              <td className="p-2 text-center tabular-nums">{checkedTotal || ''}</td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setS({ ...s, defects: [...s.defects, { id: rowId(), name: '' }] })} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
          <Plus className="size-4" /> {t('Jenis cacat', 'Defect')}
        </button>
        <button type="button" onClick={() => setS({ ...s, slots: [...s.slots, ''] })} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
          <Plus className="size-4" /> {t('Kolom jam', 'Time slot')}
        </button>
        {s.slots.length > 1 && (
          <button type="button" onClick={() => setS({ ...s, slots: s.slots.slice(0, -1) })} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
            {t('Hapus kolom terakhir', 'Remove last slot')}
          </button>
        )}
      </div>

      {checkedTotal > 0 && (
        <p className="text-sm tabular-nums">
          {t('Rasio cacat', 'Defect rate')}: <b>{((total / checkedTotal) * 100).toFixed(2)}%</b> ({total}/{checkedTotal}) · {Math.round((total / checkedTotal) * 1e6).toLocaleString()} DPPM
        </p>
      )}

      {total > 0 && (
        <section className="space-y-2">
          <h3 className="font-semibold">{t('Diagram Pareto', 'Pareto chart')}</h3>
          <div className="overflow-hidden rounded-xl border bg-white">
            <ParetoChart ref={ref} bars={bars} title={`${s.title} ${s.date}`} />
          </div>
        </section>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() =>
            void saveXlsx(`check-sheet-${s.date}.xlsx`, [
              {
                name: 'Check sheet',
                rows: [
                  [s.title],
                  [s.line, s.date],
                  [],
                  [t('Jenis cacat', 'Defect'), ...s.slots, t('Total', 'Total')],
                  ...s.defects.map((d) => [d.name, ...s.slots.map((_, i) => s.counts[k(d.id, i)] ?? 0), rowTotal(d.id)]),
                  [t('Total', 'Total'), ...s.slots.map((_, i) => colTotal(i)), total],
                  [t('Diperiksa', 'Checked'), ...s.slots.map((_, i) => Number(s.checked[i]) || 0), checkedTotal],
                ],
              },
            ])
          }
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <FileSpreadsheet className="size-4" /> Excel
        </button>
        <button type="button" disabled={!total} onClick={async () => ref.current && downloadBlob(await svgToPngBlob(ref.current), `pareto-${s.date}.png`)} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50">
          <ImageDown className="size-4" /> {t('Pareto PNG', 'Pareto PNG')}
        </button>
        <button type="button" onClick={() => window.confirm(t('Kosongkan hitungan untuk hari baru?', 'Clear the counts for a new day?')) && setS({ ...s, counts: {}, checked: {}, date: todayIso() })} className="rounded-xl border px-4 py-2 text-sm text-muted-foreground hover:bg-muted">
          {t('Hari baru', 'New day')}
        </button>
      </div>
      <Note>{t('Ketuk angka untuk menambah satu temuan, tombol − untuk mengoreksi. Tersimpan di perangkat ini.', 'Tap a number to add one defect, − to correct. Saved on this device.')}</Note>
    </div>
  )
}
