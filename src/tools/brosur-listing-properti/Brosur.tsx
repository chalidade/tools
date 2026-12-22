import { useEffect, useRef, useState } from 'react'
import { Download, FileText, X } from 'lucide-react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { canvasBlob, decodeImage, newCanvas } from '@/lib/image'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { SIZES, drawListing, type Format, type Listing, type Photo } from './draw'

const COLORS = ['#a3e635', '#0f766e', '#1d4ed8', '#b91c1c', '#111111', '#ca8a04']

export default function Brosur() {
  const t = useT()
  const [d, setD] = useSaved<Listing>('brosur-listing-properti', () => ({
    mode: 'DIJUAL',
    title: 'Rumah 2 lantai siap huni dekat tol',
    price: 'Rp 1,25 M',
    priceNote: 'Nego tipis · bisa KPR',
    specs: ['LT 120 m²', 'LB 150 m²', '3 KT', '2 KM', 'SHM', 'Listrik 2200 VA'],
    location: '',
    description: '',
    agent: '',
    phone: '',
    office: '',
    accent: '#a3e635',
  }))
  const [photos, setPhotos] = useState<(Photo & { close: () => void; url: string })[]>([])
  const [fmt, setFmt] = useState<Format>('feed')
  const [error, setError] = useState('')
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (ref.current) drawListing(ref.current, fmt, d, photos)
  }, [d, photos, fmt])
  const held = useRef(photos)
  held.current = photos
  useEffect(() => () => held.current.forEach((p) => (p.close(), URL.revokeObjectURL(p.url))), [])
  const remove = (i: number) => {
    const p = photos[i]
    p.close()
    URL.revokeObjectURL(p.url)
    setPhotos(photos.filter((_, j) => j !== i))
  }

  async function add(files: File[]) {
    setError('')
    const out: (Photo & { close: () => void; url: string })[] = []
    for (const f of files.slice(0, 4 - photos.length)) {
      try {
        out.push({ ...(await decodeImage(f)), url: URL.createObjectURL(f) })
      } catch {
        setError(t(`${f.name} tidak bisa dibaca sebagai gambar.`, `${f.name} could not be read as an image.`))
      }
    }
    setPhotos((p) => [...p, ...out])
  }
  const name = (d.title || 'listing').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)
  async function save(f: Format) {
    const c = newCanvas(1, 1)
    drawListing(c, f, d, photos)
    if (f === 'a4') {
      const { jsPDF } = await import('jspdf')
      const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
      pdf.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297)
      downloadBlob(pdf.output('blob'), `${name}.pdf`)
    } else downloadBlob(await canvasBlob(c, 'image/jpeg', 0.92), `${name}-${f}.jpg`)
  }
  const set = (k: keyof Listing) => (v: string) => setD({ ...d, [k]: v })

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        {photos.length < 4 && <FileDrop accept="image/*" multiple label={t('Tarik foto properti ke sini (maks. 4, foto pertama jadi utama)', 'Drop property photos here (up to 4; the first is the main one)')} onFiles={add} />}
        {error && <ErrorNote message={error} />}
        {photos.length > 0 && (
          <div className="flex gap-2">
            {photos.map((p, i) => (
              <div key={p.url} className="relative">
                <img src={p.url} alt="" className="size-16 rounded-lg object-cover" />
                <button type="button" onClick={() => remove(i)} aria-label={t('Hapus foto', 'Remove photo')} className="absolute -top-1.5 -right-1.5 rounded-full bg-background p-0.5 shadow"><X className="size-3.5" /></button>
              </div>
            ))}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('Label', 'Label')} numeric={false} value={d.mode} onChange={set('mode')} hint={t('DIJUAL, DISEWAKAN, HOT DEAL…', 'FOR SALE, FOR RENT…')} />
          <Field label={t('Harga', 'Price')} numeric={false} value={d.price} onChange={set('price')} />
          <Field label={t('Judul', 'Headline')} numeric={false} value={d.title} onChange={set('title')} className="col-span-2" />
          <Field label={t('Keterangan harga', 'Price note')} numeric={false} value={d.priceNote} onChange={set('priceNote')} />
          <Field label={t('Lokasi', 'Location')} numeric={false} value={d.location} onChange={set('location')} />
        </div>
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Spesifikasi (satu per baris)', 'Specs (one per line)')}
          <textarea rows={3} className={inputCls} value={d.specs.join('\n')} onChange={(e) => setD({ ...d, specs: e.target.value.split('\n') })} />
        </label>
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Deskripsi (muncul jika ada ruang, terutama di A4)', 'Description (shown where there is room, mostly on A4)')}
          <textarea rows={3} className={inputCls} value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} />
        </label>
        <div className="grid grid-cols-3 gap-3">
          <Field label={t('Nama agen', 'Agent')} numeric={false} value={d.agent} onChange={set('agent')} />
          <Field label="WhatsApp" type="tel" value={d.phone} onChange={set('phone')} />
          <Field label={t('Kantor', 'Office')} numeric={false} value={d.office} onChange={set('office')} />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{t('Warna', 'Colour')}</p>
          <div className="flex items-center gap-2">
            {COLORS.map((c) => <button key={c} type="button" onClick={() => setD({ ...d, accent: c })} aria-label={c} className={`size-8 rounded-full border-2 ${d.accent === c ? 'border-foreground' : 'border-transparent'}`} style={{ background: c }} />)}
            <input type="color" value={d.accent} onChange={(e) => setD({ ...d, accent: e.target.value })} aria-label={t('Warna lain', 'Other colour')} className="size-8 cursor-pointer rounded" />
          </div>
        </div>
      </div>
      <div className="space-y-3">
        <Segmented label={t('Format', 'Format')} value={fmt} onChange={setFmt} options={[{ value: 'feed', label: 'Feed 4:5' }, { value: 'story', label: 'Story 9:16' }, { value: 'a4', label: 'A4' }]} />
        <canvas ref={ref} className="w-full rounded-lg border" style={{ aspectRatio: `${SIZES[fmt][0]} / ${SIZES[fmt][1]}` }} />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => save('feed')} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink"><Download className="size-4" />Feed</button>
          <button type="button" onClick={() => save('story')} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />Story</button>
          <button type="button" onClick={() => save('a4')} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileText className="size-4" />PDF A4</button>
        </div>
        <Note>{t('Foto diolah di perangkat ini, tidak diunggah.', 'Photos are processed on this device, never uploaded.')}</Note>
      </div>
    </div>
  )
}
