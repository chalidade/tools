import { useState } from 'react'
import { Copy, FileDown, ImagePlus, Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { addDaysIso } from '@/tools/nota-laundry/receipt'
import { quotePdf } from './pdf'
import { quoteNumber, totals, type Line, type Vat } from './quote'

// Price quotation: your company (logo, address, signer) is remembered; each
// quote has a customer, items with their own discounts, an overall discount,
// VAT (12% on the 11/12 base, or the full 12%), a validity date and terms,
// and comes out as an A4 PDF. Quotes are kept on this device to reopen or
// copy into a new one.

interface Company {
  name: string
  address: string
  contact: string
  logo: string
  signer: string
  signerTitle: string
  place: string
  prefix: string
  next: number
  terms: string
}
interface Quote {
  id: string
  no: number
  date: string
  validDays: string
  toName: string
  attn: string
  toAddress: string
  subject: string
  intro: string
  lines: Line[]
  discPct: boolean
  disc: string
  vat: Vat
  terms: string
}
interface Store {
  company: Company
  quotes: Quote[]
}

const newLine = (): Line => ({ id: rowId(), name: '', desc: '', qty: '1', unit: 'pcs', price: '', disc: '' })

export default function Quotation() {
  const t = useT()
  const [s, setS] = useSaved<Store>('penawaran-harga-quotation', () => ({
    company: { name: '', address: '', contact: '', logo: '', signer: '', signerTitle: '', place: '', prefix: 'QUO', next: 1, terms: t('Harga belum termasuk ongkos kirim.\nPembayaran: DP 50%, pelunasan sebelum barang dikirim.\nWaktu pengerjaan 7 hari kerja setelah DP diterima.', 'Prices exclude shipping.\nPayment: 50% deposit, balance before delivery.\nLead time 7 working days after the deposit.') },
    quotes: [],
  }))
  const c = s.company
  const blank = (): Quote => ({ id: '', no: c.next, date: todayIso(), validDays: '14', toName: '', attn: '', toAddress: '', subject: '', intro: t('Dengan hormat, bersama ini kami sampaikan penawaran harga sebagai berikut:', 'Please find our quotation below:'), lines: [newLine()], discPct: true, disc: '', vat: 'none', terms: c.terms })
  const [q, setQ] = useState<Quote>(blank)
  const [tab, setTab] = useState<'quote' | 'saved' | 'company'>('quote')
  const setC = (x: Partial<Company>) => setS({ ...s, company: { ...c, ...x } })
  const setLine = (id: string, x: Partial<Line>) => setQ({ ...q, lines: q.lines.map((l) => (l.id === id ? { ...l, ...x } : l)) })
  const parsed = q.lines.map((l) => ({ qty: num(l.qty), price: num(l.price), disc: num(l.disc) }))
  const tt = totals(parsed, { pct: q.discPct, value: num(q.disc) }, q.vat)
  const number = quoteNumber(c.prefix, q.date, q.no)
  const valid = num(q.validDays) > 0 ? addDaysIso(q.date, Math.round(num(q.validDays))) : ''
  const usable = q.toName.trim() && q.lines.some((l) => l.name.trim() && num(l.price) > 0)

  const save = () => {
    const x = { ...q, id: q.id || rowId() }
    setS({ ...s, company: { ...c, next: q.id ? c.next : c.next + 1 }, quotes: q.id ? s.quotes.map((y) => (y.id === x.id ? x : y)) : [x, ...s.quotes] })
    setQ(x)
    return x
  }
  const pdf = async () => {
    const x = save()
    const lines = x.lines.filter((l) => l.name.trim())
    const tx = totals(lines.map((l) => ({ qty: num(l.qty), price: num(l.price), disc: num(l.disc) })), { pct: x.discPct, value: num(x.disc) }, x.vat)
    const blob = await quotePdf({
      number,
      date: x.date,
      validUntil: valid,
      company: { name: c.name, address: c.address, contact: c.contact, logo: c.logo || undefined },
      to: { name: x.toName, attn: x.attn, address: x.toAddress },
      subject: x.subject,
      intro: x.intro,
      lines: lines.map((l) => ({ name: l.name, desc: l.desc, qty: num(l.qty), unit: l.unit, price: num(l.price), disc: num(l.disc) })),
      totals: tx,
      discountLabel: x.discPct ? `${t('Diskon', 'Discount')} ${num(x.disc)}%` : t('Diskon', 'Discount'),
      vat: x.vat,
      terms: x.terms,
      place: c.place,
      signer: c.signer,
      signerTitle: c.signerTitle,
    })
    downloadBlob(blob, `${number.replace(/\//g, '-')}${x.toName ? `-${x.toName.replace(/[^\w]+/g, '-')}` : ''}.pdf`)
  }
  const logo = (f: File) => {
    if (f.size > 1_500_000) return
    const r = new FileReader()
    r.onload = () => setC({ logo: String(r.result) })
    r.readAsDataURL(f)
  }
  const fmtD = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <div className="space-y-5">
      <Segmented label={t('Menu', 'Menu')} value={tab} onChange={setTab} options={[{ value: 'quote', label: t('Penawaran', 'Quote') }, { value: 'saved', label: t(`Tersimpan (${s.quotes.length})`, `Saved (${s.quotes.length})`) }, { value: 'company', label: t('Perusahaan', 'Company') }]} />

      {tab === 'company' && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t('Nama perusahaan', 'Company name')} numeric={false} value={c.name} onChange={(v) => setC({ name: v })} />
            <Field label={t('Kontak (telp, email, web)', 'Contact (phone, e-mail, web)')} numeric={false} value={c.contact} onChange={(v) => setC({ contact: v })} />
            <Field label={t('Alamat', 'Address')} numeric={false} value={c.address} onChange={(v) => setC({ address: v })} className="sm:col-span-2" />
            <Field label={t('Penanda tangan', 'Signed by')} numeric={false} value={c.signer} onChange={(v) => setC({ signer: v })} />
            <Field label={t('Jabatan', 'Title')} numeric={false} value={c.signerTitle} onChange={(v) => setC({ signerTitle: v })} />
            <Field label={t('Kota', 'City')} numeric={false} value={c.place} onChange={(v) => setC({ place: v })} />
            <Field label={t('Awalan nomor', 'Number prefix')} numeric={false} value={c.prefix} onChange={(v) => setC({ prefix: v })} hint={quoteNumber(c.prefix, todayIso(), c.next)} />
          </div>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Syarat & ketentuan bawaan', 'Default terms')}
            <textarea rows={3} className={inputCls} value={c.terms} onChange={(e) => setC({ terms: e.target.value })} />
          </label>
          <div className="flex items-center gap-3">
            {c.logo && <img src={c.logo} alt="" className="h-12 max-w-32 rounded border bg-white object-contain p-1" />}
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm"><ImagePlus className="size-4" />{t('Logo (PNG/JPG)', 'Logo (PNG/JPG)')}<input type="file" accept="image/png,image/jpeg" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) logo(f); e.target.value = '' }} /></label>
            {c.logo && <button type="button" onClick={() => setC({ logo: '' })} className="text-sm text-muted-foreground">{t('Hapus logo', 'Remove logo')}</button>}
          </div>
        </div>
      )}

      {tab === 'quote' && (
        <div className="space-y-4">
          {!c.name && <p className="rounded-xl border border-dashed p-3 text-sm">{t('Isi data perusahaan dulu di menu Perusahaan, supaya muncul di kop penawaran.', 'Fill in your company under Company first, so it shows on the letterhead.')}</p>}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label={t('Kepada (perusahaan/nama)', 'To (company/name)')} numeric={false} value={q.toName} onChange={(v) => setQ({ ...q, toName: v })} />
            <Field label={t('Up. (kontak)', 'Attn.')} numeric={false} value={q.attn} onChange={(v) => setQ({ ...q, attn: v })} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal', 'Date')}<input type="date" className={inputCls} value={q.date} onChange={(e) => setQ({ ...q, date: e.target.value })} /></label>
            <Field label={t('Berlaku (hari)', 'Valid (days)')} value={q.validDays} onChange={(v) => setQ({ ...q, validDays: v })} hint={valid ? fmtD(valid) : undefined} />
            <Field label={t('Alamat penerima', 'Recipient address')} numeric={false} value={q.toAddress} onChange={(v) => setQ({ ...q, toAddress: v })} className="col-span-2" />
            <Field label={t('Perihal', 'Subject')} numeric={false} value={q.subject} onChange={(v) => setQ({ ...q, subject: v })} className="col-span-2" placeholder={t('Penawaran pengadaan …', 'Quotation for …')} />
          </div>

          <div className="space-y-2">
            {q.lines.map((l, i) => (
              <div key={l.id} className="grid grid-cols-6 gap-2 rounded-xl border p-2 sm:grid-cols-[2fr_0.6fr_0.6fr_1fr_0.6fr_1fr_auto]">
                <input className={`${inputCls} col-span-6 sm:col-span-1`} value={l.name} onChange={(e) => setLine(l.id, { name: e.target.value })} placeholder={t(`Item ${i + 1}`, `Item ${i + 1}`)} aria-label={t('Nama item', 'Item name')} />
                <input className={`${inputCls} col-span-2 sm:col-span-1`} inputMode="decimal" value={l.qty} onChange={(e) => setLine(l.id, { qty: e.target.value })} aria-label={t('Jumlah', 'Qty')} />
                <input className={`${inputCls} col-span-2 sm:col-span-1`} value={l.unit} onChange={(e) => setLine(l.id, { unit: e.target.value })} aria-label={t('Satuan', 'Unit')} />
                <input className={`${inputCls} col-span-2 sm:col-span-1`} inputMode="decimal" value={l.price} onChange={(e) => setLine(l.id, { price: e.target.value })} placeholder={t('Harga', 'Price')} aria-label={t('Harga satuan', 'Unit price')} />
                <input className={`${inputCls} col-span-2 sm:col-span-1`} inputMode="decimal" value={l.disc} onChange={(e) => setLine(l.id, { disc: e.target.value })} placeholder={t('Disk %', 'Disc %')} aria-label={t('Diskon %', 'Discount %')} />
                <p className="col-span-3 self-center text-right text-sm font-medium tabular-nums sm:col-span-1">{rp(tt.lines[i])}</p>
                <button type="button" onClick={() => setQ({ ...q, lines: q.lines.length > 1 ? q.lines.filter((x) => x.id !== l.id) : [newLine()] })} aria-label={t('Hapus item', 'Remove item')} className="col-span-1 justify-self-end text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
                <input className={`${inputCls} col-span-6 text-sm sm:col-span-7`} value={l.desc} onChange={(e) => setLine(l.id, { desc: e.target.value })} placeholder={t('Keterangan / spesifikasi (opsional)', 'Description / spec (optional)')} aria-label={t('Keterangan', 'Description')} />
              </div>
            ))}
            <button type="button" onClick={() => setQ({ ...q, lines: [...q.lines, newLine()] })} className="inline-flex items-center gap-1 text-sm text-brand-2"><Plus className="size-4" />{t('Tambah item', 'Add item')}</button>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <Segmented label={t('Diskon total', 'Overall discount')} value={q.discPct ? 'pct' : 'rp'} onChange={(v) => setQ({ ...q, discPct: v === 'pct' })} options={[{ value: 'pct', label: '%' }, { value: 'rp', label: 'Rp' }]} />
            <div className="w-36"><Field label={q.discPct ? t('Diskon %', 'Discount %') : t('Diskon Rp', 'Discount Rp')} value={q.disc} onChange={(v) => setQ({ ...q, disc: v })} /></div>
            <Segmented<Vat> label="PPN" value={q.vat} onChange={(vat) => setQ({ ...q, vat })} options={[{ value: 'none', label: t('Tanpa PPN', 'No VAT') }, { value: 'ppn11', label: t('12% × DPP 11/12', '12% × 11/12 base') }, { value: 'ppn12', label: t('12% penuh (barang mewah)', 'Full 12% (luxury)') }]} />
          </div>
          <Stats cols={4}>
            <Stat label="Subtotal" value={rp(tt.subtotal)} sub={tt.lineDiscount ? t(`sudah dipotong diskon item ${rp(tt.lineDiscount)}`, `after item discounts of ${rp(tt.lineDiscount)}`) : undefined} />
            <Stat label={t('Diskon', 'Discount')} value={rp(tt.discount)} />
            <Stat label="PPN" value={rp(tt.vat)} sub={q.vat === 'ppn11' ? `DPP ${rp(tt.dpp)}` : undefined} />
            <Stat label={`Total · ${number}`} value={rp(tt.total)} />
          </Stats>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Kalimat pembuka', 'Opening line')}
            <textarea rows={2} className={inputCls} value={q.intro} onChange={(e) => setQ({ ...q, intro: e.target.value })} />
          </label>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Syarat & ketentuan', 'Terms & conditions')}
            <textarea rows={3} className={inputCls} value={q.terms} onChange={(e) => setQ({ ...q, terms: e.target.value })} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!usable} onClick={() => void pdf()} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50"><FileDown className="size-4" />{t('Simpan & unduh PDF', 'Save & download PDF')}</button>
            {q.id && <button type="button" onClick={() => setQ(blank())} className="h-10 rounded-lg border px-3 text-sm">{t('Penawaran baru', 'New quote')}</button>}
          </div>
        </div>
      )}

      {tab === 'saved' && (
        <ul className="divide-y rounded-xl border text-sm">
          {s.quotes.map((x) => {
            const tx = totals(x.lines.map((l) => ({ qty: num(l.qty), price: num(l.price), disc: num(l.disc) })), { pct: x.discPct, value: num(x.disc) }, x.vat)
            return (
              <li key={x.id} className="flex flex-wrap items-center gap-2 p-3">
                <button type="button" onClick={() => { setQ(x); setTab('quote') }} className="min-w-0 flex-1 text-left">
                  <span className="block font-medium">{x.toName || '-'} · {rp(tx.total)}</span>
                  <span className="text-xs text-muted-foreground">{quoteNumber(c.prefix, x.date, x.no)} · {fmtD(x.date)}{x.subject && ` · ${x.subject}`}</span>
                </button>
                <button type="button" onClick={() => { setQ({ ...x, id: '', no: c.next, date: todayIso(), lines: x.lines.map((l) => ({ ...l, id: rowId() })) }); setTab('quote') }} aria-label={t('Salin jadi penawaran baru', 'Copy as a new quote')} className="rounded-lg border p-2"><Copy className="size-4" /></button>
                <button type="button" onClick={() => setS({ ...s, quotes: s.quotes.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Delete')} className="rounded-lg border p-2 text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
              </li>
            )
          })}
          {!s.quotes.length && <li className="p-3 text-muted-foreground">{t('Belum ada penawaran tersimpan.', 'No saved quotes yet.')}</li>}
        </ul>
      )}
      <Note>{t('PPN sejak 2025: 12% dari DPP nilai lain 11/12 harga untuk barang dan jasa umum (efektif 11%), atau 12% penuh untuk barang mewah. Data tersimpan di perangkat ini dan PDF dibuat tanpa mengunggah apa pun.', 'VAT since 2025: 12% on a base of 11/12 of the price for ordinary goods and services (11% in effect), or the full 12% for luxury goods. Data stays on this device and the PDF is made without uploading anything.')}</Note>
    </div>
  )
}
