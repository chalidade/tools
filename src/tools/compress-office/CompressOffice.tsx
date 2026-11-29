import { useState } from 'react'
import { Download, Loader2, RotateCcw, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { SizeResult } from '@/components/tool/SizeResult'
import { downloadBlob, withExtension } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { formatBytes } from '@/lib/image'
import { compressOffice, officeKind, type CompressResult } from './compress'

type Preset = 'light' | 'medium' | 'strong'

const PRESETS: Record<Preset, { quality: number; maxSide: number; label: readonly [string, string]; hint: readonly [string, string] }> = {
  light: { quality: 0.85, maxSide: 2560, label: ['Ringan', 'Light'], hint: ['Gambar tetap tajam — cocok untuk dicetak.', 'Pictures stay sharp — good for printing.'] },
  medium: { quality: 0.7, maxSide: 1600, label: ['Sedang', 'Medium'], hint: ['Seimbang — enak dibaca di layar, ukuran jauh lebih kecil.', 'Balanced — fine on screen, much smaller file.'] },
  strong: { quality: 0.5, maxSide: 1024, label: ['Kuat', 'Strong'], hint: ['Paling kecil — cocok untuk dikirim lewat email.', 'Smallest — good for sending by email.'] },
}

export default function CompressOffice() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [preset, setPreset] = useState<Preset>('medium')
  const [custom, setCustom] = useState(false)
  const [quality, setQuality] = useState(PRESETS.medium.quality)
  const [maxSide, setMaxSide] = useState(PRESETS.medium.maxSide)
  const [progress, setProgress] = useState<string | null>(null)
  const [result, setResult] = useState<CompressResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  function open([next]: File[]) {
    setResult(null)
    if (!officeKind(next.name)) {
      setFile(null)
      setError(t('Pilih file .docx, .pptx, atau .xlsx.', 'Choose a .docx, .pptx or .xlsx file.'))
      return
    }
    setError(null)
    setFile(next)
  }

  function choose(p: Preset) {
    setPreset(p)
    setQuality(PRESETS[p].quality)
    setMaxSide(PRESETS[p].maxSide)
    setResult(null)
  }

  async function run() {
    if (!file) return
    setError(null)
    setResult(null)
    setProgress(t('Membuka dokumen…', 'Opening the document…'))
    try {
      setResult(
        await compressOffice(file, { quality, maxSide }, (d, n) => setProgress(t(`Gambar ${d} dari ${n}…`, `Picture ${d} of ${n}…`))),
      )
    } catch {
      setError(t('Dokumen tidak bisa dibaca. Pastikan bukan file lama (.doc/.ppt) dan tidak rusak.', "The document can't be read. Make sure it isn't an old .doc/.ppt file and isn't damaged."))
    } finally {
      setProgress(null)
    }
  }

  if (!file) {
    return (
      <div className="space-y-6">
        <FileDrop
          accept=".docx,.pptx,.xlsx"
          label={t('Tarik file Word, PowerPoint, atau Excel ke sini', 'Drop a Word, PowerPoint or Excel file here')}
          onFiles={open}
        />
        {error && <ErrorNote message={error} />}
        <p className="text-center text-xs text-muted-foreground">
          {t(
            'Hanya gambar di dalam dokumen yang dikecilkan; teks, tabel, dan tata letak tidak disentuh.',
            'Only the pictures inside are shrunk; text, tables and layout are untouched.',
          )}
        </p>
      </div>
    )
  }

  const busy = progress !== null
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="truncate font-medium">{file.name}</p>
          <p className="text-sm text-muted-foreground">{busy ? progress : t(`Ukuran asli ${formatBytes(file.size)}`, `Original size ${formatBytes(file.size)}`)}</p>
        </div>
        <Button variant="ghost" disabled={busy} onClick={() => setFile(null)}>
          <RotateCcw />
          {t('File lain', 'Another file')}
        </Button>
      </div>

      <div className="space-y-4 rounded-2xl border bg-card p-4">
        <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
          <Segmented
            label={t('Tingkat kompresi', 'Compression level')}
            value={custom ? ('light' as Preset) : preset}
            options={(Object.keys(PRESETS) as Preset[]).map((p) => ({ value: p, label: t(...PRESETS[p].label) }))}
            disabled={busy}
            onChange={(p) => {
              setCustom(false)
              choose(p)
            }}
          />
          <p className="max-w-sm text-xs text-muted-foreground">{custom ? t('Pengaturan manual.', 'Manual settings.') : t(...PRESETS[preset].hint)}</p>
          <Button className="ml-auto" onClick={() => void run()} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}
            {t('Kompres', 'Compress')}
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="flex justify-between">
              <span>{t('Kualitas JPEG', 'JPEG quality')}</span>
              <span className="font-medium">{Math.round(quality * 100)}%</span>
            </span>
            <input
              type="range" min={30} max={95} step={5} value={Math.round(quality * 100)} disabled={busy}
              className="w-full accent-[var(--brand-2)]"
              onChange={(e) => { setCustom(true); setQuality(+e.target.value / 100); setResult(null) }}
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="flex justify-between">
              <span>{t('Lebar/tinggi maksimum', 'Maximum width/height')}</span>
              <span className="font-medium">{maxSide} px</span>
            </span>
            <input
              type="range" min={480} max={4096} step={32} value={maxSide} disabled={busy}
              className="w-full accent-[var(--brand-2)]"
              onChange={(e) => { setCustom(true); setMaxSide(+e.target.value); setResult(null) }}
            />
          </label>
        </div>
      </div>

      {error && <ErrorNote message={error} />}
      {result && (
        <SizeResult before={result.before} after={result.after}>
          <p className="text-sm text-muted-foreground">
            {result.images === 0
              ? t('Tidak ada gambar JPG/PNG di dokumen ini.', 'There are no JPG/PNG pictures in this document.')
              : t(`${result.shrunk} dari ${result.images} gambar dikecilkan.`, `${result.shrunk} of ${result.images} pictures were shrunk.`)}
          </p>
          <Button onClick={() => downloadBlob(result.blob, withExtension(file.name, `-kecil.${officeKind(file.name)}`))} disabled={result.after >= result.before}>
            <Download />
            {result.after >= result.before ? t('Sudah sekecil mungkin', 'Already as small as it gets') : t('Unduh', 'Download')}
          </Button>
        </SizeResult>
      )}
    </div>
  )
}
