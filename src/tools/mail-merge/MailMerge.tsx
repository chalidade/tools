import { useState } from 'react'
import { ImagePlus, Plus, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataStep, OutputBar, PreviewImg, RowPicker, usePdfPreview } from '@/components/tool/Bulk'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { runBulk, type Sheet, fillTemplate } from '@/lib/bulk'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { useRoute } from '@/lib/route'
import { box, buildCertificates, buildLetters, defaultDesign, docxText, type Background, type Box, type Design, type Letter } from './merge'

const inputCls =
  'w-full rounded-xl border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'

const SAMPLE_HEADERS = ['Nama', 'Peran', 'Nomor', 'Tanggal']
const SAMPLE_ROWS = [
  ['Budi Santoso', 'Peserta', '001/WS/2026', '12 Desember 2026'],
  ['Siti Aminah', 'Pemateri', '002/WS/2026', '12 Desember 2026'],
]
const SAMPLE_ROW = Object.fromEntries(SAMPLE_HEADERS.map((h, i) => [h, SAMPLE_ROWS[0][i]]))

const LETTER: Letter = {
  text: 'Jakarta, {{Tanggal}}\n\nKepada Yth.\n{{Nama}}\n\nDengan hormat,\n\nKami mengundang Bapak/Ibu {{Nama}} sebagai {{Peran}} pada acara kami. Nomor surat: {{Nomor}}.\n\nDemikian surat ini kami sampaikan. Atas perhatiannya kami ucapkan terima kasih.\n\nHormat kami,\n\n\n(Panitia)',
  background: null,
  size: 11,
  family: 'sans',
  margin: 25,
  top: 25,
}

async function pickBackground(file: File): Promise<Background> {
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') return { kind: 'pdf', bytes, mime: 'application/pdf' }
  // Convert anything but PNG/JPEG (WebP, HEIC, SVG…) to PNG through the canvas.
  if (file.type === 'image/png' || file.type === 'image/jpeg') return { kind: 'image', bytes, mime: file.type }
  const { imageBytes } = await import('@/lib/bulk')
  const r = await imageBytes(file, { max: 3000 })
  return { kind: 'image', bytes: r.bytes, mime: 'image/png' }
}

function BgPicker({ bg, onChange, onError }: { bg: Background; onChange: (b: Background) => void; onError: (m: string) => void }) {
  const t = useT()
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 hover:bg-muted">
        <ImagePlus className="size-4" />
        {bg ? t('Ganti latar / kop', 'Change background / letterhead') : t('Latar atau kop (gambar/PDF)', 'Background or letterhead (image/PDF)')}
        <input
          type="file"
          accept="image/*,.pdf,application/pdf"
          className="sr-only"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (!f) return
            try {
              onChange(await pickBackground(f))
            } catch {
              onError(t('Gambar ini tidak bisa dibaca.', 'This image could not be read.'))
            }
          }}
        />
      </label>
      {bg && (
        <Button variant="ghost" size="sm" onClick={() => onChange(null)}>
          <X className="size-4" /> {t('Lepas', 'Remove')}
        </Button>
      )}
    </div>
  )
}

function Num({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (n: number) => void; step?: number }) {
  return (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <input type="number" step={step} value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} className={inputCls} />
    </label>
  )
}

function BoxEditor({ b, onChange, onDelete, headers }: { b: Box; onChange: (b: Box) => void; onDelete: () => void; headers: string[] }) {
  const t = useT()
  const set = (p: Partial<Box>) => onChange({ ...b, ...p })
  return (
    <div className="space-y-2 rounded-xl border p-3">
      <div className="flex gap-2">
        <textarea
          rows={b.shrink ? 1 : 3}
          value={b.text}
          onChange={(e) => set({ text: e.target.value })}
          className={inputCls}
          aria-label={t('Teks kotak', 'Box text')}
        />
        <Button variant="ghost" size="icon" onClick={onDelete} aria-label={t('Hapus kotak', 'Delete box')}>
          <Trash2 className="size-4" />
        </Button>
      </div>
      {headers.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {headers.map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => set({ text: `${b.text}{{${h}}}` })}
              className="rounded-md border px-2 py-0.5 font-mono text-xs hover:bg-muted"
            >
              {`{{${h}}}`}
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        <Num label="X %" value={b.x} onChange={(x) => set({ x })} />
        <Num label="Y %" value={b.y} onChange={(y) => set({ y })} />
        <Num label={t('Lebar %', 'Width %')} value={b.w} onChange={(w) => set({ w })} />
        <Num label={t('Ukuran', 'Size')} value={b.size} onChange={(size) => set({ size })} />
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Warna', 'Color')}
          <input type="color" value={b.color} onChange={(e) => set({ color: e.target.value })} className="h-9 w-full rounded-xl border bg-background" />
        </label>
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Rata', 'Align')}
          <select value={b.align} onChange={(e) => set({ align: e.target.value as Box['align'] })} className={inputCls}>
            <option value="left">{t('Kiri', 'Left')}</option>
            <option value="center">{t('Tengah', 'Center')}</option>
            <option value="right">{t('Kanan', 'Right')}</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <select value={b.family} onChange={(e) => set({ family: e.target.value as Box['family'] })} className={inputCls + ' !w-auto'}>
          <option value="sans">Sans</option>
          <option value="serif">Serif</option>
          <option value="mono">Mono</option>
        </select>
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={b.bold} onChange={(e) => set({ bold: e.target.checked })} /> {t('Tebal', 'Bold')}
        </label>
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={b.shrink} onChange={(e) => set({ shrink: e.target.checked })} />
          {t('Satu baris (kecilkan agar muat)', 'One line (shrink to fit)')}
        </label>
      </div>
    </div>
  )
}

export default function MailMerge() {
  const t = useT()
  const route = useRoute()
  const [mode, setMode] = useState<'cert' | 'letter'>(route.slug === 'sertifikat-massal' ? 'cert' : 'cert')
  const [sheet, setSheet] = useState<Sheet | null>(null)
  const [design, setDesign] = useState<Design>(defaultDesign)
  const [letter, setLetter] = useState<Letter>(LETTER)
  const [nameTpl, setNameTpl] = useState('{{Nama}}')
  const [out, setOut] = useState<'zip' | 'one'>('zip')
  const [row, setRow] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')

  const headers = sheet?.headers ?? SAMPLE_HEADERS
  const rows = sheet?.rows ?? []
  const current = rows[Math.min(row, rows.length - 1)] ?? SAMPLE_ROW
  const build = (r: Record<string, string>[]) => (mode === 'cert' ? buildCertificates(design, r) : buildLetters(letter, r))

  const preview = usePdfPreview(() => build([current]), [mode, design, letter, current])

  async function run() {
    setBusy(true)
    setError('')
    try {
      const { blob, fileName } = await runBulk({
        rows,
        build: (r) => build(r),
        name: (r) => fillTemplate(nameTpl, r),
        mode: out,
        oneName: mode === 'cert' ? 'sertifikat' : 'surat',
        onProgress: (d, n) => setProgress(`${d}/${n}`),
      })
      downloadBlob(blob, fileName)
    } catch {
      setError(t('Gagal membuat dokumen. Cek latar/PDF yang dipakai.', 'Could not build the documents. Check the background/PDF used.'))
    } finally {
      setBusy(false)
    }
  }

  const setBox = (b: Box) => setDesign((d) => ({ ...d, boxes: d.boxes.map((x) => (x.id === b.id ? b : x)) }))

  return (
    <div className="space-y-6">
      <Segmented
        label={t('Jenis dokumen', 'Document type')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'cert', label: t('Sertifikat', 'Certificate') },
          { value: 'letter', label: t('Surat', 'Letter') },
        ]}
      />
      <section className="space-y-2">
        <h2 className="text-sm font-semibold">{t('1. Daftar data', '1. Data list')}</h2>
        <DataStep sheet={sheet} onSheet={(s) => { setSheet(s); setRow(0) }} templateHeaders={SAMPLE_HEADERS} templateExample={SAMPLE_ROWS} templateName="data-surat-massal" />
        <p className="text-xs text-muted-foreground">
          {t('Tulis {{Nama Kolom}} di teks; akan diganti isi kolom itu di tiap baris.', 'Write {{Column name}} in the text; it is replaced by that column for every row.')}
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold">{t('2. Desain', '2. Design')}</h2>
          {mode === 'cert' ? (
            <>
              <BgPicker bg={design.background} onChange={(background) => setDesign((d) => ({ ...d, background }))} onError={setError} />
              <div className="flex flex-wrap gap-3 text-sm">
                <Segmented
                  label={t('Arah kertas', 'Orientation')}
                  value={design.landscape ? 'l' : 'p'}
                  onChange={(v) => setDesign((d) => ({ ...d, landscape: v === 'l' }))}
                  options={[
                    { value: 'l', label: t('Lanskap', 'Landscape') },
                    { value: 'p', label: t('Potret', 'Portrait') },
                  ]}
                />
                {!design.background && (
                  <label className="space-y-1 text-xs font-medium text-muted-foreground">
                    {t('Warna bingkai', 'Frame color')}
                    <input type="color" value={design.accent} onChange={(e) => setDesign((d) => ({ ...d, accent: e.target.value }))} className="block h-9 w-16 rounded-xl border bg-background" />
                  </label>
                )}
              </div>
              {design.boxes.map((b) => (
                <BoxEditor key={b.id} b={b} headers={headers} onChange={setBox} onDelete={() => setDesign((d) => ({ ...d, boxes: d.boxes.filter((x) => x.id !== b.id) }))} />
              ))}
              <Button variant="outline" size="sm" onClick={() => setDesign((d) => ({ ...d, boxes: [...d.boxes, box(Math.max(0, ...d.boxes.map((x) => x.id)) + 1, { text: '', y: 70 })] }))}>
                <Plus className="size-4" /> {t('Tambah kotak teks', 'Add text box')}
              </Button>
              <div className="space-y-2 rounded-xl border p-3">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={design.qr.on} onChange={(e) => setDesign((d) => ({ ...d, qr: { ...d.qr, on: e.target.checked } }))} />
                  {t('QR verifikasi (berisi teks)', 'Verification QR (holds text)')}
                </label>
                {design.qr.on && (
                  <>
                    <input value={design.qr.text} onChange={(e) => setDesign((d) => ({ ...d, qr: { ...d.qr, text: e.target.value } }))} className={inputCls} />
                    <div className="grid grid-cols-3 gap-2">
                      <Num label="X %" value={design.qr.x} onChange={(x) => setDesign((d) => ({ ...d, qr: { ...d.qr, x } }))} />
                      <Num label="Y %" value={design.qr.y} onChange={(y) => setDesign((d) => ({ ...d, qr: { ...d.qr, y } }))} />
                      <Num label={t('Sisi %', 'Side %')} value={design.qr.size} onChange={(size) => setDesign((d) => ({ ...d, qr: { ...d.qr, size } }))} />
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <BgPicker bg={letter.background} onChange={(background) => setLetter((l) => ({ ...l, background }))} onError={setError} />
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm hover:bg-muted">
                {t('Ambil teks dari file Word (.docx)', 'Take the text from a Word file (.docx)')}
                <input
                  type="file"
                  accept=".docx"
                  className="sr-only"
                  onChange={async (e) => {
                    const f = e.target.files?.[0]
                    e.target.value = ''
                    if (!f) return
                    try {
                      const text = await docxText(f)
                      setLetter((l) => ({ ...l, text }))
                    } catch {
                      setError(t('File Word ini tidak bisa dibaca.', 'This Word file could not be read.'))
                    }
                  }}
                />
              </label>
              <p className="text-xs text-muted-foreground">{t('Hanya teksnya yang diambil; format Word tidak ikut.', 'Only the text is taken; Word formatting is not kept.')}</p>
              <textarea rows={14} value={letter.text} onChange={(e) => setLetter((l) => ({ ...l, text: e.target.value }))} className={inputCls + ' font-mono'} />
              <div className="flex flex-wrap gap-1">
                {headers.map((h) => (
                  <button key={h} type="button" onClick={() => setLetter((l) => ({ ...l, text: `${l.text}{{${h}}}` }))} className="rounded-md border px-2 py-0.5 font-mono text-xs hover:bg-muted">
                    {`{{${h}}}`}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Num label={t('Ukuran huruf', 'Font size')} value={letter.size} onChange={(size) => setLetter((l) => ({ ...l, size: Math.max(6, size) }))} />
                <Num label={t('Margin (mm)', 'Margin (mm)')} value={letter.margin} onChange={(margin) => setLetter((l) => ({ ...l, margin: Math.max(5, margin) }))} />
                <Num label={t('Margin atas (mm)', 'Top margin (mm)')} value={letter.top} onChange={(top) => setLetter((l) => ({ ...l, top: Math.max(5, top) }))} />
              </div>
              <select value={letter.family} onChange={(e) => setLetter((l) => ({ ...l, family: e.target.value as Letter['family'] }))} className={inputCls + ' !w-auto'}>
                <option value="sans">Sans</option>
                <option value="serif">Serif</option>
                <option value="mono">Mono</option>
              </select>
            </>
          )}
        </section>
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">{t('Pratinjau', 'Preview')}</h2>
          <PreviewImg src={preview.src} busy={preview.busy} alt={t('Pratinjau dokumen', 'Document preview')} rowControls={<RowPicker index={row} count={rows.length} onChange={setRow} />} />
          {!sheet && <p className="text-xs text-muted-foreground">{t('Memakai contoh data sampai file dipilih.', 'Sample data is shown until a file is picked.')}</p>}
          {preview.error && <ErrorNote message={preview.error} />}
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">{t('3. Unduh', '3. Download')}</h2>
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Nama file (ZIP)', 'File name (ZIP)')}
          <input value={nameTpl} onChange={(e) => setNameTpl(e.target.value)} className={inputCls} />
        </label>
        <OutputBar mode={out} onMode={setOut} count={rows.length} busy={busy} progress={progress} onRun={run} />
        {error && <ErrorNote message={error} />}
        <p className="text-xs text-muted-foreground">
          {t('Huruf memakai font bawaan PDF (Latin); karakter di luar itu jadi “?”. Semua diproses di perangkatmu.', 'Text uses the PDF built-in fonts (Latin); other characters become “?”. Everything is processed on your device.')}
        </p>
      </section>
    </div>
  )
}
