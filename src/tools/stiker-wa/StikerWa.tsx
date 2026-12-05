import { useEffect, useRef, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob, withExtension } from '@/lib/download'
import { formatBytes, decodeImage, newCanvas } from '@/lib/image'
import { useT } from '@/lib/i18n'
import { compose, refine } from '../remove-background/mask'
import { segment } from '../remove-background/segment'
import { composeSticker, encodeWebp, trayIcon, LIMIT, SIZE, type StickerOpts } from './sticker'

interface Item {
  file: File
  /** Photo with its background removed (or whole photo), as drawn before outline/text. */
  cut?: HTMLCanvasElement
  /** Whether the cut-out was made with the background removed. */
  removed?: boolean
  url?: string
  blob?: Blob
  error?: string
}

const CUT_SIDE = 480
const checker = {
  backgroundImage: 'conic-gradient(#ccc 25%, #fff 0 50%, #ccc 0 75%, #fff 0)',
  backgroundSize: '16px 16px',
}

async function cutOut(file: File, removeBg: boolean) {
  const img = await decodeImage(file)
  try {
    const k = Math.min(1, CUT_SIDE / Math.max(img.width, img.height))
    const W = Math.max(1, Math.round(img.width * k))
    const H = Math.max(1, Math.round(img.height * k))
    const c = newCanvas(W, H)
    const ctx = c.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(img.source, 0, 0, W, H)
    if (!removeBg) return c
    const data = ctx.getImageData(0, 0, W, H)
    const keep = await segment(data.data, W, H)
    const alpha = refine(keep, W, H, 1, 1)
    ctx.putImageData(new ImageData(compose(data.data, alpha, 'result'), W, H), 0, 0)
    return c
  } finally {
    img.close()
  }
}

export default function StikerWa() {
  const t = useT()
  const [items, setItems] = useState<Item[]>([])
  const [removeBg, setRemoveBg] = useState(true)
  const [outline, setOutline] = useState(10)
  const [shadow, setShadow] = useState(true)
  const [top, setTop] = useState('')
  const [bottom, setBottom] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [noWebp, setNoWebp] = useState(false)
  const cache = useRef(new Map<File, HTMLCanvasElement>())
  const cacheMode = useRef(removeBg)
  const urls = useRef<string[]>([])
  const run = useRef(0)

  useEffect(() => () => urls.current.forEach(URL.revokeObjectURL), [])

  const opts: StickerOpts = { outline, shadow, top, bottom }
  const key = JSON.stringify([opts, removeBg, items.map((i) => i.file.name + i.file.size)])

  // Rebuild every sticker a moment after any option changes; the AI cut-out is cached per photo.
  useEffect(() => {
    if (!items.length) return
    const id = ++run.current
    const timer = setTimeout(async () => {
      setBusy(true)
      setError(null)
      if (cacheMode.current !== removeBg) {
        cache.current.clear()
        cacheMode.current = removeBg
      }
      try {
        for (let i = 0; i < items.length; i++) {
          const f = items[i].file
          let cut = cache.current.get(f)
          try {
            if (!cut) {
              cut = await cutOut(f, removeBg)
              cache.current.set(f, cut)
            }
            const enc = await encodeWebp(composeSticker(cut, opts))
            if (run.current !== id) return
            if (!enc) {
              setNoWebp(true)
              return
            }
            const url = URL.createObjectURL(enc.blob)
            urls.current.push(url)
            setItems((cur) => cur.map((it, k) => (k === i && it.file === f ? { ...it, url, blob: enc.blob, error: undefined } : it)))
          } catch {
            if (run.current !== id) return
            setItems((cur) => cur.map((it, k) => (k === i ? { ...it, error: t('Gagal diproses', 'Failed') } : it)))
            if (removeBg) setError(t('Model AI tidak bisa dijalankan di perangkat ini. Matikan “Hapus latar” untuk memakai foto utuh.', "The AI model can't run on this device. Turn off “Remove background” to use the whole photo."))
          }
        }
      } finally {
        if (run.current === id) setBusy(false)
      }
    }, 350)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  function pick(files: File[]) {
    cache.current.clear()
    setNoWebp(false)
    setItems(files.map((file) => ({ file })))
  }

  async function download() {
    const ready = items.filter((i) => i.blob)
    if (!ready.length) return
    if (ready.length === 1) return downloadBlob(ready[0].blob!, withExtension(ready[0].file.name, 'webp'))
    const { default: JSZip } = await import('jszip')
    const zip = new JSZip()
    const used = new Set<string>()
    ready.forEach((it, n) => {
      let name = withExtension(it.file.name, 'webp')
      if (used.has(name)) name = `${n + 1}-${name}`
      used.add(name)
      zip.file(name, it.blob!)
    })
    // The 96×96 tray icon sticker-pack apps ask for, from the first sticker.
    const first = await createImageBitmap(ready[0].blob!)
    const c = newCanvas(SIZE, SIZE)
    c.getContext('2d')!.drawImage(first, 0, 0)
    first.close()
    zip.file('tray.png', await trayIcon(c))
    downloadBlob(await zip.generateAsync({ type: 'blob', compression: 'STORE' }), 'stiker-whatsapp.zip')
  }

  return (
    <div className="space-y-6">
      {!items.length ? (
        <FileDrop accept="image/*" multiple label={t('Tarik foto ke sini', 'Drop photos here')} onFiles={pick} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm">
              <span className="text-xs font-medium text-muted-foreground">{t('Teks atas', 'Top text')}</span>
              <input value={top} onChange={(e) => setTop(e.target.value)} maxLength={30} className="w-full rounded-lg border bg-background px-3 py-2 text-base" />
            </label>
            <label className="space-y-2 text-sm">
              <span className="text-xs font-medium text-muted-foreground">{t('Teks bawah', 'Bottom text')}</span>
              <input value={bottom} onChange={(e) => setBottom(e.target.value)} maxLength={30} className="w-full rounded-lg border bg-background px-3 py-2 text-base" />
            </label>
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <Segmented label={t('Latar', 'Background')} value={removeBg ? 'hapus' : 'tetap'} onChange={(v) => setRemoveBg(v === 'hapus')} options={[{ value: 'hapus', label: t('Hapus (AI)', 'Remove (AI)') }, { value: 'tetap', label: t('Biarkan', 'Keep') }]} />
            <Segmented label={t('Garis tepi putih', 'White outline')} value={outline} onChange={setOutline} options={[{ value: 0, label: t('Tidak', 'None') }, { value: 6, label: t('Tipis', 'Thin') }, { value: 10, label: t('Sedang', 'Medium') }, { value: 16, label: t('Tebal', 'Thick') }]} />
            <label className="flex items-center gap-2 pb-2 text-sm">
              <input type="checkbox" checked={shadow} onChange={(e) => setShadow(e.target.checked)} />
              {t('Bayangan', 'Shadow')}
            </label>
          </div>
          {error && <ErrorNote message={error} />}
          {noWebp && <ErrorNote message={t('Browser ini tidak bisa menyimpan WebP. Coba Chrome, Edge, atau Firefox.', "This browser can't write WebP. Try Chrome, Edge or Firefox.")} />}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {items.map((it, i) => (
              <div key={i} className="space-y-1 rounded-xl border p-2 text-center text-xs">
                <div className="flex aspect-square items-center justify-center rounded-lg" style={checker}>
                  {it.url ? <img src={it.url} alt="" className="size-full object-contain" /> : it.error ? <span>{it.error}</span> : <Loader2 className="animate-spin" />}
                </div>
                {it.blob && <p className={it.blob.size > LIMIT ? 'text-red-600' : 'text-muted-foreground'}>{formatBytes(it.blob.size)} / 100 KB</p>}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={download} disabled={busy || !items.some((i) => i.blob)}>
              {busy ? <Loader2 className="animate-spin" /> : <Download />}
              {items.length > 1 ? t('Unduh semua (ZIP)', 'Download all (ZIP)') : t('Unduh stiker (WebP)', 'Download sticker (WebP)')}
            </Button>
            <Button variant="ghost" onClick={() => { setItems([]); cache.current.clear() }}>{t('Ganti foto', 'Change photos')}</Button>
          </div>
        </>
      )}

      <div className="space-y-1 rounded-xl border p-4 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">{t('Cara memasukkan ke WhatsApp', 'How to get them into WhatsApp')}</p>
        <p>
          {t(
            'WhatsApp tidak bisa mengimpor file stiker langsung. Pakai aplikasi pembuat paket stiker (mis. “Sticker Maker” atau sejenisnya) lalu pilih file WebP dari tool ini. Satu paket butuh minimal 3 stiker dan ikon kecil 96×96 (ada di ZIP sebagai tray.png). Stiker di sini 512×512 dan di bawah 100 KB, sesuai syarat stiker statis WhatsApp.',
            'WhatsApp cannot import sticker files directly. Use a sticker-pack maker app (such as “Sticker Maker” or similar) and pick the WebP files from this tool. A pack needs at least 3 stickers and a small 96×96 icon (included in the ZIP as tray.png). Stickers here are 512×512 and under 100 KB, as WhatsApp requires for static stickers.',
          )}
        </p>
      </div>
    </div>
  )
}
