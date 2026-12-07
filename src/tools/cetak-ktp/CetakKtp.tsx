import { useEffect, useRef, useState } from 'react'
import { Camera, FileDown, ImagePlus, Loader2, RotateCw, Trash2, Wand2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { tr, useT } from '@/lib/i18n'
import { canvasBlob, decodeImage, newCanvas } from '@/lib/image'
import { CornerEditor } from '../scan/CornerEditor'
import { applyScanMode, defaultQuad, detectDocument, isConvex, outputSize, warpQuad, type Quad, type Rgba } from '../scan/geometry'
import { drawIdWatermark, watermarkText } from '../watermark-ktp/tile'
import { A4, CARD_H, CARD_W, MAX_COPIES, MM_PER_PT, PX_PER_MM, sheetSlots } from './layout'

type Side = 'front' | 'back'
type Look = 'color' | 'gray'

interface Photo {
  canvas: HTMLCanvasElement
  pixels: Rgba
  quad: Quad
  /** Quarter turns applied to the straightened card (for a photo taken sideways). */
  turns: number
}

const WORK_SIDE = 2000
const CARD_PX = { w: Math.round(CARD_W * PX_PER_MM), h: Math.round(CARD_H * PX_PER_MM) }

async function loadPhoto(file: File): Promise<Photo> {
  const img = await decodeImage(file)
  try {
    const k = Math.min(1, WORK_SIDE / Math.max(img.width, img.height))
    const canvas = newCanvas(Math.round(img.width * k), Math.round(img.height * k))
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(img.source, 0, 0, canvas.width, canvas.height)
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const pixels: Rgba = { data: d.data, width: d.width, height: d.height }
    return { canvas, pixels, quad: detectDocument(pixels) ?? defaultQuad(canvas.width, canvas.height), turns: 0 }
  } finally {
    img.close()
  }
}

/** The card straightened to its real 85.6 × 53.98 mm shape at 300 dpi, in the chosen look. */
function renderCard(p: Photo, look: Look): HTMLCanvasElement {
  const size = outputSize(p.quad, WORK_SIDE)
  const flat = warpQuad(p.pixels, p.quad, size.width, size.height)
  applyScanMode(flat, 'color')
  if (look === 'gray') {
    const d = flat.data
    for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8
  }
  const src = newCanvas(size.width, size.height)
  src.getContext('2d')!.putImageData(new ImageData(flat.data as Uint8ClampedArray<ArrayBuffer>, size.width, size.height), 0, 0)
  // A sideways photo gives a tall card: turn it (auto) plus the person's own turns.
  const turns = ((size.height > size.width ? 1 : 0) + p.turns) % 4
  const out = newCanvas(CARD_PX.w, CARD_PX.h)
  const ctx = out.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.translate(CARD_PX.w / 2, CARD_PX.h / 2)
  ctx.rotate((turns * Math.PI) / 2)
  const [w, h] = turns % 2 ? [CARD_PX.h, CARD_PX.w] : [CARD_PX.w, CARD_PX.h]
  ctx.drawImage(src, -w / 2, -h / 2, w, h)
  return out
}

export default function CetakKtp() {
  const t = useT()
  const [photos, setPhotos] = useState<Partial<Record<Side, Photo>>>({})
  const [active, setActive] = useState<Side>('front')
  const [look, setLook] = useState<Look>('color')
  const [copies, setCopies] = useState(1)
  const [purpose, setPurpose] = useState('')
  const [mark, setMark] = useState(false)
  const [busy, setBusy] = useState<Side | 'pdf' | null>(null)
  const [error, setError] = useState('')
  const sheetRef = useRef<HTMLCanvasElement>(null)

  const date = new Date().toLocaleDateString(tr('id-ID', 'en-GB'), { day: 'numeric', month: 'long', year: 'numeric' })
  const markText = watermarkText(purpose || t('verifikasi', 'verification'), date, t('Hanya untuk', 'Only for'))
  const sides: Side[] = photos.back ? ['front', 'back'] : ['front']
  const ready = !!photos.front && sides.every((s) => isConvex(photos[s]!.quad))

  async function pick(side: Side, file: File | undefined) {
    if (!file) return
    setError('')
    setBusy(side)
    try {
      const p = await loadPhoto(file)
      setPhotos((prev) => ({ ...prev, [side]: p }))
      setActive(side)
    } catch {
      setError(tr('Foto tidak bisa dibaca.', 'The photo could not be read.'))
    } finally {
      setBusy(null)
    }
  }

  const update = (side: Side, patch: Partial<Photo>) => setPhotos((prev) => (prev[side] ? { ...prev, [side]: { ...prev[side]!, ...patch } } : prev))

  /** Finished card pictures (with the watermark when on). */
  function cards(): Record<Side, HTMLCanvasElement | undefined> {
    const out: Record<Side, HTMLCanvasElement | undefined> = { front: undefined, back: undefined }
    for (const s of sides) {
      const card = renderCard(photos[s]!, look)
      if (mark) {
        const marked = newCanvas(card.width, card.height)
        drawIdWatermark(marked, { source: card, width: card.width, height: card.height }, 1, {
          text: markText,
          size: 6,
          angle: -20,
          opacity: 45,
          spacing: 30,
          color: look === 'gray' ? 'gray' : 'red',
        })
        out[s] = marked
      } else out[s] = card
    }
    return out
  }

  // Sheet preview, redrawn shortly after a change.
  useEffect(() => {
    const el = sheetRef.current
    if (!el || !ready) return
    const timer = setTimeout(() => {
      const k = 2.2 // px per mm in the preview
      el.width = Math.round(A4.w * k)
      el.height = Math.round(A4.h * k)
      const ctx = el.getContext('2d')!
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, el.width, el.height)
      const c = cards()
      for (const s of sheetSlots(copies, sides.length as 1 | 2)) {
        const card = c[s.side]
        if (card) ctx.drawImage(card, s.x * k, s.y * k, CARD_W * k, CARD_H * k)
      }
    }, 150)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos, look, copies, mark, markText, ready])

  async function exportPdf() {
    setBusy('pdf')
    setError('')
    try {
      const { PDFDocument, rgb } = await import('pdf-lib')
      const pdf = await PDFDocument.create()
      const page = pdf.addPage([A4.w / MM_PER_PT, A4.h / MM_PER_PT])
      const c = cards()
      const images: Partial<Record<Side, Awaited<ReturnType<typeof pdf.embedJpg>>>> = {}
      for (const s of sides) {
        const jpg = await canvasBlob(c[s]!, 'image/jpeg', 0.92)
        images[s] = await pdf.embedJpg(new Uint8Array(await jpg.arrayBuffer()))
      }
      const pt = (mm: number) => mm / MM_PER_PT
      for (const s of sheetSlots(copies, sides.length as 1 | 2)) {
        const box = { x: pt(s.x), y: pt(A4.h - s.y - CARD_H), width: pt(CARD_W), height: pt(CARD_H) }
        page.drawImage(images[s.side]!, box)
        page.drawRectangle({ ...box, borderColor: rgb(0.75, 0.75, 0.75), borderWidth: 0.4 })
      }
      downloadBlob(new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' }), tr('cetak-ktp.pdf', 'id-card-print.pdf'))
    } catch {
      setError(t('PDF gagal dibuat. Pastikan keempat sudut kartu tidak menyilang.', 'The PDF could not be made. Make sure the card corners do not cross.'))
    } finally {
      setBusy(null)
    }
  }

  const photo = photos[active]

  return (
    <div className="space-y-6">
      {error && <ErrorNote message={error} />}

      <div className="grid gap-3 sm:grid-cols-2">
        {(['front', 'back'] as Side[]).map((s) => (
          <SidePicker
            key={s}
            side={s}
            has={!!photos[s]}
            active={active === s && !!photos[s]}
            busy={busy === s}
            onPick={(f) => void pick(s, f)}
            onShow={() => setActive(s)}
            onRemove={() => {
              setPhotos((prev) => ({ ...prev, [s]: undefined }))
              setActive('front')
            }}
          />
        ))}
      </div>

      {photo && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <p className="text-sm font-medium">
              {active === 'front'
                ? t('Tarik keempat titik ke sudut kartu (depan)', 'Drag the four points onto the card corners (front)')
                : t('Tarik keempat titik ke sudut kartu (belakang)', 'Drag the four points onto the card corners (back)')}
            </p>
            <CornerEditor key={active + photo.canvas.width} page={photo} onChange={(quad) => update(active, { quad })} />
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const found = detectDocument(photo.pixels)
                  if (found) update(active, { quad: found })
                  else setError(t('Kartu tidak terdeteksi — tarik titiknya sendiri.', 'No card found — drag the points yourself.'))
                }}
              >
                <Wand2 />
                {t('Deteksi otomatis', 'Auto-detect')}
              </Button>
              <Button variant="outline" size="sm" onClick={() => update(active, { turns: (photo.turns + 1) % 4 })}>
                <RotateCw />
                {t('Putar hasil 90°', 'Rotate result 90°')}
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-6">
              <Segmented
                label={t('Warna', 'Colour')}
                value={look}
                onChange={setLook}
                options={[
                  { value: 'color', label: t('Berwarna', 'Colour') },
                  { value: 'gray', label: t('Hitam-putih', 'Black & white') },
                ]}
              />
              <Segmented
                label={t('Salinan per lembar', 'Copies per sheet')}
                value={copies}
                onChange={setCopies}
                options={Array.from({ length: MAX_COPIES }, (_, i) => ({ value: i + 1, label: String(i + 1) }))}
              />
            </div>
            <div className="space-y-2 rounded-xl border p-3">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={mark} onChange={(e) => setMark(e.target.checked)} className="accent-[var(--brand-2)]" />
                {t('Beri watermark "Hanya untuk …"', 'Add an "Only for …" watermark')}
              </label>
              {mark && (
                <input
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder={t('mis. pendaftaran sekolah', 'e.g. school enrolment')}
                  className="w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              )}
            </div>
            {ready ? (
              <canvas ref={sheetRef} className="h-auto w-full max-w-sm rounded-lg border bg-white shadow-sm" />
            ) : (
              <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                {t('Sudut menyilang — atur ulang titiknya.', 'The corners cross — move the points back into a four-sided shape.')}
              </p>
            )}
          </div>
        </div>
      )}

      {photos.front && (
        <div className="space-y-2 rounded-2xl border bg-card p-4">
          <Button onClick={() => void exportPdf()} disabled={!ready || busy === 'pdf'}>
            {busy === 'pdf' ? <Loader2 className="animate-spin" /> : <FileDown />}
            {t('Unduh PDF A4', 'Download A4 PDF')}
          </Button>
          <p className="text-xs text-muted-foreground">
            {t(
              'Cetak dengan skala 100% / "Ukuran sebenarnya" (bukan "Sesuaikan halaman"), supaya kartu tercetak 85,6 × 54 mm seperti aslinya.',
              'Print at 100% / "Actual size" (not "Fit to page") so the card comes out at its real 85.6 × 54 mm.',
            )}
          </p>
        </div>
      )}

      {!photos.front && (
        <p className="text-center text-xs text-muted-foreground">
          {t(
            'KTP, SIM, NPWP, kartu BPJS, atau kartu lain seukuran kartu ATM. Foto tidak pernah dikirim ke mana pun.',
            'ID card, driving licence, tax card, insurance card or any other bank-card-sized card. Photos never leave your device.',
          )}
        </p>
      )}
    </div>
  )
}

function SidePicker(props: {
  side: Side
  has: boolean
  active: boolean
  busy: boolean
  onPick: (f: File | undefined) => void
  onShow: () => void
  onRemove: () => void
}) {
  const t = useT()
  const fileRef = useRef<HTMLInputElement>(null)
  const camRef = useRef<HTMLInputElement>(null)
  const title = props.side === 'front' ? t('Sisi depan', 'Front') : t('Sisi belakang (opsional)', 'Back (optional)')
  const input = (ref: React.RefObject<HTMLInputElement | null>, camera: boolean) => (
    <input
      ref={ref}
      type="file"
      accept="image/*,.heic,.heif"
      capture={camera ? 'environment' : undefined}
      className="sr-only"
      onChange={(e) => {
        props.onPick(e.target.files?.[0])
        e.target.value = ''
      }}
    />
  )
  return (
    <div className={`space-y-3 rounded-2xl border p-4 ${props.active ? 'border-brand-2/60 bg-card' : ''}`}>
      <div className="flex items-center justify-between">
        <p className="font-medium">{title}</p>
        {props.busy && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={props.has ? 'outline' : 'default'} onClick={() => fileRef.current?.click()}>
          <ImagePlus />
          {props.has ? t('Ganti foto', 'Replace') : t('Pilih foto', 'Choose photo')}
        </Button>
        <Button size="sm" variant="outline" onClick={() => camRef.current?.click()}>
          <Camera />
          {t('Kamera', 'Camera')}
        </Button>
        {props.has && !props.active && (
          <Button size="sm" variant="ghost" onClick={props.onShow}>
            {t('Atur sudut', 'Adjust corners')}
          </Button>
        )}
        {props.has && (
          <Button size="sm" variant="ghost" aria-label={t('Hapus', 'Remove')} onClick={props.onRemove}>
            <Trash2 />
          </Button>
        )}
      </div>
      {input(fileRef, false)}
      {input(camRef, true)}
    </div>
  )
}
