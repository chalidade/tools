import { useMemo, useState } from 'react'
import { ArrowLeftRight, Download, FileText, Loader2, ScanText, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { pageUrl } from '@/lib/route'
import { getLang, locale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Line, Piece } from '../text-diff/diff'
import { compareParagraphs, identical, summarize } from './compare'
import { readParagraphs, ReadError } from './read'

interface Doc {
  name: string
  paras: string[]
}

const ACCEPT = '.docx,.pdf,.txt,.md,.csv,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const ROW = { eq: '', add: 'bg-emerald-500/10', del: 'bg-red-500/10' } as const
const MARK = { eq: '', add: 'bg-emerald-500/30', del: 'bg-red-500/30 line-through decoration-red-500/60' } as const
const SIGN = { eq: ' ', add: '+', del: '−' } as const

function Content({ line, words }: { line: Line; words: boolean }) {
  if (!words || !line.parts) return <>{line.text}</>
  return (
    <>
      {line.parts.map((p: Piece, i) => (
        <span key={i} className={cn(p.op !== 'eq' && MARK[p.op])}>
          {p.text}
        </span>
      ))}
    </>
  )
}

function Slot({ label, doc, onFiles, onClear, busy }: { label: string; doc: Doc | null; onFiles: (f: File[]) => void; onClear: () => void; busy: boolean }) {
  const t = useT()
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      {doc ? (
        <div className="flex items-center gap-2 rounded-xl border bg-card p-3 text-sm">
          <FileText className="size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate">{doc.name}</span>
          <span className="shrink-0 text-xs text-muted-foreground">{t(`${doc.paras.length} paragraf`, `${doc.paras.length} paragraphs`)}</span>
          <button type="button" onClick={onClear} aria-label={t('Hapus', 'Remove')} className="rounded-md p-1 text-muted-foreground hover:text-foreground">
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <FileDrop accept={ACCEPT} label={t('Tarik DOCX, PDF, atau teks ke sini', 'Drag a DOCX, PDF or text file here')} busyLabel={busy ? t('Membaca file…', 'Reading file…') : undefined} onFiles={onFiles} />
      )}
    </div>
  )
}

export default function BandingkanDokumen() {
  const t = useT()
  const [left, setLeft] = useState<Doc | null>(null)
  const [right, setRight] = useState<Doc | null>(null)
  const [busy, setBusy] = useState<'l' | 'r' | 'pdf' | ''>('')
  const [error, setError] = useState('')
  const [scanned, setScanned] = useState(false)
  const [view, setView] = useState<'unified' | 'split'>('unified')
  const [granularity, setGranularity] = useState<'word' | 'paragraph'>('word')
  const [ignoreCase, setIgnoreCase] = useState(false)
  const [ignoreSpace, setIgnoreSpace] = useState(true)
  const [onlyChanges, setOnlyChanges] = useState(false)

  async function load(side: 'l' | 'r', files: File[]) {
    setError('')
    setScanned(false)
    setBusy(side)
    try {
      const doc = { name: files[0].name, paras: await readParagraphs(files[0]) }
      if (side === 'l') setLeft(doc)
      else setRight(doc)
    } catch (e) {
      setError(e instanceof ReadError ? e.message : t('File tidak bisa dibaca.', "Couldn't read that file."))
      setScanned(/OCR/.test(e instanceof Error ? e.message : ''))
    }
    setBusy('')
  }

  const words = granularity === 'word'
  const lines = useMemo(() => (left && right ? compareParagraphs(left.paras, right.paras, { ignoreCase, ignoreSpace }) : []), [left, right, ignoreCase, ignoreSpace])
  const sum = useMemo(() => summarize(lines), [lines])
  const shown = useMemo(() => (onlyChanges ? lines.filter((l) => l.op !== 'eq') : lines), [lines, onlyChanges])

  const rows = useMemo(() => {
    const out: [Line | null, Line | null][] = []
    for (let k = 0; k < shown.length; ) {
      if (shown[k].op === 'eq') {
        out.push([shown[k], shown[k]])
        k++
        continue
      }
      const d: Line[] = []
      const a: Line[] = []
      while (k < shown.length && shown[k].op === 'del') d.push(shown[k++])
      while (k < shown.length && shown[k].op === 'add') a.push(shown[k++])
      for (let i = 0; i < Math.max(d.length, a.length); i++) out.push([d[i] ?? null, a[i] ?? null])
    }
    return out
  }, [shown])

  async function exportPdf() {
    if (!left || !right) return
    setBusy('pdf')
    try {
      const { buildReport } = await import('./report')
      const bytes = await buildReport(lines, sum, [left.name, right.name], words)
      downloadBlob(new Blob([bytes as BlobPart], { type: 'application/pdf' }), 'perbandingan.pdf')
    } catch {
      setError(t('Gagal membuat laporan PDF.', "Couldn't create the PDF report."))
    }
    setBusy('')
  }

  const fmt = (n: number) => n.toLocaleString(locale())

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Slot label={t('Versi asli', 'Original version')} doc={left} busy={busy === 'l'} onFiles={(f) => void load('l', f)} onClear={() => setLeft(null)} />
        <Slot label={t('Versi baru', 'New version')} doc={right} busy={busy === 'r'} onFiles={(f) => void load('r', f)} onClear={() => setRight(null)} />
      </div>
      {error && (
        <div className="space-y-2">
          <ErrorNote message={error} />
          {scanned && (
            <a href={pageUrl('ocr', getLang())} className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm hover:bg-accent">
              <ScanText className="size-4" />
              {t('Buka OCR', 'Open OCR')}
            </a>
          )}
        </div>
      )}

      {left && right && (
        <>
          <div className="flex flex-wrap items-end gap-4">
            <Segmented
              label={t('Sorot per', 'Highlight by')}
              value={granularity}
              onChange={setGranularity}
              options={[
                { value: 'word', label: t('Kata', 'Word') },
                { value: 'paragraph', label: t('Paragraf', 'Paragraph') },
              ]}
            />
            <Segmented
              label={t('Tampilan', 'View')}
              value={view}
              onChange={setView}
              options={[
                { value: 'unified', label: t('Menyatu', 'Unified') },
                { value: 'split', label: t('Berdampingan', 'Side by side') },
              ]}
            />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} className="size-4 accent-primary" />
              {t('Abaikan huruf besar/kecil', 'Ignore case')}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={ignoreSpace} onChange={(e) => setIgnoreSpace(e.target.checked)} className="size-4 accent-primary" />
              {t('Abaikan spasi', 'Ignore whitespace')}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={onlyChanges} onChange={(e) => setOnlyChanges(e.target.checked)} className="size-4 accent-primary" />
              {t('Hanya yang berubah', 'Changes only')}
            </label>
            <Button variant="outline" size="sm" onClick={() => { setLeft(right); setRight(left) }}>
              <ArrowLeftRight />
              {t('Tukar', 'Swap')}
            </Button>
          </div>

          <div className="rounded-2xl border bg-card p-4 text-sm">
            {identical(sum) ? (
              <p className="font-medium">{t('Isi kedua dokumen sama.', 'The two documents have the same content.')}</p>
            ) : (
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                <span><b>{fmt(sum.changed)}</b> {t('paragraf diubah', 'paragraphs edited')}</span>
                <span className="text-emerald-600 dark:text-emerald-400"><b>{fmt(sum.added)}</b> {t('ditambah', 'added')}</span>
                <span className="text-red-600 dark:text-red-400"><b>{fmt(sum.removed)}</b> {t('dihapus', 'removed')}</span>
                <span className="text-muted-foreground">{fmt(sum.same)} {t('sama', 'unchanged')}</span>
                <span className="text-muted-foreground">{t('Kata', 'Words')}: +{fmt(sum.wordsAdded)} / −{fmt(sum.wordsRemoved)}</span>
              </div>
            )}
            <p className="mt-2 text-xs text-muted-foreground">{t('Yang dibandingkan hanya teksnya: gambar, tabel sebagai tata letak, dan gaya huruf tidak ikut.', 'Only the text is compared: images, table layout and font styling are not.')}</p>
          </div>

          <div className="overflow-x-auto rounded-xl border text-xs sm:text-sm">
            {view === 'unified' ? (
              shown.map((l, i) => (
                <div key={i} className={cn('flex whitespace-pre-wrap break-words px-2 py-1', ROW[l.op])}>
                  <span className="w-5 shrink-0 select-none font-mono text-muted-foreground">{SIGN[l.op]}</span>
                  <span><Content line={l} words={words} /></span>
                </div>
              ))
            ) : (
              rows.map(([a, b], i) => (
                <div key={i} className="grid grid-cols-2 divide-x">
                  {[a, b].map((l, c) => (
                    <div key={c} className={cn('min-h-6 whitespace-pre-wrap break-words px-2 py-1', l && ROW[l.op])}>
                      {l && <Content line={l} words={words} />}
                    </div>
                  ))}
                </div>
              ))
            )}
            {shown.length === 0 && <p className="p-3 text-muted-foreground">{t('Tidak ada perbedaan.', 'No differences.')}</p>}
          </div>

          <Button onClick={() => void exportPdf()} disabled={busy === 'pdf'}>
            {busy === 'pdf' ? <Loader2 className="animate-spin" /> : <Download />}
            {t('Unduh laporan PDF', 'Download PDF report')}
          </Button>
        </>
      )}
    </div>
  )
}
