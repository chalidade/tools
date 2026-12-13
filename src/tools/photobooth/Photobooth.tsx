import { useCallback, useEffect, useRef, useState } from 'react'
import { Camera, CameraOff, Download, FlipHorizontal2, ImagePlus, Printer, RotateCcw, SwitchCamera } from 'lucide-react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { downloadBlob } from '@/lib/download'
import { canvasBlob, decodeImage } from '@/lib/image'
import { locale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { applySettings, NEUTRAL } from '../edit-foto/adjust'
import { PRESETS, presetSettings } from '../edit-foto/presets'
import { boothLayout, printPlan, SLOT_RATIO, type Arrangement, type Paper, type Shots } from './booth'
import { drawSticker, STICKERS, type Sticker } from './stickers'

const btn = 'inline-flex items-center gap-1.5 rounded-xl border bg-background px-3 py-2 text-sm hover:bg-muted disabled:opacity-50'
const primary = 'inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground disabled:opacity-50'
const FRAMES = ['#ffffff', '#111111', '#f9a8d4', '#fde68a', '#a7f3d0', '#93c5fd', '#c4b5fd']
const SHOT_W = 800
const KIOSK_RESET = 15

type Phase = 'idle' | 'live' | 'shooting' | 'done'

/** One frame from the video (or a decoded photo), cropped to 4:3, mirrored if asked, with the look applied. */
function grab(source: CanvasImageSource, sw: number, sh: number, mirror: boolean, filter: string): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = SHOT_W
  c.height = Math.round(SHOT_W / SLOT_RATIO)
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  let w = sw
  let h = sw / SLOT_RATIO
  if (h > sh) { h = sh; w = sh * SLOT_RATIO }
  if (mirror) { ctx.translate(c.width, 0); ctx.scale(-1, 1) }
  ctx.drawImage(source, (sw - w) / 2, (sh - h) / 2, w, h, 0, 0, c.width, c.height)
  const preset = PRESETS.find((p) => p.id === filter)
  if (preset) {
    const img = ctx.getImageData(0, 0, c.width, c.height)
    applySettings(img, presetSettings(preset.s) ?? NEUTRAL)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.putImageData(img, 0, 0)
  }
  return c
}

interface Style {
  shots: Shots
  arr: Arrangement
  frame: string
  text: string
  date: boolean
  stickers: Sticker[]
}

function compose(photos: HTMLCanvasElement[], s: Style): HTMLCanvasElement {
  const l = boothLayout(s.shots, s.arr)
  const c = document.createElement('canvas')
  c.width = l.w
  c.height = l.h
  const ctx = c.getContext('2d')!
  ctx.fillStyle = s.frame
  ctx.fillRect(0, 0, l.w, l.h)
  l.slots.forEach((r, i) => photos[i] && ctx.drawImage(photos[i], r.x, r.y, r.w, r.h))
  const dark = parseInt(s.frame.slice(1, 3), 16) * 0.3 + parseInt(s.frame.slice(3, 5), 16) * 0.59 + parseInt(s.frame.slice(5, 7), 16) * 0.11 < 110
  ctx.fillStyle = dark ? '#ffffff' : '#1a1a1a'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const f = l.footer
  const date = s.date ? new Date().toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  const lines = [s.text.trim(), date].filter(Boolean)
  const fit = (txt: string, size: number, weight: string) => {
    let px = size
    ctx.font = `${weight} ${px}px system-ui, sans-serif`
    while (ctx.measureText(txt).width > f.w - 140 && px > 18) { px -= 2; ctx.font = `${weight} ${px}px system-ui, sans-serif` }
  }
  const cy = f.y + f.h / 2
  if (lines.length === 2) {
    fit(lines[0], 72, '700'); ctx.fillText(lines[0], f.w / 2, cy - 26)
    fit(lines[1], 40, '400'); ctx.globalAlpha = 0.75; ctx.fillText(lines[1], f.w / 2, cy + 48); ctx.globalAlpha = 1
  } else if (lines.length === 1) {
    fit(lines[0], lines[0] === date ? 48 : 76, lines[0] === date ? '400' : '700'); ctx.fillText(lines[0], f.w / 2, cy)
  }
  // Stickers sit on the corners of the photos and the footer, in a fixed order.
  const first = l.slots[0]
  const last = l.slots[l.slots.length - 1]
  const spots = [
    { x: first.x + first.w - 20, y: first.y + 10, a: 0.25 },
    { x: last.x + 30, y: last.y + last.h - 10, a: -0.3 },
    { x: 90, y: f.y + f.h / 2, a: -0.2 },
    { x: l.w - 90, y: f.y + f.h / 2, a: 0.2 },
    { x: first.x + 20, y: first.y + 20, a: -0.25 },
    { x: last.x + last.w - 30, y: last.y + last.h - 20, a: 0.3 },
  ]
  s.stickers.forEach((id, i) => {
    const sp = spots[i % spots.length]
    drawSticker(ctx, id, sp.x, sp.y, l.w * 0.13, sp.a)
  })
  return c
}

export default function Photobooth() {
  const t = useT()
  const stage = useStage({ landscape: false })
  const [shots, setShots] = useState<Shots>(4)
  const [arr, setArr] = useState<Arrangement>('strip')
  const [frame, setFrame] = useState('#ffffff')
  const [text, setText] = useState('')
  const [date, setDate] = useState(true)
  const [stickers, setStickers] = useState<Sticker[]>(['heart', 'star'])
  const [filter, setFilter] = useState('')
  const [delay, setDelay] = useState(3)
  const [facing, setFacing] = useState<'user' | 'environment'>('user')
  const [mirror, setMirror] = useState(true)
  const [phase, setPhase] = useState<Phase>('idle')
  const [count, setCount] = useState(0)
  const [flash, setFlash] = useState(false)
  const [taken, setTaken] = useState(0)
  const [result, setResult] = useState<{ canvas: HTMLCanvasElement; url: string } | null>(null)
  const [error, setError] = useState('')
  const [left, setLeft] = useState(0)
  const video = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const cancel = useRef(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const stateRef = useRef({ shots, arr, frame, text, date, stickers, filter, mirror, facing, delay })
  stateRef.current = { shots, arr, frame, text, date, stickers, filter, mirror, facing, delay }

  const hasCamera = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia
  const effArr: Arrangement = shots === 4 ? arr : 'strip'
  const isMirror = mirror && facing === 'user'

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((x) => x.stop())
    streamRef.current = null
  }, [])
  useEffect(() => () => { cancel.current = true; stopCamera() }, [stopCamera])
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url) }, [result])

  const startCamera = useCallback(async (face: 'user' | 'environment') => {
    setError('')
    stopCamera()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: face, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false })
      streamRef.current = stream
      const el = video.current
      if (el) { el.srcObject = stream; await el.play().catch(() => {}) }
      setPhase((p) => (p === 'idle' ? 'live' : p))
    } catch (e) {
      const n = (e as DOMException)?.name
      setPhase('idle')
      setError(n === 'NotAllowedError' ? t('Izin kamera ditolak. Izinkan Kamera di pengaturan situs, atau pilih foto dari galeri.', 'Camera access was denied. Allow Camera in the site settings, or pick photos from your gallery.') : t('Kamera tidak bisa dibuka. Kamu bisa memilih foto dari galeri.', "The camera can't be opened. You can pick photos from your gallery instead."))
    }
  }, [stopCamera, t])

  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

  async function run() {
    const el = video.current
    if (!el || !el.videoWidth) return
    cancel.current = false
    setPhase('shooting')
    const photos: HTMLCanvasElement[] = []
    const n = stateRef.current.shots
    for (let i = 0; i < n; i++) {
      for (let k = stateRef.current.delay; k > 0; k--) {
        setCount(k)
        await wait(1000)
        if (cancel.current) return
      }
      setCount(0)
      setFlash(true)
      const s = stateRef.current
      photos.push(grab(el, el.videoWidth, el.videoHeight, s.mirror && s.facing === 'user', s.filter))
      setTaken(i + 1)
      await wait(180)
      setFlash(false)
      await wait(700)
      if (cancel.current) return
    }
    finish(photos)
  }

  async function finish(photos: HTMLCanvasElement[]) {
    const s = stateRef.current
    const canvas = compose(photos, { shots: s.shots, arr: s.shots === 4 ? s.arr : 'strip', frame: s.frame, text: s.text, date: s.date, stickers: s.stickers })
    const blob = await canvasBlob(canvas, 'image/jpeg', 0.92)
    setResult({ canvas, url: URL.createObjectURL(blob) })
    setTaken(0)
    setLeft(KIOSK_RESET)
    setPhase('done')
  }

  async function fromFiles(files: FileList | null) {
    if (!files?.length) return
    setError('')
    try {
      const s = stateRef.current
      const list = Array.from(files).slice(0, s.shots)
      const photos: HTMLCanvasElement[] = []
      for (const f of list) {
        const img = await decodeImage(f)
        photos.push(grab(img.source, img.width, img.height, false, s.filter))
        img.close()
      }
      while (photos.length < s.shots) photos.push(photos[photos.length % list.length])
      stopCamera()
      await finish(photos)
    } catch {
      setError(t('Foto tidak bisa dibuka.', 'A photo could not be opened.'))
    }
  }

  function again() {
    setResult(null)
    cancel.current = true
    if (hasCamera) { setPhase('live'); void startCamera(facing) } else setPhase('idle')
  }

  // Kiosk: the finished picture stays a while, then the booth is ready for the next guest.
  useEffect(() => {
    if (phase !== 'done' || !stage.full) return
    const id = setInterval(() => setLeft((v) => v - 1), 1000)
    return () => clearInterval(id)
  }, [phase, stage.full])
  useEffect(() => {
    if (phase === 'done' && stage.full && left <= 0) again()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left])

  async function savePng() {
    if (!result) return
    downloadBlob(await canvasBlob(result.canvas, 'image/png'), `photobooth-${Date.now()}.png`)
  }
  async function savePdf(paper: Paper) {
    if (!result) return
    const { jsPDF } = await import('jspdf')
    const plan = printPlan(result.canvas.width, result.canvas.height, paper)
    const doc = new jsPDF({ unit: 'mm', format: plan.page, orientation: plan.page[0] > plan.page[1] ? 'landscape' : 'portrait' })
    const data = result.canvas.toDataURL('image/jpeg', 0.95)
    for (const p of plan.places) doc.addImage(data, 'JPEG', p.x, p.y, p.w, p.h)
    downloadBlob(doc.output('blob'), `photobooth-${paper}.pdf`)
  }

  const toggle = (id: Sticker) => setStickers((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  const live = phase === 'live' || phase === 'shooting'

  return (
    <div className="space-y-5">
      <Stage stage={stage} title="Photobooth" className="space-y-4">
        <div className={cn('relative mx-auto w-full overflow-hidden rounded-2xl border bg-black', stage.full ? 'min-h-0 flex-1' : 'aspect-[4/3] max-w-xl', phase === 'done' && 'bg-muted')}>
          <video ref={video} playsInline muted className={cn('absolute inset-0 size-full object-contain', isMirror && '-scale-x-100', !live && 'invisible')} />
          {phase === 'idle' && (
            <div className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-white/80">
              <div className="space-y-3">
                <CameraOff className="mx-auto size-8" />
                <p>{hasCamera ? t('Nyalakan kamera untuk mulai, atau susun strip dari foto di galeri.', 'Turn on the camera to start, or build a strip from photos in your gallery.') : t('Perangkat ini tidak punya kamera yang bisa dipakai. Susun strip dari foto di galeri.', 'This device has no usable camera. Build a strip from photos in your gallery.')}</p>
              </div>
            </div>
          )}
          {phase === 'shooting' && count > 0 && <div className="absolute inset-0 grid place-items-center text-[28vmin] font-bold text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]" aria-live="assertive">{count}</div>}
          {phase === 'shooting' && <p className="absolute left-3 top-3 rounded-lg bg-black/60 px-2 py-1 text-xs text-white">{Math.min(taken + 1, shots)} / {shots}</p>}
          {flash && <div className="absolute inset-0 bg-white" />}
          {phase === 'done' && result && <img src={result.url} alt={t('Hasil photobooth', 'Photobooth result')} className="absolute inset-0 size-full object-contain p-2" />}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {phase === 'idle' && hasCamera && <button type="button" className={primary} onClick={() => void startCamera(facing)}><Camera className="size-4" />{t('Nyalakan kamera', 'Turn on camera')}</button>}
          {phase === 'live' && <button type="button" className={primary} onClick={() => void run()}><Camera className="size-4" />{t('Mulai foto', 'Start')}</button>}
          {phase === 'shooting' && <button type="button" className={btn} onClick={() => { cancel.current = true; setPhase('live'); setCount(0); setFlash(false); setTaken(0) }}>{t('Batal', 'Cancel')}</button>}
          {live && hasCamera && phase === 'live' && (
            <>
              <button type="button" className={btn} onClick={() => { const f = facing === 'user' ? 'environment' : 'user'; setFacing(f); void startCamera(f) }}><SwitchCamera className="size-4" />{t('Balik kamera', 'Switch camera')}</button>
              {facing === 'user' && <button type="button" className={btn} aria-pressed={mirror} onClick={() => setMirror((m) => !m)}><FlipHorizontal2 className="size-4" />{t('Cermin', 'Mirror')}{mirror ? ' ✓' : ''}</button>}
            </>
          )}
          {phase === 'done' && (
            <>
              <button type="button" className={primary} onClick={() => void savePng()}><Download className="size-4" />{t('Unduh', 'Download')}</button>
              <button type="button" className={btn} onClick={() => void savePdf('4R')}><Printer className="size-4" />{t('PDF cetak 4R', 'Print PDF 4R')}</button>
              <button type="button" className={btn} onClick={() => void savePdf('2R')}><Printer className="size-4" />{t('PDF cetak 2R', 'Print PDF 2R')}</button>
              <button type="button" className={btn} onClick={again}><RotateCcw className="size-4" />{t('Foto lagi', 'Again')}{stage.full && left > 0 ? ` (${left})` : ''}</button>
            </>
          )}
          {phase !== 'shooting' && !stage.full && (
            <>
              <button type="button" className={btn} onClick={() => fileRef.current?.click()}><ImagePlus className="size-4" />{t(`Dari galeri (${shots} foto)`, `From gallery (${shots} photos)`)}</button>
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { void fromFiles(e.target.files); e.target.value = '' }} />
            </>
          )}
          {!stage.full && <StageButton onClick={() => void stage.enter()} />}
        </div>
        {stage.full && <p className="text-center text-xs text-muted-foreground">{t(`Mode kios: setelah hasil tampil ${KIOSK_RESET} detik, layar kembali ke awal untuk tamu berikutnya.`, `Kiosk mode: the result stays ${KIOSK_RESET} seconds, then the screen goes back to the start for the next guest.`)}</p>}
      </Stage>

      {error && <ErrorNote message={error} />}

      {!stage.full && (
        <div className="space-y-4 rounded-2xl border p-4">
          <div className="flex flex-wrap gap-4">
            <Segmented label={t('Jumlah foto', 'Shots')} value={shots} onChange={setShots} options={[{ value: 1, label: '1' }, { value: 3, label: '3' }, { value: 4, label: '4' }]} />
            {shots === 4 && <Segmented label={t('Susunan', 'Layout')} value={arr} onChange={setArr} options={[{ value: 'strip', label: t('Strip', 'Strip') }, { value: 'grid', label: t('Kotak 2×2', 'Grid 2×2') }]} />}
            <Segmented label={t('Hitung mundur', 'Countdown')} value={delay} onChange={setDelay} options={[3, 5, 10].map((v) => ({ value: v, label: `${v} ${t('dtk', 's')}` }))} />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">{t('Warna bingkai', 'Frame colour')}</p>
            <div className="flex flex-wrap items-center gap-2">
              {FRAMES.map((c) => <button key={c} type="button" aria-label={c} aria-pressed={frame === c} onClick={() => setFrame(c)} className={cn('size-8 rounded-full border-2', frame === c ? 'border-primary' : 'border-border')} style={{ background: c }} />)}
              <input type="color" value={frame} onChange={(e) => setFrame(e.target.value)} aria-label={t('Warna lain', 'Other colour')} className="size-8 cursor-pointer rounded border bg-transparent p-0" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Teks acara', 'Event text')}
              <input value={text} maxLength={40} onChange={(e) => setText(e.target.value)} placeholder={t('Mis. Pernikahan Ayu & Bima', 'e.g. Ayu & Bima’s Wedding')} className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm font-normal text-foreground" />
            </label>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Filter', 'Filter')}
              <select value={filter} onChange={(e) => setFilter(e.target.value)} className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm font-normal text-foreground">
                <option value="">{t('Tanpa filter', 'No filter')}</option>
                {PRESETS.map((p) => <option key={p.id} value={p.id}>{t(...p.name)}</option>)}
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={date} onChange={(e) => setDate(e.target.checked)} />{t('Tampilkan tanggal', 'Show date')}</label>
            <span className="text-xs text-muted-foreground">{t('Stiker:', 'Stickers:')}</span>
            {STICKERS.map((s) => <label key={s.id} className="inline-flex items-center gap-1.5"><input type="checkbox" checked={stickers.includes(s.id)} onChange={() => toggle(s.id)} />{t(...s.name)}</label>)}
          </div>
          <p className="text-xs text-muted-foreground">{t('Layout:', 'Layout:')} {boothLayout(shots, effArr).w}×{boothLayout(shots, effArr).h} px. {t('Foto diambil dan disusun di browsermu; tidak ada yang diunggah.', 'Photos are taken and assembled in your browser; nothing is uploaded.')}</p>
        </div>
      )}
    </div>
  )
}
