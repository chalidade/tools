import { useState } from 'react'
import { Archive, Download, Loader2, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { isPdfFile, openErrorMessage } from '@/lib/pdf-doc'
import { toPdfA, type Mode, type PdfaResult } from './pdfa'

const formatSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(2)} MB`)

export default function PdfToPdfa() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [mode, setMode] = useState<Mode>('auto')
  const [stage, setStage] = useState<string | null>(null)
  const [result, setResult] = useState<PdfaResult | null>(null)
  const [error, setError] = useState('')

  async function run(f: File) {
    setError('')
    setResult(null)
    setStage(t('Memulai…', 'Starting…'))
    try {
      setResult(await toPdfA(f, mode, setStage))
    } catch (e) {
      setError(openErrorMessage(e))
    } finally {
      setStage(null)
    }
  }

  if (!file) {
    return (
      <div className="space-y-6">
        <FileDrop
          accept=".pdf,application/pdf"
          label={t('Tarik file .pdf ke sini', 'Drop a .pdf file here')}
          onFiles={([f]) => {
            if (!isPdfFile(f)) return setError(t('Pilih file berformat .pdf.', 'Choose a .pdf file.'))
            setError('')
            setResult(null)
            setFile(f)
          }}
        />
        {error && <ErrorNote message={error} />}
      </div>
    )
  }

  const busy = stage !== null
  const missingFonts = result?.problems.filter((p) => p !== 'CMYK') ?? []
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="truncate font-medium">{file.name}</p>
          <p className="text-sm text-muted-foreground">{busy ? stage : formatSize(file.size)}</p>
        </div>
        <Button variant="ghost" disabled={busy} onClick={() => setFile(null)}>
          <RotateCcw />
          {t('File lain', 'Another file')}
        </Button>
      </div>

      <div className="flex flex-wrap items-end gap-x-8 gap-y-4 rounded-2xl border bg-card p-4">
        <Segmented
          label={t('Cara', 'Method')}
          value={mode}
          options={[
            { value: 'auto', label: t('Otomatis', 'Automatic') },
            { value: 'image', label: t('Halaman jadi gambar', 'Pages as images') },
          ]}
          disabled={busy}
          onChange={(m) => {
            setMode(m)
            setResult(null)
          }}
        />
        <p className="max-w-md text-xs text-muted-foreground">
          {mode === 'auto'
            ? t(
                'Teks tetap teks bila semua font tertanam dan tidak ada warna CMYK. Kalau tidak, halaman otomatis diubah jadi gambar supaya tetap lolos PDF/A.',
                'Text stays text when every font is embedded and there is no CMYK colour. Otherwise the pages become images so the file still passes PDF/A.',
              )
            : t('Paling pasti lolos validasi; teks tidak bisa diseleksi lagi.', 'The surest to pass validation; text can no longer be selected.')}
        </p>
        <Button className="ml-auto" onClick={() => void run(file)} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <Archive />}
          {t('Ubah ke PDF/A', 'Convert to PDF/A')}
        </Button>
      </div>

      {result && (
        <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1 text-sm">
            <p className="font-medium">
              PDF/A-2b · {formatSize(result.blob.size)}
            </p>
            <p className="text-xs text-muted-foreground">
              {result.made === 'vector'
                ? t('Teks, font, dan tautan tetap seperti aslinya.', 'Text, fonts and links stay as they were.')
                : result.problems.length
                  ? t(
                      `Halaman diubah jadi gambar karena ${[
                        missingFonts.length ? `font tidak tertanam (${missingFonts.slice(0, 4).join(', ')}${missingFonts.length > 4 ? ', …' : ''})` : '',
                        result.problems.includes('CMYK') ? 'ada warna CMYK' : '',
                      ].filter(Boolean).join(' dan ')}.`,
                      `The pages became images because of ${[
                        missingFonts.length ? `fonts that aren't embedded (${missingFonts.slice(0, 4).join(', ')}${missingFonts.length > 4 ? ', …' : ''})` : '',
                        result.problems.includes('CMYK') ? 'CMYK colour' : '',
                      ].filter(Boolean).join(' and ')}.`,
                    )
                  : t('Halaman diubah jadi gambar, sesuai pilihanmu.', 'The pages became images, as you chose.')}
            </p>
          </div>
          <Button onClick={() => downloadBlob(result.blob, file.name.replace(/\.pdf$/i, '') + '-pdfa.pdf')}>
            <Download />
            {t('Unduh PDF/A', 'Download PDF/A')}
          </Button>
        </div>
      )}

      {error && <ErrorNote message={error} />}
    </div>
  )
}
