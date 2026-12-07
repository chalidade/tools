import { useEffect, useRef, useState } from 'react'
import { Download, Laugh, Loader2, Plus, Trash2, Type } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { tr, useT } from '@/lib/i18n'
import { canvasBlob, decodeImage, newCanvas } from '@/lib/image'
import { cn } from '@/lib/utils'
import { drawBox, memeBoxes, newBox, type Bounds, type TextBox } from './draw'

const ACCEPT = 'image/*,.heic,.heif'
const PREVIEW_SIDE = 1200
const EXPORT_SIDE = 4096
let nextId = 1

interface Photo {
  file: File
  name: string
  preview: HTMLCanvasElement
  hasAlpha: boolean
}

async function loadPhoto(file: File): Promise<Photo> {
  const img = await decodeImage(file)
  try {
    const k = Math.min(1, PREVIEW_SIDE / Math.max(img.width, img.height))
    const preview = newCanvas(Math.round(img.width * k), Math.round(img.height * k))
    preview.getContext('2d')!.drawImage(img.source, 0, 0, preview.width, preview.height)
    return { file, name: file.name.replace(/\.[^.]+$/, ''), preview, hasAlpha: /png|webp|svg|gif/i.test(file.type) }
  } finally {
    img.close()
  }
}

export default function TeksFoto() {
  const t = useT()
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [boxes, setBoxes] = useState<TextBox[]>([])
  const [sel, setSel] = useState<number | null>(null)
  const [format, setFormat] = useState<'jpg' | 'png'>('jpg')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const bounds = useRef<Map<number, Bounds>>(new Map())
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null)

  const box = boxes.find((b) => b.id === sel)
  const set = (id: number, patch: Partial<TextBox>) => setBoxes((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)))

  useEffect(() => {
    const el = canvasRef.current
    if (!el || !photo) return
    el.width = photo.preview.width
    el.height = photo.preview.height
    const ctx = el.getContext('2d')!
    ctx.drawImage(photo.preview, 0, 0)
    bounds.current.clear()
    for (const b of boxes) bounds.current.set(b.id, drawBox(ctx, b, el.width, el.height))
    const s = sel !== null ? bounds.current.get(sel) : undefined
    if (s) {
      ctx.save()
      ctx.setLineDash([8, 6])
      ctx.lineWidth = Math.max(2, el.width / 400)
      ctx.strokeStyle = '#a3e635'
      ctx.strokeRect(s.x, s.y, s.w, s.h)
      ctx.restore()
    }
  }, [photo, boxes, sel])

  async function open(files: File[]) {
    const f = files[0]
    if (!f) return
    setError('')
    try {
      setPhoto(await loadPhoto(f))
      if (!boxes.length) addText()
    } catch {
      setError(tr('Foto tidak bisa dibaca.', 'The photo could not be read.'))
    }
  }

  function addText() {
    const b = newBox(nextId++, { text: tr('Tulis teks di sini', 'Your text here'), y: boxes.length ? 0.5 + ((boxes.length % 4) - 1.5) * 0.12 : 0.5 })
    setBoxes((prev) => [...prev, b])
    setSel(b.id)
  }

  function meme() {
    const bs = memeBoxes(nextId, tr('TEKS ATAS', 'TOP TEXT'), tr('TEKS BAWAH', 'BOTTOM TEXT'))
    nextId += 2
    setBoxes(bs)
    setSel(bs[0].id)
  }

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * el.width, y: ((e.clientY - r.top) / r.height) * el.height }
  }

  function down(e: React.PointerEvent<HTMLCanvasElement>) {
    const p = point(e)
    const el = e.currentTarget
    // Topmost box under the pointer.
    const hit = [...boxes].reverse().find((b) => {
      const s = bounds.current.get(b.id)
      return s && p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h
    })
    setSel(hit?.id ?? null)
    if (!hit) return
    el.setPointerCapture(e.pointerId)
    drag.current = { id: hit.id, dx: hit.x * el.width - p.x, dy: hit.y * el.height - p.y }
  }

  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    const d = drag.current
    if (!d) return
    const p = point(e)
    const el = e.currentTarget
    set(d.id, { x: Math.min(1, Math.max(0, (p.x + d.dx) / el.width)), y: Math.min(1, Math.max(0, (p.y + d.dy) / el.height)) })
  }

  async function save() {
    if (!photo) return
    setBusy(true)
    try {
      const img = await decodeImage(photo.file)
      try {
        const k = Math.min(1, EXPORT_SIDE / Math.max(img.width, img.height))
        const c = newCanvas(Math.round(img.width * k), Math.round(img.height * k))
        const ctx = c.getContext('2d')!
        if (format === 'jpg') {
          ctx.fillStyle = '#fff'
          ctx.fillRect(0, 0, c.width, c.height)
        }
        ctx.drawImage(img.source, 0, 0, c.width, c.height)
        for (const b of boxes) drawBox(ctx, b, c.width, c.height)
        const blob = await canvasBlob(c, format === 'jpg' ? 'image/jpeg' : 'image/png', 0.92)
        downloadBlob(blob, `${photo.name}-teks.${format}`)
      } finally {
        img.close()
      }
    } catch {
      setError(t('Gambar gagal disimpan.', 'The picture could not be saved.'))
    } finally {
      setBusy(false)
    }
  }

  if (!photo)
    return (
      <div className="space-y-6">
        <FileDrop accept={ACCEPT} label={t('Tarik foto ke sini', 'Drop a photo here')} onFiles={(f) => void open(f)} />
        {error && <ErrorNote message={error} />}
        <p className="text-center text-xs text-muted-foreground">
          {t('Pakai fotomu sendiri. Tambah teks bebas atau gaya meme atas-bawah, lalu unduh. Tanpa upload.', 'Use your own photo. Add free text or classic top/bottom meme captions, then download. Nothing is uploaded.')}
        </p>
      </div>
    )

  const inputCls = 'w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

  return (
    <div className="space-y-6">
      {error && <ErrorNote message={error} />}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={addText}>
          <Type />
          {t('Tambah teks', 'Add text')}
        </Button>
        <Button variant="outline" size="sm" onClick={meme}>
          <Laugh />
          {t('Templat meme atas/bawah', 'Top/bottom meme')}
        </Button>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-sm text-muted-foreground hover:text-foreground">
          <Plus className="size-4" />
          {t('Ganti foto', 'Change photo')}
          <input type="file" accept={ACCEPT} className="sr-only" onChange={(e) => (void open(Array.from(e.target.files ?? [])), (e.target.value = ''))} />
        </label>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-2">
          <div className="grid place-items-center rounded-2xl border bg-muted/40 p-2">
            <canvas
              ref={canvasRef}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
              className="h-auto max-h-[70vh] w-auto max-w-full touch-none rounded-lg"
            />
          </div>
          <p className="text-xs text-muted-foreground">{t('Geser teks langsung di foto. Ketuk teks untuk mengaturnya.', 'Drag text right on the photo. Tap a text to edit it.')}</p>
        </div>

        <div className="space-y-4">
          {boxes.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {boxes.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSel(b.id)}
                  className={cn('max-w-40 truncate rounded-lg border px-2.5 py-1 text-xs', b.id === sel ? 'border-brand-2/60 bg-card font-medium' : 'text-muted-foreground')}
                >
                  {b.text.trim() || `${t('Teks', 'Text')} ${i + 1}`}
                </button>
              ))}
            </div>
          )}
          {box ? (
            <div className="space-y-4 rounded-2xl border bg-card p-4">
              <textarea rows={2} value={box.text} onChange={(e) => set(box.id, { text: e.target.value })} className={inputCls} aria-label={t('Teks', 'Text')} />
              <Segmented
                label={t('Huruf', 'Font')}
                value={box.font}
                onChange={(font) => set(box.id, { font })}
                options={[
                  { value: 'sans', label: 'Sans' },
                  { value: 'serif', label: 'Serif' },
                  { value: 'meme', label: 'Meme' },
                  { value: 'mono', label: 'Mono' },
                ]}
              />
              <Range label={t('Ukuran', 'Size')} value={box.size} min={2} max={25} step={0.5} onChange={(size) => set(box.id, { size })} />
              <Range label={t('Lebar baris', 'Line width')} value={box.width} min={20} max={100} onChange={(width) => set(box.id, { width })} />
              <Range label={t('Garis tepi', 'Outline')} value={box.outline} min={0} max={30} onChange={(outline) => set(box.id, { outline })} />
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <Color label={t('Teks', 'Text')} value={box.color} onChange={(color) => set(box.id, { color })} />
                <Color label={t('Tepi', 'Outline')} value={box.outlineColor} onChange={(outlineColor) => set(box.id, { outlineColor })} />
                <Color label={t('Latar', 'Box')} value={box.backgroundColor} onChange={(backgroundColor) => set(box.id, { backgroundColor, background: 'box' })} />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                <Check label={t('Bayangan', 'Shadow')} value={box.shadow} onChange={(shadow) => set(box.id, { shadow })} />
                <Check label={t('Kotak latar', 'Background box')} value={box.background === 'box'} onChange={(v) => set(box.id, { background: v ? 'box' : 'none' })} />
                <Check label={t('HURUF BESAR', 'CAPITALS')} value={box.upper} onChange={(upper) => set(box.id, { upper })} />
              </div>
              <Segmented
                label={t('Rata', 'Align')}
                value={box.align}
                onChange={(align) => set(box.id, { align })}
                options={[
                  { value: 'left', label: t('Kiri', 'Left') },
                  { value: 'center', label: t('Tengah', 'Centre') },
                  { value: 'right', label: t('Kanan', 'Right') },
                ]}
              />
              <Button variant="ghost" size="sm" onClick={() => (setBoxes((prev) => prev.filter((b) => b.id !== box.id)), setSel(null))}>
                <Trash2 />
                {t('Hapus teks ini', 'Delete this text')}
              </Button>
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">{t('Ketuk teks di foto, atau tambah teks baru.', 'Tap a text on the photo, or add a new one.')}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-4 rounded-2xl border bg-card p-4">
        <Segmented
          label={t('Format', 'Format')}
          value={format}
          onChange={setFormat}
          options={[
            { value: 'jpg', label: 'JPG' },
            { value: 'png', label: photo.hasAlpha ? t('PNG (transparan)', 'PNG (transparent)') : 'PNG' },
          ]}
        />
        <Button onClick={() => void save()} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <Download />}
          {t('Unduh gambar', 'Download picture')}
        </Button>
      </div>
    </div>
  )
}

function Range(p: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <label className="block space-y-1">
      <span className="flex justify-between text-xs text-muted-foreground">
        {p.label}
        <span className="font-mono text-foreground">{p.value}</span>
      </span>
      <input type="range" min={p.min} max={p.max} step={p.step ?? 1} value={p.value} onChange={(e) => p.onChange(Number(e.target.value))} className="w-full accent-[var(--brand-2)]" />
    </label>
  )
}

function Color(p: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center gap-2">
      <input type="color" value={p.value} onChange={(e) => p.onChange(e.target.value)} className="size-8 cursor-pointer rounded border bg-transparent" />
      {p.label}
    </label>
  )
}

function Check(p: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2">
      <input type="checkbox" checked={p.value} onChange={(e) => p.onChange(e.target.checked)} className="accent-[var(--brand-2)]" />
      {p.label}
    </label>
  )
}
