import { useState } from 'react'
import { Download, Loader2, RotateCcw, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { downloadBlob, withExtension } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { formatBytes } from '@/lib/image'
import { openErrorMessage } from '@/lib/pdf-doc'
import { inspect, kindOf, strip, type Inspected } from './strip'

export default function StripMetadata() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [info, setInfo] = useState<Inspected | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<{ blob: Blob; name: string } | null>(null)

  async function open([next]: File[]) {
    setError(null)
    setDone(null)
    setInfo(null)
    if (!kindOf(next)) {
      setFile(null)
      setError(t('Pilih file PDF, .docx, .xlsx, atau .pptx.', 'Choose a PDF, .docx, .xlsx or .pptx file.'))
      return
    }
    setFile(next)
    setBusy(true)
    try {
      setInfo(await inspect(next))
    } catch (e) {
      setFile(null)
      setError(kindOf(next) === 'pdf' ? openErrorMessage(e) : t('Dokumen tidak bisa dibaca.', "The document can't be read."))
    } finally {
      setBusy(false)
    }
  }

  async function run() {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      const blob = await strip(file)
      const name = withExtension(file.name, `-bersih${/\.[^.]+$/.exec(file.name)![0]}`)
      setDone({ blob, name })
      downloadBlob(blob, name)
    } catch (e) {
      setError(kindOf(file) === 'pdf' ? openErrorMessage(e) : t('Gagal menyimpan dokumen.', 'Could not save the document.'))
    } finally {
      setBusy(false)
    }
  }

  if (!file) {
    return (
      <div className="space-y-6">
        <FileDrop
          accept=".pdf,.docx,.xlsx,.pptx"
          label={t('Tarik PDF, Word, Excel, atau PowerPoint ke sini', 'Drop a PDF, Word, Excel or PowerPoint file here')}
          onFiles={(f) => void open(f)}
        />
        {error && <ErrorNote message={error} />}
        <p className="text-center text-xs text-muted-foreground">
          {t(
            'Dokumen sering membawa nama penulis, perusahaan, software, dan tanggal. Lihat dulu, lalu hapus sebelum dikirim.',
            'Documents often carry the author, company, software and dates. See them first, then remove them before sending.',
          )}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="truncate font-medium">{file.name}</p>
          <p className="text-sm text-muted-foreground">
            {formatBytes(file.size)}
            {info && ` · ${info.fields.length === 0 ? t('tidak ada metadata', 'no metadata') : t(`${info.fields.length} metadata`, `${info.fields.length} metadata entries`)}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void run()} disabled={busy || !info}>
            {busy ? <Loader2 className="animate-spin" /> : <ShieldCheck />}
            {t('Hapus metadata & unduh', 'Remove metadata & download')}
          </Button>
          <Button variant="ghost" disabled={busy} onClick={() => { setFile(null); setInfo(null); setDone(null) }}>
            <RotateCcw />
            {t('File lain', 'Another file')}
          </Button>
        </div>
      </div>

      {error && <ErrorNote message={error} />}
      {done && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-4 text-sm">
          <p>
            {t('Selesai: ', 'Done: ')}
            <span className="font-medium">{done.name}</span> · {formatBytes(done.blob.size)}
          </p>
          <Button variant="outline" size="sm" onClick={() => downloadBlob(done.blob, done.name)}>
            <Download />
            {t('Unduh lagi', 'Download again')}
          </Button>
        </div>
      )}

      {info && info.fields.length > 0 && (
        <dl className="divide-y overflow-hidden rounded-2xl border bg-card">
          {info.fields.map((f) => (
            <div key={f.label[1]} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
              <dt className="text-muted-foreground">{t(...f.label)}</dt>
              <dd className="min-w-0 break-words text-right font-medium">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {info && info.notes.length > 0 && (
        <p className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">
          {t(
            'Perhatian: dokumen ini juga berisi ',
            'Note: this document also contains ',
          )}
          {info.notes.map((n) => (n === 'comments' ? t('komentar', 'comments') : t('perubahan terlacak (track changes)', 'tracked changes'))).join(t(' dan ', ' and '))}
          {t(
            ' dengan nama penulisnya. Tool ini tidak menghapusnya; terimalah atau hapus dulu di Word/PowerPoint.',
            ' with their authors’ names. This tool does not remove them; accept or delete them in Word/PowerPoint first.',
          )}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        {t(
          'PDF: kolom Info dan XMP dihapus. Office: docProps (penulis, perusahaan, software, tanggal, revisi, properti kustom, gambar mini) dibersihkan; isi dokumen tidak diubah.',
          'PDF: the Info and XMP metadata are removed. Office: docProps (author, company, software, dates, revision, custom properties, thumbnail) are cleaned; the content is unchanged.',
        )}
      </p>
    </div>
  )
}
