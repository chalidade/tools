import { BookOpen, Download, Plus, Printer, Trash2, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { readCatalog, type Book } from '@/tools/katalog-buku-sederhana/books'
import { addDaysIso } from '@/tools/nota-laundry/receipt'

// Library circulation: members, books from Katalog Buku Sederhana (or a
// quick title typed in), loans with a due date, returns with a late fine
// per day, copies still on the shelf, overdue list to print, Excel.

interface Member { id: string; name: string; info: string }
interface Loan { id: string; book: string; title: string; member: string; out: string; due: string; back: string; fine: number; finePaid: boolean }
interface S { days: string; fine: string; max: string; members: Member[]; loans: Loan[]; extra: Book[] }

const diff = (a: string, b: string) => Math.round((new Date(`${a}T12:00`).getTime() - new Date(`${b}T12:00`).getTime()) / 864e5)

export default function Peminjaman() {
  const t = useT()
  const today = todayIso()
  const [catalog] = useState<Book[]>(() => readCatalog())
  const [s, setS] = useSaved<S>('peminjaman-buku', () => {
    const m = [['Aisyah Putri', '5A'], ['Bima Saputra', '5B'], ['Citra Dewi', '6A']].map(([name, info]) => ({ id: rowId(), name, info }))
    const books = readCatalog()
    const b0 = books[0], b1 = books[1]
    const loans: Loan[] = b0 && b1 ? [
      { id: rowId(), book: b0.id, title: b0.title, member: m[0].id, out: addDaysIso(today, -10), due: addDaysIso(today, -3), back: '', fine: 0, finePaid: false },
      { id: rowId(), book: b1.id, title: b1.title, member: m[1].id, out: addDaysIso(today, -2), due: addDaysIso(today, 5), back: '', fine: 0, finePaid: false },
    ] : []
    return { days: '7', fine: '500', max: '2', members: m, loans, extra: [] }
  })
  const [member, setMember] = useState(s.members[0]?.id ?? '')
  const [bq, setBq] = useState('')
  const [err, setErr] = useState('')
  const books = [...catalog, ...s.extra]
  const active = s.loans.filter((l) => !l.back)
  const onLoan = (id: string) => active.filter((l) => l.book === id).length
  const avail = (b: Book) => Math.max(0, (Number(b.copies) || 1) - onLoan(b.id))
  const late = (l: Loan) => Math.max(0, diff(l.back || today, l.due))
  const fineOf = (l: Loan) => late(l) * num(s.fine)
  const nameOf = (id: string) => s.members.find((m) => m.id === id)?.name ?? '?'
  const matches = bq.trim() ? books.filter((b) => [b.title, b.author, b.code].join(' ').toLowerCase().includes(bq.trim().toLowerCase())).slice(0, 6) : []
  const lend = (b: Book) => {
    setErr('')
    if (!member) return setErr(t('Pilih anggota dulu.', 'Pick a member first.'))
    if (!avail(b)) return setErr(t('Semua eksemplar sedang dipinjam.', 'All copies are out.'))
    if (active.filter((l) => l.member === member).length >= (Number(s.max) || 99)) return setErr(t(`Batas pinjam ${s.max} buku per anggota.`, `Limit is ${s.max} books per member.`))
    setS({ ...s, loans: [{ id: rowId(), book: b.id, title: b.title, member, out: today, due: addDaysIso(today, Number(s.days) || 7), back: '', fine: 0, finePaid: false }, ...s.loans] }); setBq('')
  }
  const quickBook = () => { if (!bq.trim()) return; const b: Book = { id: rowId(), code: '', title: bq.trim(), author: '', publisher: '', year: '', isbn: '', ddc: '', copies: '1', shelf: '' }; setS({ ...s, extra: [...s.extra, b] }); lend(b) }
  const giveBack = (l: Loan) => setS({ ...s, loans: s.loans.map((x) => (x.id === l.id ? { ...x, back: today, fine: fineOf(l) } : x)) })
  const undo = (l: Loan) => setS({ ...s, loans: s.loans.map((x) => (x.id === l.id ? { ...x, back: '', fine: 0, finePaid: false } : x)) })
  const overdue = active.filter((l) => l.due < today)
  const unpaid = s.loans.filter((l) => l.back && l.fine > 0 && !l.finePaid).reduce((a, l) => a + l.fine, 0)
  const dstr = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
  const printOverdue = () => printHtml(t('Buku terlambat', 'Overdue books'), `<h1>${escapeHtml(t('Daftar Buku Terlambat Dikembalikan', 'Overdue Books'))}</h1><p>${escapeHtml(dstr(today))}</p><table><thead><tr><th>${escapeHtml(t('Peminjam', 'Borrower'))}</th><th>${escapeHtml(t('Judul', 'Title'))}</th><th>${escapeHtml(t('Jatuh tempo', 'Due'))}</th><th class="n">${escapeHtml(t('Terlambat', 'Days late'))}</th><th class="n">${escapeHtml(t('Denda', 'Fine'))}</th></tr></thead><tbody>${overdue.map((l) => `<tr><td>${escapeHtml(nameOf(l.member))}</td><td>${escapeHtml(l.title)}</td><td>${escapeHtml(dstr(l.due))}</td><td class="n">${late(l)}</td><td class="n">${escapeHtml(rp(fineOf(l)))}</td></tr>`).join('')}</tbody></table>`)
  const excel = () => saveXlsx('peminjaman-buku.xlsx', [{ name: t('Peminjaman', 'Loans'), rows: [[t('Peminjam', 'Borrower'), t('Judul', 'Title'), t('Pinjam', 'Out'), t('Jatuh tempo', 'Due'), t('Kembali', 'Returned'), t('Terlambat (hari)', 'Days late'), t('Denda', 'Fine'), t('Denda lunas', 'Fine paid')], ...s.loans.map((l) => [nameOf(l.member), l.title, l.out, l.due, l.back, late(l), l.back ? l.fine : fineOf(l), l.finePaid ? '✓' : ''])], money: [6] }])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3 sm:max-w-xl">
        <Field label={t('Lama pinjam (hari)', 'Loan days')} value={s.days} onChange={(v) => setS({ ...s, days: v })} />
        <Field label={t('Denda per hari', 'Fine per day')} value={s.fine} onChange={(v) => setS({ ...s, fine: v })} />
        <Field label={t('Maks. buku/anggota', 'Max books/member')} value={s.max} onChange={(v) => setS({ ...s, max: v })} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Sedang dipinjam', 'On loan')} value={active.length} />
        <Stat label={t('Terlambat', 'Overdue')} value={overdue.length} tone={overdue.length ? 'bad' : 'good'} />
        <Stat label={t('Denda belum dibayar', 'Unpaid fines')} value={rp(unpaid)} tone={unpaid ? 'bad' : undefined} />
        <Stat label={t('Buku di katalog', 'Books in catalogue')} value={catalog.length} sub={catalog.length ? '' : t('isi di Katalog Buku Sederhana', 'fill in the Simple Book Catalogue')} />
      </Stats>
      <div className="space-y-3 rounded-xl border p-3">
        <div className="text-sm font-medium">{t('Pinjam buku', 'Lend a book')}</div>
        <div className="flex flex-wrap gap-2">
          <select className={`${inputCls} w-56 max-w-56`} value={member} onChange={(e) => setMember(e.target.value)} aria-label={t('Anggota', 'Member')}>{s.members.map((m) => <option key={m.id} value={m.id}>{m.name} {m.info && `(${m.info})`}</option>)}</select>
          <input className={`${inputCls} min-w-0 flex-1 basis-60`} value={bq} onChange={(e) => setBq(e.target.value)} placeholder={t('Cari judul, pengarang atau kode buku', 'Search title, author or code')} aria-label={t('Cari buku', 'Search book')} />
        </div>
        {matches.length > 0 && <div className="space-y-1">{matches.map((b) => <div key={b.id} className="flex items-center gap-2 text-sm"><span className="font-mono text-xs text-muted-foreground">{b.code}</span><span className="flex-1">{b.title} <span className="text-muted-foreground">· {b.author}</span></span><span className={`text-xs ${avail(b) ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>{t(`tersedia ${avail(b)}/${b.copies || 1}`, `${avail(b)}/${b.copies || 1} in`)}</span><button type="button" onClick={() => lend(b)} disabled={!avail(b)} className="inline-flex h-8 items-center gap-1 rounded-lg bg-brand-fill px-3 text-xs font-medium text-brand-ink disabled:opacity-40"><BookOpen className="size-3.5" />{t('Pinjam', 'Lend')}</button></div>)}</div>}
        {bq.trim() && !matches.length && <button type="button" onClick={quickBook} className="h-9 rounded-lg border px-3 text-sm">{t(`Pinjamkan "${bq.trim()}" (tidak ada di katalog)`, `Lend "${bq.trim()}" (not in the catalogue)`)}</button>}
        {err && <ErrorNote message={err} />}
        <p className="text-xs text-muted-foreground">{t(`Jatuh tempo: ${dstr(addDaysIso(today, Number(s.days) || 7))}`, `Due: ${dstr(addDaysIso(today, Number(s.days) || 7))}`)}</p>
      </div>
      <div className="space-y-1"><div className="text-sm font-medium">{t('Sedang dipinjam', 'On loan')}</div>
        {[...active].sort((a, b) => a.due.localeCompare(b.due)).map((l) => (
          <div key={l.id} className={`flex flex-wrap items-center gap-2 rounded-lg border p-2 text-sm ${l.due < today ? 'border-red-500/60' : ''}`}>
            <span className="font-medium">{nameOf(l.member)}</span><span className="flex-1">{l.title}</span>
            <span className={`text-xs ${l.due < today ? 'font-semibold text-red-500' : 'text-muted-foreground'}`}>{l.due < today ? t(`terlambat ${late(l)} hari · ${rp(fineOf(l))}`, `${late(l)} days late · ${rp(fineOf(l))}`) : t(`kembali ${dstr(l.due)}`, `due ${dstr(l.due)}`)}</span>
            <button type="button" onClick={() => giveBack(l)} className="h-8 rounded-lg bg-brand-fill px-3 text-xs font-medium text-brand-ink">{t('Kembalikan', 'Return')}</button>
          </div>))}
        {!active.length && <p className="text-sm text-muted-foreground">{t('Tidak ada buku yang dipinjam.', 'No books on loan.')}</p>}
      </div>
      <details className="rounded-xl border p-3 text-sm"><summary className="cursor-pointer font-medium">{t(`Riwayat pengembalian (${s.loans.length - active.length})`, `Return history (${s.loans.length - active.length})`)}</summary>
        <div className="mt-2 space-y-1">{s.loans.filter((l) => l.back).map((l) => <div key={l.id} className="flex flex-wrap items-center gap-2"><span>{nameOf(l.member)}</span><span className="flex-1 text-muted-foreground">{l.title} · {dstr(l.out)} → {dstr(l.back)}</span>{l.fine > 0 && <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={l.finePaid} onChange={(e) => setS({ ...s, loans: s.loans.map((x) => (x.id === l.id ? { ...x, finePaid: e.target.checked } : x)) })} />{t(`denda ${rp(l.fine)} lunas`, `fine ${rp(l.fine)} paid`)}</label>}<button type="button" onClick={() => undo(l)} aria-label={t('Batalkan pengembalian', 'Undo return')} className="rounded border p-1"><Undo2 className="size-3.5" /></button></div>)}</div>
      </details>
      <details className="rounded-xl border p-3 text-sm"><summary className="cursor-pointer font-medium">{t(`Anggota (${s.members.length})`, `Members (${s.members.length})`)}</summary>
        <div className="mt-2 space-y-1">{s.members.map((m) => <div key={m.id} className="flex items-center gap-2"><input className={`${inputCls} min-w-0 flex-1`} value={m.name} onChange={(e) => setS({ ...s, members: s.members.map((x) => (x.id === m.id ? { ...x, name: e.target.value } : x)) })} aria-label={t('Nama', 'Name')} /><input className={`${inputCls} w-32 max-w-32`} value={m.info} placeholder={t('kelas / no. HP', 'class / phone')} onChange={(e) => setS({ ...s, members: s.members.map((x) => (x.id === m.id ? { ...x, info: e.target.value } : x)) })} aria-label={t('Keterangan', 'Info')} /><span className="w-16 text-xs text-muted-foreground">{active.filter((l) => l.member === m.id).length} {t('pinjam', 'out')}</span><button type="button" disabled={active.some((l) => l.member === m.id)} onClick={() => setS({ ...s, members: s.members.filter((x) => x.id !== m.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500 disabled:opacity-30"><Trash2 className="size-4" /></button></div>)}
          <button type="button" onClick={() => { const m = { id: rowId(), name: '', info: '' }; setS({ ...s, members: [...s.members, m] }); setMember(m.id) }} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3"><Plus className="size-4" />{t('Anggota', 'Member')}</button></div>
      </details>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={printOverdue} disabled={!overdue.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-40"><Printer className="size-4" />{t('Cetak daftar terlambat', 'Print overdue list')}</button>
        <button type="button" onClick={() => void excel()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />Excel</button>
      </div>
      <Note>{t('Daftar buku diambil dari alat Katalog Buku Sederhana di peramban yang sama; judul yang belum ada di katalog bisa langsung dipinjamkan. Denda = hari terlambat × denda per hari, dihitung saat buku dikembalikan. Data tersimpan di peramban ini.', 'Books come from the Simple Book Catalogue in this same browser; a title not in the catalogue can still be lent. Fine = days late × fine per day, fixed when the book is returned. Data stays in this browser.')}</Note>
    </div>
  )
}
