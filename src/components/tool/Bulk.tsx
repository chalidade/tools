import { useEffect, useRef, useState } from 'react'
import { Download, FileSpreadsheet, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { downloadCsvTemplate, readSheet, xlsxTemplate, type Sheet } from '@/lib/bulk'
import { useT } from '@/lib/i18n'
import { openErrorMessage, pageThumbs } from '@/lib/pdf-doc'

/** Step 1 of every bulk tool: pick the Excel/CSV sheet (or download a template to fill in). */
export function DataStep({
  sheet,
  onSheet,
  templateHeaders,
  templateExample,
  templateName,
}: {
  sheet: Sheet | null
  onSheet: (s: Sheet) => void
  templateHeaders: string[]
  templateExample: string[][]
  templateName: string
}) {
  const t = useT()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function pick(files: File[]) {
    setError('')
    setBusy(true)
    try {
      const s = await readSheet(files[0])
      if (!s.rows.length) setError(t('Tidak ada baris data di file ini.', 'There are no data rows in this file.'))
      else onSheet(s)
    } catch {
      setError(t('File ini tidak bisa dibaca. Pakai .xlsx atau .csv.', 'This file could not be read. Use .xlsx or .csv.'))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="space-y-3">
      <FileDrop
        accept=".xlsx,.csv,.tsv,.txt"
        label={t('Tarik file Excel/CSV daftar data ke sini', 'Drop the Excel/CSV data list here')}
        busyLabel={busy ? t('Membaca…', 'Reading…') : undefined}
        onFiles={pick}
      />
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">{t('Belum punya? Unduh templat:', 'No file yet? Download a template:')}</span>
        <Button
          variant="outline"
          size="sm"
          onClick={async () => downloadBlob(await xlsxTemplate(templateHeaders, templateExample), `${templateName}.xlsx`)}
        >
          <FileSpreadsheet className="size-4" /> Excel
        </Button>
        <Button variant="outline" size="sm" onClick={() => downloadBlob(downloadCsvTemplate(templateHeaders, templateExample), `${templateName}.csv`)}>
          CSV
        </Button>
      </div>
      {error && <ErrorNote message={error} />}
      {sheet && (
        <p className="text-sm text-muted-foreground">
          {t(`${sheet.rows.length} baris, ${sheet.headers.length} kolom:`, `${sheet.rows.length} rows, ${sheet.headers.length} columns:`)}{' '}
          <span className="font-mono text-xs">{sheet.headers.join(' · ')}</span>
        </p>
      )}
    </div>
  )
}

/**
 * Preview of a PDF built by `build`: rebuilt a moment after `deps` change and shown as the
 * first page. `build` returns null when there is nothing to show yet.
 */
export function usePdfPreview(build: () => Promise<Uint8Array | null>, deps: unknown[], enabled = true) {
  const [src, setSrc] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const seq = useRef(0)
  const latest = useRef(build)
  latest.current = build
  useEffect(() => {
    if (!enabled) return
    const mine = ++seq.current
    const timer = setTimeout(async () => {
      setBusy(true)
      try {
        const bytes = await latest.current()
        if (mine !== seq.current) return
        if (!bytes) {
          setSrc('')
          setError('')
          return
        }
        const { thumbs } = await pageThumbs(new File([bytes as BlobPart], 'preview.pdf', { type: 'application/pdf' }), 900, undefined, [1])
        if (mine !== seq.current) return
        setSrc(thumbs[0]?.src ?? '')
        setError('')
      } catch (e) {
        if (mine === seq.current) setError(openErrorMessage(e))
      } finally {
        if (mine === seq.current) setBusy(false)
      }
    }, 350)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps])
  return { src, error, busy }
}

export function PreviewImg({ src, busy, alt, rowControls }: { src: string; busy: boolean; alt: string; rowControls?: React.ReactNode }) {
  const t = useT()
  return (
    <div className="space-y-2">
      {rowControls}
      <div className="relative overflow-hidden rounded-xl border bg-muted/40">
        {src ? (
          <img src={src} alt={alt} className="mx-auto max-h-[70vh] w-full object-contain" />
        ) : (
          <p className="p-8 text-center text-sm text-muted-foreground">{t('Pratinjau muncul di sini.', 'The preview appears here.')}</p>
        )}
        {busy && <Loader2 className="absolute right-2 top-2 size-4 animate-spin text-muted-foreground" />}
      </div>
    </div>
  )
}

/** Row picker for the preview ("Baris 3 dari 120"). */
export function RowPicker({ index, count, onChange }: { index: number; count: number; onChange: (i: number) => void }) {
  const t = useT()
  if (count < 2) return null
  return (
    <div className="flex items-center gap-2 text-sm">
      <Button variant="outline" size="sm" disabled={index <= 0} onClick={() => onChange(index - 1)} aria-label={t('Baris sebelumnya', 'Previous row')}>
        ‹
      </Button>
      <span className="text-muted-foreground">{t(`Baris ${index + 1} dari ${count}`, `Row ${index + 1} of ${count}`)}</span>
      <Button variant="outline" size="sm" disabled={index >= count - 1} onClick={() => onChange(index + 1)} aria-label={t('Baris berikutnya', 'Next row')}>
        ›
      </Button>
    </div>
  )
}

export function OutputBar({
  mode,
  onMode,
  count,
  busy,
  progress,
  onRun,
  disabled,
}: {
  mode: 'zip' | 'one'
  onMode: (m: 'zip' | 'one') => void
  count: number
  busy: boolean
  progress: string
  onRun: () => void
  disabled?: boolean
}) {
  const t = useT()
  return (
    <div className="flex flex-wrap items-end gap-3">
      <Segmented
        label={t('Hasil', 'Output')}
        value={mode}
        onChange={onMode}
        options={[
          { value: 'zip', label: t('ZIP, satu PDF per baris', 'ZIP, one PDF per row') },
          { value: 'one', label: t('Satu PDF gabungan', 'One combined PDF') },
        ]}
      />
      <Button onClick={onRun} disabled={busy || disabled || !count}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
        {busy ? progress : t(`Unduh ${count} dokumen`, `Download ${count} documents`)}
      </Button>
    </div>
  )
}
