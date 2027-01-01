import { useEffect, useMemo, useRef, useState } from 'react'
import { ImagePlus, Loader2, Stamp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { getLang, useLang, useT } from '@/lib/i18n'
import { isPdfFile, openErrorMessage, pageThumbs, type PageThumb } from '@/lib/pdf-doc'
import { fileSafe, zipBlob } from '@/lib/bulk'
import { readWatermarkImage } from '../watermark-pdf/watermark'
import { COLORS, metricsFont, stampGeometry, stampPdf, todayText, type StampColor, type StampOptions } from './apply'
import { formatNumber, parseRange, type Frame, type Position } from './stamp'
import type { PDFFont } from 'pdf-lib'

const PRESETS: [string, string, string][] = [
  ['LUNAS', 'LUNAS', 'PAID'],
  ['RAHASIA', 'RAHASIA', 'CONFIDENTIAL'],
  ['COPY', 'COPY', 'COPY'],
  ['DRAFT', 'DRAFT', 'DRAFT'],
  ['DISETUJUI', 'DISETUJUI\n{tanggal}', 'APPROVED\n{tanggal}'],
  ['NOMOR', 'No. {no}', 'No. {no}'],
]
const POSITIONS: Position[] = ['tl', 'tc', 'tr', 'ml', 'mc', 'mr', 'bl', 'bc', 'br']
const css = (c: [number, number, number]) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`
const field = 'block w-full rounded-lg border bg-background px-3 py-2 text-sm'

interface Item {
  file: File
  pages: number
}

export default function CapPdf() {
  const t = useT()
  const lang = useLang()
  const [items, setItems] = useState<Item[]>([])
  const [preview, setPreview] = useState<PageThumb | null>(null)
  const [font, setFont] = useState<PDFFont | null>(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const imageRef = useRef<HTMLInputElement>(null)
  const [o, setO] = useState<StampOptions>({
    kind: 'text',
    text: 'LUNAS',
    image: null,
    imageWidth: 0.25,
    color: 'red',
    frame: 'single',
    size: 40,
    opacity: 0.8,
    angle: 12,
    position: 'mc',
    pages: '',
    prefix: '',
    start: 1,
    digits: 3,
    numbering: 'page',
  })
  const set = <K extends keyof StampOptions>(k: K, v: StampOptions[K]) => setO((c) => ({ ...c, [k]: v }))

  useEffect(() => {
    void metricsFont().then(setFont)
  }, [])
  useEffect(() => {
    const url = o.image?.url
    return () => {
      if (url) URL.revokeObjectURL(url)
    }
  }, [o.image])

  async function add(files: File[]) {
    setError('')
    setBusy(true)
    const next: Item[] = []
    for (const f of files) {
      if (!isPdfFile(f)) continue
      try {
        const { count, thumbs } = await pageThumbs(f, 900, undefined, [1])
        next.push({ file: f, pages: count })
        if (!items.length && !next[1]) setPreview(thumbs[0])
      } catch (e) {
        setError(`${f.name}: ${openErrorMessage(e)}`)
      }
    }
    if (!next.length && !error) setError(t('Pilih file berformat .pdf.', 'Choose a .pdf file.'))
    setItems((c) => [...c, ...next])
    setBusy(false)
  }

  async function pickImage(f: File) {
    try {
      set('image', await readWatermarkImage(f))
    } catch {
      setError(t('Gambar tidak bisa dibaca.', "Couldn't read that image."))
    }
  }

  const date = useMemo(() => todayText(getLang()), [lang])
  const first = items[0]
  const rangeOk = !first || parseRange(o.pages, first.pages) !== null
  const usesNo = /\{\s*(no|nomor)\s*\}/i.test(o.text)

  // Preview geometry comes from the same function the PDF uses.
  const geo = useMemo(() => {
    if (!font || !preview) return null
    const idx = first ? (parseRange(o.pages, first.pages) ?? [0])[0] : 0
    return stampGeometry(font, o, { name: first?.file.name ?? '', index: 0, date }, idx + 1, first?.pages ?? 1, preview.width, preview.height)
  }, [font, preview, o, first, date])

  async function run() {
    if (!items.length) return
    setBusy(true)
    setError('')
    try {
      const outs: { name: string; data: Uint8Array }[] = []
      for (const [i, it] of items.entries()) {
        setProgress(t(`Menyetempel ${i + 1} dari ${items.length}…`, `Stamping ${i + 1} of ${items.length}…`))
        const blob = await stampPdf(it.file, o, { name: it.file.name, index: i, date })
        outs.push({ name: it.file.name.replace(/\.pdf$/i, '') + t('-cap', '-stamped') + '.pdf', data: new Uint8Array(await blob.arrayBuffer()) })
      }
      if (outs.length === 1) downloadBlob(new Blob([outs[0].data as BlobPart], { type: 'application/pdf' }), fileSafe(outs[0].name, 'cap.pdf'))
      else downloadBlob(await zipBlob(outs.map((x) => ({ name: fileSafe(x.name, 'cap.pdf'), data: x.data }))), t('pdf-bercap.zip', 'stamped-pdfs.zip'))
    } catch (e) {
      setError(openErrorMessage(e))
    }
    setProgress('')
    setBusy(false)
  }

  const numLabel = formatNumber(o.prefix, o.start, o.digits)

  return (
    <div className="space-y-6">
      {items.length === 0 && <FileDrop accept=".pdf,application/pdf" multiple label={t('Tarik satu atau beberapa PDF ke sini', 'Drag one or more PDFs here')} busyLabel={busy ? t('Membaca PDF…', 'Reading PDF…') : undefined} onFiles={(l) => void add(l)} />}
      {error && <ErrorNote message={error} />}

      {items.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <div className="space-y-3">
            {preview && (
              <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-xl border bg-white">
                <img src={preview.src} alt="" className="block w-full" />
                {geo && (
                  <svg viewBox={`0 0 ${preview.width} ${preview.height}`} className="absolute inset-0 size-full">
                    <g transform={`translate(${geo.cx} ${preview.height - geo.cy}) rotate(${-o.angle})`} opacity={o.opacity} style={{ color: css(COLORS[o.color]) }}>
                      {o.kind === 'image' && o.image ? (
                        <image href={o.image.url} x={-geo.w / 2} y={-geo.h / 2} width={geo.w} height={geo.h} />
                      ) : (
                        <>
                          {o.frame !== 'none' && <rect x={-geo.w / 2} y={-geo.h / 2} width={geo.w} height={geo.h} fill="none" stroke="currentColor" strokeWidth={Math.max(1.2, o.size * 0.07)} />}
                          {o.frame === 'double' && <rect x={-geo.w / 2 + o.size * 0.18} y={-geo.h / 2 + o.size * 0.18} width={geo.w - o.size * 0.36} height={geo.h - o.size * 0.36} fill="none" stroke="currentColor" strokeWidth={Math.max(0.6, o.size * 0.035)} />}
                          {(() => {
                            let y = -geo.h / 2 + (o.frame === 'none' ? 0 : o.size * 0.45)
                            return geo.layout.lines.map((l, i) => {
                              y += l.size
                              const base = y - l.size * 0.2
                              y += geo.layout.lines[0].size * 0.18
                              return <text key={i} x={0} y={base} textAnchor="middle" fontFamily="Helvetica, Arial, sans-serif" fontWeight={700} fontSize={l.size} fill="currentColor">{l.text}</text>
                            })
                          })()}
                        </>
                      )}
                    </g>
                  </svg>
                )}
              </div>
            )}
            <ul className="space-y-1 text-sm text-muted-foreground">
              {items.map((it, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span className="truncate">{i + 1}. {it.file.name}</span>
                  <span className="shrink-0">{t(`${it.pages} hlm`, `${it.pages} pp`)}</span>
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => { setItems([]); setPreview(null) }}>{t('Ganti file', 'Other files')}</Button>
              <label className="inline-flex cursor-pointer items-center rounded-lg border px-3 py-1.5 text-sm hover:bg-accent">
                {t('Tambah PDF', 'Add PDFs')}
                <input type="file" accept=".pdf,application/pdf" multiple className="sr-only" onChange={(e) => { if (e.target.files?.length) void add([...e.target.files]); e.target.value = '' }} />
              </label>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border bg-card p-4">
            <Segmented label={t('Jenis cap', 'Stamp type')} value={o.kind} onChange={(v) => set('kind', v)} options={[{ value: 'text', label: t('Teks', 'Text') }, { value: 'image', label: t('Gambar sendiri', 'Own image') }]} />
            {o.kind === 'text' ? (
              <>
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.map(([k, id, en]) => (
                    <button key={k} type="button" onClick={() => set('text', t(id, en))} className="rounded-full border px-3 py-1 text-xs hover:bg-accent">{k}</button>
                  ))}
                </div>
                <label className="block space-y-1.5 text-sm">
                  <span className="text-xs font-medium text-muted-foreground">{t('Teks (baris pertama besar, baris lain kecil)', 'Text (first line large, others small)')}</span>
                  <textarea value={o.text} onChange={(e) => set('text', e.target.value)} rows={2} className={field} />
                </label>
                <p className="text-xs text-muted-foreground">{t('Isi otomatis: {tanggal} {no} {halaman} {total} {berkas}. Huruf selain Latin tidak bisa dicetak.', 'Auto-filled: {tanggal} {no} {halaman} {total} {berkas}. Non-Latin letters cannot be printed.')}</p>
                <Segmented label={t('Warna', 'Color')} value={o.color} onChange={(v: StampColor) => set('color', v)} options={[{ value: 'red', label: t('Merah', 'Red') }, { value: 'blue', label: t('Biru', 'Blue') }, { value: 'green', label: t('Hijau', 'Green') }, { value: 'black', label: t('Hitam', 'Black') }]} />
                <Segmented label={t('Bingkai', 'Frame')} value={o.frame} onChange={(v: Frame) => set('frame', v)} options={[{ value: 'none', label: t('Tanpa', 'None') }, { value: 'single', label: t('Tunggal', 'Single') }, { value: 'double', label: t('Ganda', 'Double') }]} />
                <label className="block space-y-1 text-sm">
                  <span className="text-xs font-medium text-muted-foreground">{t('Ukuran', 'Size')}: {o.size} pt</span>
                  <input type="range" min={14} max={120} value={o.size} onChange={(e) => set('size', Number(e.target.value))} className="w-full accent-primary" />
                </label>
              </>
            ) : (
              <div className="space-y-2">
                <input ref={imageRef} type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void pickImage(f); e.target.value = '' }} />
                <Button variant="outline" size="sm" onClick={() => imageRef.current?.click()}>
                  <ImagePlus />
                  {o.image ? t('Ganti gambar', 'Change image') : t('Pilih gambar (PNG, JPG)', 'Choose image (PNG, JPG)')}
                </Button>
                <label className="block space-y-1 text-sm">
                  <span className="text-xs font-medium text-muted-foreground">{t('Lebar', 'Width')}: {Math.round(o.imageWidth * 100)}%</span>
                  <input type="range" min={0.08} max={0.8} step={0.01} value={o.imageWidth} onChange={(e) => set('imageWidth', Number(e.target.value))} className="w-full accent-primary" />
                </label>
              </div>
            )}

            <div>
              <p className="mb-1.5 text-xs font-medium text-muted-foreground">{t('Posisi', 'Position')}</p>
              <div className="grid w-28 grid-cols-3 gap-1">
                {POSITIONS.map((p) => (
                  <button key={p} type="button" aria-label={p} onClick={() => set('position', p)} className={`h-7 rounded border ${o.position === p ? 'border-primary bg-primary/20' : 'hover:bg-accent'}`} />
                ))}
              </div>
            </div>
            <label className="block space-y-1 text-sm">
              <span className="text-xs font-medium text-muted-foreground">{t('Kemiringan', 'Tilt')}: {o.angle}°</span>
              <input type="range" min={-45} max={45} value={o.angle} onChange={(e) => set('angle', Number(e.target.value))} className="w-full accent-primary" />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-xs font-medium text-muted-foreground">{t('Ketebalan', 'Opacity')}: {Math.round(o.opacity * 100)}%</span>
              <input type="range" min={0.2} max={1} step={0.05} value={o.opacity} onChange={(e) => set('opacity', Number(e.target.value))} className="w-full accent-primary" />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="text-xs font-medium text-muted-foreground">{t('Halaman (kosong = semua; contoh 1, 3-5, akhir)', 'Pages (empty = all; e.g. 1, 3-5, last)')}</span>
              <input value={o.pages} onChange={(e) => set('pages', e.target.value)} className={field} aria-invalid={!rangeOk} />
              {!rangeOk && <span className="text-xs text-destructive">{t('Rentang halaman tidak valid.', 'That page range is not valid.')}</span>}
            </label>

            {(usesNo || o.kind === 'text') && (
              <div className="space-y-3 rounded-xl border p-3">
                <p className="text-xs font-medium text-muted-foreground">{t('Penomoran — pakai {no} di teks cap', 'Numbering — use {no} in the stamp text')}{usesNo && ` · ${numLabel}`}</p>
                <div className="grid grid-cols-3 gap-2">
                  <label className="space-y-1 text-xs"><span className="text-muted-foreground">{t('Awalan', 'Prefix')}</span><input value={o.prefix} onChange={(e) => set('prefix', e.target.value)} className={field} /></label>
                  <label className="space-y-1 text-xs"><span className="text-muted-foreground">{t('Mulai', 'Start')}</span><input type="number" min={0} value={o.start} onChange={(e) => set('start', Math.max(0, Number(e.target.value) || 0))} className={field} /></label>
                  <label className="space-y-1 text-xs"><span className="text-muted-foreground">{t('Digit', 'Digits')}</span><input type="number" min={1} max={12} value={o.digits} onChange={(e) => set('digits', Math.max(1, Number(e.target.value) || 1))} className={field} /></label>
                </div>
                <Segmented label={t('Nomor naik per', 'Number goes up per')} value={o.numbering} onChange={(v) => set('numbering', v)} options={[{ value: 'page', label: t('Halaman', 'Page') }, { value: 'file', label: t('File', 'File') }]} />
              </div>
            )}

            <Button onClick={() => void run()} disabled={busy || !rangeOk || (o.kind === 'image' && !o.image)}>
              {busy ? <Loader2 className="animate-spin" /> : <Stamp />}
              {progress || (items.length > 1 ? t('Beri cap dan unduh ZIP', 'Stamp and download ZIP') : t('Beri cap dan unduh', 'Stamp and download'))}
            </Button>
            <p className="text-xs text-muted-foreground">{t('Cap ini hanya hiasan teks/gambar, bukan tanda tangan digital, cap instansi resmi, atau meterai.', 'This is a plain text/image mark — not a digital signature, an official seal or a revenue stamp.')}</p>
          </div>
        </div>
      )}
    </div>
  )
}
