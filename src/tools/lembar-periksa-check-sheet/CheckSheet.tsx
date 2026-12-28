import { useRef } from 'react'
import { FileSpreadsheet, ImageDown, Minus, Plus, Trash2 } from 'lucide-react'
import { Field, Note, fmt } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { tr, useT } from '@/lib/i18n'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { ParetoChart, svgToPngBlob } from '@/tools/diagram-pareto/ParetoChart'
import { pareto } from '@/tools/diagram-pareto/pareto'
import { cell, countAt, summarize, type Sheet } from './sheet'

const blank = (): Sheet => ({
  title: tr('Check sheet cacat', 'Defect check sheet'),
  line: '',
  date: todayIso(),
  defects: [tr('Gores', 'Scratch'), tr('Penyok', 'Dent'), tr('Warna belang', 'Uneven colour'), tr('Ukuran tidak pas', 'Wrong size'), tr('Kotor', 'Dirty')].map((name) => ({ id: rowId(), name })),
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
  const [s, setS] = useSaved<Sheet>('lembar-periksa-check-sheet', blank)
  const ref = useRef<SVGSVGElement>(null)
  const bump = (d: string, i: number, by: number) => setS({ ...s, counts: { ...s.counts, [cell(d, i)]: Math.max(0, countAt(s, d, i) + by) } })
  const { byDefect, bySlot, total, checked: checkedTotal, dppm } = summarize(s)
  const bars = pareto(s.defects.map((d, i) => ({ label: d.name || '?', value: byDefect[i] })))
  // A removed column takes its numbers along, or they would return with the next one.
  const dropSlot = () => {
    const last = s.slots.length - 1
    const checked = { ...s.checked }
    delete checked[last]
    setS({ ...s, slots: s.slots.slice(0, -1), counts: Object.fromEntries(Object.entries(s.counts).filter(([key]) => !key.endsWith(`:${last}`))), checked })
  }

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
            {s.defects.map((d, row) => (
              <tr key={d.id} className="border-t">
                <td className="p-1">
                  <input value={d.name} onChange={(e) => setS({ ...s, defects: s.defects.map((x) => (x.id === d.id ? { ...x, name: e.target.value } : x)) })} className="w-full bg-transparent px-1 py-1 outline-none" aria-label={t('Jenis cacat', 'Defect')} />
                </td>
                {s.slots.map((_, i) => {
                  const n = countAt(s, d.id, i)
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
                <td className="p-2 text-center font-semibold tabular-nums">{byDefect[row]}</td>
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
                  {bySlot[i]}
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
          <button type="button" onClick={dropSlot} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
            {t('Hapus kolom terakhir', 'Remove last slot')}
          </button>
        )}
      </div>

      {checkedTotal > 0 && (
        <p className="text-sm tabular-nums">
          {t('Rasio cacat', 'Defect rate')}: <b>{fmt((total / checkedTotal) * 100)}%</b> ({total}/{checkedTotal}) · {fmt(dppm ?? 0, 0)} DPPM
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
                  ...s.defects.map((d, row) => [d.name, ...s.slots.map((_, i) => countAt(s, d.id, i)), byDefect[row]]),
                  [t('Total', 'Total'), ...bySlot, total],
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
