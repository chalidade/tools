import { useEffect, useRef, useState } from 'react'
import { Camera, Download, Flashlight, FlashlightOff, Pause, Play, ZoomIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { cameraError, hasCamera, openCamera } from '@/lib/camera'
import { downloadBlob } from '@/lib/download'
import { canvasBlob } from '@/lib/image'
import { useWakeLock } from '@/lib/alarm'
import { hasTorchCapability, setTrackTorch } from '@/lib/torch'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type Look = 'normal' | 'contrast' | 'invert' | 'yellow'
const LOOKS: { id: Look; name: [string, string]; css: string }[] = [
  { id: 'normal', name: ['Normal', 'Normal'], css: 'none' },
  { id: 'contrast', name: ['Kontras tinggi', 'High contrast'], css: 'grayscale(1) contrast(2.2) brightness(1.1)' },
  { id: 'invert', name: ['Negatif', 'Inverted'], css: 'grayscale(1) invert(1) contrast(1.8)' },
  { id: 'yellow', name: ['Kuning-hitam', 'Yellow on black'], css: 'grayscale(1) invert(1) contrast(2) sepia(1) saturate(6) hue-rotate(5deg)' },
]

interface ZoomCaps {
  min: number
  max: number
  step: number
}

export default function KacaPembesar() {
  const t = useT()
  const video = useRef<HTMLVideoElement>(null)
  const frozenRef = useRef<HTMLCanvasElement>(null)
  const track = useRef<MediaStreamTrack | null>(null)
  const [on, setOn] = useState(false)
  const [error, setError] = useState('')
  const [optical, setOptical] = useState<ZoomCaps | null>(null)
  const [zoom, setZoom] = useState(2)
  const [torchOk, setTorchOk] = useState(false)
  const [torch, setTorch] = useState(false)
  const [look, setLook] = useState<Look>('normal')
  const [frozen, setFrozen] = useState(false)
  useWakeLock(on)

  useEffect(() => () => track.current?.stop(), [])

  async function start() {
    setError('')
    try {
      const s = await openCamera({ facing: 'environment', height: 2160 })
      const tr = s.getVideoTracks()[0]
      track.current = tr
      if (video.current) video.current.srcObject = s
      const caps = tr.getCapabilities?.() as MediaTrackCapabilities & { zoom?: ZoomCaps }
      setOptical(caps?.zoom && caps.zoom.max > caps.zoom.min ? caps.zoom : null)
      setTorchOk(hasTorchCapability(tr))
      setOn(true)
    } catch (e) {
      setError(cameraError(e))
    }
  }

  // Camera zoom first (sharper), then digital zoom for the rest.
  const camZoom = optical ? Math.min(zoom, optical.max) : 1
  const digital = zoom / camZoom
  useEffect(() => {
    if (!optical || !track.current) return
    track.current.applyConstraints({ advanced: [{ zoom: Math.max(optical.min, camZoom) } as MediaTrackConstraintSet] }).catch(() => {})
  }, [camZoom, optical])

  function freeze() {
    const v = video.current
    const c = frozenRef.current
    if (!frozen && v && c && v.videoWidth) {
      c.width = v.videoWidth
      c.height = v.videoHeight
      c.getContext('2d')!.drawImage(v, 0, 0)
    }
    setFrozen((f) => !f)
  }

  async function save() {
    const v = video.current
    if (!v || !v.videoWidth) return
    const src = frozen ? frozenRef.current! : v
    const w = v.videoWidth / digital
    const h = v.videoHeight / digital
    const c = document.createElement('canvas')
    c.width = Math.round(w)
    c.height = Math.round(h)
    const g = c.getContext('2d')!
    g.filter = LOOKS.find((l) => l.id === look)!.css
    g.drawImage(src, (v.videoWidth - w) / 2, (v.videoHeight - h) / 2, w, h, 0, 0, c.width, c.height)
    downloadBlob(await canvasBlob(c, 'image/jpeg', 0.92), `kaca-pembesar-${Date.now()}.jpg`)
  }

  const css = LOOKS.find((l) => l.id === look)!.css
  const maxZoom = Math.max(10, optical?.max ?? 0)

  if (!hasCamera()) return <ErrorNote message={t('Browser ini tidak bisa membuka kamera.', "This browser can't open a camera.")} />

  return (
    <div className="space-y-4">
      <div className="relative aspect-[3/4] max-h-[70vh] w-full overflow-hidden rounded-2xl border bg-black sm:aspect-video">
        <video ref={video} autoPlay playsInline muted className={cn('absolute inset-0 size-full object-cover', frozen && 'invisible')} style={{ filter: css, transform: `scale(${digital})` }} />
        <canvas ref={frozenRef} className={cn('absolute inset-0 size-full object-cover', !frozen && 'invisible')} style={{ filter: css, transform: `scale(${digital})` }} />
        {!on && (
          <div className="absolute inset-0 grid place-items-center">
            <Button size="lg" onClick={() => void start()}>
              <Camera /> {t('Buka kamera belakang', 'Open the back camera')}
            </Button>
          </div>
        )}
        {on && <span className="absolute top-3 left-3 rounded-full bg-black/60 px-3 py-1 font-mono text-sm text-white">{zoom.toFixed(1)}×</span>}
      </div>
      {error && <ErrorNote message={error} />}

      {on && (
        <>
          <label className="flex items-center gap-3">
            <ZoomIn className="size-5 shrink-0" />
            <input type="range" min={1} max={maxZoom} step={0.1} value={zoom} onChange={(e) => setZoom(+e.target.value)} className="w-full" aria-label={t('Perbesar', 'Zoom')} />
          </label>
          <div className="flex flex-wrap gap-2">
            {[2, 4, 6, 8].map((z) => (
              <Button key={z} size="sm" variant={Math.abs(zoom - z) < 0.05 ? 'default' : 'outline'} onClick={() => setZoom(z)}>
                {z}×
              </Button>
            ))}
            <Button size="sm" variant={frozen ? 'default' : 'outline'} onClick={freeze}>
              {frozen ? <Play /> : <Pause />} {frozen ? t('Lanjutkan', 'Live') : t('Bekukan', 'Freeze')}
            </Button>
            {torchOk && (
              <Button
                size="sm"
                variant={torch ? 'default' : 'outline'}
                onClick={() => {
                  void setTrackTorch(track.current!, !torch)
                  setTorch(!torch)
                }}
              >
                {torch ? <Flashlight /> : <FlashlightOff />} {t('Senter', 'Light')}
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={() => void save()}>
              <Download /> {t('Simpan foto', 'Save photo')}
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {LOOKS.map((l) => (
              <button key={l.id} onClick={() => setLook(l.id)} className={cn('rounded-full border px-3 py-1.5 text-sm', look === l.id ? 'border-brand-2 bg-brand-2/15' : 'text-muted-foreground')}>
                {t(...l.name)}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {optical
              ? t(`Kamera ini punya zoom sampai ${optical.max}×; di atas itu zoom digital (lebih buram).`, `This camera zooms up to ${optical.max}×; beyond that the zoom is digital (softer).`)
              : t('Zoom digital: makin besar makin buram. Bekukan gambar lalu baca dengan tenang.', 'Digital zoom: the more you zoom, the softer it gets. Freeze the image and read at ease.')}
          </p>
        </>
      )}
    </div>
  )
}
