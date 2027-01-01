import { Download, Plus, Printer, Search, Trash2 } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Field, Note, Stat, Stats, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { CATALOG_KEY, DDC, blankBook, callNumber, isbnOk, type Book } from './books'

// A small library catalogue (school, TBM, masjid, office): books with
// author, publisher, year, ISBN (checked), DDC class, copies and shelf →
// call numbers, search, Excel in and out, and spine labels to print
// (library name, class, author code, title letter). Peminjaman Buku reads
// this catalogue.

interface S { lib: string; books: Book[] }
const SAMPLE: [string, string, string, string, string, string, string][] = [
  ['Laskar Pelangi', 'Andrea Hirata', 'Bentang Pustaka', '2005', '9789793062792', '899.221 3', '3'],
  ['Bumi Manusia', 'Pramoedya Ananta Toer', 'Hasta Mitra', '1980', '', '899.221 3', '2'],
  ['Sejarah Nasional Indonesia', 'Marwati Djoened Poesponegoro', 'Balai Pustaka', '2008', '', '959.8', '1'],
  ['Fiqih Islam', 'Sulaiman Rasjid', 'Sinar Baru Algensindo', '2012', '', '2X4.1', '2'],
  ['Matematika untuk SMA Kelas X', 'Tim Penyusun', 'Kemendikbudristek', '2022', '', '510', '5'],
  ['The Little Prince', 'Antoine de Saint-Exupéry', 'Gramedia', '2019', '', '843', '1'],
]

export default function Katalog() {
  const t = useT()
  const [s, setS] = useSaved<S>(CATALOG_KEY, () => ({ lib: 'Perpustakaan SD Negeri 1', books: SAMPLE.map(([title, author, publisher, year, isbn, ddc, copies], i) => blankBook({ code: `B${String(i + 1).padStart(4, '0')}`, title, author, publisher, year, isbn, ddc, copies, shelf: ddc.slice(0, 1) + '00' })) }))
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState<string | null>(null)
  const [paste, setPaste] = useState('')
  const nextCode = () => `B${String(s.books.reduce((m, b) => Math.max(m, Number(b.code.replace(/\D/g, '')) || 0), 0) + 1).padStart(4, '0')}`
  const upd = (id: string, p: Partial<Book>) => setS({ ...s, books: s.books.map((b) => (b.id === id ? { ...b, ...p } : b)) })
  const shown = s.books.filter((b) => !q.trim() || [b.title, b.author, b.publisher, b.isbn, b.code, b.ddc].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
  const copies = s.books.reduce((a, b) => a + (Number(b.copies) || 0), 0)
  const classes = new Set(s.books.map((b) => b.ddc.trim().slice(0, 1))).size
  const importRows = () => {
    const rows = paste.split(/\r?\n/).map((l) => l.split('\t')).filter((c) => c[0]?.trim())
    if (!rows.length) return
    const body = /judul|title/i.test(rows[0][0]) ? rows.slice(1) : rows
    let n = Number(nextCode().slice(1))
    setS({ ...s, books: [...s.books, ...body.map((c) => blankBook({ code: `B${String(n++).padStart(4, '0')}`, title: c[0]?.trim() ?? '', author: c[1]?.trim() ?? '', publisher: c[2]?.trim() ?? '', year: c[3]?.trim() ?? '', isbn: c[4]?.trim() ?? '', ddc: c[5]?.trim() ?? '', copies: c[6]?.trim() || '1' }))] })
    setPaste('')
  }
  const labels = (list: Book[]) => printHtml(t('Label punggung', 'Spine labels'), `<style>.g{display:grid;grid-template-columns:repeat(5,36mm);gap:3mm;justify-content:start}.l{width:36mm;height:48mm;border:1px solid #000;border-radius:2mm;box-sizing:border-box;display:flex;flex-direction:column;text-align:center;font-family:Arial,sans-serif;break-inside:avoid;overflow:hidden}.h{font-size:7.5px;font-weight:700;border-bottom:1px solid #000;padding:2mm 1mm;line-height:1.2}.b{flex:1;display:flex;flex-direction:column;justify-content:center;font-size:17px;font-weight:700;line-height:1.35}</style><div class="g">${list.flatMap((b) => Array.from({ length: Math.max(1, Number(b.copies) || 1) }, () => { const [c, a, tl] = callNumber(b); return `<div class="l"><div class="h">${escapeHtml(s.lib)}</div><div class="b"><div>${escapeHtml(c)}</div><div>${escapeHtml(a)}</div><div>${escapeHtml(tl)}</div></div></div>` })).join('')}</div>`)
  const excel = () => saveXlsx('katalog-buku.xlsx', [{ name: t('Katalog', 'Catalogue'), rows: [[t('Kode', 'Code'), t('Judul', 'Title'), t('Pengarang', 'Author'), t('Penerbit', 'Publisher'), t('Tahun', 'Year'), 'ISBN', 'DDC', t('No. panggil', 'Call number'), t('Eksemplar', 'Copies'), t('Rak', 'Shelf')], ...s.books.map((b) => [b.code, b.title, b.author, b.publisher, b.year, b.isbn, b.ddc, callNumber(b).join(' '), Number(b.copies) || 0, b.shelf])] }])

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2"><Field label={t('Nama perpustakaan (di label)', 'Library name (on labels)')} numeric={false} value={s.lib} onChange={(v) => setS({ ...s, lib: v })} /></div>
      <Stats cols={3}>
        <Stat label={t('Judul', 'Titles')} value={s.books.length} />
        <Stat label={t('Eksemplar', 'Copies')} value={copies} />
        <Stat label={t('Kelas DDC', 'DDC classes')} value={classes} />
      </Stats>
      <div className="relative"><Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" /><input className={`${inputCls} pl-9`} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Cari judul, pengarang, ISBN, kode…', 'Search title, author, ISBN, code…')} aria-label={t('Cari', 'Search')} /></div>
      <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="p-1">{t('Kode', 'Code')}</th><th className="p-1">{t('Judul', 'Title')}</th><th className="p-1">{t('Pengarang', 'Author')}</th><th className="p-1">{t('No. panggil', 'Call no.')}</th><th className="p-1 text-right">{t('Eks.', 'Copies')}</th><th /></tr></thead>
        <tbody>{shown.map((b) => { const ok = isbnOk(b.isbn); return (<Fragment key={b.id}>
          <tr className={`cursor-pointer border-b ${edit === b.id ? 'bg-brand-2/10' : ''}`} onClick={() => setEdit(edit === b.id ? null : b.id)}>
            <td className="p-1 font-mono text-xs">{b.code}</td><td className="p-1 font-medium">{b.title || t('(tanpa judul)', '(untitled)')}{ok === false && <span className="ml-1 text-xs text-red-500">ISBN?</span>}</td><td className="p-1">{b.author}</td><td className="p-1 font-mono text-xs whitespace-nowrap">{callNumber(b).join(' / ')}</td><td className="p-1 text-right">{b.copies}</td>
            <td className="p-1 whitespace-nowrap"><button type="button" onClick={(e) => { e.stopPropagation(); labels([b]) }} aria-label={t('Cetak label', 'Print label')} className="rounded border p-1"><Printer className="size-3.5" /></button></td>
          </tr>
          {edit === b.id && <tr><td colSpan={6} className="p-2"><div className="grid gap-2 sm:grid-cols-3">
            <Field label={t('Judul', 'Title')} numeric={false} value={b.title} onChange={(v) => upd(b.id, { title: v })} />
            <Field label={t('Pengarang', 'Author')} numeric={false} value={b.author} onChange={(v) => upd(b.id, { author: v })} hint={t('"Nama Belakang, Depan" untuk mengatur kata entri', '"Surname, Given" to set the entry word')} />
            <Field label={t('Penerbit', 'Publisher')} numeric={false} value={b.publisher} onChange={(v) => upd(b.id, { publisher: v })} />
            <Field label={t('Tahun', 'Year')} numeric={false} value={b.year} onChange={(v) => upd(b.id, { year: v })} />
            <Field label="ISBN" numeric={false} value={b.isbn} onChange={(v) => upd(b.id, { isbn: v })} hint={ok === false ? t('angka cek tidak cocok', 'check digit mismatch') : ok ? t('valid', 'valid') : ''} />
            <label className="space-y-1 text-sm"><span>DDC</span><div className="flex gap-1"><select className={`${inputCls} w-24 max-w-24`} value="" onChange={(e) => e.target.value && upd(b.id, { ddc: e.target.value })} aria-label={t('Kelas utama', 'Main class')}><option value="">{t('kelas', 'class')}</option>{DDC.map(([c, i, e]) => <option key={c} value={c}>{c} {t(i, e)}</option>)}</select><input className={inputCls} value={b.ddc} onChange={(e) => upd(b.id, { ddc: e.target.value })} aria-label="DDC" /></div></label>
            <Field label={t('Eksemplar', 'Copies')} value={b.copies} onChange={(v) => upd(b.id, { copies: v })} />
            <Field label={t('Rak / lokasi', 'Shelf')} numeric={false} value={b.shelf} onChange={(v) => upd(b.id, { shelf: v })} />
            <Field label={t('Kode buku', 'Book code')} numeric={false} value={b.code} onChange={(v) => upd(b.id, { code: v })} />
          </div><button type="button" onClick={() => setS({ ...s, books: s.books.filter((x) => x.id !== b.id) })} className="mt-2 inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs text-red-500"><Trash2 className="size-3.5" />{t('Hapus buku', 'Delete book')}</button></td></tr>}
        </Fragment>) })}</tbody>
      </table></div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => { const b = blankBook({ code: nextCode() }); setS({ ...s, books: [b, ...s.books] }); setEdit(b.id); setQ('') }} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Buku', 'Book')}</button>
        <button type="button" onClick={() => labels(shown)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t(`Cetak label punggung (${shown.reduce((a, b) => a + Math.max(1, Number(b.copies) || 1), 0)})`, `Print spine labels (${shown.reduce((a, b) => a + Math.max(1, Number(b.copies) || 1), 0)})`)}</button>
        <button type="button" onClick={() => void excel()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />Excel</button>
      </div>
      <details className="rounded-xl border p-3 text-sm"><summary className="cursor-pointer font-medium">{t('Tempel banyak buku dari Excel', 'Paste many books from Excel')}</summary>
        <p className="mt-2 text-xs text-muted-foreground">{t('Kolom: Judul, Pengarang, Penerbit, Tahun, ISBN, DDC, Eksemplar', 'Columns: Title, Author, Publisher, Year, ISBN, DDC, Copies')}</p>
        <textarea rows={4} className={`${inputCls} mt-1 h-auto py-2 font-mono text-xs`} value={paste} onChange={(e) => setPaste(e.target.value)} />
        <button type="button" onClick={importRows} className="mt-2 h-9 rounded-lg border px-3">{t('Tambahkan', 'Add')}</button>
      </details>
      <Note>{t('Nomor panggil = nomor kelas DDC / 3 huruf kata entri pengarang (nama terakhir, atau bagian sebelum koma) / huruf pertama judul. Label punggung 36 × 48 mm, satu per eksemplar. Katalog ini dipakai juga oleh alat Peminjaman Buku; data tersimpan di peramban ini.', 'Call number = DDC class / 3 letters of the author entry (last name, or the part before a comma) / first letter of the title. Spine labels are 36 × 48 mm, one per copy. Peminjaman Buku uses this catalogue too; data stays in this browser.')}</Note>
    </div>
  )
}
