import { useEffect, useMemo, useRef, useState } from 'react'
import { Clapperboard, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { ProgressCard } from '@/components/tool/SizeResult'
import { Slider } from '@/components/tool/Slider'
import { SongShell } from '@/components/tool/SongPanel'
import { renderCanvasVideo } from '@/lib/canvas-video'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { decodeImage, formatBytes, type DecodedImage } from '@/lib/image'
import { hasWebCodecs, NoEncoderError } from '@/lib/media'
import { useRoute } from '@/lib/route'
import { LoopScene, type LoopOptions, type Motion, type Overlay } from './loop'

const SIZES = {
  // Spotify asks for 9:16 and 720 to 1080 px tall.
  canvas: [608, 1080],
  story: [1080, 1920],
  square: [1080, 1080],
  wide: [1920, 1080],
} as const
type Size = keyof typeof SIZES
const FPS = 30

export default function LoopVideo() {
  const t = useT()
  const { slug } = useRoute()
  const [img, setImg] = useState<{ name: string; data: DecodedImage } | null>(null)
  const [size, setSize] = useState<Size>(slug === 'spotify-canvas' ? 'canvas' : 'story')
  const [seconds, setSeconds] = useState(slug === 'spotify-canvas' ? 8 : 6)
  const [o, setO] = useState<LoopOptions>({ motion: 'zoom', overlay: 'dust', strength: 0.5, glow: true, turns: 2 })
  const [job, setJob] = useState<{ startedAt: number; progress: number } | null>(null)
  const [saved, setSaved] = useState('')
  const [error, setError] = useState('')
  const cancelled = useRef(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const set = (part: Partial<LoopOptions>) => setO((x) => ({ ...x, ...part }))
  useEffect(() => () => void (cancelled.current = true), [])

  const [W, H] = SIZES[size]
  const k = 640 / Math.max(W, H)
  const scene = useMemo(() => img && new LoopScene(Math.round(W * k), Math.round(H * k), img.data, o), [img, W, H, k, o])
  const working = job !== null

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx || !scene || working) return
    const started = performance.now()
    let frame = 0
    const paint = (now: number) => {
      scene.draw(ctx, Math.max(0, now - started) / 1000 / seconds)
      frame = requestAnimationFrame(paint)
    }
    frame = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(frame)
  }, [scene, seconds, working])

  async function open(file: File) {
    setError('')
    setSaved('')
    try {
      setImg({ name: file.name.replace(/\.[^.]+$/, ''), data: await decodeImage(file) })
    } catch {
      setError(t('Gambar ini tidak bisa dibuka. Coba JPG, PNG atau WebP.', "This picture can't be opened. Try JPG, PNG or WebP."))
    }
  }

  async function save() {
    if (!img) return
    setError('')
    setSaved('')
    cancelled.current = false
    setJob({ startedAt: Date.now(), progress: 0 })
    try {
      const full = new LoopScene(W, H, img.data, o)
      const blob = await renderCanvasVideo(
        { width: W, height: H, fps: FPS, seconds, draw: (ctx, at) => full.draw(ctx, at / seconds) },
        (progress) => setJob((j) => j && { ...j, progress }),
        () => cancelled.current,
      )
      downloadBlob(blob, `${img.name}-loop.mp4`)
      setSaved(`${W} × ${H}, ${seconds} ${t('detik', 'seconds')}, ${formatBytes(blob.size)}`)
    } catch (e) {
      if (!cancelled.current)
        setError(
          e instanceof NoEncoderError
            ? t('Browser ini tidak bisa membuat video. Coba Chrome atau Edge terbaru.', "This browser can't make videos. Try a recent Chrome or Edge.")
            : t('Gagal membuat video. Coba ukuran yang lebih kecil.', "Couldn't make the video. Try a smaller size."),
        )
    } finally {
      setJob(null)
    }
  }

  return (
    <SongShell
      side={
        <>
          {img ? (
            <div className="flex items-center gap-3 rounded-2xl border bg-background p-3">
              <p className="min-w-0 flex-1 truncate text-sm font-medium">{img.name}</p>
              <Button variant="ghost" size="sm" disabled={working} onClick={() => setImg(null)}>
                <RotateCcw />
                {t('Ganti', 'Change')}
              </Button>
            </div>
          ) : (
            <FileDrop accept="image/*" label={t('Tarik gambar ke sini', 'Drop a picture here')} onFiles={([f]) => void open(f)} />
          )}
          <Segmented<Size>
            label={t('Ukuran', 'Size')}
            value={size}
            disabled={working}
            options={[
              { value: 'canvas', label: 'Spotify Canvas' },
              { value: 'story', label: '9:16 HD' },
              { value: 'square', label: '1:1' },
              { value: 'wide', label: '16:9' },
            ]}
            onChange={setSize}
          />
          <Segmented<Motion>
            label={t('Gerakan', 'Motion')}
            value={o.motion}
            disabled={working}
            options={[
              { value: 'zoom', label: t('Zoom napas', 'Breathing zoom') },
              { value: 'drift', label: t('Melayang', 'Drift') },
              { value: 'vinyl', label: t('Piringan hitam', 'Vinyl') },
              { value: 'still', label: t('Diam', 'Still') },
            ]}
            onChange={(motion) => set({ motion })}
          />
          {o.motion === 'vinyl' ? (
            <Slider label={t('Putaran per loop', 'Turns per loop')} text={`${o.turns}×`} min={1} max={5} step={1} value={o.turns} onChange={(turns) => set({ turns })} disabled={working} />
          ) : (
            o.motion !== 'still' && (
              <Slider label={t('Kuat gerakan', 'Motion strength')} text={`${Math.round(o.strength * 100)}%`} min={0.1} max={1} step={0.05} value={o.strength} onChange={(strength) => set({ strength })} disabled={working} />
            )
          )}
          <Segmented<Overlay>
            label={t('Lapisan', 'Overlay')}
            value={o.overlay}
            disabled={working}
            options={[
              { value: 'none', label: t('Tanpa', 'None') },
              { value: 'dust', label: t('Debu', 'Dust') },
              { value: 'snow', label: t('Salju', 'Snow') },
              { value: 'bokeh', label: 'Bokeh' },
            ]}
            onChange={(overlay) => set({ overlay })}
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={o.glow} disabled={working} onChange={(e) => set({ glow: e.target.checked })} className="size-4 accent-[var(--brand-2)]" />
            {t('Cahaya lembut naik turun', 'Soft light that swells')}
          </label>
          <Slider label={t('Panjang loop', 'Loop length')} text={`${seconds} ${t('dtk', 's')}`} min={3} max={8} step={1} value={seconds} onChange={setSeconds} disabled={working} />
          <Button className="h-12 w-full rounded-[0.875rem] bg-gradient-brand text-[15px] font-semibold text-brand-ink lg:mt-auto" disabled={!img || working || !hasWebCodecs()} onClick={() => void save()}>
            <Clapperboard />
            {t('Buat video MP4', 'Make the MP4 video')}
          </Button>
          {!hasWebCodecs() && (
            <p className="text-xs text-muted-foreground">{t('Browser ini tidak bisa membuat video. Coba Chrome atau Edge terbaru.', "This browser can't make videos. Try a recent Chrome or Edge.")}</p>
          )}
        </>
      }
    >
      {img ? (
        <canvas
          ref={canvas}
          width={Math.round(W * k)}
          height={Math.round(H * k)}
          role="img"
          aria-label={t('Pratinjau loop', 'Loop preview')}
          className="mx-auto max-h-[min(65vh,36rem)] max-w-full rounded-2xl border"
        />
      ) : (
        <p className="mx-auto max-w-sm py-8 text-center text-sm text-muted-foreground">
          {t(
            'Pilih sampul lagu atau foto. Hasilnya video pendek tanpa suara yang ujung dan awalnya menyambung mulus.',
            'Pick a song cover or a photo. You get a short silent video whose end flows straight into its start.',
          )}
        </p>
      )}
      {size === 'canvas' && (
        <p className="text-center text-xs text-muted-foreground">
          {t(
            'Spotify meminta Canvas vertikal 9:16, 3 sampai 8 detik. Jauhkan bagian penting dari tepi karena tertutup tombol pemutar.',
            'Spotify asks for a vertical 9:16 Canvas, 3 to 8 seconds long. Keep what matters away from the edges, where the player buttons sit.',
          )}
        </p>
      )}
      {job && (
        <ProgressCard
          label={t('Membuat video…', 'Making the video…')}
          progress={job.progress}
          startedAt={job.startedAt}
          action={
            <Button variant="outline" size="sm" onClick={() => (cancelled.current = true)}>
              {t('Batal', 'Cancel')}
            </Button>
          }
        />
      )}
      {saved && (
        <p role="status" className="text-center text-sm">
          {t('Video tersimpan', 'Video saved')}: {saved}
        </p>
      )}
      {error && <ErrorNote message={error} />}
    </SongShell>
  )
}
