import { useMemo, useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { downloadBlob } from '@/lib/download'
import { locale, useLang, useT } from '@/lib/i18n'
import { PALETTE, makeSvg, numericColumns, shortNumber, svgToPng, tableFromText, toNumber, type ChartType, type Table } from './chart'
import { tableFromFile } from './tableFile'

// Charts from pasted data or a CSV/Excel file: the first column (or any) as
// labels, numeric columns as series, bar, horizontal bar, line, area, pie or
// donut, with a title and value labels; saved as PNG or SVG. Nothing is
// uploaded.

const SAMPLE = `Bulan,Penjualan,Target
Jan,120000000,100000000
Feb,98000000,100000000
Mar,135000000,110000000
Apr,142000000,110000000
Mei,128000000,120000000
Jun,160000000,120000000`

export default function Grafik() {
  const t = useT()
  const lang = useLang()
  const [text, setText] = useState(SAMPLE)
  const [fileTable, setFileTable] = useState<Table | null>(null)
  const [err, setErr] = useState('')
  const [type, setType] = useState<ChartType>('bar')
  const [title, setTitle] = useState('')
  const [labelCol, setLabelCol] = useState(0)
  const [picked, setPicked] = useState<number[] | null>(null)
  const [showValues, setShowValues] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [sort, setSort] = useState<'none' | 'desc' | 'asc'>('none')
  const [size, setSize] = useState<'wide' | 'square' | 'story'>('wide')

  const table = fileTable ?? tableFromText(text)
  const numeric = table ? numericColumns(table).filter((i) => i !== labelCol) : []
  const cols = (picked ?? numeric).filter((i) => numeric.includes(i))
  const [W, H] = size === 'wide' ? [960, 540] : size === 'square' ? [800, 800] : [720, 1280]
  const pie = type === 'pie' || type === 'donut'

  const svg = useMemo(() => {
    if (!table || !cols.length) return ''
    let rows = table.rows.filter((r) => r[labelCol] !== '' || cols.some((c) => r[c] !== ''))
    if (sort !== 'none') rows = [...rows].sort((a, b) => (toNumber(a[cols[0]]) - toNumber(b[cols[0]])) * (sort === 'asc' ? 1 : -1))
    rows = rows.slice(0, 200)
    return makeSvg({
      type,
      title,
      labels: rows.map((r) => r[labelCol]),
      series: (pie ? cols.slice(0, 1) : cols).map((c) => ({ name: table.header[c], values: rows.map((r) => toNumber(r[c])) })),
      width: W,
      height: H,
      showValues,
      theme,
      format: (n) => shortNumber(n, lang, locale()),
    })
  }, [table, cols, labelCol, type, title, showValues, theme, sort, W, H, pie, lang])

  const open = async (f: File) => {
    setErr('')
    try {
      const tb = await tableFromFile(f)
      if (!tb) throw new Error()
      setFileTable(tb)
      setPicked(null)
      setLabelCol(0)
      if (!title) setTitle(f.name.replace(/\.[^.]+$/, ''))
    } catch {
      setErr(t('Berkas tidak bisa dibaca sebagai tabel.', 'The file could not be read as a table.'))
    }
  }
  const base = (title || 'grafik').replace(/[^\w]+/g, '-')

  return (
    <div className="space-y-5">
      {fileTable ? (
        <p className="flex items-center gap-3 rounded-xl border p-3 text-sm">{t(`Dari berkas: ${fileTable.rows.length} baris, ${fileTable.header.length} kolom.`, `From file: ${fileTable.rows.length} rows, ${fileTable.header.length} columns.`)}<button type="button" onClick={() => setFileTable(null)} className="text-brand-2 underline">{t('Pakai data tempel', 'Use pasted data')}</button></p>
      ) : (
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Tempel data (dari Excel/Sheets atau CSV), baris pertama judul kolom', 'Paste data (from Excel/Sheets or CSV), first row as headers')}
          <textarea rows={7} spellCheck={false} className={`${inputCls} font-mono text-sm`} value={text} onChange={(e) => { setText(e.target.value); setPicked(null) }} />
        </label>
      )}
      <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm"><Upload className="size-4" />{t('Buka CSV / Excel', 'Open CSV / Excel')}<input type="file" accept=".csv,.tsv,.txt,.xlsx" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void open(f); e.target.value = '' }} /></label>
      {err && <ErrorNote message={err} />}

      {table && (
        <>
          <Segmented<ChartType> label={t('Jenis grafik', 'Chart type')} value={type} onChange={setType} options={[{ value: 'bar', label: t('Batang', 'Bar') }, { value: 'hbar', label: t('Batang mendatar', 'Horizontal bar') }, { value: 'line', label: t('Garis', 'Line') }, { value: 'area', label: t('Area', 'Area') }, { value: 'pie', label: 'Pie' }, { value: 'donut', label: 'Donut' }]} />
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Kolom label', 'Label column')}
              <select className={inputCls} value={labelCol} onChange={(e) => { setLabelCol(Number(e.target.value)); setPicked(null) }}>{table.header.map((h, i) => <option key={i} value={i}>{h}</option>)}</select>
            </label>
            <Field label={t('Judul grafik', 'Chart title')} numeric={false} value={title} onChange={setTitle} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Urutkan', 'Sort')}
              <select className={inputCls} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="none">{t('Sesuai data', 'As in data')}</option><option value="desc">{t('Terbesar dulu', 'Largest first')}</option><option value="asc">{t('Terkecil dulu', 'Smallest first')}</option></select>
            </label>
          </div>
          {numeric.length > 0 ? (
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">{pie ? t('Kolom nilai (pie memakai satu)', 'Value column (pie uses one)') : t('Seri data', 'Series')}</p>
              <div className="flex flex-wrap gap-1.5">
                {numeric.map((c) => {
                  const on = cols.includes(c)
                  return (
                    <button key={c} type="button" role="checkbox" aria-checked={on} onClick={() => setPicked(pie ? [c] : on ? cols.filter((x) => x !== c) : [...cols, c].sort((a, b) => a - b))} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${on ? 'border-brand-2' : 'text-muted-foreground'}`}>
                      <span className="size-2.5 rounded-sm" style={{ background: on ? PALETTE[cols.indexOf(c) % PALETTE.length] : 'transparent', border: '1px solid currentColor' }} />{table.header[c]}
                    </button>
                  )
                })}
              </div>
            </div>
          ) : (
            <ErrorNote message={t('Tidak ada kolom angka. Pastikan nilai berupa angka (mis. 120000 atau 1.200.000).', 'No numeric columns. Make sure values are numbers (e.g. 120000 or 1,200,000).')} />
          )}
          <div className="flex flex-wrap items-end gap-4">
            <Segmented label={t('Ukuran', 'Size')} value={size} onChange={setSize} options={[{ value: 'wide', label: '16:9' }, { value: 'square', label: '1:1' }, { value: 'story', label: '9:16' }]} />
            <Segmented label={t('Latar', 'Background')} value={theme} onChange={setTheme} options={[{ value: 'light', label: t('Terang', 'Light') }, { value: 'dark', label: t('Gelap', 'Dark') }]} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showValues} onChange={(e) => setShowValues(e.target.checked)} />{t('Tampilkan nilai', 'Show values')}</label>
          </div>
          {svg && (
            <>
              <div className="overflow-hidden rounded-xl border" style={{ maxWidth: size === 'story' ? 360 : undefined }}>
                <div className="[&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={async () => downloadBlob(await svgToPng(svg, W, H), `${base}.png`)} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Download className="size-4" />PNG</button>
                <button type="button" onClick={() => downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${base}.svg`)} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />SVG</button>
              </div>
            </>
          )}
        </>
      )}
      <Note>{t('Data dibaca dan digambar di perangkat ini, tidak diunggah. Angka format Indonesia (1.250.000,5) dan Inggris (1,250,000.5) sama-sama terbaca. Maksimal 200 baris per grafik.', 'Data is read and drawn on this device, never uploaded. Indonesian (1.250.000,5) and English (1,250,000.5) number formats both work. Up to 200 rows per chart.')}</Note>
    </div>
  )
}
