import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { Eraser, Paintbrush, PaintBucket, Printer, Undo2 } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { FileDrop } from '@/components/tool/FileDrop'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { downloadBlob } from '@/lib/download'
import { canvasBlob, decodeImage, newCanvas } from '@/lib/image'
import { printElement } from '@/lib/print'
import { tr, useT } from '@/lib/i18n'
import { edgeMask, floodRegion } from './fill'
import { PALETTE, PICTURES, type Picture } from './art'

const SIZE = 600
type Tool = 'fill' | 'brush'

const hexRgb = (hex: string): [number, number, number] => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]

/** Draws a picture's outlines in black on a transparent canvas. */
function drawLines(pic: Picture): HTMLCanvasElement {
  const c = newCanvas(SIZE, SIZE)
  const g = c.getContext('2d')!
  g.strokeStyle = '#111'
  g.fillStyle = '#111'
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.lineWidth = 5
  if (pic.text) {
    g.font = `800 ${SIZE * 0.82}px system-ui, "Arial Black", sans-serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineWidth = 8
    g.strokeText(pic.text, SIZE / 2, SIZE / 2 + SIZE * 0.04)
  } else {
    g.scale(SIZE / 200, SIZE / 200)
    g.lineWidth = 5 * (200 / SIZE) * 1.6
    for (const d of pic.paths ?? []) g.stroke(new Path2D(d))
  }
  return c
}

function maskFromLines(lines: HTMLCanvasElement) {
  const d = lines.getContext('2d')!.getImageData(0, 0, SIZE, SIZE).data
  const m = new Uint8Array(SIZE * SIZE)
  for (let i = 0; i < m.length; i++) if (d[i * 4 + 3] > 30) m[i] = 1
  return m
}

export default function Mewarnai() {
  const t = useT()
  const [picId, setPicId] = useState(PICTURES[0].id)
  const [photo, setPhoto] = useState(false)
  const [color, setColor] = useState(PALETTE[0])
  const [tool, setTool] = useState<Tool>('fill')
  const [brush, setBrush] = useState(18)
  const [error, setError] = useState('')
  const [undos, setUndos] = useState(0)
  const view = useRef<HTMLCanvasElement>(null)
  const fillLayer = useRef<HTMLCanvasElement>(newCanvas(SIZE, SIZE))
  const lines = useRef<HTMLCanvasElement>(newCanvas(SIZE, SIZE))
  const mask = useRef<Uint8Array>(new Uint8Array(SIZE * SIZE))
  const history = useRef<ImageData[]>([])
  const last = useRef<{ x: number; y: number } | null>(null)

  const paint = useCallback(() => {
    const v = view.current
    if (!v) return
    const g = v.getContext('2d')!
    g.fillStyle = '#fff'
    g.fillRect(0, 0, SIZE, SIZE)
    g.drawImage(fillLayer.current, 0, 0)
    g.drawImage(lines.current, 0, 0)
  }, [])

  const reset = useCallback(
    (l: HTMLCanvasElement, m: Uint8Array) => {
      lines.current = l
      mask.current = m
      fillLayer.current.getContext('2d')!.clearRect(0, 0, SIZE, SIZE)
      history.current = []
      setUndos(0)
      paint()
    },
    [paint],
  )

  useEffect(() => {
    if (photo) return
    const l = drawLines(PICTURES.find((p) => p.id === picId)!)
    reset(l, maskFromLines(l))
  }, [picId, photo, reset])

  const snapshot = () => {
    const g = fillLayer.current.getContext('2d')!
    history.current.push(g.getImageData(0, 0, SIZE, SIZE))
    if (history.current.length > 30) history.current.shift()
    setUndos(history.current.length)
  }

  const at = (e: PointerEvent) => {
    const r = view.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE }
  }

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = at(e)
    const g = fillLayer.current.getContext('2d')!
    if (tool === 'fill') {
      const img = g.getImageData(0, 0, SIZE, SIZE)
      const n = floodRegion(mask.current, SIZE, SIZE, p.x, p.y, img.data, hexRgb(color))
      if (n) {
        snapshot()
        g.putImageData(img, 0, 0)
        paint()
      }
      return
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    snapshot()
    last.current = p
    stroke(p, p)
  }
  const stroke = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const g = fillLayer.current.getContext('2d')!
    g.strokeStyle = color
    g.lineWidth = brush
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(a.x, a.y)
    g.lineTo(b.x, b.y)
    g.stroke()
    paint()
  }
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (tool !== 'brush' || !last.current) return
    const p = at(e)
    stroke(last.current, p)
    last.current = p
  }
  const up = () => {
    last.current = null
  }

  const undo = () => {
    const s = history.current.pop()
    if (!s) return
    fillLayer.current.getContext('2d')!.putImageData(s, 0, 0)
    setUndos(history.current.length)
    paint()
  }

  const clearAll = () => {
    snapshot()
    fillLayer.current.getContext('2d')!.clearRect(0, 0, SIZE, SIZE)
    paint()
  }

  const fromPhoto = async (files: File[]) => {
    setError('')
    try {
      const img = await decodeImage(files[0])
      const k = Math.min(SIZE / img.width, SIZE / img.height)
      const w = Math.round(img.width * k)
      const h = Math.round(img.height * k)
      const c = newCanvas(SIZE, SIZE)
      const g = c.getContext('2d', { willReadFrequently: true })!
      g.fillStyle = '#fff'
      g.fillRect(0, 0, SIZE, SIZE)
      g.drawImage(img.source, (SIZE - w) / 2, (SIZE - h) / 2, w, h)
      img.close()
      const m = edgeMask(g.getImageData(0, 0, SIZE, SIZE).data, SIZE, SIZE)
      const l = newCanvas(SIZE, SIZE)
      const lg = l.getContext('2d')!
      const out = lg.createImageData(SIZE, SIZE)
      for (let i = 0; i < m.length; i++) if (m[i]) out.data.set([17, 17, 17, 255], i * 4)
      lg.putImageData(out, 0, 0)
      setPhoto(true)
      reset(l, m)
    } catch {
      setError(tr('Foto ini tidak bisa dibaca.', 'This photo could not be read.'))
    }
  }

  const save = async () => {
    const c = newCanvas(SIZE, SIZE)
    const g = c.getContext('2d')!
    g.fillStyle = '#fff'
    g.fillRect(0, 0, SIZE, SIZE)
    g.drawImage(fillLayer.current, 0, 0)
    g.drawImage(lines.current, 0, 0)
    downloadBlob(await canvasBlob(c), 'mewarnai.png')
  }

  const printBlank = () => {
    const box = document.createElement('div')
    box.style.cssText = 'position:fixed;left:-9999px;top:0;width:700px;background:#fff'
    const img = new Image()
    const c = newCanvas(SIZE, SIZE)
    const g = c.getContext('2d')!
    g.fillStyle = '#fff'
    g.fillRect(0, 0, SIZE, SIZE)
    g.drawImage(lines.current, 0, 0)
    img.src = c.toDataURL('image/png')
    img.style.cssText = 'width:100%;display:block'
    box.append(img)
    document.body.append(box)
    void img.decode().then(() => {
      printElement(box)
      setTimeout(() => box.remove(), 61_000)
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {PICTURES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setPhoto(false)
              setPicId(p.id)
            }}
            className={`rounded-xl border px-3 py-1.5 text-sm ${!photo && picId === p.id ? 'border-primary bg-primary/10 font-medium' : 'bg-muted/40'}`}
          >
            {t(p.name[0], p.name[1])}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-[1fr_16rem]">
        <canvas
          ref={view}
          width={SIZE}
          height={SIZE}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          aria-label={t('Gambar untuk diwarnai', 'Drawing to colour')}
          className="aspect-square w-full max-w-xl touch-none rounded-2xl border bg-white"
          style={{ cursor: tool === 'fill' ? 'cell' : 'crosshair' }}
        />
        <div className="space-y-4">
          <div className="grid grid-cols-6 gap-2 md:grid-cols-4" role="radiogroup" aria-label={t('Warna', 'Colour')}>
            {PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={c === color}
                aria-label={c}
                onClick={() => setColor(c)}
                className={`aspect-square rounded-xl border-2 ${c === color ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`}
                style={{ background: c }}
              />
            ))}
          </div>
          <Segmented
            label={t('Alat', 'Tool')}
            value={tool}
            onChange={setTool}
            options={[
              { value: 'fill', label: t('Ember', 'Fill') },
              { value: 'brush', label: t('Kuas', 'Brush') },
            ]}
          />
          {tool === 'brush' && (
            <label className="block text-xs text-muted-foreground">
              {t('Tebal kuas', 'Brush size')}
              <input type="range" min={6} max={44} value={brush} onChange={(e) => setBrush(Number(e.target.value))} className="mt-1 block w-full" />
            </label>
          )}
          <div className="flex flex-wrap gap-2 text-sm">
            <button type="button" onClick={undo} disabled={!undos} className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 disabled:opacity-40">
              <Undo2 className="size-4" /> {t('Batalkan', 'Undo')}
            </button>
            <button type="button" onClick={clearAll} className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2">
              <Eraser className="size-4" /> {t('Hapus warna', 'Clear colours')}
            </button>
            <button type="button" onClick={() => void save()} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 font-medium text-primary-foreground">
              {tool === 'fill' ? <PaintBucket className="size-4" /> : <Paintbrush className="size-4" />} {t('Simpan PNG', 'Save PNG')}
            </button>
            <button type="button" onClick={printBlank} className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2">
              <Printer className="size-4" /> {t('Cetak kosong', 'Print blank')}
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Atau jadikan fotomu gambar garis', 'Or turn your own photo into a line drawing')}</p>
        <FileDrop accept="image/*" label={t('Tarik foto ke sini', 'Drop a photo here')} onFiles={(f) => void fromPhoto(f)} />
        {error && <ErrorNote message={error} />}
      </div>
      <p className="text-xs text-muted-foreground">{t('Semua gambar dibuat sendiri; foto diolah di perangkatmu dan tidak dikirim ke mana pun.', 'All drawings are our own; photos are processed on your device and never sent anywhere.')}</p>
    </div>
  )
}
