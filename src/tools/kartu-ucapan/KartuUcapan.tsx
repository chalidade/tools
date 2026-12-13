import { useEffect, useRef, useState } from 'react'
import { Copy, Download, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { canvasBlob, decodeImage, newCanvas, type DecodedImage } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { locale, useLang, useT } from '@/lib/i18n'
import { chatText, drawCard, OCCASIONS, SIZES, type CardOpts, type Occasion, type Ratio } from './card'

const OCC = Object.keys(OCCASIONS) as Occasion[]

function preset(occasion: Occasion, idx: number): CardOpts {
  const p = OCCASIONS[occasion]
  return { occasion, title: p.title[idx], name: '', message: p.message[idx], date: '', time: '', place: '', map: '', c1: p.c1, c2: p.c2, ink: p.ink, accent: p.accent }
}

export default function KartuUcapan() {
  const t = useT()
  const idx = useLang() === 'en' ? 1 : 0
  const [o, setO] = useState<CardOpts>(() => ({ ...preset('ulangtahun', idx), name: t('Nama Kamu', 'Your Name') }))
  const [ratio, setRatio] = useState<Ratio>('story')
  const [photo, setPhoto] = useState<DecodedImage | null>(null)
  const [note, setNote] = useState('')
  const ref = useRef<HTMLCanvasElement>(null)
  const set = (p: Partial<CardOpts>) => setO((x) => ({ ...x, ...p }))
  const [W, H] = SIZES[ratio]
  const pic = photo ? (photo.source as CanvasImageSource & { width: number; height: number }) : null

  useEffect(() => {
    const c = ref.current
    if (!c) return
    c.width = W
    c.height = H
    drawCard(c.getContext('2d')!, W, H, o, pic, locale())
  }, [o, W, H, pic])

  function pickOccasion(v: Occasion) {
    setO((x) => ({ ...preset(v, idx), name: x.name, date: x.date, time: x.time, place: x.place, map: x.map }))
  }

  async function pick(f: File | undefined) {
    if (!f) return
    const img = await decodeImage(f)
    photo?.close()
    setPhoto(img)
  }

  const render = () => {
    const c = newCanvas(W, H)
    drawCard(c.getContext('2d')!, W, H, o, pic, locale())
    return c
  }

  async function savePng() {
    downloadBlob(await canvasBlob(render(), 'image/png'), `kartu-${o.occasion}-${ratio}.png`)
  }

  async function savePdf() {
    const { PDFDocument } = await import('pdf-lib')
    const doc = await PDFDocument.create()
    const png = await doc.embedPng(new Uint8Array(await (await canvasBlob(render(), 'image/png')).arrayBuffer()))
    doc.addPage([W, H]).drawImage(png, { x: 0, y: 0, width: W, height: H })
    downloadBlob(new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' }), `kartu-${o.occasion}.pdf`)
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(chatText(o, locale(), t))
      setNote(t('Teks disalin, tinggal tempel di WhatsApp.', 'Text copied, ready to paste into a chat.'))
    } catch {
      setNote(t('Browser menolak menyalin. Salin teks secara manual dari pratinjau.', 'The browser refused to copy.'))
    }
  }

  const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm'
  const color = (label: string, v: string, on: (v: string) => void) => (
    <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
      {label}
      <input type="color" value={v} onChange={(e) => on(e.target.value)} className="h-8 w-10 rounded border bg-transparent" />
    </label>
  )
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="flex justify-center rounded-2xl border bg-muted/40 p-3">
        <canvas ref={ref} className="max-h-[75vh] w-auto max-w-full rounded-lg shadow" aria-label={t('Pratinjau kartu', 'Card preview')} />
      </div>
      <div className="h-fit space-y-3 rounded-2xl border bg-card p-4">
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Acara', 'Occasion')}
          <select className={field} value={o.occasion} onChange={(e) => pickOccasion(e.target.value as Occasion)}>
            {OCC.map((k) => (
              <option key={k} value={k}>
                {OCCASIONS[k].label[idx]}
              </option>
            ))}
          </select>
        </label>
        <input className={field} placeholder={t('Judul kecil', 'Small title')} value={o.title} onChange={(e) => set({ title: e.target.value })} />
        <input className={field} placeholder={t('Nama (mis. Dina & Raka)', 'Name (e.g. Dina & Raka)')} value={o.name} onChange={(e) => set({ name: e.target.value })} />
        <textarea className={field} rows={3} placeholder={t('Pesan', 'Message')} value={o.message} onChange={(e) => set({ message: e.target.value })} />
        <div className="grid grid-cols-2 gap-2">
          <input className={field} type="date" value={o.date} onChange={(e) => set({ date: e.target.value })} aria-label={t('Tanggal', 'Date')} />
          <input className={field} type="time" value={o.time} onChange={(e) => set({ time: e.target.value })} aria-label={t('Jam', 'Time')} />
        </div>
        <input className={field} placeholder={t('Tempat', 'Place')} value={o.place} onChange={(e) => set({ place: e.target.value })} />
        <input className={field} placeholder={t('Peta: alamat singkat atau link', 'Map: short address or link')} value={o.map} onChange={(e) => set({ map: e.target.value })} />
        <div>
          <input type="file" accept="image/*" onChange={(e) => void pick(e.target.files?.[0])} className="block w-full text-xs" aria-label={t('Foto sendiri', 'Your own photo')} />
          {photo && (
            <button type="button" className="mt-1 text-xs text-muted-foreground underline" onClick={() => { photo.close(); setPhoto(null) }}>
              {t('Hapus foto', 'Remove photo')}
            </button>
          )}
        </div>
        <Segmented<Ratio>
          label={t('Ukuran', 'Size')}
          value={ratio}
          options={[
            { value: 'story', label: 'Story 9:16' },
            { value: 'feed', label: 'Feed 4:5' },
          ]}
          onChange={setRatio}
        />
        <div className="flex flex-wrap gap-4">
          {color(t('Latar', 'Background'), o.c1, (v) => set({ c1: v }))}
          {color(t('Latar 2', 'Background 2'), o.c2, (v) => set({ c2: v }))}
          {color(t('Teks', 'Text'), o.ink, (v) => set({ ink: v }))}
          {color(t('Aksen', 'Accent'), o.accent, (v) => set({ accent: v }))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button onClick={() => void savePng()}>
            <Download /> PNG
          </Button>
          <Button variant="outline" onClick={() => void savePdf()}>
            <FileText /> PDF
          </Button>
        </div>
        <Button variant="outline" className="w-full" onClick={() => void copyText()}>
          <Copy /> {t('Salin teks untuk WhatsApp', 'Copy text for chat')}
        </Button>
        {note && <p className="text-xs text-muted-foreground">{note}</p>}
        <p className="text-xs text-muted-foreground">{t('Semua bentuk dan huruf digambar sendiri, tanpa aset berhak cipta. Foto tidak keluar dari perangkatmu.', 'All shapes and type are drawn in-house, no copyrighted assets. Your photo never leaves your device.')}</p>
      </div>
    </div>
  )
}
