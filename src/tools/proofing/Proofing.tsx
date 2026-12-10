import { useEffect, useRef, useState } from 'react'
import { FileArchive, FileText, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { ProgressCard } from '@/components/tool/SizeResult'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { caption, contactSheet, proofZip, type Paper, type ProofOpts } from './proof'

interface Photo {
  id: number
  file: File
  url: string
}

const MAX = 300

export default function Proofing() {
  const t = useT()
  const [photos, setPhotos] = useState<Photo[]>([])
  const [logo, setLogo] = useState<File | null>(null)
  const [opts, setOpts] = useState<ProofOpts>({
    studio: '',
    subtitle: '',
    mark: 'PROOF',
    opacity: 35,
    maxSide: 1000,
    cols: 4,
    paper: 'a4',
    label: 'both',
  })
  const [job, setJob] = useState<{ label: string; progress: number; startedAt: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const nextId = useRef(1)
  const photosRef = useRef(photos)
  photosRef.current = photos
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), [])

  const set = (patch: Partial<ProofOpts>) => setOpts((o) => ({ ...o, ...patch }))

  function add(files: File[]) {
    setError(null)
    const imgs = files.filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|avif)$/i.test(f.name))
    const room = MAX - photos.length
    const sorted = imgs.slice(0, room).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    setPhotos((p) => [...p, ...sorted.map((file) => ({ id: nextId.current++, file, url: URL.createObjectURL(file) }))])
    if (imgs.length > room) setError(t(`Maksimal ${MAX} foto sekali proses.`, `At most ${MAX} photos at a time.`))
  }

  function remove(id: number) {
    setPhotos((p) => {
      const gone = p.find((x) => x.id === id)
      if (gone) URL.revokeObjectURL(gone.url)
      return p.filter((x) => x.id !== id)
    })
  }

  async function run(kind: 'pdf' | 'zip') {
    setError(null)
    const label = kind === 'pdf' ? t('Menyusun contact sheet…', 'Building contact sheet…') : t('Membuat foto proof…', 'Making proofs…')
    setJob({ label, progress: 0, startedAt: Date.now() })
    const onProgress = (p: number) => setJob((j) => (j ? { ...j, progress: p } : j))
    const files = photos.map((p) => p.file)
    const name = (opts.subtitle || opts.studio || 'proofing').trim().replace(/[\\/:*?"<>|]+/g, '-')
    try {
      if (kind === 'pdf') downloadBlob(await contactSheet(files, opts, logo, onProgress), `${name}-contact-sheet.pdf`)
      else downloadBlob(await proofZip(files, opts, onProgress), `${name}-proof.zip`)
    } catch {
      setError(t('Ada foto yang tidak bisa dibaca. Hapus foto itu lalu coba lagi.', 'A photo could not be read. Remove it and try again.'))
    } finally {
      setJob(null)
    }
  }

  const input = 'w-full rounded-lg border bg-background px-3 py-2 text-sm'
  return (
    <div className="space-y-6">
      <FileDrop
        multiple
        accept="image/*"
        label={photos.length ? t('Tambah foto', 'Add photos') : t('Tarik foto-foto sesi ke sini', 'Drop the session photos here')}
        onFiles={add}
      />
      {error && <ErrorNote message={error} />}

      {photos.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              {t(`${photos.length} foto, diurutkan menurut nama file.`, `${photos.length} photos, sorted by file name.`)}
            </p>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-6">
              {photos.map((p, i) => (
                <li key={p.id} className="relative space-y-1">
                  <img src={p.url} alt={p.file.name} loading="lazy" className="aspect-[4/3] w-full rounded-md border bg-muted object-contain" />
                  <p className="truncate font-mono text-[10px] text-muted-foreground">{caption(i, photos.length, p.file.name, opts.label)}</p>
                  <button
                    type="button"
                    aria-label={t('Hapus', 'Remove')}
                    onClick={() => remove(p.id)}
                    className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-foreground text-background"
                  >
                    <X className="size-3" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="h-fit space-y-4 rounded-2xl border bg-card p-4">
            <input className={input} placeholder={t('Nama studio', 'Studio name')} value={opts.studio} onChange={(e) => set({ studio: e.target.value })} />
            <input className={input} placeholder={t('Klien / acara (mis. Wedding Rina & Adi)', 'Client / event (e.g. Wedding Rina & Adi)')} value={opts.subtitle} onChange={(e) => set({ subtitle: e.target.value })} />
            <label className="block space-y-1 text-xs font-medium text-muted-foreground">
              {t('Logo (opsional, PNG/JPG)', 'Logo (optional, PNG/JPG)')}
              <input type="file" accept="image/png,image/jpeg" onChange={(e) => setLogo(e.target.files?.[0] ?? null)} className="block w-full text-xs" />
            </label>
            <input className={input} placeholder={t('Teks watermark (kosong = tanpa)', 'Watermark text (empty = none)')} value={opts.mark} onChange={(e) => set({ mark: e.target.value })} />
            <label className="block space-y-1 text-xs font-medium text-muted-foreground">
              {t('Kepekatan watermark', 'Watermark opacity')}: {opts.opacity}%
              <input type="range" min={10} max={80} value={opts.opacity} onChange={(e) => set({ opacity: +e.target.value })} className="w-full" />
            </label>
            <Segmented
              label={t('Resolusi proof (sisi terpanjang)', 'Proof resolution (long side)')}
              value={opts.maxSide}
              options={[600, 1000, 1500].map((v) => ({ value: v, label: `${v}px` }))}
              onChange={(v) => set({ maxSide: v })}
            />
            <Segmented label={t('Kolom', 'Columns')} value={opts.cols} options={[2, 3, 4, 5, 6].map((v) => ({ value: v, label: String(v) }))} onChange={(v) => set({ cols: v })} />
            <Segmented<Paper>
              label={t('Kertas', 'Paper')}
              value={opts.paper}
              options={[
                { value: 'a4', label: 'A4' },
                { value: 'f4', label: 'F4' },
                { value: 'letter', label: 'Letter' },
              ]}
              onChange={(v) => set({ paper: v })}
            />
            <Segmented
              label={t('Label di bawah foto', 'Label under each photo')}
              value={opts.label}
              options={[
                { value: 'number', label: t('Nomor', 'Number') },
                { value: 'name', label: t('Nama file', 'File name') },
                { value: 'both', label: t('Keduanya', 'Both') },
              ]}
              onChange={(v) => set({ label: v })}
            />
            {job ? (
              <ProgressCard label={job.label} progress={job.progress} startedAt={job.startedAt} />
            ) : (
              <div className="space-y-2">
                <Button className="w-full" onClick={() => void run('pdf')}>
                  <FileText />
                  {t('Unduh contact sheet PDF', 'Download contact sheet PDF')}
                </Button>
                <Button variant="outline" className="w-full" onClick={() => void run('zip')}>
                  <FileArchive />
                  {t('Unduh ZIP foto proof + daftar pilihan', 'Download proof ZIP + pick list')}
                </Button>
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              {t(
                'Foto diperkecil dan diberi watermark supaya tidak bisa dicetak besar. Aslinya tidak berubah dan tidak dikirim ke mana pun.',
                "Photos are shrunk and watermarked so they can't be printed large. Your originals stay untouched and are not sent anywhere.",
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
