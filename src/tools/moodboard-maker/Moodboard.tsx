import { useEffect, useRef, useState } from 'react'
import { Download, Plus, X } from 'lucide-react'
import { FileDrop } from '@/components/tool/FileDrop'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { canvasBlob, decodeImage } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { rowId } from '@/lib/use-saved'
import { dominantColors, drawBoard, type Photo } from './board'

export default function Moodboard() {
  const t = useT()
  const [photos, setPhotos] = useState<Photo[]>([])
  const [colors, setColors] = useState<string[]>([])
  const [notes, setNotes] = useState(t('Lantai parket kayu jati\nDinding putih tulang, aksen terakota\nRotan dan linen', 'Teak parquet floor\nOff-white walls, terracotta accents\nRattan and linen'))
  const [title, setTitle] = useState(t('Ruang keluarga — Japandi', 'Living room — Japandi'))
  const [subtitle, setSubtitle] = useState('')
  const [dark, setDark] = useState(false)
  const [busy, setBusy] = useState(false)
  const [pick, setPick] = useState('#c2410c')
  const canvas = useRef<HTMLCanvasElement>(null)

  const add = async (files: File[]) => {
    setBusy(true)
    try {
      const next: Photo[] = []
      const found: string[] = []
      for (const f of files.slice(0, 24)) {
        try {
          const img = await decodeImage(f)
          // Keep a bitmap at most 1600 px on the long side so a dozen photos stay light.
          const scale = Math.min(1, 1600 / Math.max(img.width, img.height))
          const bmp = await createImageBitmap(img.source as ImageBitmapSource, { resizeWidth: Math.round(img.width * scale), resizeHeight: Math.round(img.height * scale) })
          img.close()
          next.push({ id: rowId(), bitmap: bmp, w: bmp.width, h: bmp.height })
          found.push(...dominantColors(bmp, bmp.width, bmp.height, 2))
        } catch {
          /* skip unreadable files */
        }
      }
      setPhotos((p) => [...p, ...next])
      setColors((c) => [...new Set([...c, ...found])].slice(0, 8))
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (!canvas.current) return
    drawBoard(canvas.current, { title, subtitle, photos, colors, notes: notes.split('\n').map((n) => n.trim()).filter(Boolean), width: 2000, dark, gap: 16 })
  }, [photos, colors, notes, title, subtitle, dark])

  const save = async () => {
    if (!canvas.current) return
    downloadBlob(await canvasBlob(canvas.current, 'image/png'), `moodboard-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'board'}.png`)
  }

  return (
    <div className="space-y-5">
      <FileDrop accept="image/*" multiple label={t('Tarik foto inspirasi ke sini', 'Drop inspiration photos here')} busyLabel={busy ? t('Membaca foto…', 'Reading photos…') : undefined} onFiles={(f) => void add(f)} />

      <div className="grid gap-3 sm:grid-cols-2">
        <Field numeric={false} label={t('Judul', 'Title')} value={title} onChange={setTitle} />
        <Field numeric={false} label={t('Keterangan', 'Subtitle')} value={subtitle} onChange={setSubtitle} placeholder={t('Klien, lokasi, tanggal', 'Client, place, date')} />
      </div>

      {photos.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {photos.map((p, i) => (
            <div key={p.id} className="relative flex items-center gap-1 rounded-lg border px-2 py-1 text-xs">
              {t('Foto', 'Photo')} {i + 1}
              <button type="button" disabled={i === 0} onClick={() => setPhotos((ps) => ps.map((x, j) => (j === i - 1 ? ps[i] : j === i ? ps[i - 1] : x)))} className="px-1 disabled:opacity-30" aria-label={t('Geser ke kiri', 'Move left')}>
                ←
              </button>
              <button type="button" onClick={() => setPhotos((ps) => ps.filter((x) => x.id !== p.id))} aria-label={t('Hapus', 'Remove')}>
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <section className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">{t('Palet warna (diambil otomatis dari foto, bisa ditambah)', 'Palette (taken from the photos; add your own)')}</p>
        <div className="flex flex-wrap items-center gap-2">
          {colors.map((c) => (
            <button key={c} type="button" onClick={() => setColors((cs) => cs.filter((x) => x !== c))} className="flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-xs" title={t('Hapus', 'Remove')}>
              <span className="size-4 rounded" style={{ background: c }} />
              {c}
              <X className="size-3" />
            </button>
          ))}
          <input type="color" value={pick} onChange={(e) => setPick(e.target.value)} className="h-8 w-10 rounded border" aria-label={t('Pilih warna', 'Pick colour')} />
          <button type="button" onClick={() => setColors((cs) => [...new Set([...cs, pick])].slice(0, 10))} className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs hover:bg-muted">
            <Plus className="size-3.5" /> {t('Warna', 'Colour')}
          </button>
        </div>
      </section>

      <label className="block space-y-1 text-xs font-medium text-muted-foreground">
        {t('Catatan material (satu per baris)', 'Material notes (one per line)')}
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={inputCls} />
      </label>

      <Segmented label={t('Latar', 'Background')} value={dark ? 'dark' : 'light'} onChange={(v) => setDark(v === 'dark')} options={[{ value: 'light', label: t('Terang', 'Light') }, { value: 'dark', label: t('Gelap', 'Dark') }]} />

      <canvas ref={canvas} className="w-full rounded-xl border" />

      <button type="button" onClick={() => void save()} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
        <Download className="size-4" /> PNG
      </button>

      <Note>{t('Foto diproses di browser dan tidak disimpan; papan hilang saat halaman ditutup, jadi simpan PNG-nya.', 'Photos are processed in your browser and not kept; the board is gone when you close the page, so save the PNG.')}</Note>
    </div>
  )
}
