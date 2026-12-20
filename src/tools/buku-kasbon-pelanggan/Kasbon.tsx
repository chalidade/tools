import { useState } from 'react'
import { FileSpreadsheet, MessageCircle, Minus, Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// A shop's tab book: each customer's purchases on credit and payments,
// the balance per name, and a polite WhatsApp reminder with the details.

interface Entry {
  id: string
  date: string
  amount: number // + bought on credit, − paid
  note: string
}
interface Customer {
  id: string
  name: string
  phone: string
  entries: Entry[]
}
interface Book {
  shop: string
  customers: Customer[]
}

const balance = (c: Customer) => c.entries.reduce((a, e) => a + e.amount, 0)

export default function Kasbon() {
  const t = useT()
  const [b, setB] = useSaved<Book>('buku-kasbon-pelanggan', () => ({ shop: '', customers: [] }))
  const [sel, setSel] = useState('')
  const [q, setQ] = useState('')
  const [nc, setNc] = useState({ name: '', phone: '' })
  const [entry, setEntry] = useState({ amount: '', note: '', date: todayIso() })
  const cur = b.customers.find((c) => c.id === sel)
  const total = b.customers.reduce((a, c) => a + Math.max(0, balance(c)), 0)
  const list = b.customers.filter((c) => c.name.toLowerCase().includes(q.toLowerCase())).sort((x, y) => balance(y) - balance(x))
  const fmtD = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' })

  const addCustomer = () => {
    if (!nc.name.trim()) return
    const c = { id: rowId(), name: nc.name.trim(), phone: nc.phone.trim(), entries: [] }
    setB({ ...b, customers: [...b.customers, c] })
    setSel(c.id)
    setNc({ name: '', phone: '' })
  }
  const updCur = (p: Partial<Customer>) => cur && setB({ ...b, customers: b.customers.map((c) => (c.id === cur.id ? { ...c, ...p } : c)) })
  const addEntry = (sign: 1 | -1) => {
    if (!cur || !num(entry.amount)) return
    updCur({ entries: [...cur.entries, { id: rowId(), date: entry.date, amount: sign * num(entry.amount), note: entry.note.trim() }] })
    setEntry({ ...entry, amount: '', note: '' })
  }
  const wa = (c: Customer) => {
    const open = c.entries.filter((e) => e.amount > 0).slice(-8)
    const text = t(
      `Assalamualaikum/Halo ${c.name}, mohon maaf mengganggu. Catatan kasbon di ${b.shop || 'warung kami'}:\n${open.map((e) => `- ${fmtD(e.date)} ${e.note || 'belanja'}: ${rp(e.amount)}`).join('\n')}\nSisa yang belum dibayar: ${rp(balance(c))}.\nKapan sempat bisa dilunasi. Terima kasih 🙏`,
      `Hi ${c.name}, sorry to bother you. Your tab at ${b.shop || 'our shop'}:\n${open.map((e) => `- ${fmtD(e.date)} ${e.note || 'purchase'}: ${rp(e.amount)}`).join('\n')}\nBalance due: ${rp(balance(c))}.\nPlease settle when you can. Thank you 🙏`,
    )
    return `https://wa.me/${c.phone.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(text)}`
  }
  const excel = () =>
    saveXlsx(`kasbon-${todayIso()}.xlsx`, [
      { name: t('Saldo', 'Balances'), rows: [[t('Nama', 'Name'), 'HP', t('Sisa', 'Balance')], ...b.customers.map((c) => [c.name, c.phone, balance(c)])], money: [2] },
      { name: t('Riwayat', 'History'), rows: [[t('Tanggal', 'Date'), t('Nama', 'Name'), t('Keterangan', 'Note'), t('Kasbon', 'Credit'), t('Bayar', 'Paid')], ...b.customers.flatMap((c) => c.entries.map((e) => [e.date, c.name, e.note, e.amount > 0 ? e.amount : null, e.amount < 0 ? -e.amount : null]))], money: [3, 4] },
    ])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <Field label={t('Nama warung/toko', 'Shop name')} numeric={false} value={b.shop} onChange={(v) => setB({ ...b, shop: v })} className="min-w-48 flex-1" />
        <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Stats cols={2}>
        <Stat label={t('Total kasbon belum dibayar', 'Total outstanding')} value={rp(total)} tone={total ? 'bad' : undefined} />
        <Stat label={t('Pelanggan berutang', 'Customers owing')} value={b.customers.filter((c) => balance(c) > 0).length} />
      </Stats>

      {cur ? (
        <div className="space-y-3 rounded-xl border p-4">
          <div className="flex items-center justify-between gap-2">
            <div><p className="text-lg font-semibold">{cur.name}</p><p className="text-sm text-muted-foreground">{cur.phone}</p></div>
            <div className="text-right"><p className="text-xs text-muted-foreground">{t('Sisa', 'Balance')}</p><p className={`text-2xl font-bold tabular-nums ${balance(cur) > 0 ? 'text-red-500' : ''}`}>{rp(balance(cur))}</p></div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Field label={t('Nominal', 'Amount')} value={entry.amount} onChange={(v) => setEntry({ ...entry, amount: v })} />
            <Field label={t('Keterangan', 'Note')} numeric={false} value={entry.note} onChange={(v) => setEntry({ ...entry, note: v })} placeholder={t('beras 5 kg, rokok…', 'rice, eggs…')} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal', 'Date')}<input type="date" className={inputCls} value={entry.date} onChange={(e) => setEntry({ ...entry, date: e.target.value })} /></label>
            <div className="flex items-end gap-2">
              <button type="button" onClick={() => addEntry(1)} className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-lg border border-red-500/40 text-sm"><Plus className="size-4" />{t('Kasbon', 'Credit')}</button>
              <button type="button" onClick={() => addEntry(-1)} className="inline-flex h-10 flex-1 items-center justify-center gap-1 rounded-lg bg-brand-fill text-sm font-medium text-brand-ink"><Minus className="size-4" />{t('Bayar', 'Pay')}</button>
            </div>
          </div>
          <ul className="divide-y text-sm">
            {[...cur.entries].reverse().map((e) => (
              <li key={e.id} className="flex items-center gap-2 py-1.5">
                <span className="w-16 text-muted-foreground">{fmtD(e.date)}</span>
                <span className="flex-1">{e.note || (e.amount > 0 ? t('Kasbon', 'Credit') : t('Bayar', 'Payment'))}</span>
                <span className={`tabular-nums ${e.amount > 0 ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}`}>{e.amount > 0 ? '+' : '−'}{rp(Math.abs(e.amount))}</span>
                <button type="button" onClick={() => updCur({ entries: cur.entries.filter((x) => x.id !== e.id) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            {cur.phone && balance(cur) > 0 && <a href={wa(cur)} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink"><MessageCircle className="size-4" />{t('Tagih lewat WA', 'Remind on WhatsApp')}</a>}
            <button type="button" onClick={() => setSel('')} className="inline-flex h-9 items-center rounded-lg border px-3 text-sm">{t('Kembali ke daftar', 'Back to list')}</button>
            <button type="button" onClick={() => confirm(t(`Hapus ${cur.name} dan seluruh catatannya?`, `Delete ${cur.name} and all records?`)) && (setB({ ...b, customers: b.customers.filter((c) => c.id !== cur.id) }), setSel(''))} className="ml-auto text-sm text-muted-foreground hover:text-red-500">{t('Hapus pelanggan', 'Delete customer')}</button>
          </div>
        </div>
      ) : (
        <>
          <input className={inputCls} placeholder={t('Cari nama…', 'Search name…')} value={q} onChange={(e) => setQ(e.target.value)} />
          <ul className="divide-y rounded-xl border">
            {list.map((c) => (
              <li key={c.id}><button type="button" onClick={() => setSel(c.id)} className="flex w-full items-center justify-between p-3 text-left"><span>{c.name}</span><b className={`tabular-nums ${balance(c) > 0 ? 'text-red-500' : 'text-muted-foreground'}`}>{rp(balance(c))}</b></button></li>
            ))}
            {!list.length && <li className="p-4 text-center text-sm text-muted-foreground">{t('Belum ada pelanggan.', 'No customers yet.')}</li>}
          </ul>
          <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
            <Field label={t('Nama pelanggan', 'Customer name')} numeric={false} value={nc.name} onChange={(v) => setNc({ ...nc, name: v })} />
            <Field label={t('No. HP (untuk WA)', 'Phone (for WhatsApp)')} type="tel" value={nc.phone} onChange={(v) => setNc({ ...nc, phone: v })} />
            <button type="button" onClick={addCustomer} className="inline-flex h-10 items-center gap-1 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Tambah', 'Add')}</button>
          </div>
        </>
      )}
      <Note>{t('Catatan tersimpan di perangkat ini saja. Simpan Excel sesekali sebagai cadangan, karena menghapus data browser ikut menghapus catatan.', 'Records stay on this device only. Save to Excel now and then as a backup, since clearing browser data deletes them.')}</Note>
    </div>
  )
}
