import { useEffect, useState } from 'react'
import { Download, Loader2, RotateCcw, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { SizeResult } from '@/components/tool/SizeResult'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { compressGif, hasImageDecoder, type GifOptions, type GifResult } from './gif'

export default function CompressGif() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [opts, setOpts] = useState<GifOptions>({ width: 0, colors: 128, every: 1 })
  const [stage, setStage] = useState<string | null>(null)
  const [result, setResult] = useState<GifResult | null>(null)
  const [error, setError] = useState('')
  const [urls, setUrls] = useState<{ src?: string; out?: string }>({})

  useEffect(() => {
    const src = file ? URL.createObjectURL(file) : undefined
    setUrls((u) => ({ ...u, src }))
    return () => {
      if (src) URL.revokeObjectURL(src)
    }
  }, [file])
  useEffect(() => {
    const out = result ? URL.createObjectURL(result.blob) : undefined
    setUrls((u) => ({ ...u, out }))
    return () => {
      if (out) URL.revokeObjectURL(out)
    }
  }, [result])

  function open(f: File) {
    setError('')
    setResult(null)
    if (!/\.gif$/i.test(f.name) && f.type !== 'image/gif') return setError(t('Pilih file .gif.', 'Choose a .gif file.'))
    if (!hasImageDecoder())
      return setError(t('Browser ini belum bisa membaca frame GIF. Pakai Chrome, Edge, atau Firefox terbaru.', "This browser can't read GIF frames yet. Use the latest Chrome, Edge or Firefox."))
    setFile(f)
    const img = new Image()
    img.onload = () => {
      setSize({ w: img.naturalWidth, h: img.naturalHeight })
      URL.revokeObjectURL(img.src)
    }
    img.src = URL.createObjectURL(f)
  }

  async function run(f: File) {
    setError('')
    setResult(null)
    setStage(t('Membaca GIF…', 'Reading the GIF…'))
    try {
      setResult(await compressGif(f, opts, setStage))
    } catch {
      setError(t('GIF tidak bisa dibaca. File mungkin rusak.', "Couldn't read the GIF. The file may be damaged."))
    } finally {
      setStage(null)
    }
  }

  if (!file) {
    return (
      <div className="space-y-6">
        <FileDrop accept="image/gif,.gif" label={t('Tarik file .gif ke sini', 'Drop a .gif file here')} onFiles={([f]) => open(f)} />
        {error && <ErrorNote message={error} />}
      </div>
    )
  }

  const busy = stage !== null
  const set = (p: Partial<GifOptions>) => {
    setOpts((o) => ({ ...o, ...p }))
    setResult(null)
  }
  const widths = [0, 480, 320, 240].filter((w) => !w || !size || w < size.w)
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          {urls.src && <img src={urls.src} alt="" className="h-14 w-auto rounded-md bg-muted" />}
          <div className="min-w-0">
            <p className="truncate font-medium">{file.name}</p>
            <p className="text-sm text-muted-foreground">{busy ? stage : `${(file.size / 1024 / 1024).toFixed(2)} MB${size ? ` · ${size.w}×${size.h}` : ''}`}</p>
          </div>
        </div>
        <Button variant="ghost" disabled={busy} onClick={() => setFile(null)}>
          <RotateCcw />
          {t('GIF lain', 'Another GIF')}
        </Button>
      </div>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4 rounded-2xl border bg-card p-4">
        <Segmented
          label={t('Lebar', 'Width')}
          value={opts.width}
          options={widths.map((w) => ({ value: w, label: w ? `${w} px` : t('Asli', 'Original') }))}
          disabled={busy}
          onChange={(width) => set({ width })}
        />
        <Segmented
          label={t('Warna', 'Colours')}
          value={opts.colors}
          options={[256, 128, 64, 32].map((c) => ({ value: c, label: String(c) }))}
          disabled={busy}
          onChange={(colors) => set({ colors })}
        />
        <Segmented
          label={t('Frame', 'Frames')}
          value={opts.every}
          options={[
            { value: 1, label: t('Semua', 'All') },
            { value: 2, label: t('½ frame', '½ frames') },
            { value: 3, label: t('⅓ frame', '⅓ frames') },
          ]}
          disabled={busy}
          onChange={(every) => set({ every })}
        />
        <Button className="ml-auto" onClick={() => void run(file)} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {t('Kompres', 'Compress')}
        </Button>
      </div>
      {result && (
        <SizeResult before={file.size} after={result.blob.size}>
          <p className="text-xs text-muted-foreground">
            {result.width}×{result.height} · {result.frames}
            {result.frames !== result.sourceFrames ? ` ${t('dari', 'of')} ${result.sourceFrames}` : ''} {t('frame', 'frames')} · {opts.colors} {t('warna', 'colours')}
            {result.blob.size >= file.size ? ' — ' + t('belum lebih kecil; coba lebar lebih kecil atau warna lebih sedikit.', 'not smaller yet; try a smaller width or fewer colours.') : ''}
          </p>
          {result.blob.size < file.size && (
            <Button onClick={() => downloadBlob(result.blob, file.name.replace(/\.gif$/i, '') + t('-kompres', '-compressed') + '.gif')}>
              <Download />
              {t('Unduh GIF', 'Download GIF')}
            </Button>
          )}
        </SizeResult>
      )}
      {result && urls.out && <img src={urls.out} alt={t('Hasil', 'Result')} className="mx-auto max-h-80 rounded-xl border" />}
      {error && <ErrorNote message={error} />}
    </div>
  )
}
