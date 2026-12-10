import { useEffect, useRef, useState } from 'react'
import { Download, Film, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { ProgressCard } from '@/components/tool/SizeResult'
import { canvasBlob, decodeImage, newCanvas, UnreadableImageError, type DecodedImage } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { hasWebCodecs, NoEncoderError } from '@/lib/media'
import { useT } from '@/lib/i18n'
import { dividerAt, drawSideBySide, drawSlider, frameSize, type SliderOpts } from './frame'
import { sliderGif, sliderMp4 } from './encode'

export default function SebelumSesudah() {
  const t = useT()
  const [before, setBefore] = useState<DecodedImage | null>(null)
  const [after, setAfter] = useState<DecodedImage | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dir, setDir] = useState<'h' | 'v'>('h')
  const [period, setPeriod] = useState(4)
  const [labels, setLabels] = useState(true)
  const [beforeText, setBeforeText] = useState('Before')
  const [afterText, setAfterText] = useState('After')
  const [loops, setLoops] = useState(2)
  const [job, setJob] = useState<{ label: string; progress: number; startedAt: number } | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pics = useRef<(DecodedImage | null)[]>([])
  pics.current = [before, after]
  useEffect(() => () => pics.current.forEach((p) => p?.close()), [])

  const opts: SliderOpts = { dir, period, labels, beforeText, afterText }
  const optsRef = useRef(opts)
  optsRef.current = opts

  // Live preview: the sweep plays on a loop.
  useEffect(() => {
    const c = canvasRef.current
    if (!c || !before || !after) return
    const { W, H } = frameSize(before, 720)
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')!
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const o = optsRef.current
      drawSlider(ctx, before, after, W, H, dividerAt((now - start) / 1000, o.period), o)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [before, after])

  async function pick(files: File[], which: 'before' | 'after') {
    setError(null)
    try {
      const img = await decodeImage(files[0])
      if (which === 'before') {
        before?.close()
        setBefore(img)
      } else {
        after?.close()
        setAfter(img)
      }
    } catch (e) {
      if (e instanceof UnreadableImageError) setError(t('File ini bukan gambar yang bisa dibaca (JPG, PNG, WebP).', 'This is not a readable image (JPG, PNG, WebP).'))
      else throw e
    }
  }

  async function run(kind: 'mp4' | 'gif') {
    if (!before || !after) return
    setError(null)
    const label = kind === 'mp4' ? t('Membuat video MP4…', 'Making MP4 video…') : t('Membuat GIF…', 'Making GIF…')
    setJob({ label, progress: 0, startedAt: Date.now() })
    const onProgress = (p: number) => setJob((j) => (j ? { ...j, progress: p } : j))
    try {
      const blob = kind === 'mp4' ? await sliderMp4(before, after, opts, loops, onProgress) : await sliderGif(before, after, opts, 540, onProgress)
      downloadBlob(blob, `sebelum-sesudah.${kind}`)
    } catch (e) {
      if (e instanceof NoEncoderError) setError(t('Browser ini tidak bisa membuat video. Coba Chrome atau Edge terbaru, atau pilih GIF.', "This browser can't encode video. Try the latest Chrome or Edge, or choose GIF."))
      else setError(t('Gagal membuat file. Coba foto yang lebih kecil.', 'Could not make the file. Try smaller photos.'))
    } finally {
      setJob(null)
    }
  }

  async function saveSideBySide() {
    if (!before || !after) return
    const { W, H } = frameSize(before, 1600)
    const c = newCanvas(dir === 'h' ? W * 2 : W, dir === 'h' ? H : H * 2)
    drawSideBySide(c.getContext('2d')!, before, after, c.width, c.height, opts)
    downloadBlob(await canvasBlob(c, 'image/jpeg', 0.92), 'sebelum-sesudah.jpg')
  }

  const ready = before && after
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-sm font-medium">{t('Sebelum', 'Before')}</p>
          <FileDrop accept="image/*" label={before ? t('Ganti foto sebelum', 'Change before photo') : t('Foto sebelum', 'Before photo')} onFiles={(f) => void pick(f, 'before')} />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">{t('Sesudah', 'After')}</p>
          <FileDrop accept="image/*" label={after ? t('Ganti foto sesudah', 'Change after photo') : t('Foto sesudah', 'After photo')} onFiles={(f) => void pick(f, 'after')} />
        </div>
      </div>
      {error && <ErrorNote message={error} />}
      {!ready && (before || after) && <p className="text-sm text-muted-foreground">{t('Tambahkan foto yang satunya lagi.', 'Add the other photo.')}</p>}

      {ready && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-3">
            <div className="flex justify-center rounded-2xl border bg-muted/40 p-3">
              <canvas ref={canvasRef} className="max-h-[70vh] w-auto max-w-full rounded-lg shadow" aria-label={t('Pratinjau slider', 'Slider preview')} />
            </div>
            <p className="text-xs text-muted-foreground">
              {t('Kedua foto dipotong ke bentuk foto "sebelum" supaya posisinya sejajar.', 'Both photos are cropped to the shape of the "before" photo so they line up.')}
            </p>
          </div>
          <div className="h-fit space-y-4 rounded-2xl border bg-card p-4">
            <Segmented
              label={t('Arah geser', 'Direction')}
              value={dir}
              options={[
                { value: 'h', label: t('Kiri–kanan', 'Left–right') },
                { value: 'v', label: t('Atas–bawah', 'Top–bottom') },
              ]}
              onChange={setDir}
            />
            <label className="block space-y-1 text-xs font-medium text-muted-foreground">
              {t('Satu sapuan', 'One sweep')}: {period} {t('detik', 's')}
              <input type="range" min={2} max={10} step={0.5} value={period} onChange={(e) => setPeriod(+e.target.value)} className="w-full" />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} />
              {t('Tampilkan label', 'Show labels')}
            </label>
            {labels && (
              <div className="grid grid-cols-2 gap-2">
                <input value={beforeText} onChange={(e) => setBeforeText(e.target.value)} aria-label={t('Label sebelum', 'Before label')} className="rounded-lg border bg-background px-2 py-1.5 text-sm" />
                <input value={afterText} onChange={(e) => setAfterText(e.target.value)} aria-label={t('Label sesudah', 'After label')} className="rounded-lg border bg-background px-2 py-1.5 text-sm" />
              </div>
            )}
            <Segmented
              label={t('Panjang video', 'Video length')}
              value={loops}
              options={[1, 2, 3, 4].map((n) => ({ value: n, label: `${n}× (${Math.round(n * period)} ${t('dtk', 's')})` }))}
              onChange={setLoops}
            />
            {job ? (
              <ProgressCard label={job.label} progress={job.progress} startedAt={job.startedAt} />
            ) : (
              <div className="space-y-2">
                {hasWebCodecs() && (
                  <Button className="w-full" onClick={() => void run('mp4')}>
                    <Film />
                    {t('Unduh video MP4', 'Download MP4 video')}
                  </Button>
                )}
                <Button variant="outline" className="w-full" onClick={() => void run('gif')}>
                  <Download />
                  {t('Unduh GIF', 'Download GIF')}
                </Button>
                <Button variant="outline" className="w-full" onClick={() => void saveSideBySide()}>
                  <ImageIcon />
                  {t('Unduh gambar berdampingan', 'Download side-by-side image')}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
