import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, Lock, LockOpen, Shuffle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { canvasBlob, decodeImage, newCanvas, UnreadableImageError, type DecodedImage } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { useLang, useT } from '@/lib/i18n'
import { pageUrl } from '@/lib/route'
import { luminance, toHex, toOklch, type RGB } from '../color-picker/color'
import { toAse, toCss, toJson, toTailwind } from './exporters'
import type { Swatch } from './kmeans'
import type { PaletteJob } from './worker'

interface Item extends Swatch {
  locked: boolean
}

type Sort = 'share' | 'light' | 'hue'
const SAMPLE = 256

const rgbText = (c: RGB) => `rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)})`
const oklchText = (c: RGB) => {
  const o = toOklch(c)
  return `oklch(${(o.l * 100).toFixed(1)}% ${o.c.toFixed(3)} ${o.h.toFixed(1)})`
}
const inkOn = (c: RGB) => (luminance(c) > 0.4 ? '#111' : '#fff')

function drawCard(img: DecodedImage, colors: RGB[]) {
  const W = 1080
  const H = 1350
  const c = newCanvas(W, H)
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, W, H)
  const pad = 60
  const photoH = 820
  const pw = W - pad * 2
  const s = Math.max(pw / img.width, photoH / img.height)
  const sw = pw / s
  const sh = photoH / s
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(pad, pad, pw, photoH, 24)
  ctx.clip()
  ctx.drawImage(img.source, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, pad, pad, pw, photoH)
  ctx.restore()
  const top = pad + photoH + 40
  const gap = 12
  const w = (pw - gap * (colors.length - 1)) / colors.length
  const h = H - top - pad
  colors.forEach((col, i) => {
    const x = pad + i * (w + gap)
    ctx.fillStyle = toHex(col)
    ctx.beginPath()
    ctx.roundRect(x, top, w, h, 18)
    ctx.fill()
    ctx.save()
    ctx.translate(x + w / 2, top + h - 28)
    ctx.fillStyle = inkOn(col)
    ctx.font = `600 ${Math.min(26, w / 5)}px ui-monospace, "Geist Mono", monospace`
    ctx.textAlign = 'center'
    ctx.fillText(toHex(col).toUpperCase(), 0, 0)
    ctx.restore()
  })
  return c
}

export default function PaletWarna() {
  const t = useT()
  const lang = useLang()
  const [img, setImg] = useState<DecodedImage | null>(null)
  const [pixels, setPixels] = useState<Uint8ClampedArray | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [count, setCount] = useState(6)
  const [seed, setSeed] = useState(1)
  const [items, setItems] = useState<Item[]>([])
  const [sort, setSort] = useState<Sort>('share')
  const [code, setCode] = useState<'css' | 'tailwind' | 'json'>('css')
  const worker = useRef<Worker | null>(null)
  const jobId = useRef(0)
  const itemsRef = useRef(items)
  itemsRef.current = items
  const imgRef = useRef(img)
  imgRef.current = img

  useEffect(
    () => () => {
      worker.current?.terminate()
      imgRef.current?.close()
    },
    [],
  )

  async function open(files: File[]) {
    setError(null)
    setBusy(true)
    try {
      const next = await decodeImage(files[0])
      img?.close()
      const s = Math.min(1, SAMPLE / Math.max(next.width, next.height))
      const small = newCanvas(next.width * s, next.height * s)
      const ctx = small.getContext('2d')!
      ctx.drawImage(next.source, 0, 0, small.width, small.height)
      setImg(next)
      setItems([])
      setPixels(ctx.getImageData(0, 0, small.width, small.height).data)
    } catch (e) {
      if (e instanceof UnreadableImageError) setError(t('File ini bukan gambar yang bisa dibaca (JPG, PNG, WebP).', 'This is not a readable image (JPG, PNG, WebP).'))
      else throw e
    } finally {
      setBusy(false)
    }
  }

  // Re-run whenever the picture, the count or the seed changes; locked colours stay.
  useEffect(() => {
    if (!pixels) return
    worker.current ??= new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
    const id = ++jobId.current
    const locked = itemsRef.current.filter((i) => i.locked).slice(0, count)
    const job: PaletteJob = { id, data: pixels, k: count, seed, fixed: locked.map((l) => l.rgb) }
    worker.current.onmessage = (e: MessageEvent<{ id: number; swatches: Swatch[] }>) => {
      if (e.data.id !== jobId.current) return
      setItems(e.data.swatches.map((s, i) => ({ ...s, locked: i < locked.length })))
    }
    worker.current.postMessage(job)
  }, [pixels, count, seed])

  const shown = useMemo(() => {
    const list = [...items]
    if (sort === 'light') list.sort((a, b) => toOklch(b.rgb).l - toOklch(a.rgb).l)
    else if (sort === 'hue') list.sort((a, b) => toOklch(a.rgb).h - toOklch(b.rgb).h)
    else list.sort((a, b) => b.share - a.share)
    return list
  }, [items, sort])
  const colors = shown.map((i) => i.rgb)

  function toggleLock(item: Item) {
    setItems((all) => all.map((i) => (i === item ? { ...i, locked: !i.locked } : i)))
  }

  const codeText = code === 'css' ? toCss(colors) : code === 'tailwind' ? toTailwind(colors) : toJson(colors)

  async function saveCard() {
    if (!img) return
    downloadBlob(await canvasBlob(drawCard(img, colors), 'image/png'), 'palet-warna.png')
  }

  return (
    <div className="space-y-6">
      <FileDrop
        accept="image/*"
        label={img ? t('Ganti foto', 'Change photo') : t('Tarik satu foto ke sini', 'Drop one photo here')}
        busyLabel={busy ? t('Membuka foto…', 'Opening photo…') : undefined}
        onFiles={(f) => void open(f)}
      />
      {error && <ErrorNote message={error} />}

      {img && items.length > 0 && (
        <>
          <div className="flex flex-wrap items-end gap-4">
            <Segmented
              label={t('Jumlah warna', 'Colors')}
              value={count}
              options={[5, 6, 7, 8].map((n) => ({ value: n, label: String(n) }))}
              onChange={setCount}
            />
            <Segmented
              label={t('Urutkan', 'Sort')}
              value={sort}
              options={[
                { value: 'share', label: t('Terbanyak', 'Most used') },
                { value: 'light', label: t('Terang → gelap', 'Light → dark') },
                { value: 'hue', label: t('Rona', 'Hue') },
              ]}
              onChange={setSort}
            />
            <Button variant="outline" onClick={() => setSeed((s) => s + 1)}>
              <Shuffle />
              {t('Acak yang tidak dikunci', 'Reshuffle unlocked')}
            </Button>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((it, i) => {
              const hex = toHex(it.rgb).toUpperCase()
              return (
                <li key={`${hex}-${i}`} className="overflow-hidden rounded-2xl border bg-card">
                  <div className="flex h-24 items-start justify-between p-2" style={{ background: hex, color: inkOn(it.rgb) }}>
                    <span className="font-mono text-xs opacity-80">{Math.round(it.share * 100)}%</span>
                    <button
                      type="button"
                      onClick={() => toggleLock(it)}
                      aria-pressed={it.locked}
                      aria-label={it.locked ? t('Buka kunci', 'Unlock') : t('Kunci warna', 'Lock color')}
                      className="rounded-md p-1 hover:bg-black/10"
                    >
                      {it.locked ? <Lock className="size-4" /> : <LockOpen className="size-4 opacity-70" />}
                    </button>
                  </div>
                  <dl className="space-y-1 p-3 font-mono text-xs">
                    {[hex, rgbText(it.rgb), oklchText(it.rgb)].map((v) => (
                      <div key={v} className="flex items-center justify-between gap-2">
                        <dd className="truncate">{v}</dd>
                        <CopyButton text={v} />
                      </div>
                    ))}
                  </dl>
                </li>
              )
            })}
          </ul>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-3 rounded-2xl border bg-card p-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <Segmented
                  label={t('Kode', 'Code')}
                  value={code}
                  options={[
                    { value: 'css', label: 'CSS' },
                    { value: 'tailwind', label: 'Tailwind' },
                    { value: 'json', label: 'JSON' },
                  ]}
                  onChange={setCode}
                />
                <CopyButton text={codeText} variant="outline" label={t('Salin kode', 'Copy code')} />
              </div>
              <pre className="max-h-72 overflow-auto rounded-lg bg-muted/60 p-3 font-mono text-xs">{codeText}</pre>
            </div>
            <div className="h-fit space-y-3 rounded-2xl border bg-card p-4">
              <Button className="w-full" onClick={() => void saveCard()}>
                <Download />
                {t('Unduh kartu palet (PNG)', 'Download palette card (PNG)')}
              </Button>
              <Button variant="outline" className="w-full" onClick={() => downloadBlob(toAse(colors), 'palet-warna.ase')}>
                <Download />
                {t('Unduh ASE (Adobe, Procreate)', 'Download ASE (Adobe, Procreate)')}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => downloadBlob(new Blob([toJson(colors)], { type: 'application/json' }), 'palet-warna.json')}
              >
                <Download />
                {t('Unduh JSON', 'Download JSON')}
              </Button>
              <p className="text-xs text-muted-foreground">
                {t('Ubah satu warna jadi skala lengkap di ', 'Turn one color into a full scale in ')}
                <a className="text-brand-2 hover:underline" href={pageUrl('color-picker', lang)}>
                  Color Picker
                </a>
                {t(', atau cek keterbacaan teks di ', ', or check text readability in ')}
                <a className="text-brand-2 hover:underline" href={pageUrl('kontras-warna', lang)}>
                  {t('Cek Kontras', 'Contrast Checker')}
                </a>
                .
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
