import { useEffect, useRef, useState } from 'react'
import { Download, Loader2, Plus, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { tr, useT } from '@/lib/i18n'
import { decodeImage, formatBytes, newCanvas } from '@/lib/image'
import { drawSticker, encodeSticker, MAX_BYTES, trayIcon, type StickerOptions } from './sticker'

interface Item {
  id: number
  name: string
  /** The photo, shrunk to at most WORK px. */
  photo: HTMLCanvasElement
  /** The photo with the background removed, once the model has run. */
  cutout?: HTMLCanvasElement
  failed?: boolean
  top: string
  bottom: string
}

const WORK = 1024
const ACCEPT = 'image/*,.heic,.heif'
let nextId = 0

async function loadPhoto(file: File) {
  const img = await decodeImage(file)
  try {
    const k = Math.min(1, WORK / Math.max(img.width, img.height))
    const c = newCanvas(Math.round(img.width * k), Math.round(img.height * k))
    c.getContext('2d')!.drawImage(img.source, 0, 0, c.width, c.height)
    return c
  } finally {
    img.close()
  }
}

async function cutOut(photo: HTMLCanvasElement) {
  const { segment } = await import('../remove-background/segment')
  const { refine } = await import('../remove-background/mask')
  const { width: W, height: H } = photo
  const ctx = photo.getContext('2d', { willReadFrequently: true })!
  const rgba = ctx.getImageData(0, 0, W, H).data
  const mask = refine(await segment(rgba, W, H), W, H, 1, 1)
  const out = newCanvas(W, H)
  const d = new ImageData(new Uint8ClampedArray(rgba), W, H)
  for (let i = 0; i < mask.length; i++) d.data[i * 4 + 3] = (mask[i] * d.data[i * 4 + 3]) / 255
  out.getContext('2d')!.putImageData(d, 0, 0)
  return out
}

export default function StikerWa() {
  const t = useT()
  const [items, setItems] = useState<Item[]>([])
  const [removeBg, setRemoveBg] = useState(true)
  const [outline, setOutline] = useState(10)
  const [shadow, setShadow] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const addRef = useRef<HTMLInputElement>(null)

  // Remove backgrounds one photo at a time (the model is heavy).
  useEffect(() => {
    if (!removeBg) return
    const next = items.find((i) => !i.cutout && !i.failed)
    if (!next) return
    let cancelled = false
    cutOut(next.photo)
      .then((cutout) => !cancelled && setItems((prev) => prev.map((i) => (i.id === next.id ? { ...i, cutout } : i))))
      .catch(() => !cancelled && setItems((prev) => prev.map((i) => (i.id === next.id ? { ...i, failed: true } : i))))
    return () => {
      cancelled = true
    }
  }, [items, removeBg])

  async function add(files: File[]) {
    setError('')
    const added: Item[] = []
    for (const f of files.filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name))) {
      try {
        added.push({ id: nextId++, name: f.name.replace(/\.[^.]+$/, ''), photo: await loadPhoto(f), top: '', bottom: '' })
      } catch {
        setError(tr(`“${f.name}” tidak bisa dibaca.`, `“${f.name}” could not be read.`))
      }
    }
    setItems((prev) => [...prev, ...added])
  }

  const opts = (i: Item): StickerOptions => ({ outline, shadow, top: i.top, bottom: i.bottom })
  const sourceOf = (i: Item) => (removeBg ? i.cutout : i.photo)
  const ready = items.filter((i) => sourceOf(i))
  const pending = removeBg && items.some((i) => !i.cutout && !i.failed)

  async function download() {
    setBusy(true)
    setError('')
    try {
      const files: { name: string; blob: Blob }[] = []
      for (const [n, i] of ready.entries()) files.push({ name: `${String(n + 1).padStart(2, '0')}-${i.name}.webp`, blob: await encodeSticker(drawSticker(sourceOf(i)!, opts(i))) })
      if (files.length === 1) return downloadBlob(files[0].blob, files[0].name)
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      for (const f of files) zip.file(f.name, f.blob)
      zip.file('tray.png', await trayIcon(drawSticker(sourceOf(ready[0])!, opts(ready[0]))))
      downloadBlob(await zip.generateAsync({ type: 'blob' }), tr('stiker-wa.zip', 'whatsapp-stickers.zip'))
    } catch (e) {
      setError(
        e instanceof Error && e.message === 'webp'
          ? t('Browser ini tidak bisa membuat WebP (Safari lama). Coba Chrome atau Firefox.', 'This browser cannot make WebP files (older Safari). Try Chrome or Firefox.')
          : t('Stiker gagal dibuat. Coba lagi.', 'The stickers could not be made. Try again.'),
      )
    } finally {
      setBusy(false)
    }
  }

  if (!items.length)
    return (
      <div className="space-y-6">
        <FileDrop accept={ACCEPT} multiple label={t('Tarik foto ke sini', 'Drop photos here')} onFiles={(f) => void add(f)} />
        {error && <ErrorNote message={error} />}
        <p className="text-center text-xs text-muted-foreground">
          {t(
            'Foto jadi stiker WhatsApp 512×512 WebP di bawah 100 KB. Latar dihapus di perangkatmu, tanpa upload.',
            'Photos become 512×512 WhatsApp stickers (WebP, under 100 KB). The background is removed on your device, nothing is uploaded.',
          )}
        </p>
      </div>
    )

  return (
    <div className="space-y-6">
      {error && <ErrorNote message={error} />}

      <div className="flex flex-wrap items-end gap-x-8 gap-y-4 rounded-2xl border bg-card p-4">
        <Segmented
          label={t('Latar', 'Background')}
          value={removeBg ? 'remove' : 'keep'}
          onChange={(v) => setRemoveBg(v === 'remove')}
          options={[
            { value: 'remove', label: t('Hapus', 'Remove') },
            { value: 'keep', label: t('Biarkan', 'Keep') },
          ]}
        />
        <Segmented
          label={t('Garis tepi putih', 'White outline')}
          value={outline}
          onChange={setOutline}
          options={[
            { value: 0, label: t('Tanpa', 'None') },
            { value: 6, label: t('Tipis', 'Thin') },
            { value: 10, label: t('Sedang', 'Medium') },
            { value: 16, label: t('Tebal', 'Thick') },
          ]}
        />
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" checked={shadow} onChange={(e) => setShadow(e.target.checked)} className="accent-[var(--brand-2)]" />
          {t('Bayangan', 'Shadow')}
        </label>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i) => (
          <li key={i.id} className="space-y-2 rounded-2xl border bg-card p-3">
            <div className="relative">
              <StickerPreview source={sourceOf(i)} opts={opts(i)} />
              {!sourceOf(i) && !i.failed && (
                <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <Loader2 className="size-4 animate-spin" /> {t('Menghapus latar…', 'Removing background…')}
                  </span>
                </div>
              )}
              {removeBg && i.failed && <p className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-destructive">{t('Latar gagal dihapus.', 'Background removal failed.')}</p>}
              <button
                type="button"
                aria-label={t('Hapus', 'Remove')}
                onClick={() => setItems((prev) => prev.filter((x) => x.id !== i.id))}
                className="absolute right-1 top-1 grid size-8 place-items-center rounded-lg bg-background/80 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            {(['top', 'bottom'] as const).map((k) => (
              <input
                key={k}
                value={i[k]}
                maxLength={30}
                onChange={(e) => setItems((prev) => prev.map((x) => (x.id === i.id ? { ...x, [k]: e.target.value } : x)))}
                placeholder={k === 'top' ? t('Teks atas (opsional)', 'Top text (optional)') : t('Teks bawah (opsional)', 'Bottom text (optional)')}
                className="w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            ))}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border bg-card p-4">
        <Button onClick={() => void download()} disabled={busy || pending || !ready.length}>
          {busy || pending ? <Loader2 className="animate-spin" /> : <Download />}
          {ready.length > 1 ? t(`Unduh ${ready.length} stiker (ZIP)`, `Download ${ready.length} stickers (ZIP)`) : t('Unduh stiker', 'Download sticker')}
        </Button>
        <Button variant="outline" onClick={() => addRef.current?.click()}>
          <Plus />
          {t('Tambah foto', 'Add photos')}
        </Button>
        <Button variant="ghost" onClick={() => setItems([])}>
          <Trash2 />
          {t('Hapus semua', 'Remove all')}
        </Button>
        <input
          ref={addRef}
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          onChange={(e) => {
            void add(Array.from(e.target.files ?? []))
            e.target.value = ''
          }}
        />
      </div>

      <div className="space-y-2 rounded-2xl border p-4 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">{t('Cara memasukkan ke WhatsApp', 'Getting them into WhatsApp')}</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            {t(
              'WhatsApp Web atau Desktop: buka chat → ikon stiker → Buat → pilih file .webp. Stiker langsung terkirim dan bisa difavoritkan.',
              'WhatsApp Web or Desktop: open a chat → sticker icon → Create → pick the .webp file. It is sent right away and can be starred.',
            )}
          </li>
          <li>
            {t(
              'HP: WhatsApp tidak bisa membuka file stiker langsung. Pakai aplikasi pembuat paket stiker yang bisa impor WebP (satu paket minimal 3 stiker; tray.png di ZIP bisa jadi ikonnya).',
              'Phone: WhatsApp cannot open sticker files directly. Use a sticker-pack maker app that imports WebP (a pack needs at least 3 stickers; tray.png in the ZIP can be its icon).',
            )}
          </li>
        </ul>
        <p className="text-xs">{t(`Setiap stiker dikecilkan sampai di bawah ${formatBytes(MAX_BYTES)}.`, `Each sticker is squeezed under ${formatBytes(MAX_BYTES)}.`)}</p>
      </div>
    </div>
  )
}

function StickerPreview({ source, opts }: { source?: HTMLCanvasElement; opts: StickerOptions }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { outline, shadow, top, bottom } = opts
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ctx = el.getContext('2d')!
    ctx.clearRect(0, 0, el.width, el.height)
    if (!source) return
    const timer = setTimeout(() => ctx.drawImage(drawSticker(source, { outline, shadow, top, bottom }), 0, 0), 80)
    return () => clearTimeout(timer)
  }, [source, outline, shadow, top, bottom])
  return (
    <canvas
      ref={ref}
      width={512}
      height={512}
      className="aspect-square h-auto w-full rounded-xl border"
      style={{ backgroundImage: 'repeating-conic-gradient(#8882 0 25%, transparent 0 50%)', backgroundSize: '24px 24px' }}
    />
  )
}
