import { useState } from 'react'
import { Download, Loader2, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { locale, useT } from '@/lib/i18n'
import { useRoute } from '@/lib/route'
import type { Table } from '../merge-excel/table'
import { convertTables, readAny, type Out, type Separator } from './convert'

/** Landing pages (variantOf convert-excel) open with their output picked. */
const VARIANT_OUT: Record<string, Out> = {
  'excel-to-csv': 'csv',
  'csv-to-excel': 'xlsx',
  'excel-to-json': 'json',
  'json-to-excel': 'xlsx',
}
const OUT_LABEL: Record<Out, string> = { xlsx: 'Excel (.xlsx)', csv: 'CSV', json: 'JSON' }
const ACCEPT = '.xlsx,.csv,.tsv,.txt,.json,text/csv,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

const kindOf = (name: string): Out => (/\.json$/i.test(name) ? 'json' : /\.(csv|tsv|txt)$/i.test(name) ? 'csv' : 'xlsx')

export default function ConvertExcel() {
  const t = useT()
  const route = useRoute()
  const preset = VARIANT_OUT[route.slug]
  const [file, setFile] = useState<File | null>(null)
  const [tables, setTables] = useState<Table[] | null>(null)
  const [out, setOut] = useState<Out>(preset ?? 'csv')
  const [sep, setSep] = useState<Separator>(',')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function open(next: File) {
    setError('')
    setBusy(true)
    setFile(next)
    try {
      const read = await readAny(next)
      setTables(read)
      const from = kindOf(next.name)
      if (!preset || preset === from) setOut(from === 'xlsx' ? 'csv' : 'xlsx')
    } catch {
      setTables(null)
      setError(
        t(
          'File tidak bisa dibaca. Pakai .xlsx, .csv, atau .json (berisi array baris) yang tidak rusak dan tidak dikunci password. File .xls lama: simpan ulang sebagai .xlsx dulu.',
          "Couldn't read the file. Use an .xlsx, .csv or .json (an array of rows) that isn't damaged or password-protected. Old .xls files: save them as .xlsx first.",
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  async function save() {
    if (!file || !tables) return
    setBusy(true)
    setError('')
    try {
      const { blob, name } = await convertTables(tables, out, { sep, base: file.name.replace(/\.[^.]+$/, '') })
      downloadBlob(blob, name)
    } catch {
      setError(t('Gagal membuat file. Coba lagi.', "Couldn't create the file. Try again."))
    } finally {
      setBusy(false)
    }
  }

  if (file && tables) {
    const first = tables[0]
    const from = kindOf(file.name)
    const outs = (['xlsx', 'csv', 'json'] as Out[]).filter((o) => o !== from)
    const nf = new Intl.NumberFormat(locale())
    return (
      <div className="space-y-6">
        <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="truncate font-medium">{file.name}</p>
            <p className="text-sm text-muted-foreground">
              {tables.length > 1
                ? t(`${tables.length} sheet`, `${tables.length} sheets`) + ' · '
                : ''}
              {tables.map((tb) => t(`${nf.format(tb.rows.length)} baris × ${tb.headers.length} kolom`, `${nf.format(tb.rows.length)} rows × ${tb.headers.length} columns`)).join(', ')}
            </p>
          </div>
          <Button variant="ghost" disabled={busy} onClick={() => { setTables(null); setFile(null) }}>
            <RotateCcw />
            {t('File lain', 'Another file')}
          </Button>
        </div>

        <div className="flex flex-wrap items-end gap-x-8 gap-y-4 rounded-2xl border bg-card p-4">
          <Segmented label={t('Ubah ke', 'Convert to')} value={out} options={outs.map((o) => ({ value: o, label: OUT_LABEL[o] }))} disabled={busy} onChange={setOut} />
          {out === 'csv' && (
            <Segmented
              label={t('Pemisah', 'Separator')}
              value={sep}
              options={[
                { value: ',', label: t('Koma ,', 'Comma ,') },
                { value: ';', label: t('Titik koma ;', 'Semicolon ;') },
                { value: '\t', label: 'Tab' },
              ]}
              disabled={busy}
              onChange={setSep}
            />
          )}
          <p className="max-w-xs text-xs text-muted-foreground">
            {out === 'csv'
              ? tables.length > 1
                ? t('Tiap sheet jadi satu file CSV, dikumpulkan dalam ZIP.', 'Each sheet becomes one CSV file, collected in a ZIP.')
                : t('Excel berbahasa Indonesia biasanya memakai titik koma.', 'Excel set to Indonesian usually uses semicolons.')
              : out === 'json'
                ? t('Baris pertama jadi nama kolom; tiap baris jadi satu objek.', 'The first row becomes the keys; each row becomes one object.')
                : t('Baris pertama ditebalkan dan dibekukan.', 'The first row is bold and frozen.')}
          </p>
          <Button className="ml-auto" onClick={() => void save()} disabled={busy || !outs.includes(out)}>
            {busy ? <Loader2 className="animate-spin" /> : <Download />}
            {t(`Unduh ${OUT_LABEL[out]}`, `Download ${OUT_LABEL[out]}`)}
          </Button>
        </div>

        <div className="overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/60 text-xs">
              <tr>{first.headers.map((h, i) => <th key={i} className="whitespace-nowrap px-3 py-2 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {first.rows.slice(0, 8).map((r, i) => (
                <tr key={i} className="border-t">
                  {first.headers.map((_, c) => (
                    <td key={c} className="max-w-48 truncate whitespace-nowrap px-3 py-1.5 font-mono text-[12px]">
                      {r[c] instanceof Date ? (r[c] as Date).toLocaleDateString(locale()) : String(r[c] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {first.rows.length > 8 && (
            <p className="border-t px-3 py-2 text-xs text-muted-foreground">
              {t(`…dan ${nf.format(first.rows.length - 8)} baris lagi`, `…and ${nf.format(first.rows.length - 8)} more rows`)}
            </p>
          )}
        </div>

        {error && <ErrorNote message={error} />}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <FileDrop
        accept={ACCEPT}
        label={t('Tarik file .xlsx, .csv, atau .json ke sini', 'Drop an .xlsx, .csv or .json file here')}
        busyLabel={busy ? t(`Membaca ${file?.name}…`, `Reading ${file?.name}…`) : undefined}
        onFiles={([f]) => void open(f)}
      />
      {error && <ErrorNote message={error} />}
    </div>
  )
}
