import { useMemo, useState } from 'react'
import { Download, FileSpreadsheet, Upload } from 'lucide-react'
import { Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { downloadBlob } from '@/lib/download'
import { saveXlsx } from '@/lib/ledger'
import { locale, useLang, useT } from '@/lib/i18n'
import { makeSvg, numericColumns, shortNumber, svgToPng, tableFromText, type Table } from '@/tools/pembuat-grafik-dari-csv/chart'
import { tableFromFile } from '@/tools/pembuat-grafik-dari-csv/tableFile'
import { pivot, type Agg } from './pivot'

// Pivot table in the browser: open a CSV/Excel file or paste a table, pick the
// field for rows, optionally one for columns, and a value to sum, count,
// average, min or max; totals, a chart of the result, and Excel export.
// The data never leaves the device.

const SAMPLE = `Tanggal,Cabang,Produk,Qty,Omzet
2026-12-01,Bandung,Kopi Susu,40,720000
2026-12-01,Jakarta,Kopi Susu,65,1170000
2026-12-01,Bandung,Teh Tarik,22,330000
2026-12-02,Jakarta,Teh Tarik,30,450000
2026-12-02,Surabaya,Kopi Susu,38,684000
2026-12-02,Bandung,Roti Bakar,15,375000
2026-12-03,Surabaya,Roti Bakar,20,500000
2026-12-03,Jakarta,Kopi Susu,70,1260000
2026-12-03,Surabaya,Teh Tarik,18,270000`

export default function Pivot() {
  const t = useT()
  const lang = useLang()
  const [text, setText] = useState(SAMPLE)
  const [fileTable, setFileTable] = useState<Table | null>(null)
  const [err, setErr] = useState('')
  const table = fileTable ?? tableFromText(text)
  const nums = table ? numericColumns(table) : []
  const [rowF, setRowF] = useState(1)
  const [colF, setColF] = useState<number | null>(2)
  const [valF, setValF] = useState<number | null>(4)
  const [agg, setAgg] = useState<Agg>('sum')
  const [sortBy, setSortBy] = useState<'label' | 'value'>('label')
  const safe = (i: number | null) => (i !== null && table && i < table.header.length ? i : null)
  const r = safe(rowF) ?? 0
  const c = safe(colF)
  const v = agg === 'count' ? null : safe(valF)

  const p = useMemo(() => (table ? pivot(table, r, c === r ? null : c, v, agg, sortBy) : null), [table, r, c, v, agg, sortBy])
  const fmt = (n: number) => (Number.isFinite(n) ? n.toLocaleString(locale(), { maximumFractionDigits: agg === 'avg' ? 2 : 0 }) : '')
  const colName = (k: string) => k || t('Nilai', 'Value')
  const svg = useMemo(() => {
    if (!p || !table || p.rowKeys.length > 60) return ''
    return makeSvg({
      type: p.rowKeys.length > 12 ? 'hbar' : 'bar',
      title: `${{ sum: t('Jumlah', 'Sum'), count: t('Banyaknya', 'Count'), avg: t('Rata-rata', 'Average'), min: 'Min', max: 'Max' }[agg]} ${v !== null ? table.header[v] : ''} ${t('per', 'by')} ${table.header[r]}`,
      labels: p.rowKeys,
      series: p.colKeys.length > 8 ? [{ name: 'Total', values: p.rowKeys.map(p.rowTotal) }] : p.colKeys.map((k) => ({ name: colName(k), values: p.rowKeys.map((rk) => p.cell(rk, k)) })),
      width: 960,
      height: Math.max(420, p.rowKeys.length > 12 ? p.rowKeys.length * 26 + 120 : 480),
      showValues: p.rowKeys.length * p.colKeys.length <= 24,
      theme: 'light',
      format: (n) => shortNumber(n, lang, locale()),
    })
  }, [p, table, agg, v, r, lang])

  const open = async (f: File) => {
    setErr('')
    try {
      const tb = await tableFromFile(f)
      if (!tb) throw new Error()
      setFileTable(tb)
      const n = numericColumns(tb)
      const text = tb.header.map((_, i) => i).filter((i) => !n.includes(i))
      setRowF(text[0] ?? 0)
      setColF(null)
      setValF(n[n.length - 1] ?? null)
    } catch {
      setErr(t('Berkas tidak bisa dibaca sebagai tabel.', 'The file could not be read as a table.'))
    }
  }
  const exportXlsx = () => {
    if (!p || !table) return
    const head = [table.header[r], ...p.colKeys.map(colName), ...(c !== null ? ['Total'] : [])]
    const body = p.rowKeys.map((rk) => [rk, ...p.colKeys.map((k) => (Number.isFinite(p.cell(rk, k)) ? p.cell(rk, k) : null)), ...(c !== null ? [p.rowTotal(rk)] : [])])
    const foot = ['Total', ...p.colKeys.map((k) => p.colTotal(k)), ...(c !== null ? [p.grand] : [])]
    void saveXlsx('pivot.xlsx', [{ name: 'Pivot', rows: [head, ...body, foot], money: head.map((_, i) => i).slice(1) }])
  }
  const sel = (label: string, value: number | null, set: (v: number | null) => void, options: number[], none?: string) => (
    <label className="space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <select className={inputCls} value={value ?? ''} onChange={(e) => set(e.target.value === '' ? null : Number(e.target.value))}>
        {none && <option value="">{none}</option>}
        {table && options.map((i) => <option key={i} value={i}>{table.header[i]}</option>)}
      </select>
    </label>
  )

  return (
    <div className="space-y-5">
      {fileTable ? (
        <p className="flex items-center gap-3 rounded-xl border p-3 text-sm">{t(`Dari berkas: ${fileTable.rows.length} baris, ${fileTable.header.length} kolom.`, `From file: ${fileTable.rows.length} rows, ${fileTable.header.length} columns.`)}<button type="button" onClick={() => setFileTable(null)} className="text-brand-2 underline">{t('Pakai data tempel', 'Use pasted data')}</button></p>
      ) : (
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Tempel tabel (baris pertama judul kolom)', 'Paste a table (first row as headers)')}
          <textarea rows={6} spellCheck={false} className={`${inputCls} font-mono text-xs`} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
      )}
      <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm"><Upload className="size-4" />{t('Buka CSV / Excel', 'Open CSV / Excel')}<input type="file" accept=".csv,.tsv,.txt,.xlsx" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void open(f); e.target.value = '' }} /></label>
      {err && <ErrorNote message={err} />}
      {table && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {sel(t('Baris', 'Rows'), r, (x) => setRowF(x ?? 0), table.header.map((_, i) => i))}
            {sel(t('Kolom', 'Columns'), c, setColF, table.header.map((_, i) => i).filter((i) => i !== r), t('(tidak ada)', '(none)'))}
            {sel(t('Nilai', 'Values'), v, setValF, nums, agg === 'count' ? t('(hitung baris)', '(count rows)') : undefined)}
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Urutkan baris', 'Sort rows')}
              <select className={inputCls} value={sortBy} onChange={(e) => setSortBy(e.target.value as 'label' | 'value')}><option value="label">{t('Nama (A–Z)', 'Name (A–Z)')}</option><option value="value">{t('Total terbesar', 'Largest total')}</option></select>
            </label>
          </div>
          <Segmented<Agg> label={t('Ringkas dengan', 'Summarise by')} value={agg} onChange={setAgg} options={[{ value: 'sum', label: t('Jumlah', 'Sum') }, { value: 'count', label: t('Banyaknya', 'Count') }, { value: 'avg', label: t('Rata-rata', 'Average') }, { value: 'min', label: 'Min' }, { value: 'max', label: 'Max' }]} />
          {p && (
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-muted/60"><tr><th className="px-3 py-2 text-left">{table.header[r]}</th>{p.colKeys.map((k) => <th key={k} className="px-3 py-2 text-right">{colName(k)}</th>)}{c !== null && <th className="px-3 py-2 text-right">Total</th>}</tr></thead>
                <tbody className="divide-y tabular-nums">
                  {p.rowKeys.slice(0, 500).map((rk) => (
                    <tr key={rk}><td className="px-3 py-1.5">{rk}</td>{p.colKeys.map((k) => <td key={k} className="px-3 py-1.5 text-right">{fmt(p.cell(rk, k))}</td>)}{c !== null && <td className="px-3 py-1.5 text-right font-medium">{fmt(p.rowTotal(rk))}</td>}</tr>
                  ))}
                </tbody>
                <tfoot className="border-t-2 font-semibold tabular-nums"><tr><td className="px-3 py-2">Total</td>{p.colKeys.map((k) => <td key={k} className="px-3 py-2 text-right">{fmt(p.colTotal(k))}</td>)}{c !== null && <td className="px-3 py-2 text-right">{fmt(p.grand)}</td>}</tr></tfoot>
              </table>
              {p.rowKeys.length > 500 && <p className="p-2 text-xs text-muted-foreground">{t('500 baris pertama ditampilkan; Excel berisi semua.', 'First 500 rows shown; the Excel file has them all.')}</p>}
            </div>
          )}
          {svg && <div className="overflow-hidden rounded-xl border [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={exportXlsx} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><FileSpreadsheet className="size-4" />Excel</button>
            {svg && <button type="button" onClick={async () => downloadBlob(await svgToPng(svg, 960, Number(/height="(\d+)"/.exec(svg)?.[1] ?? 480)), 'pivot.png')} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />{t('Grafik PNG', 'Chart PNG')}</button>}
          </div>
        </>
      )}
      <Note>{t('Data dibaca di perangkat ini dan tidak diunggah. Excel dibaca dari sheet pertama. Grafik muncul bila baris hasil paling banyak 60.', 'Data is read on this device and never uploaded. Excel is read from the first sheet. The chart shows when the result has at most 60 rows.')}</Note>
    </div>
  )
}
