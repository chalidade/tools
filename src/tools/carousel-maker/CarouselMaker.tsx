import { useEffect, useMemo, useRef, useState } from 'react'
import { FileArchive, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { canvasBlob, decodeImage, newCanvas, type DecodedImage } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { autoSplit, drawSlide, fromBlocks, SIZES, type Brand, type Ratio, type Slide, type TemplateId } from './slides'

const SAMPLE_ID = `5 Kebiasaan Kecil yang Bikin Produktif

Mulai dari yang paling sulit
Kerjakan tugas terberat di pagi hari, saat energi masih penuh.

Batasi notifikasi
- Matikan notifikasi yang tidak penting
- Cek pesan di jam tertentu saja

Pakai blok waktu
Bagi hari jadi blok 50 menit fokus dan 10 menit istirahat.

Simpan ini dan coba minggu ini!`
const SAMPLE_EN = `5 Small Habits That Make You Productive

Start with the hardest task
Do your toughest work in the morning, while your energy is high.

Limit notifications
- Turn off the ones that don't matter
- Check messages at set times only

Use time blocks
Split your day into 50-minute focus blocks and 10-minute breaks.

Save this and try it this week!`

function Thumb({ slide, i, total, template, ratio, brand }: { slide: Slide; i: number; total: number; template: TemplateId; ratio: Ratio; brand: Brand }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [W, H] = SIZES[ratio]
  useEffect(() => {
    const c = ref.current
    if (!c) return
    c.width = W
    c.height = H
    drawSlide(c.getContext('2d')!, W, H, slide, i, total, template, brand)
  }, [slide, i, total, template, W, H, brand])
  return <canvas ref={ref} className="h-auto w-64 shrink-0 snap-start rounded-lg border shadow sm:w-72" aria-label={`Slide ${i + 1}`} />
}

export default function CarouselMaker() {
  const t = useT()
  const [text, setText] = useState(() => t(SAMPLE_ID, SAMPLE_EN))
  const [mode, setMode] = useState<'blocks' | 'auto'>('blocks')
  const [template, setTemplate] = useState<TemplateId>('minimal')
  const [ratio, setRatio] = useState<Ratio>('4:5')
  const [color, setColor] = useState('#c8f560')
  const [name, setName] = useState('')
  const [handle, setHandle] = useState('')
  const [avatar, setAvatar] = useState<DecodedImage | null>(null)
  const [numbers, setNumbers] = useState(true)
  const [swipe, setSwipe] = useState(() => t('Geser', 'Swipe'))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const slides = useMemo(() => (mode === 'blocks' ? fromBlocks(text) : autoSplit(text)), [text, mode])
  const brand = useMemo<Brand>(() => ({ color, name, handle, avatar: avatar?.source ?? null, numbers, swipe }), [color, name, handle, avatar, numbers, swipe])

  async function pickAvatar(f: File | undefined) {
    if (!f) return
    try {
      const img = await decodeImage(f)
      avatar?.close()
      setAvatar(img)
    } catch {
      setError(t('Foto profil tidak bisa dibaca.', 'The profile photo could not be read.'))
    }
  }

  async function renderAll() {
    const [W, H] = SIZES[ratio]
    const out: Blob[] = []
    for (let i = 0; i < slides.length; i++) {
      const c = newCanvas(W, H)
      drawSlide(c.getContext('2d')!, W, H, slides[i], i, slides.length, template, brand)
      out.push(await canvasBlob(c, 'image/png'))
    }
    return out
  }

  async function saveZip() {
    setBusy(true)
    try {
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      ;(await renderAll()).forEach((b, i) => zip.file(`slide-${String(i + 1).padStart(2, '0')}.png`, b, { binary: true }))
      downloadBlob(await zip.generateAsync({ type: 'blob', compression: 'STORE' }), 'carousel.zip')
    } finally {
      setBusy(false)
    }
  }

  async function savePdf() {
    setBusy(true)
    try {
      const { PDFDocument } = await import('pdf-lib')
      const doc = await PDFDocument.create()
      const [W, H] = SIZES[ratio]
      for (const b of await renderAll()) {
        const png = await doc.embedPng(new Uint8Array(await b.arrayBuffer()))
        doc.addPage([W, H]).drawImage(png, { x: 0, y: 0, width: W, height: H })
      }
      downloadBlob(new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' }), 'carousel.pdf')
    } finally {
      setBusy(false)
    }
  }

  const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm'
  return (
    <div className="space-y-6">
      <div className="flex snap-x gap-3 overflow-x-auto rounded-2xl border bg-muted/40 p-3">
        {slides.map((s, i) => (
          <Thumb key={i} slide={s} i={i} total={slides.length} template={template} ratio={ratio} brand={brand} />
        ))}
        {!slides.length && <p className="p-6 text-sm text-muted-foreground">{t('Tulis teks di bawah.', 'Write your text below.')}</p>}
      </div>
      {error && <ErrorNote message={error} />}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-3">
          <Segmented
            label={t('Cara memecah teks', 'How to split the text')}
            value={mode}
            options={[
              { value: 'blocks', label: t('Baris kosong = slide baru', 'Blank line = new slide') },
              { value: 'auto', label: t('Otomatis per kalimat', 'Automatic by sentence') },
            ]}
            onChange={setMode}
          />
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={16} className="w-full rounded-xl border bg-background p-3 font-mono text-sm" aria-label={t('Teks carousel', 'Carousel text')} />
          <p className="text-xs text-muted-foreground">
            {mode === 'blocks'
              ? t('Baris pertama tiap blok jadi judul slide; baris berikutnya isi (awali dengan - untuk poin). Blok pertama yang hanya satu baris jadi sampul.', 'The first line of each block is the slide title; the next lines are the body (start with - for bullets). A one-line first block becomes the cover.')
              : t('Baris pertama jadi sampul; sisanya dipotong per kalimat, ±200 karakter per slide.', 'The first line is the cover; the rest is cut at sentence ends, about 200 characters per slide.')}
          </p>
        </div>
        <div className="h-fit space-y-4 rounded-2xl border bg-card p-4">
          <Segmented
            label={t('Templat', 'Template')}
            value={template}
            options={[
              { value: 'minimal', label: 'Minimal' },
              { value: 'bold', label: 'Bold' },
              { value: 'dark', label: t('Gelap', 'Dark') },
              { value: 'card', label: t('Kartu', 'Card') },
            ]}
            onChange={setTemplate}
          />
          <Segmented label={t('Rasio', 'Ratio')} value={ratio} options={[{ value: '4:5', label: '4:5' }, { value: '1:1', label: '1:1' }]} onChange={setRatio} />
          <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            {t('Warna merek', 'Brand color')}
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-8 w-12 rounded border bg-transparent" />
          </label>
          <input className={field} placeholder={t('Nama (opsional)', 'Name (optional)')} value={name} onChange={(e) => setName(e.target.value)} />
          <input className={field} placeholder="@akun" value={handle} onChange={(e) => setHandle(e.target.value)} />
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Foto profil (opsional)', 'Profile photo (optional)')}
            <input type="file" accept="image/*" onChange={(e) => void pickAvatar(e.target.files?.[0])} className="block w-full text-xs" />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={numbers} onChange={(e) => setNumbers(e.target.checked)} />
            {t('Nomor slide', 'Slide numbers')}
          </label>
          <input className={field} placeholder={t('Penanda geser (kosong = tanpa)', 'Swipe hint (empty = none)')} value={swipe} onChange={(e) => setSwipe(e.target.value)} />
          <Button className="w-full" disabled={busy || !slides.length} onClick={() => void saveZip()}>
            <FileArchive />
            {t(`Unduh ${slides.length} slide PNG (ZIP)`, `Download ${slides.length} PNG slides (ZIP)`)}
          </Button>
          <Button variant="outline" className="w-full" disabled={busy || !slides.length} onClick={() => void savePdf()}>
            <FileText />
            {t('Unduh PDF (LinkedIn)', 'Download PDF (LinkedIn)')}
          </Button>
        </div>
      </div>
    </div>
  )
}
