import { useEffect, useRef, useState } from 'react'
import { Download, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { ProgressCard } from '@/components/tool/SizeResult'
import { downloadBlob, withExtension } from '@/lib/download'
import { hasWebCodecs, isCanceled, NoEncoderError, probeMedia, UnsupportedMediaError } from '@/lib/media'
import { redrawVideo } from '@/lib/video-redraw'
import { useT } from '@/lib/i18n'
import { useRoute } from '@/lib/route'
import { drawFitted, type FitMode, type FitOpts } from '../ukuran-sosmed/render'
import { drawZone, ZONES, ZONES_CHECKED, type SafeZone } from './zones'

const RATIOS = { '9:16': [1080, 1920], '1:1': [1080, 1080], '4:5': [1080, 1350] } as const
type Ratio = keyof typeof RATIOS
type ZoneId = SafeZone['id'] | 'none'

export default function VideoVertikal() {
  const t = useT()
  const { slug } = useRoute()
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [ratio, setRatio] = useState<Ratio>('9:16')
  const [fit, setFit] = useState<FitOpts>({ mode: 'blur', fx: 0.5, fy: 0.5, color: '#000000', zoom: 1 })
  const [zone, setZone] = useState<ZoneId>(slug === 'video-ke-tiktok' ? 'tiktok' : 'reels')
  const [job, setJob] = useState<{ progress: number; startedAt: number } | null>(null)
  const cancelRef = useRef<(() => void) | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const state = useRef({ fit, ratio, zone })
  state.current = { fit, ratio, zone }

  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])

  // Preview: the playing <video> drawn into the new frame, with the safe zone on top.
  useEffect(() => {
    const v = videoRef.current
    const c = canvasRef.current
    if (!v || !c || !url) return
    let raf = 0
    const tick = () => {
      const { fit: f, ratio: r, zone: z } = state.current
      const [W, H] = RATIOS[r]
      const pw = Math.round((W * 360) / H)
      if (c.width !== pw || c.height !== 360) {
        c.width = pw
        c.height = 360
      }
      const ctx = c.getContext('2d')!
      if (v.videoWidth) drawFitted(ctx, v, v.videoWidth, v.videoHeight, c.width, c.height, f)
      const zd = ZONES.find((x) => x.id === z)
      if (zd && r === '9:16') drawZone(ctx, c.width, c.height, zd)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [url])

  async function open(files: File[]) {
    setError(null)
    const f = files[0]
    try {
      const info = await probeMedia(f)
      if (!info.video) throw new UnsupportedMediaError()
      setFile(f)
      setUrl(URL.createObjectURL(f))
    } catch {
      setError(t('File ini bukan video yang bisa dibaca browser (MP4, MOV, WebM).', "This isn't a video the browser can read (MP4, MOV, WebM)."))
    }
  }

  async function run() {
    if (!file) return
    setError(null)
    setJob({ progress: 0, startedAt: Date.now() })
    const [W, H] = RATIOS[ratio]
    try {
      const blob = await redrawVideo({
        file,
        width: W,
        height: H,
        draw: (ctx, frame, fw, fh) => drawFitted(ctx, frame, fw, fh, W, H, fit),
        onProgress: (p) => setJob((j) => (j ? { ...j, progress: p } : j)),
        onStart: (cancel) => (cancelRef.current = cancel),
      })
      downloadBlob(blob, withExtension(file.name, `-${ratio.replace(':', 'x')}.mp4`))
    } catch (e) {
      if (isCanceled(e)) return
      if (e instanceof NoEncoderError) setError(t('Browser ini tidak bisa membuat video MP4. Coba Chrome atau Edge terbaru.', "This browser can't encode MP4 video. Try the latest Chrome or Edge."))
      else setError(t('Gagal memproses video ini.', 'Could not process this video.'))
    } finally {
      setJob(null)
      cancelRef.current = null
    }
  }

  if (!hasWebCodecs()) {
    return <ErrorNote message={t('Browser ini belum mendukung WebCodecs. Pakai Chrome, Edge, Safari 16.4+, atau Firefox 130+.', "This browser doesn't support WebCodecs yet. Use Chrome, Edge, Safari 16.4+, or Firefox 130+.")} />
  }

  const modes: { value: FitMode; label: string }[] = [
    { value: 'blur', label: t('Latar blur', 'Blur fill') },
    { value: 'color', label: t('Latar warna', 'Color fill') },
    { value: 'crop', label: t('Potong', 'Crop') },
  ]
  const slider = (label: string, value: number, on: (v: number) => void, min = 0, max = 1, step = 0.01) => (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => on(+e.target.value)} className="w-full" />
    </label>
  )

  return (
    <div className="space-y-6">
      <FileDrop accept="video/*" label={file ? t('Ganti video', 'Change video') : t('Tarik video landscape atau persegi ke sini', 'Drop a landscape or square video here')} onFiles={(f) => void open(f)} />
      {error && <ErrorNote message={error} />}

      {url && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-3">
            <div className="flex justify-center rounded-2xl border bg-muted/40 p-3">
              <canvas ref={canvasRef} className="h-[360px] rounded-lg shadow" aria-label={t('Pratinjau', 'Preview')} />
            </div>
            <video ref={videoRef} src={url} controls muted playsInline loop autoPlay className="mx-auto max-h-40 rounded-lg" />
            {ratio === '9:16' && zone !== 'none' && (
              <p className="text-xs text-muted-foreground">
                {t(
                  `Area merah tertutup tombol dan caption aplikasi (hanya di pratinjau, tidak ikut di video). Ukuran dicek ${ZONES_CHECKED}.`,
                  `Red areas are covered by the app's buttons and caption (preview only, not in the video). Checked ${ZONES_CHECKED}.`,
                )}
              </p>
            )}
          </div>
          <div className="h-fit space-y-4 rounded-2xl border bg-card p-4">
            <Segmented label={t('Rasio', 'Ratio')} value={ratio} options={(Object.keys(RATIOS) as Ratio[]).map((r) => ({ value: r, label: r }))} onChange={setRatio} />
            <Segmented label={t('Cara mengisi', 'How to fill')} value={fit.mode} options={modes} onChange={(m) => setFit({ ...fit, mode: m })} />
            {fit.mode === 'crop' && (
              <>
                {slider(t('Titik fokus kiri–kanan', 'Focus left–right'), fit.fx, (v) => setFit({ ...fit, fx: v }))}
                {slider(t('Titik fokus atas–bawah', 'Focus top–bottom'), fit.fy, (v) => setFit({ ...fit, fy: v }))}
                {slider(`${t('Perbesar', 'Zoom')}: ${(fit.zoom ?? 1).toFixed(1)}×`, fit.zoom ?? 1, (v) => setFit({ ...fit, zoom: v }), 1, 3, 0.1)}
              </>
            )}
            {fit.mode === 'color' && (
              <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                {t('Warna latar', 'Background color')}
                <input type="color" value={fit.color} onChange={(e) => setFit({ ...fit, color: e.target.value })} className="h-8 w-12 rounded border bg-transparent" />
              </label>
            )}
            {ratio === '9:16' && (
              <Segmented<ZoneId>
                label={t('Tampilkan safe zone', 'Show safe zone')}
                value={zone}
                options={[...ZONES.map((z) => ({ value: z.id, label: z.label.replace('Instagram ', '').replace('YouTube ', '') })), { value: 'none' as const, label: t('Tidak', 'Off') }]}
                onChange={setZone}
              />
            )}
            {job ? (
              <ProgressCard
                label={t('Membuat video…', 'Making video…')}
                progress={job.progress}
                startedAt={job.startedAt}
                action={
                  <Button variant="ghost" size="sm" onClick={() => cancelRef.current?.()}>
                    <X />
                    {t('Batal', 'Cancel')}
                  </Button>
                }
              />
            ) : (
              <Button className="w-full" onClick={() => void run()}>
                <Download />
                {t(`Unduh video ${ratio}`, `Download ${ratio} video`)}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
