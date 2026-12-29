import { useState } from 'react'
import { Check, ClipboardCopy, FileText } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { tableFromText } from '@/tools/pembuat-grafik-dari-csv/chart'
import { apaDocx, apaHtml, boundedColumn, copyRich, formatCell } from './apa'

// APA 7 tables from pasted data: bold table number, italic title, only
// horizontal rules, numbers to a fixed number of decimals with the minus
// sign, no leading zero for columns bounded by 1 (r, p, β), first column
// left-aligned; copied as rich text for Word/Google Docs or saved as .docx.

const SAMPLE = `Variabel\tM\tSD\t1\t2\t3
1. Motivasi belajar\t3.874\t0.612\t—\t\t
2. Efikasi diri\t3.512\t0.704\t0.482**\t—\t
3. Prestasi belajar\t78.35\t8.91\t0.356**\t0.411**\t—`

export default function TabelApa() {
  const t = useT()
  const [text, setText] = useState(SAMPLE)
  const [num, setNum] = useState('Table 1')
  const [title, setTitle] = useState('Means, Standard Deviations, and Correlations Among Study Variables')
  const [note, setNote] = useState('N = 120. ** p < .01.')
  const [dp, setDp] = useState(2)
  const [noLead, setNoLead] = useState(true)
  const [lang, setLang] = useState<'en' | 'id'>('en')
  const [done, setDone] = useState(false)
  const tb = tableFromText(text)
  const head = tb?.header ?? []
  const bounded = head.map((_, j) => j > 0 && !!tb && boundedColumn(tb.rows, j))
  const rows = (tb?.rows ?? []).map((r) => head.map((_, j) => (j === 0 ? r[j] ?? '' : formatCell(r[j] ?? '', dp, noLead && bounded[j]))))
  const table = { number: num, title, head, rows, note, align: head.map((_, j) => (j === 0 ? 'l' : 'c') as 'l' | 'c') }
  const html = apaHtml(table)
  const plain = [num, title, [head, ...rows].map((r) => r.join('\t')).join('\n'), note ? `${lang === 'en' ? 'Note' : 'Catatan'}. ${note}` : ''].filter(Boolean).join('\n')
  const copy = async () => { await copyRich(lang === 'id' ? html.replace('<i>Note.</i>', '<i>Catatan.</i>') : html, plain); setDone(true); window.setTimeout(() => setDone(false), 1500) }
  const docx = async () => downloadBlob(await apaDocx(table, lang === 'en' ? 'Note' : 'Catatan'), `${num.replace(/\s+/g, '-').toLowerCase() || 'tabel'}.docx`)

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm"><span>{t('Tempel tabel dari Excel/SPSS (baris pertama judul kolom)', 'Paste a table from Excel/SPSS (first row column titles)')}</span>
        <textarea rows={6} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nomor tabel', 'Table number')} numeric={false} value={num} onChange={setNum} />
        <div className="col-span-2 sm:col-span-3"><Field label={t('Judul (Title Case, dicetak miring)', 'Title (title case, italic)')} numeric={false} value={title} onChange={setTitle} /></div>
      </div>
      <Field label={t('Catatan di bawah tabel', 'Note under the table')} numeric={false} value={note} onChange={setNote} />
      <div className="flex flex-wrap items-end gap-4 text-sm">
        <label className="space-y-1"><span>{t('Desimal', 'Decimals')}</span><select className={`${inputCls} w-20 max-w-20`} value={dp} onChange={(e) => setDp(+e.target.value)}>{[0, 1, 2, 3].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label className="flex h-10 items-center gap-2"><input type="checkbox" checked={noLead} onChange={(e) => setNoLead(e.target.checked)} />{t('Tanpa nol di depan untuk kolom bernilai −1…1 (r, p, β)', 'No leading zero in columns bounded by 1 (r, p, β)')}</label>
        <Segmented label={t('Kata catatan', 'Note word')} value={lang} options={[{ value: 'en', label: 'Note.' }, { value: 'id', label: 'Catatan.' }]} onChange={(v) => setLang(v as 'en' | 'id')} />
      </div>
      <div className="overflow-x-auto rounded-xl border bg-white p-6"><div dangerouslySetInnerHTML={{ __html: lang === 'id' ? html.replace('<i>Note.</i>', '<i>Catatan.</i>') : html }} /></div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void copy()} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">{done ? <Check className="size-4" /> : <ClipboardCopy className="size-4" />}{done ? t('Tersalin', 'Copied') : t('Salin ke Word / Google Docs', 'Copy for Word / Google Docs')}</button>
        <button type="button" onClick={() => void docx()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileText className="size-4" />{t('Unduh .docx', 'Download .docx')}</button>
      </div>
      <Note>{t('Gaya APA 7: nomor tabel tebal, judul miring di baris berikutnya, garis hanya di atas dan bawah judul kolom serta di akhir tabel, tanpa garis vertikal. Angka dibulatkan sama rata; nol di depan dihapus untuk nilai yang tidak mungkin lebih dari 1 (korelasi, p). Tanda bintang dan "<" dipertahankan.', 'APA 7 style: bold table number, italic title on the next line, rules only above and below the column titles and at the end, no vertical lines. Numbers share one precision; the leading zero is dropped for values that cannot exceed 1 (correlations, p). Asterisks and "<" are kept.')}</Note>
    </div>
  )
}
