import { useEffect, useRef, useState } from 'react'
import { Download, X } from 'lucide-react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { canvasBlob, decodeImage, type DecodedImage } from '@/lib/image'
import { useT } from '@/lib/i18n'
import { drawMockup, type Placement, type Product } from './draw'

const COLORS = ['#ffffff', '#111111', '#1e3a8a', '#991b1b', '#14532d', '#9ca3af', '#f5e6c8', '#f472b6']

export default function MockupKaos() {
  const t = useT()
  const [product, setProduct] = useState<Product>('kaos')
  const [color, setColor] = useState('#ffffff')
  const [bg, setBg] = useState('#e9e9ea')
  const [design, setDesign] = useState<DecodedImage | null>(null)
  const [pl, setPl] = useState<Placement>({ scale: 0.8, dx: 0, dy: 0 })
  const [error, setError] = useState('')
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (ref.current) drawMockup(ref.current, product, color, bg, design, pl)
  }, [product, color, bg, design, pl])
  useEffect(() => () => design?.close(), [design])

  async function open(files: File[]) {
    const f = files[0]
    if (!f) return
    try {
      setDesign(await decodeImage(f))
      setError('')
    } catch {
      setError(t('Desain tidak bisa dibaca. Pakai PNG (latar transparan paling bagus), JPG, WebP atau SVG.', 'The design could not be read. Use PNG (transparent is best), JPG, WebP or SVG.'))
    }
  }
  const save = async () => {
    if (ref.current) downloadBlob(await canvasBlob(ref.current, 'image/png'), `mockup-${product}.png`)
  }
  const slider = (k: keyof Placement, label: string, min: number, max: number) => (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">{label}<input type="range" min={min} max={max} step={0.01} value={pl[k]} onChange={(e) => setPl({ ...pl, [k]: Number(e.target.value) })} className="w-full accent-[var(--brand-2)]" /></label>
  )

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
      <div className="space-y-4">
        {design ? (
          <div className="flex items-center justify-between rounded-xl border p-3 text-sm"><span>{t('Desain dimuat', 'Design loaded')} ({design.width}×{design.height})</span><button type="button" onClick={() => setDesign(null)} aria-label={t('Hapus desain', 'Remove design')}><X className="size-4" /></button></div>
        ) : (
          <FileDrop accept="image/*" label={t('Tarik file desain ke sini (PNG transparan paling bagus)', 'Drop the design file here (transparent PNG works best)')} onFiles={open} />
        )}
        {error && <ErrorNote message={error} />}
        <Segmented label={t('Produk', 'Product')} value={product} onChange={setProduct} options={[{ value: 'kaos', label: t('Kaos', 'T-shirt') }, { value: 'mug', label: 'Mug' }, { value: 'totebag', label: 'Totebag' }]} />
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{t('Warna produk', 'Product colour')}</p>
          <div className="flex flex-wrap items-center gap-2">
            {COLORS.map((c) => <button key={c} type="button" onClick={() => setColor(c)} aria-label={c} className={`size-8 rounded-full border-2 ${color === c ? 'border-brand-2' : 'border-border'}`} style={{ background: c }} />)}
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label={t('Warna lain', 'Other colour')} className="size-8 cursor-pointer rounded" />
          </div>
        </div>
        {slider('scale', t('Ukuran desain', 'Design size'), 0.2, 1.2)}
        {slider('dx', t('Geser kiri–kanan', 'Move left–right'), -0.6, 0.6)}
        {slider('dy', t('Geser atas–bawah', 'Move up–down'), -0.6, 0.6)}
        <label className="flex items-center gap-2 text-sm">{t('Latar', 'Background')}<input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="size-8 cursor-pointer rounded" /></label>
      </div>
      <div className="space-y-3">
        <canvas ref={ref} className="aspect-square w-full rounded-xl border" />
        <button type="button" onClick={save} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Download className="size-4" />PNG 1200 px</button>
        <Note>{t('Mockup sederhana untuk menunjukkan desain ke pelanggan sebelum sablon/cetak. Pada produk terang, desain dicampur (multiply) agar tampak menyatu dengan bahan. Semua diolah di perangkat ini.', 'A simple mockup to show customers a design before printing. On light products the design is multiplied so it sits in the fabric. Everything runs on this device.')}</Note>
      </div>
    </div>
  )
}
