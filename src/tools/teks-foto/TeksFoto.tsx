import { useEffect, useRef, useState } from 'react'
import { Download, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob, withExtension } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { canvasBlob, decodeImage, newCanvas, type DecodedImage } from '@/lib/image'
import { drawBoxes, hitBox, memeBoxes, newBox, type Box, type Placed } from './meme'

const PREVIEW_MAX = 900
const EXPORT_MAX = 4096
const inputCls = 'w-full rounded-xl border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'

function paint(canvas: HTMLCanvasElement, img: DecodedImage, boxes: Box[], W: number, H: number): Placed[] {
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(img.source, 0, 0, W, H)
  return drawBoxes(ctx, boxes, W, H)
}

export default function TeksFoto() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [boxes, setBoxes] = useState<Box[]>(memeBoxes)
  const [sel, setSel] = useState(1)
  const [fmt, setFmt] = useState<'png' | 'jpg'>('jpg')
  const [error, setError] = useState<string | null>(null)
  const img = useRef<DecodedImage | null>(null)
  const [ready, setReady] = useState(0)
  const canvas = useRef<HTMLCanvasElement>(null)
  const placed = useRef<Placed[]>([])
  const drag = useRef<{ id: number; dx: number; dy: number } | null>(null)

  useEffect(() => () => img.current?.close(), [])

  async function pick(files: File[]) {
    setError(null)
    try {
      const d = await decodeImage(files[0])
      img.current?.close()
      img.current = d
      setFile(files[0])
      setReady((n) => n + 1)
    } catch {
      setError(t('Foto tidak bisa dibuka. Coba JPG, PNG, atau WebP.', 'This photo could not be opened. Try a JPG, PNG or WebP.'))
    }
  }

  useEffect(() => {
    const d = img.current
    if (!d || !canvas.current) return
    const k = Math.min(1, PREVIEW_MAX / Math.max(d.width, d.height))
    placed.current = paint(canvas.current, d, boxes, Math.round(d.width * k), Math.round(d.height * k))
  }, [boxes, ready])

  const cur = boxes.find((b) => b.id === sel) ?? null
  const patch = (p: Partial<Box>) => setBoxes((bs) => bs.map((b) => (b.id === sel ? { ...b, ...p } : b)))
  const add = () => {
    const id = Math.max(0, ...boxes.map((b) => b.id)) + 1
    setBoxes([...boxes, newBox(id, { y: 0.5, text: t('Teks', 'Text') })])
    setSel(id)
  }
  const remove = () => {
    const rest = boxes.filter((b) => b.id !== sel)
    setBoxes(rest)
    setSel(rest[0]?.id ?? 0)
  }

  function at(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * e.currentTarget.width, y: ((e.clientY - r.top) / r.height) * e.currentTarget.height }
  }
  function down(e: React.PointerEvent<HTMLCanvasElement>) {
    const p = at(e)
    const id = hitBox(placed.current, p.x, p.y)
    if (id == null) return
    const b = boxes.find((x) => x.id === id)!
    setSel(id)
    drag.current = { id, dx: p.x / e.currentTarget.width - b.x, dy: p.y / e.currentTarget.height - b.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    const d = drag.current
    if (!d) return
    const p = at(e)
    const x = Math.min(1, Math.max(0, p.x / e.currentTarget.width - d.dx))
    const y = Math.min(1, Math.max(0, p.y / e.currentTarget.height - d.dy))
    setBoxes((bs) => bs.map((b) => (b.id === d.id ? { ...b, x, y } : b)))
  }

  async function save() {
    const d = img.current
    if (!d || !file) return
    setError(null)
    try {
      const k = Math.min(1, EXPORT_MAX / Math.max(d.width, d.height))
      const c = newCanvas(d.width * k, d.height * k)
      paint(c, d, boxes, c.width, c.height)
      downloadBlob(await canvasBlob(c, fmt === 'png' ? 'image/png' : 'image/jpeg', 0.92), withExtension(file.name.replace(/\.[^.]+$/, '') + '-teks', fmt))
    } catch {
      setError(t('Foto gagal disimpan. Coba lagi.', 'The photo could not be saved. Try again.'))
    }
  }

  const colour = (label: string, v: string, set: (c: string) => void) => (
    <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
      <input type="color" value={v} onChange={(e) => set(e.target.value)} className="h-8 w-10 cursor-pointer rounded-lg border bg-background p-0.5" />
      {label}
    </label>
  )
  const check = (label: string, v: boolean, set: (v: boolean) => void) => (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} className="size-4 accent-[var(--brand-2)]" />
      {label}
    </label>
  )

  if (!file) {
    return (
      <div className="space-y-4">
        <FileDrop accept="image/*" label={t('Tarik foto ke sini', 'Drop a photo here')} onFiles={(f) => void pick(f)} />
        {error && <ErrorNote message={error} />}
        <p className="text-xs text-muted-foreground">{t('Pakai fotomu sendiri; tool ini tidak menyediakan gambar meme. Foto tidak diunggah ke mana pun.', 'Use your own photo; this tool ships no meme images. The photo is never uploaded.')}</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-xl border bg-muted/40">
        <canvas ref={canvas} onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)} className="mx-auto block max-h-[70vh] max-w-full touch-none" aria-label={t('Pratinjau foto; geser teks untuk memindahkannya', 'Photo preview; drag a text to move it')} />
      </div>
      <p className="text-xs text-muted-foreground">{t('Geser teks langsung di foto untuk memindahkannya.', 'Drag a text on the photo to move it.')}</p>

      <div className="flex flex-wrap items-center gap-2">
        {boxes.map((b, i) => (
          <Button key={b.id} size="sm" variant={b.id === sel ? 'default' : 'outline'} onClick={() => setSel(b.id)}>
            {b.text.trim() ? b.text.slice(0, 14) : `${t('Teks', 'Text')} ${i + 1}`}
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={add}>
          <Plus />
          {t('Tambah teks', 'Add text')}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => { setBoxes(memeBoxes()); setSel(1) }}>
          {t('Templat meme atas/bawah', 'Top/bottom meme layout')}
        </Button>
      </div>

      {cur && (
        <div className="space-y-4 rounded-xl border p-4">
          <textarea rows={2} value={cur.text} onChange={(e) => patch({ text: e.target.value })} placeholder={t('Tulis teks di sini', 'Type your text here')} className={inputCls} />
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-xs font-medium text-muted-foreground">
              {t('Ukuran', 'Size')}
              <input type="range" min={0.02} max={0.3} step={0.005} value={cur.size} onChange={(e) => patch({ size: Number(e.target.value) })} className="w-full accent-[var(--brand-2)]" />
            </label>
            <label className="space-y-1 text-xs font-medium text-muted-foreground">
              {t('Tebal garis tepi', 'Outline thickness')}
              <input type="range" min={0} max={10} step={0.5} value={cur.stroke} onChange={(e) => patch({ stroke: Number(e.target.value) })} className="w-full accent-[var(--brand-2)]" />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            {colour(t('Warna teks', 'Text colour'), cur.color, (color) => patch({ color }))}
            {colour(t('Warna tepi', 'Outline colour'), cur.strokeColor, (strokeColor) => patch({ strokeColor }))}
            {check(t('Bayangan', 'Shadow'), cur.shadow, (shadow) => patch({ shadow }))}
            {check(t('Huruf besar', 'Capitals'), cur.upper, (upper) => patch({ upper }))}
            {check(t('Huruf meme (Impact)', 'Meme font (Impact)'), cur.meme, (meme) => patch({ meme }))}
            {check(t('Latar teks', 'Text plate'), cur.bg, (bg) => patch({ bg }))}
            {cur.bg && colour(t('Warna latar', 'Plate colour'), cur.bgColor, (bgColor) => patch({ bgColor }))}
          </div>
          <Button size="sm" variant="ghost" onClick={remove}>
            <Trash2 />
            {t('Hapus teks ini', 'Remove this text')}
          </Button>
        </div>
      )}

      {error && <ErrorNote message={error} />}
      <div className="flex flex-wrap items-center gap-3">
        <Segmented label={t('Format', 'Format')} value={fmt} onChange={setFmt} options={[{ value: 'jpg', label: 'JPG' }, { value: 'png', label: 'PNG' }]} />
        <Button onClick={() => void save()}>
          <Download />
          {t('Unduh foto', 'Download photo')}
        </Button>
        <Button variant="ghost" onClick={() => { img.current?.close(); img.current = null; setFile(null) }}>
          {t('Ganti foto', 'Change photo')}
        </Button>
      </div>
    </div>
  )
}
