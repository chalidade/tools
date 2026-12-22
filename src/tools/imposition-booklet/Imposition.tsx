import { useState } from 'react'
import { BookOpen, Loader2 } from 'lucide-react'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Field, Note, Stat, Stats, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { isPdfFile, openErrorMessage, openPdfDoc } from '@/lib/pdf-doc'
import { impose, printOrder } from './impose'
import { imposePdf, type Output, type Paper } from './pdf'

export default function Imposition() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [count, setCount] = useState('16')
  const [sig, setSig] = useState('0')
  const [front, setFront] = useState('0')
  const [backCover, setBackCover] = useState(true)
  const [o, setO] = useState<Output>({ mode: 'duplex', paper: 'a4', gutter: 0, reverseBacks: false, marks: true })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const pages = Math.max(1, Math.round(num(count)) || 1)
  const plan = impose(pages, Math.round(num(sig)), Math.round(num(front)), backCover)
  const order = printOrder(plan)
  const p = (n: number | null) => (n === null ? '—' : String(n))

  async function open(files: File[]) {
    const f = files[0]
    if (!f) return
    if (!isPdfFile(f)) return setError(t('Pilih file berformat .pdf.', 'Choose a .pdf file.'))
    setError(null)
    setBusy(true)
    try {
      const doc = await openPdfDoc(new Uint8Array(await f.arrayBuffer()))
      setCount(String(doc.getPageCount()))
      setFile(f)
    } catch (e) {
      setError(openErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }
  async function make() {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      for (const out of await imposePdf(file, plan, o)) downloadBlob(out.blob, out.name.replace('booklet', file.name.replace(/\.pdf$/i, '') + '-booklet'))
    } catch (e) {
      setError(openErrorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      {file ? (
        <div className="flex items-center justify-between rounded-xl border p-3 text-sm"><span className="truncate">{file.name} · {pages} {t('halaman', 'pages')}</span><button type="button" onClick={() => setFile(null)} className="text-muted-foreground underline">{t('Ganti', 'Change')}</button></div>
      ) : (
        <FileDrop accept="application/pdf,.pdf" label={t('Tarik file PDF ke sini (atau isi jumlah halaman saja untuk melihat urutan)', 'Drop a PDF here (or just enter a page count to see the order)')} busyLabel={busy ? t('Membuka…', 'Opening…') : undefined} onFiles={open} />
      )}
      {error && <ErrorNote message={error} />}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Jumlah halaman', 'Pages')} value={count} onChange={(v) => !file && setCount(v)} hint={file ? t('dari file', 'from the file') : undefined} />
        <Field label={t('Lembar per katern (0 = satu buku)', 'Sheets per signature (0 = one booklet)')} value={sig} onChange={setSig} hint={t('mis. 4 lembar = 16 halaman per katern', 'e.g. 4 sheets = 16 pages each')} />
        <Field label={t('Halaman kosong di depan', 'Blank pages in front')} value={front} onChange={setFront} />
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={backCover} onChange={(e) => setBackCover(e.target.checked)} />{t('Halaman terakhir tetap jadi sampul belakang (kosong disisipkan sebelumnya)', 'Keep the last page as the back cover (blanks go before it)')}</label>

      <Stats cols={3}>
        <Stat label={t('Lembar kertas', 'Sheets')} value={plan.sheets.length} sub={t(`${plan.sheets.length * 2} sisi cetak`, `${plan.sheets.length * 2} printed sides`)} />
        <Stat label={t('Halaman kosong ditambah', 'Blanks added')} value={plan.blanks} sub={t(`total ${plan.total} halaman`, `${plan.total} pages in all`)} />
        <Stat label={t('Katern', 'Signatures')} value={plan.signatures} />
      </Stats>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2"><p className="text-xs font-medium text-muted-foreground">{t('Urutan cetak (2 halaman per sisi)', 'Print order (2 pages per side)')}</p><CopyButton text={order.join(',')} label={t('Salin urutan', 'Copy order')} /></div>
        <p className="rounded-lg bg-muted/50 p-2 font-mono text-xs break-all">{order.join(',')}</p>
        <div className="max-h-72 overflow-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-background text-xs text-muted-foreground"><tr><th className="p-2 text-left">{t('Lembar', 'Sheet')}</th><th className="text-center">{t('Depan', 'Front')}</th><th className="text-center">{t('Belakang', 'Back')}</th></tr></thead>
            <tbody>
              {plan.sheets.map((s, i) => (
                <tr key={i} className="border-t"><td className="p-2">{i + 1}{plan.signatures > 1 ? <span className="text-xs text-muted-foreground"> · {t('katern', 'sig.')} {s.signature + 1}</span> : null}</td><td className="text-center font-mono tabular-nums">{p(s.front[0])} | {p(s.front[1])}</td><td className="text-center font-mono tabular-nums">{p(s.back[0])} | {p(s.back[1])}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-4 rounded-xl border p-4">
        <div className="flex flex-wrap gap-4">
          <Segmented label={t('Kertas cetak (dilipat dua)', 'Print sheet (folded in half)')} value={o.paper} onChange={(x: Paper) => setO({ ...o, paper: x })} options={[{ value: 'a4', label: t('A4 → buku A5', 'A4 → A5 book') }, { value: 'f4', label: 'F4' }, { value: 'a3', label: t('A3 → buku A4', 'A3 → A4 book') }]} />
          <Segmented label={t('Printer', 'Printer')} value={o.mode} onChange={(x) => setO({ ...o, mode: x })} options={[{ value: 'duplex', label: t('Bisa bolak-balik', 'Duplex') }, { value: 'split', label: t('Manual (2 file)', 'Manual (2 files)') }]} />
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <Field label={t('Jarak lipatan (mm)', 'Gutter at fold (mm)')} value={String(Math.round(o.gutter / 2.835))} onChange={(v) => setO({ ...o, gutter: num(v) * 2.835 })} className="w-40" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={o.marks} onChange={(e) => setO({ ...o, marks: e.target.checked })} />{t('Tanda lipat', 'Fold marks')}</label>
          {o.mode === 'split' && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={o.reverseBacks} onChange={(e) => setO({ ...o, reverseBacks: e.target.checked })} />{t('Sisi belakang urutan terbalik', 'Backs in reverse order')}</label>}
        </div>
        <button type="button" disabled={!file || busy} onClick={make} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50">{busy ? <Loader2 className="size-4 animate-spin" /> : <BookOpen className="size-4" />}{t('Buat PDF siap cetak', 'Make print-ready PDF')}</button>
        <Note>{o.mode === 'duplex' ? t('Cetak bolak-balik dengan pilihan "balik di sisi pendek" (flip on short edge), 100% tanpa diskalakan. Tumpuk, lipat dua, lalu steples di lipatan.', 'Print double-sided with "flip on short edge" at 100% scale. Stack, fold in half and staple at the fold.') : t('Cetak file "depan" dulu, balik tumpukan kertas lalu masukkan lagi, cetak file "belakang". Coba dengan satu lembar dulu untuk melihat arah balik printermu.', 'Print the "front" file, turn the stack over and feed it back, then print the "back" file. Test with one sheet first to learn how your printer turns paper.')}</Note>
      </div>
      <Note>{t('PDF disusun di perangkat ini, tidak diunggah.', 'The PDF is arranged on this device, never uploaded.')}</Note>
    </div>
  )
}
