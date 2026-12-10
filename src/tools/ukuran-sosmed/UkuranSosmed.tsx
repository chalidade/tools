import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, FileArchive, Move } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { canvasBlob, decodeImage, newCanvas, UnreadableImageError, type DecodedImage } from '@/lib/image'
import { downloadBlob, withExtension } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { CHECKED, SIZES, type SocialSize } from './sizes'
import { drawFitted, type FitMode, type FitOpts } from './render'

const PREVIEW = 280

function Preview({ img, size, opts, active, onPick, onFocus }: {
  img: DecodedImage
  size: SocialSize
  opts: FitOpts
  active: boolean
  onPick: () => void
  onFocus: (fx: number, fy: number) => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number; y: number; fx: number; fy: number } | null>(null)
  const scale = PREVIEW / Math.max(size.w, size.h)
  const w = Math.round(size.w * scale)
  const h = Math.round(size.h * scale)

  useEffect(() => {
    const c = ref.current
    if (!c) return
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')!
    drawFitted(ctx, img.source, img.width, img.height, w, h, opts)
    if (size.round) {
      ctx.save()
      ctx.fillStyle = 'rgba(0,0,0,0.45)'
      ctx.beginPath()
      ctx.rect(0, 0, w, h)
      ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2, true)
      ctx.fill('evenodd')
      ctx.restore()
    }
  }, [img, opts, w, h, size.round])

  const canDrag = opts.mode === 'crop'
  return (
    <canvas
      ref={ref}
      onClick={onPick}
      onPointerDown={(e) => {
        onPick()
        if (!canDrag) return
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { x: e.clientX, y: e.clientY, fx: opts.fx, fy: opts.fy }
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d) return
        const r = e.currentTarget.getBoundingClientRect()
        // Dragging the picture right shows more of its left side.
        onFocus(d.fx - (e.clientX - d.x) / r.width, d.fy - (e.clientY - d.y) / r.height)
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      className={`max-w-full rounded-md ${canDrag ? 'cursor-grab touch-none active:cursor-grabbing' : 'cursor-pointer'} ${active ? 'ring-2 ring-brand-2' : ''}`}
      style={{ width: w, aspectRatio: `${w} / ${h}` }}
    />
  )
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))

export default function UkuranSosmed() {
  const t = useT()
  const [img, setImg] = useState<DecodedImage | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [zipping, setZipping] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checked, setChecked] = useState<Set<string>>(() => new Set(['ig-square', 'ig-portrait', 'ig-story', 'yt-thumb', 'profile']))
  const [opts, setOpts] = useState<Record<string, FitOpts>>({})
  const [active, setActive] = useState(SIZES[0].id)
  const [format, setFormat] = useState<'jpg' | 'png'>('jpg')
  const imgRef = useRef<DecodedImage | null>(null)
  imgRef.current = img
  useEffect(() => () => imgRef.current?.close(), [])

  const optsFor = (id: string): FitOpts => opts[id] ?? { mode: 'crop', fx: 0.5, fy: 0.5, color: '#ffffff', zoom: 1 }
  const setFor = (id: string, patch: Partial<FitOpts>) => setOpts((o) => ({ ...o, [id]: { ...optsFor(id), ...patch } }))
  const cur = optsFor(active)
  const activeSize = SIZES.find((s) => s.id === active)!

  async function open(files: File[]) {
    setError(null)
    setBusy(true)
    try {
      const next = await decodeImage(files[0])
      img?.close()
      setImg(next)
      setFile(files[0])
      setOpts({})
    } catch (e) {
      if (e instanceof UnreadableImageError) setError(t('File ini bukan gambar yang bisa dibaca (JPG, PNG, WebP).', 'This is not a readable image (JPG, PNG, WebP).'))
      else throw e
    } finally {
      setBusy(false)
    }
  }

  const base = file ? withExtension(file.name, '').replace(/\.$/, '') : 'gambar'
  const mime = format === 'png' ? 'image/png' : 'image/jpeg'
  async function render(size: SocialSize) {
    const c = newCanvas(size.w, size.h)
    drawFitted(c.getContext('2d')!, img!.source, img!.width, img!.height, size.w, size.h, optsFor(size.id))
    return canvasBlob(c, mime, 0.92)
  }
  const fileName = (s: SocialSize) => `${base}-${s.id}-${s.w}x${s.h}.${format}`

  async function saveOne(s: SocialSize) {
    downloadBlob(await render(s), fileName(s))
  }

  const picked = useMemo(() => SIZES.filter((s) => checked.has(s.id)), [checked])
  async function saveZip() {
    setZipping(true)
    setError(null)
    try {
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      for (const s of picked) zip.file(fileName(s), await render(s), { binary: true })
      downloadBlob(await zip.generateAsync({ type: 'blob', compression: 'STORE' }), `${base}-sosmed.zip`)
    } catch {
      setError(t('Gagal membuat ZIP.', 'Could not build the ZIP.'))
    } finally {
      setZipping(false)
    }
  }

  function toggle(id: string) {
    setChecked((c) => {
      const n = new Set(c)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })
  }

  function applyToAll() {
    setOpts(Object.fromEntries(SIZES.map((s) => [s.id, { ...cur }])))
  }

  const modes: { value: FitMode; label: string }[] = [
    { value: 'crop', label: t('Potong', 'Crop') },
    { value: 'blur', label: t('Latar blur', 'Blur fill') },
    { value: 'color', label: t('Latar warna', 'Color fill') },
  ]

  return (
    <div className="space-y-6">
      <FileDrop
        accept="image/*"
        label={img ? t('Ganti gambar', 'Change image') : t('Tarik satu gambar ke sini', 'Drop one image here')}
        busyLabel={busy ? t('Membuka gambar…', 'Opening image…') : undefined}
        onFiles={(f) => void open(f)}
      />
      {error && <ErrorNote message={error} />}

      {img && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <ul className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {SIZES.map((s) => (
              <li key={s.id} className={`space-y-2 rounded-2xl border bg-card p-3 ${checked.has(s.id) ? '' : 'opacity-60'}`}>
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" className="mt-1" checked={checked.has(s.id)} onChange={() => toggle(s.id)} />
                  <span>
                    <span className="font-medium">{s.group === 'Semua' ? t('Semua', 'All') : s.group}</span> · {t(...s.label)}
                    <span className="block font-mono text-xs text-muted-foreground">
                      {s.w} × {s.h}
                    </span>
                  </span>
                </label>
                <div className="flex justify-center rounded-lg bg-muted/40 p-2">
                  <Preview
                    img={img}
                    size={s}
                    opts={optsFor(s.id)}
                    active={active === s.id}
                    onPick={() => setActive(s.id)}
                    onFocus={(fx, fy) => setFor(s.id, { fx: clamp(fx), fy: clamp(fy) })}
                  />
                </div>
                <Button variant="outline" size="sm" className="w-full" onClick={() => void saveOne(s)}>
                  <Download />
                  {t('Unduh', 'Download')}
                </Button>
              </li>
            ))}
          </ul>

          <div className="h-fit space-y-4 rounded-2xl border bg-card p-4 lg:sticky lg:top-20">
            <p className="text-sm font-medium">
              {t('Atur', 'Adjust')}: {activeSize.group === 'Semua' ? t('Semua', 'All') : activeSize.group} · {t(...activeSize.label)}
            </p>
            <Segmented label={t('Cara menyesuaikan', 'How to fit')} value={cur.mode} options={modes} onChange={(m) => setFor(active, { mode: m })} />
            {cur.mode === 'crop' && (
              <>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Move className="size-3.5" />
                  {t('Geser gambar di pratinjau untuk memindah titik fokus.', 'Drag the picture in its preview to move the focus.')}
                </p>
                <label className="block space-y-1 text-xs font-medium text-muted-foreground">
                  {t('Perbesar', 'Zoom')}: {(cur.zoom ?? 1).toFixed(1)}×
                  <input type="range" min={1} max={3} step={0.1} value={cur.zoom ?? 1} onChange={(e) => setFor(active, { zoom: +e.target.value })} className="w-full" />
                </label>
              </>
            )}
            {cur.mode === 'color' && (
              <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                {t('Warna latar', 'Background color')}
                <input type="color" value={cur.color} onChange={(e) => setFor(active, { color: e.target.value })} className="h-8 w-12 rounded border bg-transparent" />
              </label>
            )}
            <Button variant="outline" size="sm" className="h-auto w-full whitespace-normal py-1.5" onClick={applyToAll}>
              {t('Pakai pengaturan ini untuk semua ukuran', 'Use these settings for every size')}
            </Button>
            <Segmented label={t('Format', 'Format')} value={format} options={[{ value: 'jpg', label: 'JPG' }, { value: 'png', label: 'PNG' }]} onChange={setFormat} />
            <Button className="w-full" disabled={!picked.length || zipping} onClick={() => void saveZip()}>
              <FileArchive />
              {zipping ? t('Membuat ZIP…', 'Building ZIP…') : t(`Unduh ${picked.length} ukuran (ZIP)`, `Download ${picked.length} sizes (ZIP)`)}
            </Button>
            <p className="text-xs text-muted-foreground">
              {t(`Ukuran mengikuti panduan resmi tiap platform, dicek ${CHECKED}.`, `Sizes follow each network's own guidance, checked ${CHECKED}.`)}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
