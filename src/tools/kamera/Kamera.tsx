import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, Circle, Download, FlipHorizontal, Grid3x3, Image as ImageIcon, Pencil, Scissors, Square, Timer, Trash2, Video } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { cameraError, hasCamera, listCameras, openCamera } from '@/lib/camera'
import { downloadBlob } from '@/lib/download'
import { canvasBlob } from '@/lib/image'
import { deliverIncoming } from '@/lib/native'
import { navigate, pageUrl, useRoute } from '@/lib/route'
import { useLang, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const FILTERS: { id: string; name: [string, string]; css: string }[] = [
  { id: 'none', name: ['Asli', 'None'], css: 'none' },
  { id: 'mono', name: ['Hitam putih', 'Mono'], css: 'grayscale(1) contrast(1.1)' },
  { id: 'sepia', name: ['Sepia', 'Sepia'], css: 'sepia(0.8)' },
  { id: 'warm', name: ['Hangat', 'Warm'], css: 'sepia(0.25) saturate(1.3) hue-rotate(-8deg)' },
  { id: 'cool', name: ['Sejuk', 'Cool'], css: 'saturate(1.1) hue-rotate(12deg) brightness(1.03)' },
  { id: 'vivid', name: ['Cerah', 'Vivid'], css: 'saturate(1.6) contrast(1.1)' },
]

interface Shot {
  url: string
  blob: Blob
  kind: 'photo' | 'video'
  name: string
}

const stamp = () => new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '')

function pickRecorderType() {
  for (const t of ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']) if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)) return t
  return ''
}

export default function Kamera() {
  const t = useT()
  const lang = useLang()
  const { slug } = useRoute()
  const mirrorPage = slug === 'cermin'
  const testPage = slug === 'tes-webcam'
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const recorder = useRef<MediaRecorder | null>(null)
  const [cams, setCams] = useState<MediaDeviceInfo[]>([])
  const [camId, setCamId] = useState('')
  const [height, setHeight] = useState(1080)
  const [mirror, setMirror] = useState(true)
  const [grid, setGrid] = useState(false)
  const [filter, setFilter] = useState('none')
  const [delay, setDelay] = useState(0)
  const [burst, setBurst] = useState(1)
  const [count, setCount] = useState(0)
  const [flash, setFlash] = useState(false)
  const [rec, setRec] = useState<number | null>(null)
  const [mode, setMode] = useState<'photo' | 'video'>('photo')
  const [shots, setShots] = useState<Shot[]>([])
  const [info, setInfo] = useState<{ w: number; h: number; fps: number; label: string } | null>(null)
  const [level, setLevel] = useState(0)
  const [error, setError] = useState('')
  const [on, setOn] = useState(false)
  const css = FILTERS.find((f) => f.id === filter)!.css

  const stop = useCallback(() => {
    stream.current?.getTracks().forEach((x) => x.stop())
    stream.current = null
    setOn(false)
  }, [])

  const start = useCallback(async () => {
    setError('')
    stop()
    try {
      const s = await openCamera({ deviceId: camId || undefined, height, audio: testPage || mode === 'video' })
      stream.current = s
      if (video.current) video.current.srcObject = s
      setOn(true)
      const tr = s.getVideoTracks()[0]
      const st = tr.getSettings()
      setInfo({ w: st.width ?? 0, h: st.height ?? 0, fps: Math.round(st.frameRate ?? 0), label: tr.label })
      setCams(await listCameras())
    } catch (e) {
      setError(cameraError(e))
    }
  }, [camId, height, mode, testPage, stop])

  useEffect(() => {
    if (on || camId) void start()
    // Restart when the camera, size or audio need changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camId, height, mode])
  useEffect(() => () => stop(), [stop])
  const shotsRef = useRef<Shot[]>([])
  shotsRef.current = shots
  useEffect(() => () => shotsRef.current.forEach((s) => URL.revokeObjectURL(s.url)), [])

  // Microphone level for the webcam test.
  useEffect(() => {
    const s = stream.current
    if (!on || !s || !s.getAudioTracks().length) return
    const ctx = new AudioContext()
    const an = ctx.createAnalyser()
    an.fftSize = 1024
    ctx.createMediaStreamSource(s).connect(an)
    const buf = new Float32Array(an.fftSize)
    let id = 0
    const tick = () => {
      an.getFloatTimeDomainData(buf)
      let sum = 0
      for (const v of buf) sum += v * v
      setLevel(Math.min(1, Math.sqrt(sum / buf.length) * 4))
      id = requestAnimationFrame(tick)
    }
    tick()
    return () => {
      cancelAnimationFrame(id)
      void ctx.close()
    }
  }, [on])

  async function snap() {
    const v = video.current
    if (!v || !v.videoWidth) return
    const c = document.createElement('canvas')
    c.width = v.videoWidth
    c.height = v.videoHeight
    const g = c.getContext('2d')!
    g.filter = css
    if (mirror) {
      g.translate(c.width, 0)
      g.scale(-1, 1)
    }
    g.drawImage(v, 0, 0)
    const blob = await canvasBlob(c, 'image/jpeg', 0.92)
    setFlash(true)
    setTimeout(() => setFlash(false), 120)
    setShots((s) => [{ url: URL.createObjectURL(blob), blob, kind: 'photo', name: `foto-${stamp()}.jpg` }, ...s])
  }

  async function shoot() {
    for (let n = delay; n > 0; n--) {
      setCount(n)
      await new Promise((r) => setTimeout(r, 1000))
    }
    setCount(0)
    for (let i = 0; i < burst; i++) {
      await snap()
      if (i < burst - 1) await new Promise((r) => setTimeout(r, 350))
    }
  }

  function toggleRec() {
    if (recorder.current) {
      recorder.current.stop()
      return
    }
    const s = stream.current
    if (!s) return
    const type = pickRecorderType()
    const r = new MediaRecorder(s, type ? { mimeType: type } : undefined)
    const chunks: Blob[] = []
    r.ondataavailable = (e) => e.data.size && chunks.push(e.data)
    r.onstop = () => {
      const blob = new Blob(chunks, { type: r.mimeType || 'video/webm' })
      const ext = blob.type.includes('mp4') ? 'mp4' : 'webm'
      setShots((x) => [{ url: URL.createObjectURL(blob), blob, kind: 'video', name: `video-${stamp()}.${ext}` }, ...x])
      recorder.current = null
      setRec(null)
    }
    r.start(1000)
    recorder.current = r
    setRec(Date.now())
  }
  const [, tick] = useState(0)
  useEffect(() => {
    if (rec === null) return
    const id = setInterval(() => tick((x) => x + 1), 500)
    return () => clearInterval(id)
  }, [rec])

  function sendTo(shot: Shot, slugTo: string) {
    deliverIncoming(slugTo, new File([shot.blob], shot.name, { type: shot.blob.type }))
    navigate(pageUrl(slugTo, lang))
  }

  if (!hasCamera()) return <ErrorNote message={t('Browser ini tidak bisa membuka kamera.', "This browser can't open a camera.")} />

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border bg-black">
        <video ref={video} autoPlay playsInline muted className={cn('block aspect-video w-full object-contain', mirror && '-scale-x-100')} style={{ filter: css }} />
        {grid && (
          <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
            {[...Array(9)].map((_, i) => (
              <span key={i} className="border border-white/25" />
            ))}
          </div>
        )}
        {count > 0 && <span className="absolute inset-0 grid place-items-center font-mono text-8xl font-bold text-white drop-shadow-lg">{count}</span>}
        {flash && <span className="absolute inset-0 bg-white" />}
        {rec !== null && (
          <span className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 font-mono text-sm text-white">
            <span className="size-2.5 animate-pulse rounded-full bg-red-500" />
            {new Date(Date.now() - rec).toISOString().slice(14, 19)}
          </span>
        )}
        {!on && (
          <div className="absolute inset-0 grid place-items-center">
            <Button size="lg" onClick={() => void start()}>
              <Camera /> {t('Buka kamera', 'Open camera')}
            </Button>
          </div>
        )}
      </div>
      {error && <ErrorNote message={error} />}

      {on && !mirrorPage && !testPage && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Segmented label="" value={mode} onChange={setMode} options={[{ value: 'photo', label: t('Foto', 'Photo') }, { value: 'video', label: t('Video', 'Video') }]} />
          {mode === 'photo' ? (
            <button aria-label={t('Ambil foto', 'Take photo')} onClick={() => void shoot()} className="grid size-16 place-items-center rounded-full border-4 border-brand-2 bg-brand-fill text-brand-ink">
              <Camera />
            </button>
          ) : (
            <button aria-label={rec !== null ? t('Berhenti merekam', 'Stop recording') : t('Mulai merekam', 'Start recording')} onClick={toggleRec} className="grid size-16 place-items-center rounded-full border-4 border-red-500 bg-red-500/15 text-red-500">
              {rec !== null ? <Square className="fill-current" /> : <Circle className="fill-current" />}
            </button>
          )}
        </div>
      )}
      {on && mirrorPage && (
        <div className="flex justify-center">
          <Button onClick={() => void shoot()}>
            <Camera /> {t('Ambil foto', 'Take photo')}
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-end gap-3">
        {cams.length > 1 && (
          <label className="space-y-1 text-xs text-muted-foreground">
            {t('Kamera', 'Camera')}
            <select className="block rounded-lg border bg-background px-2 py-1.5 text-sm text-foreground" value={camId} onChange={(e) => setCamId(e.target.value)}>
              <option value="">{t('Bawaan', 'Default')}</option>
              {cams.map((c, i) => (
                <option key={c.deviceId} value={c.deviceId}>
                  {c.label || `${t('Kamera', 'Camera')} ${i + 1}`}
                </option>
              ))}
            </select>
          </label>
        )}
        {!mirrorPage && (
          <label className="space-y-1 text-xs text-muted-foreground">
            {t('Resolusi', 'Resolution')}
            <select className="block rounded-lg border bg-background px-2 py-1.5 text-sm text-foreground" value={height} onChange={(e) => setHeight(+e.target.value)}>
              <option value={480}>480p</option>
              <option value={720}>720p</option>
              <option value={1080}>1080p</option>
              <option value={2160}>4K</option>
            </select>
          </label>
        )}
        <Button variant={mirror ? 'default' : 'outline'} size="sm" onClick={() => setMirror((m) => !m)}>
          <FlipHorizontal /> {t('Cermin', 'Mirror')}
        </Button>
        {!testPage && (
          <>
            <Button variant={grid ? 'default' : 'outline'} size="sm" onClick={() => setGrid((g) => !g)}>
              <Grid3x3 /> {t('Grid', 'Grid')}
            </Button>
            <label className="flex items-center gap-1.5 text-sm">
              <Timer className="size-4" />
              <select className="rounded-lg border bg-background px-2 py-1" value={delay} onChange={(e) => setDelay(+e.target.value)}>
                <option value={0}>{t('Tanpa timer', 'No timer')}</option>
                <option value={3}>3 {t('dtk', 's')}</option>
                <option value={10}>10 {t('dtk', 's')}</option>
              </select>
            </label>
            {!mirrorPage && (
              <label className="flex items-center gap-1.5 text-sm">
                {t('Beruntun', 'Burst')}
                <select className="rounded-lg border bg-background px-2 py-1" value={burst} onChange={(e) => setBurst(+e.target.value)}>
                  {[1, 3, 5, 10].map((n) => (
                    <option key={n} value={n}>
                      {n}×
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div className="flex flex-wrap gap-1">
              {FILTERS.map((f) => (
                <button key={f.id} onClick={() => setFilter(f.id)} className={cn('rounded-full border px-2.5 py-1 text-xs', filter === f.id ? 'border-brand-2 bg-brand-2/15' : 'text-muted-foreground')}>
                  {t(...f.name)}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {testPage && on && info && (
        <div className="grid gap-3 rounded-2xl border bg-card p-4 text-sm sm:grid-cols-2">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-muted-foreground">{t('Kamera', 'Camera')}</dt>
            <dd className="truncate">{info.label || '—'}</dd>
            <dt className="text-muted-foreground">{t('Resolusi', 'Resolution')}</dt>
            <dd className="font-mono">
              {info.w} × {info.h}
            </dd>
            <dt className="text-muted-foreground">{t('Frame rate', 'Frame rate')}</dt>
            <dd className="font-mono">{info.fps || '—'} fps</dd>
            <dt className="text-muted-foreground">{t('Jumlah kamera', 'Cameras')}</dt>
            <dd className="font-mono">{cams.length}</dd>
          </dl>
          <div className="space-y-1">
            <p className="text-muted-foreground">{t('Mikrofon (bicaralah)', 'Microphone (say something)')}</p>
            <div className="h-3 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-brand-fill transition-[width] duration-75" style={{ width: `${level * 100}%` }} />
            </div>
            <p className="text-xs text-muted-foreground">
              {stream.current?.getAudioTracks()[0]?.label || t('Tidak ada mikrofon', 'No microphone')}
            </p>
          </div>
        </div>
      )}

      {shots.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {shots.map((s) => (
            <div key={s.url} className="overflow-hidden rounded-xl border bg-card">
              {s.kind === 'photo' ? <img src={s.url} alt="" className="aspect-video w-full object-cover" /> : <video src={s.url} controls playsInline className="aspect-video w-full bg-black" />}
              <div className="flex flex-wrap gap-1 p-1.5">
                <Button size="icon" variant="ghost" aria-label={t('Simpan', 'Save')} onClick={() => downloadBlob(s.blob, s.name)}>
                  <Download />
                </Button>
                {s.kind === 'photo' ? (
                  <Button size="icon" variant="ghost" aria-label={t('Edit di Edit Foto', 'Open in Photo Editor')} onClick={() => sendTo(s, 'edit-foto')}>
                    <Pencil />
                  </Button>
                ) : (
                  <Button size="icon" variant="ghost" aria-label={t('Potong video', 'Trim video')} onClick={() => sendTo(s, 'trim-media')}>
                    <Scissors />
                  </Button>
                )}
                <Button size="icon" variant="ghost" className="ml-auto" aria-label={t('Hapus', 'Delete')} onClick={() => { URL.revokeObjectURL(s.url); setShots((x) => x.filter((y) => y !== s)) }}>
                  <Trash2 />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {mode === 'video' ? <Video className="size-3.5" /> : <ImageIcon className="size-3.5" />}
        {t('Foto dan video hanya ada di halaman ini sampai kamu menyimpannya; tidak ada yang dikirim ke mana pun.', 'Photos and videos stay on this page until you save them; nothing is sent anywhere.')}
      </p>
    </div>
  )
}
