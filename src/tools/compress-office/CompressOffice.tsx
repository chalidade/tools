import { useState } from 'react'
import { Download, Loader2, RotateCcw, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { SizeResult } from '@/components/tool/SizeResult'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { compressOffice, OFFICE_ACCEPT, type Level, type OfficeResult } from './compress'

const LEVEL_OPTIONS: { value: Level; label: readonly [string, string]; hint: readonly [string, string] }[] = [
  { value: 'light', label: ['Ringan', 'Light'], hint: ['Gambar tetap tajam untuk dicetak (maks 2400 px).', 'Pictures stay sharp for printing (2400 px max).'] },
  { value: 'medium', label: ['Sedang', 'Medium'], hint: ['Enak di layar dan proyektor (maks 1600 px).', 'Good on screens and projectors (1600 px max).'] },
  { value: 'strong', label: ['Kuat', 'Strong'], hint: ['Paling kecil, untuk dikirim lewat email/WA (maks 1100 px).', 'Smallest, for email/WhatsApp (1100 px max).'] },
]

const formatSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`)

export default function CompressOffice() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [level, setLevel] = useState<Level>('medium')
  const [stage, setStage] = useState<string | null>(null)
  const [result, setResult] = useState<OfficeResult | null>(null)
  const [error, setError] = useState('')

  async function run(f: File) {
    setError('')
    setResult(null)
    setStage(t('Membuka file…', 'Opening the file…'))
    try {
      setResult(await compressOffice(f, level, setStage))
    } catch {
      setError(
        t(
          'File tidak bisa dibuka. Pakai .docx, .pptx, .xlsx (atau .odt/.odp/.ods) yang tidak rusak dan tidak dikunci password. File .doc/.ppt lama: simpan ulang sebagai .docx/.pptx dulu.',
          "Couldn't open the file. Use a .docx, .pptx, .xlsx (or .odt/.odp/.ods) that isn't damaged or password-protected. Old .doc/.ppt files: save them as .docx/.pptx first.",
        ),
      )
    } finally {
      setStage(null)
    }
  }

  if (!file) {
    return (
      <div className="space-y-6">
        <FileDrop
          accept={OFFICE_ACCEPT}
          label={t('Tarik file Word, PowerPoint, atau Excel ke sini', 'Drop a Word, PowerPoint or Excel file here')}
          onFiles={([f]) => {
            setFile(f)
            setResult(null)
            setError('')
          }}
        />
        <p className="text-center text-xs text-muted-foreground">
          {t('DOCX, PPTX, XLSX, ODT, ODP, ODS. Isi dokumen tidak diubah; hanya gambar di dalamnya yang dikecilkan.', 'DOCX, PPTX, XLSX, ODT, ODP, ODS. The content is untouched; only the pictures inside are shrunk.')}
        </p>
      </div>
    )
  }

  const busy = stage !== null
  const ext = file.name.match(/\.[^.]+$/)?.[0] ?? ''
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="truncate font-medium">{file.name}</p>
          <p className="text-sm text-muted-foreground">{busy ? stage : t(`Ukuran asli ${formatSize(file.size)}`, `Original size ${formatSize(file.size)}`)}</p>
        </div>
        <Button variant="ghost" disabled={busy} onClick={() => setFile(null)}>
          <RotateCcw />
          {t('File lain', 'Another file')}
        </Button>
      </div>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4 rounded-2xl border bg-card p-4">
        <Segmented
          label={t('Tingkat kompresi', 'Compression level')}
          value={level}
          options={LEVEL_OPTIONS.map((o) => ({ value: o.value, label: t(...o.label) }))}
          disabled={busy}
          onChange={(v) => {
            setLevel(v)
            setResult(null)
          }}
        />
        <p className="max-w-sm text-xs text-muted-foreground">{t(...LEVEL_OPTIONS.find((o) => o.value === level)!.hint)}</p>
        <Button className="ml-auto" onClick={() => void run(file)} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {t('Kompres', 'Compress')}
        </Button>
      </div>
      {result && (
        <SizeResult before={result.before} after={result.after}>
          <p className="text-xs text-muted-foreground">
            {result.after >= result.before
              ? result.pictures.found
                ? t('Gambar di file ini sudah ringkas — tidak ada yang bisa dikecilkan lagi.', 'The pictures in this file are already compact — nothing more to shrink.')
                : t('File ini tidak berisi gambar JPG/PNG, jadi tidak banyak yang bisa dikecilkan.', 'This file has no JPG/PNG pictures, so there is little to shrink.')
              : t(
                  `${result.pictures.shrunk} dari ${result.pictures.found} gambar dikecilkan. Teks, tata letak, dan ukuran gambar di halaman tidak berubah.`,
                  `${result.pictures.shrunk} of ${result.pictures.found} pictures shrunk. Text, layout and picture sizes on the page are unchanged.`,
                )}
          </p>
          {result.after < result.before && (
            <Button onClick={() => downloadBlob(result.blob, file.name.slice(0, file.name.length - ext.length) + t('-kompres', '-compressed') + ext)}>
              <Download />
              {t('Unduh', 'Download')} {ext.toUpperCase().slice(1)}
            </Button>
          )}
        </SizeResult>
      )}
      {error && <ErrorNote message={error} />}
    </div>
  )
}
