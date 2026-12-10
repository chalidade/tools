import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowRight, Circle, Download, ImagePlus, Smile, Trash2, Type } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { canvasBlob, decodeImage, formatBytes, newCanvas, type DecodedImage } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { cutOut, outlined, photoCanvas } from '../remove-background/cutout'
import { drawBackground, drawDurationBadge, drawLayer, H, hitTest, layerBox, W, type Background, type Kind, type Layer } from './layers'

const MAX_BYTES = 2 * 1024 * 1024
const EMOJIS = ['😱', '🔥', '😂', '🤯', '✅', '❌', '💰', '👀', '⚠️', '❤️']
type Img = CanvasImageSource & { width: number; height: number }

let nextId = 1
const newLayer = (kind: Kind, patch: Partial<Layer> = {}): Layer => ({
  id: nextId++,
  kind,
  x: 0.5,
  y: 0.5,
  size: kind === 'text' ? 0.17 : kind === 'subject' ? 0.85 : 0.25,
  rot: 0,
  color: kind === 'text' ? '#ffffff' : kind === 'arrow' ? '#ef4444' : kind === 'circle' ? '#ef4444' : '#ffffff',
  stroke: '#000000',
  strokeW: kind === 'text' ? 9 : kind === 'arrow' ? 6 : 0,
  text: kind === 'emoji' ? '😱' : '',
  ...patch,
})

/** JPEG under 2 MB: quality steps down until it fits. */
async function underLimit(c: HTMLCanvasElement) {
  let blob = await canvasBlob(c, 'image/jpeg', 0.95)
  for (let q = 0.9; blob.size > MAX_BYTES && q >= 0.5; q -= 0.05) blob = await canvasBlob(c, 'image/jpeg', q)
  return blob
}

export default function ThumbnailYoutube() {
  const t = useT()
  const [bg, setBg] = useState<Background>({ kind: 'gradient', c1: '#1e1b4b', c2: '#db2777', dim: 20 })
  const [bgPhoto, setBgPhoto] = useState<DecodedImage | null>(null)
  const [subject, setSubject] = useState<HTMLCanvasElement | null>(null)
  const [subjectRaw, setSubjectRaw] = useState<HTMLCanvasElement | null>(null)
  const [outline, setOutline] = useState(10)
  const [cutting, setCutting] = useState(false)
  const [layers, setLayers] = useState<Layer[]>(() => [newLayer('text', { text: t('JUDUL\nSINGKAT', 'SHORT\nTITLE'), x: 0.3, y: 0.42, color: '#ffe94d' })])
  const [sel, setSel] = useState<number | null>(null)
  const [badge, setBadge] = useState(true)
  const [lastSize, setLastSize] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const ref = useRef<HTMLCanvasElement>(null)
  const smallRefs = useRef<(HTMLCanvasElement | null)[]>([])
  const drag = useRef<{ id: number; x: number; y: number; lx: number; ly: number } | null>(null)

  const selected = layers.find((l) => l.id === sel) ?? null
  const update = (id: number, p: Partial<Layer>) => setLayers((ls) => ls.map((l) => (l.id === id ? { ...l, ...p } : l)))
  const subjImg = subject as Img | null

  function compose(ctx: CanvasRenderingContext2D, withBadge: boolean) {
    drawBackground(ctx, bg, bgPhoto ? (bgPhoto.source as Img) : null)
    for (const l of layers) drawLayer(ctx, l, subjImg)
    if (withBadge) drawDurationBadge(ctx)
  }

  useEffect(() => {
    const c = ref.current
    if (!c) return
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')!
    compose(ctx, badge)
    if (selected) {
      const { w, h } = layerBox(ctx, selected, subjImg)
      ctx.save()
      ctx.translate(selected.x * W, selected.y * H)
      ctx.rotate((selected.rot * Math.PI) / 180)
      ctx.setLineDash([10, 8])
      ctx.lineWidth = 3
      ctx.strokeStyle = '#c8f560'
      ctx.strokeRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16)
      ctx.restore()
    }
    for (const sc of smallRefs.current) {
      if (!sc) continue
      const k = sc.width / W
      const sctx = sc.getContext('2d')!
      sctx.save()
      sctx.scale(k, k)
      compose(sctx, true)
      sctx.restore()
    }
  })

  // Re-outline the cut-out when the width changes.
  useEffect(() => {
    if (subjectRaw) setSubject(outlined(subjectRaw, outline * 2, '#ffffff'))
  }, [subjectRaw, outline])

  async function pickBg(f: File | undefined) {
    if (!f) return
    try {
      const img = await decodeImage(f)
      bgPhoto?.close()
      setBgPhoto(img)
      setBg((b) => ({ ...b, kind: 'photo' }))
    } catch {
      setError(t('Gambar latar tidak bisa dibaca.', 'The background image could not be read.'))
    }
  }

  async function pickSubject(f: File | undefined, removeBg: boolean) {
    if (!f) return
    setError(null)
    setCutting(true)
    try {
      const c = await photoCanvas(f, 1200)
      const cut = removeBg ? await cutOut(c) : c
      setSubjectRaw(cut)
      if (!layers.some((l) => l.kind === 'subject')) {
        const l = newLayer('subject', { x: 0.74, y: 0.55 })
        setLayers((ls) => [l, ...ls])
        setSel(l.id)
      }
    } catch {
      setError(t('Foto tidak bisa dibaca atau latarnya gagal dihapus.', "The photo couldn't be read or its background couldn't be removed."))
    } finally {
      setCutting(false)
    }
  }

  function add(kind: Kind, patch: Partial<Layer> = {}) {
    const l = newLayer(kind, { x: 0.5 + (Math.random() - 0.5) * 0.2, y: 0.5 + (Math.random() - 0.5) * 0.2, ...patch })
    setLayers((ls) => [...ls, l])
    setSel(l.id)
  }

  function move(id: number, d: number) {
    setLayers((ls) => {
      const i = ls.findIndex((l) => l.id === id)
      const j = i + d
      if (j < 0 || j >= ls.length) return ls
      const n = [...ls]
      ;[n[i], n[j]] = [n[j], n[i]]
      return n
    })
  }

  function toCanvas(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
  }

  async function save() {
    const c = newCanvas(W, H)
    compose(c.getContext('2d')!, false)
    const blob = await underLimit(c)
    setLastSize(blob.size)
    downloadBlob(blob, 'thumbnail-youtube.jpg')
  }

  const color = (label: string, v: string, on: (v: string) => void) => (
    <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
      {label}
      <input type="color" value={v} onChange={(e) => on(e.target.value)} className="h-8 w-10 rounded border bg-transparent" />
    </label>
  )
  const range = (label: string, v: number, on: (v: number) => void, min: number, max: number, step: number) => (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => on(+e.target.value)} className="w-full" />
    </label>
  )
  const kindName: Record<Kind, string> = {
    subject: t('Foto subjek', 'Subject photo'),
    text: t('Teks', 'Text'),
    arrow: t('Panah', 'Arrow'),
    circle: t('Lingkaran', 'Circle'),
    emoji: 'Emoji',
  }

  return (
    <div className="space-y-6">
      {error && <ErrorNote message={error} />}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <canvas
            ref={ref}
            className="aspect-video w-full touch-none rounded-lg border shadow"
            aria-label={t('Kanvas thumbnail (ketuk untuk memilih, geser untuk memindah)', 'Thumbnail canvas (tap to select, drag to move)')}
            onPointerDown={(e) => {
              const p = toCanvas(e)
              const hit = hitTest(e.currentTarget.getContext('2d')!, layers, p.x, p.y, subjImg)
              setSel(hit?.id ?? null)
              if (hit) {
                e.currentTarget.setPointerCapture(e.pointerId)
                drag.current = { id: hit.id, x: p.x, y: p.y, lx: hit.x, ly: hit.y }
              }
            }}
            onPointerMove={(e) => {
              const d = drag.current
              if (!d) return
              const p = toCanvas(e)
              update(d.id, { x: d.lx + (p.x - d.x) / W, y: d.ly + (p.y - d.y) / H })
            }}
            onPointerUp={() => (drag.current = null)}
          />
          <div className="flex flex-wrap items-end gap-6 rounded-2xl border bg-card p-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">{t('Cek keterbacaan di ukuran kecil', 'Readability at small sizes')}</p>
              <div className="flex items-end gap-3">
                {[246, 168].map((w, i) => (
                  <canvas key={w} ref={(el) => void (smallRefs.current[i] = el)} width={w * 2} height={(w * 2 * 9) / 16} style={{ width: w }} className="rounded border" />
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={badge} onChange={(e) => setBadge(e.target.checked)} />
              {t('Tampilkan area durasi (tidak ikut disimpan)', 'Show the duration badge area (not saved)')}
            </label>
          </div>
        </div>

        <div className="h-fit space-y-4 rounded-2xl border bg-card p-4">
          <Segmented<Background['kind']>
            label={t('Latar', 'Background')}
            value={bg.kind}
            options={[
              { value: 'photo', label: t('Foto', 'Photo') },
              { value: 'gradient', label: 'Gradient' },
              { value: 'color', label: t('Warna', 'Color') },
            ]}
            onChange={(v) => setBg({ ...bg, kind: v })}
          />
          {bg.kind === 'photo' ? (
            <>
              <input type="file" accept="image/*" onChange={(e) => void pickBg(e.target.files?.[0])} className="block w-full text-xs" aria-label={t('Foto latar', 'Background photo')} />
              {range(`${t('Gelapkan', 'Darken')}: ${bg.dim}%`, bg.dim, (v) => setBg({ ...bg, dim: v }), 0, 60, 1)}
            </>
          ) : (
            <div className="flex gap-4">
              {color(t('Warna 1', 'Color 1'), bg.c1, (v) => setBg({ ...bg, c1: v }))}
              {bg.kind === 'gradient' && color(t('Warna 2', 'Color 2'), bg.c2, (v) => setBg({ ...bg, c2: v }))}
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">{t('Foto subjek (latar dihapus otomatis)', 'Subject photo (background removed automatically)')}</p>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-accent">
              <ImagePlus className="size-4" />
              {cutting ? t('Menghapus latar…', 'Removing background…') : subject ? t('Ganti foto', 'Change photo') : t('Pilih foto', 'Choose photo')}
              <input type="file" accept="image/*,.heic,.heif" className="sr-only" disabled={cutting} onChange={(e) => void pickSubject(e.target.files?.[0], true)} />
            </label>
            {subject && range(`${t('Garis tepi putih', 'White outline')}: ${outline}px`, outline, setOutline, 0, 24, 1)}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => add('text', { text: t('TEKS', 'TEXT') })}>
              <Type />
              {t('Teks', 'Text')}
            </Button>
            <Button size="sm" variant="outline" onClick={() => add('arrow')}>
              <ArrowRight />
              {t('Panah', 'Arrow')}
            </Button>
            <Button size="sm" variant="outline" onClick={() => add('circle')}>
              <Circle />
              {t('Lingkaran', 'Circle')}
            </Button>
            <Button size="sm" variant="outline" onClick={() => add('emoji')}>
              <Smile />
              Emoji
            </Button>
          </div>

          <ul className="space-y-1">
            {[...layers].reverse().map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => setSel(l.id)}
                  className={`flex w-full items-center justify-between rounded-md border px-2 py-1 text-left text-sm ${sel === l.id ? 'border-brand-2' : ''}`}
                >
                  <span className="truncate">
                    {kindName[l.kind]}
                    {l.kind === 'text' || l.kind === 'emoji' ? `: ${l.text.replace(/\n/g, ' ')}` : ''}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {selected && (
            <div className="space-y-3 rounded-xl border p-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{kindName[selected.kind]}</p>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" aria-label={t('Naikkan', 'Bring forward')} onClick={() => move(selected.id, 1)}>
                    <ArrowUp />
                  </Button>
                  <Button size="icon" variant="ghost" aria-label={t('Turunkan', 'Send backward')} onClick={() => move(selected.id, -1)}>
                    <ArrowDown />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={t('Hapus', 'Delete')}
                    onClick={() => {
                      setLayers((ls) => ls.filter((l) => l.id !== selected.id))
                      setSel(null)
                    }}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
              {selected.kind === 'text' && (
                <textarea rows={2} value={selected.text} onChange={(e) => update(selected.id, { text: e.target.value })} className="w-full rounded-md border bg-background px-2 py-1 text-sm" aria-label={t('Teks', 'Text')} />
              )}
              {selected.kind === 'emoji' && (
                <div className="flex flex-wrap gap-1">
                  {EMOJIS.map((e) => (
                    <button key={e} type="button" onClick={() => update(selected.id, { text: e })} className={`rounded-md border px-2 py-1 text-lg ${selected.text === e ? 'border-brand-2' : ''}`}>
                      {e}
                    </button>
                  ))}
                </div>
              )}
              {range(`${t('Ukuran', 'Size')}: ${Math.round(selected.size * 100)}%`, selected.size, (v) => update(selected.id, { size: v }), 0.05, 1.2, 0.01)}
              {range(`${t('Putar', 'Rotate')}: ${selected.rot}°`, selected.rot, (v) => update(selected.id, { rot: v }), -180, 180, 1)}
              {selected.kind !== 'subject' && selected.kind !== 'emoji' && (
                <>
                  <div className="flex gap-4">
                    {color(t('Warna', 'Color'), selected.color, (v) => update(selected.id, { color: v }))}
                    {color(t('Garis tepi', 'Outline'), selected.stroke, (v) => update(selected.id, { stroke: v }))}
                  </div>
                  {range(`${t('Tebal garis tepi', 'Outline width')}: ${selected.strokeW}`, selected.strokeW, (v) => update(selected.id, { strokeW: v }), 0, 20, 1)}
                </>
              )}
            </div>
          )}

          <Button className="w-full" onClick={() => void save()}>
            <Download />
            {t('Unduh JPG 1280 × 720', 'Download JPG 1280 × 720')}
          </Button>
          {lastSize !== null && (
            <p className="text-xs text-muted-foreground">
              {t(`Tersimpan ${formatBytes(lastSize)} (batas YouTube 2 MB).`, `Saved ${formatBytes(lastSize)} (YouTube's limit is 2 MB).`)}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
