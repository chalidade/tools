import { useLayoutEffect, useRef, useState } from 'react'
import { Download, Loader2, Printer, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { withExtension } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { downloadPdf, printDocx } from '../doc-to-pdf/convert'
import { PAGE_CSS, PAGE_PX, pageHtml, type FontKind, type PageKind } from '../markdown-to-pdf/render'
import { useRoute } from '@/lib/route'
import { readEpub, splitTall, type Book } from './epub'
import { readOdt } from './odt'

export default function EpubToPdf() {
  const t = useT()
  const odtPage = useRoute().slug === 'odt-to-pdf'
  const [book, setBook] = useState<Book | null>(null)
  const [name, setName] = useState(() => t('buku', 'book'))
  const [page, setPage] = useState<PageKind>('a4')
  const [font, setFont] = useState<FontKind>('serif')
  const [reading, setReading] = useState('')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const bodyRef = useRef<HTMLDivElement>(null)
  const styleRef = useRef<HTMLDivElement>(null)

  async function open(file: File) {
    setError('')
    setReading(t('Membaca buku…', 'Reading the book…'))
    try {
      const odt = /\.odt$/i.test(file.name) || file.type === 'application/vnd.oasis.opendocument.text'
      setBook(odt ? await readOdt(file) : await readEpub(file, (d, n) => setReading(t(`Membaca bab ${d}/${n}…`, `Reading chapter ${d}/${n}…`))))
      setName(file.name.replace(/\.(epub|odt)$/i, '') || t('buku', 'book'))
    } catch {
      setError(
        t(
          'File ini bukan EPUB atau ODT yang bisa dibaca. EPUB yang dikunci DRM (dari toko buku) memang tidak bisa dibuka di luar aplikasinya.',
          "This isn't an EPUB or ODT that can be read. DRM-locked EPUBs (from book stores) can't be opened outside their app.",
        ),
      )
    } finally {
      setReading('')
    }
  }

  // Chapters go in one page section each; long ones are cut into several so a snapshot stays small.
  useLayoutEffect(() => {
    const root = bodyRef.current
    if (!root || !book) return
    for (const s of Array.from(root.querySelectorAll<HTMLElement>('section.docx'))) splitTall(s, PAGE_PX[page][1])
  }, [book, page, font])

  const sections = () => Array.from(bodyRef.current?.querySelectorAll<HTMLElement>('section.docx') ?? [])

  async function savePdf() {
    setBusy(true)
    setError('')
    try {
      await downloadPdf(sections(), withExtension(name, '.pdf'), (done, total) => setProgress(`${done}/${total}`))
    } catch {
      setError(t('Gagal membuat PDF. Coba “Cetak / Simpan PDF”.', "Couldn't create the PDF. Try “Print / Save PDF”."))
    }
    setProgress('')
    setBusy(false)
  }

  if (!book) {
    return (
      <div className="space-y-6">
        <FileDrop
          accept=".epub,.odt,application/epub+zip,application/vnd.oasis.opendocument.text"
          label={odtPage ? t('Tarik file .odt ke sini', 'Drop an .odt file here') : t('Tarik file .epub atau .odt ke sini', 'Drop an .epub or .odt file here')} busyLabel={reading || undefined} onFiles={([f]) => void open(f)} />
        {error && <ErrorNote message={error} />}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="truncate font-medium">{book.title}</p>
          {book.chapters.length > 1 && <p className="text-sm text-muted-foreground">{t(`${book.chapters.length} bab`, `${book.chapters.length} chapters`)}</p>}
        </div>
        <Button variant="ghost" disabled={busy} onClick={() => setBook(null)}>
          <RotateCcw />
          {t('Buku lain', 'Another book')}
        </Button>
      </div>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-4 rounded-2xl border bg-card p-4">
        <Segmented label={t('Kertas', 'Paper')} value={page} onChange={setPage} options={[{ value: 'a4', label: 'A4' }, { value: 'letter', label: 'Letter' }]} disabled={busy} />
        <Segmented label={t('Huruf', 'Font')} value={font} onChange={setFont} options={[{ value: 'serif', label: 'Serif' }, { value: 'sans', label: 'Sans' }]} disabled={busy} />
        <div className="ml-auto flex flex-wrap gap-2">
          <Button
            onClick={() => void printDocx(bodyRef.current!, styleRef.current!, sections())}
            disabled={busy}
            title={t('Lewat dialog cetak browser — pilih “Simpan sebagai PDF”. Teks bisa diseleksi.', 'Uses the browser’s print dialog — choose “Save as PDF”. Text stays selectable.')}
          >
            <Printer />
            {t('Cetak / Simpan PDF', 'Print / Save PDF')}
          </Button>
          <Button variant="outline" onClick={() => void savePdf()} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <Download />}
            {busy ? t(`Membuat PDF… ${progress}`, `Creating PDF… ${progress}`) : t('Unduh PDF (gambar)', 'Download PDF (images)')}
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {t(
          '“Cetak / Simpan PDF” paling cocok untuk buku: teks tetap bisa diseleksi dan dicari, dan ukurannya kecil. Gaya bawaan buku (CSS) tidak ikut; gambar di dalam buku ikut.',
          '“Print / Save PDF” suits books best: the text stays selectable and searchable, and the file is small. The book’s own styling (CSS) is not kept; its pictures are.',
        )}
      </p>
      {error && <ErrorNote message={error} />}

      <div ref={styleRef} hidden>
        <style>{PAGE_CSS + '.md-page img{display:block;margin:0 auto;max-height:960px}'}</style>
      </div>
      <div className="max-h-[70vh] overflow-auto rounded-2xl border">
        <div
          key={`${page}-${font}`}
          ref={bodyRef}
          dangerouslySetInnerHTML={{ __html: book.chapters.map((c) => pageHtml(c, { page, marginMm: 20, font, breaks: false })).join('') }}
        />
      </div>
    </div>
  )
}
