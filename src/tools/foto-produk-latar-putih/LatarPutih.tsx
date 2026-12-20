import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Field, Note, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { canvasBlob, newCanvas } from '@/lib/image'
import { useT } from '@/lib/i18n'
import { cutOut, photoCanvas } from '../remove-background/cutout'

// Marketplace product photos in bulk: cut the product out (U²-Net-P on this
// device), centre it on a white square with even padding and an optional
// soft floor shadow, and save each as JPG or all as one ZIP.

interface Done {
  name: string
  blob: Blob
  url: string
}

function trim(c: HTMLCanvasElement) {
  const { width: W, height: H } = c
  const d = c.getContext('2d')!.getImageData(0, 0, W, H).data
  let x0 = W, y0 = H, x1 = -1, y1 = -1
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (d[(y * W + x) * 4 + 3] > 24) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
  return x1 < 0 ? { x: 0, y: 0, w: W, h: H } : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }
}

export default function LatarPutih() {
  const t = useT()
  const [size, setSize] = useState('1200')
  const [pad, setPad] = useState('10')
  const [shadow, setShadow] = useState<'none' | 'soft'>('soft')
  const [bg, setBg] = useState('#ffffff')
  const [busy, setBusy] = useState('')
  const [done, setDone] = useState<Done[]>([])
  const [error, setError] = useState('')

  const run = async (files: File[]) => {
    setError('')
    setDone((d) => (d.forEach((x) => URL.revokeObjectURL(x.url)), []))
    const out: Done[] = []
    for (const [i, f] of files.entries()) {
      setBusy(t(`Memproses ${i + 1} dari ${files.length}…`, `Processing ${i + 1} of ${files.length}…`))
      try {
        const photo = await photoCanvas(f, 1600)
        const cut = await cutOut(photo)
        const box = trim(cut)
        const S = Math.max(300, Math.min(3000, Math.round(num(size) || 1200)))
        const inner = S * (1 - (2 * Math.min(40, num(pad))) / 100)
        const k = Math.min(inner / box.w, inner / box.h)
        const w = box.w * k
        const h = box.h * k
        const c = newCanvas(S, S)
        const x = c.getContext('2d')!
        x.fillStyle = bg
        x.fillRect(0, 0, S, S)
        const left = (S - w) / 2
        const topY = (S - h) / 2
        if (shadow === 'soft') {
          const g = x.createRadialGradient(S / 2, topY + h, 0, S / 2, topY + h, w * 0.55)
          g.addColorStop(0, 'rgba(0,0,0,0.22)')
          g.addColorStop(1, 'rgba(0,0,0,0)')
          x.save()
          x.translate(S / 2, topY + h)
          x.scale(1, 0.12)
          x.translate(-S / 2, -(topY + h))
          x.fillStyle = g
          x.fillRect(0, 0, S, S * 2)
          x.restore()
        }
        x.drawImage(cut, box.x, box.y, box.w, box.h, left, topY, w, h)
        const blob = await canvasBlob(c, 'image/jpeg', 0.92)
        out.push({ name: f.name.replace(/\.[^.]+$/, '') + '-putih.jpg', blob, url: URL.createObjectURL(blob) })
        setDone([...out])
      } catch {
        setError(t(`${f.name} gagal diproses.`, `${f.name} could not be processed.`))
      }
    }
    setBusy('')
  }

  const zip = async () => {
    const { default: JSZip } = await import('jszip')
    const z = new JSZip()
    done.forEach((d) => z.file(d.name, d.blob))
    downloadBlob(await z.generateAsync({ type: 'blob' }), 'foto-produk-putih.zip')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <Field label={t('Ukuran sisi (px)', 'Side (px)')} value={size} onChange={setSize} className="w-32" />
        <Field label={t('Jarak tepi (%)', 'Padding (%)')} value={pad} onChange={setPad} className="w-32" />
        <Segmented label={t('Bayangan', 'Shadow')} value={shadow} onChange={setShadow} options={[{ value: 'soft', label: t('Lembut', 'Soft') }, { value: 'none', label: t('Tanpa', 'None') }]} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Warna latar', 'Background')}<input type="color" className="block h-10 w-14 rounded-lg border" value={bg} onChange={(e) => setBg(e.target.value)} /></label>
      </div>
      <FileDrop accept="image/*" multiple label={t('Pilih foto produk (bisa banyak)', 'Choose product photos (several at once)')} onFiles={run} />
      {busy && <p className="inline-flex items-center gap-2 text-sm"><Loader2 className="size-4 animate-spin" />{busy}</p>}
      {error && <ErrorNote message={error} />}
      {done.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {done.map((d) => (
              <button key={d.url} type="button" onClick={() => downloadBlob(d.blob, d.name)} className="group overflow-hidden rounded-xl border text-left">
                <img src={d.url} alt={d.name} className="aspect-square w-full object-cover" />
                <span className="block truncate p-2 text-xs text-muted-foreground group-hover:text-foreground">{d.name}</span>
              </button>
            ))}
          </div>
          {done.length > 1 && <button type="button" onClick={zip} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Download className="size-4" />{t(`Simpan semua (${done.length}) sebagai ZIP`, `Save all (${done.length}) as ZIP`)}</button>}
        </>
      )}
      <Note>{t('Latar dihapus oleh model AI kecil yang berjalan di perangkat ini; foto tidak diunggah. Hasil terbaik untuk produk dengan tepi jelas dan latar yang kontras. Ketuk gambar untuk menyimpan satu per satu.', 'The background is removed by a small AI model running on this device; photos are not uploaded. Works best for products with clear edges on a contrasting background. Tap an image to save it.')}</Note>
    </div>
  )
}
