import { useEffect, useMemo, useState } from 'react'
import { Download, ImagePlus, Plus, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { canvasBlob, decodeImage, newCanvas } from '@/lib/image'
import { addDays, compute, CURRENCIES, invoiceNumber, num, type Line } from './calc'
import { amountWords, buildPdf, money, type InvoiceData } from './pdf'

const KEY = 'tools.invoice'
const inputCls = 'w-full rounded-xl border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'
const today = () => new Date().toLocaleDateString('en-CA')

/** What stays on the device: the business's own details and the invoice counter. */
interface Profile {
  seller: { name: string; address: string }
  logo: string
  qris: string
  payment: string
  signer: string
  taxLabel: string
  taxPercent: string
  currency: string
  counter: number
}

const blankProfile = (): Profile => ({ seller: { name: '', address: '' }, logo: '', qris: '', payment: '', signer: '', taxLabel: 'PPN', taxPercent: '', currency: 'IDR', counter: 1 })
const blankLine = (id: number): Line => ({ id, name: '', qty: '1', price: '' })

function loadProfile(): Profile {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (s && typeof s === 'object') return { ...blankProfile(), ...s }
  } catch {
    /* storage blocked or empty */
  }
  return blankProfile()
}

/** Shrinks a picked image to a small PNG/JPEG data URL so it fits in localStorage. */
async function smallImage(file: File, max: number): Promise<string> {
  const img = await decodeImage(file)
  try {
    const k = Math.min(1, max / Math.max(img.width, img.height))
    const c = newCanvas(img.width * k, img.height * k)
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(img.source, 0, 0, c.width, c.height)
    const blob = await canvasBlob(c, 'image/jpeg', 0.9)
    return await new Promise<string>((res, rej) => {
      const r = new FileReader()
      r.onload = () => res(String(r.result))
      r.onerror = () => rej(r.error)
      r.readAsDataURL(blob)
    })
  } finally {
    img.close()
  }
}

export default function Invoice() {
  const t = useT()
  const [p, setP] = useState(loadProfile)
  const [date, setDate] = useState(today)
  const [termDays, setTermDays] = useState('14')
  const [number, setNumber] = useState(() => invoiceNumber(loadProfile().counter, today()))
  const [buyer, setBuyer] = useState({ name: '', address: '' })
  const [lines, setLines] = useState<Line[]>([blankLine(1)])
  const [discountKind, setDiscountKind] = useState<'amount' | 'percent'>('amount')
  const [discount, setDiscount] = useState('')
  const [downPayment, setDownPayment] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(p))
    } catch {
      /* storage blocked or full */
    }
  }, [p])

  const currency = CURRENCIES.find((c) => c.code === p.currency) ?? CURRENCIES[0]
  const due = num(termDays) > 0 ? addDays(date, Math.round(num(termDays))) : ''
  const sum = useMemo(() => compute(lines, discountKind, discount, p.taxPercent, downPayment, currency.decimals), [lines, discountKind, discount, p.taxPercent, downPayment, currency.decimals])
  const words = amountWords(sum.downPayment ? sum.due : sum.total, currency)

  const setLine = (id: number, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)))
  const setSeller = (patch: Partial<Profile['seller']>) => setP((q) => ({ ...q, seller: { ...q.seller, ...patch } }))

  async function pickImage(kind: 'logo' | 'qris', file: File | undefined) {
    if (!file) return
    setError(null)
    try {
      const url = await smallImage(file, kind === 'logo' ? 400 : 600)
      setP((q) => ({ ...q, [kind]: url }))
    } catch {
      setError(t('Gambar tidak bisa dibuka.', 'The image could not be opened.'))
    }
  }

  async function download() {
    setError(null)
    if (sum.total <= 0) return setError(t('Isi harga item dulu.', 'Enter some item prices first.'))
    setBusy(true)
    try {
      const data: InvoiceData = {
        number,
        date,
        due,
        seller: p.seller,
        buyer,
        logo: p.logo,
        qris: p.qris,
        currency,
        lines,
        discountKind,
        discount,
        taxLabel: p.taxLabel,
        taxPercent: p.taxPercent,
        downPayment,
        payment: p.payment,
        notes,
        signer: p.signer,
      }
      downloadBlob(await buildPdf(data), `${number.replace(/[\\/:*?"<>|\s]+/g, '-') || 'invoice'}.pdf`)
    } catch {
      setError(t('PDF gagal dibuat. Coba lagi.', 'The PDF could not be made. Try again.'))
    } finally {
      setBusy(false)
    }
  }

  // After saving, the next invoice gets the next number and a clean item list.
  function next() {
    const counter = p.counter + 1
    setP((q) => ({ ...q, counter }))
    setNumber(invoiceNumber(counter, date))
    setLines([blankLine(1)])
    setBuyer({ name: '', address: '' })
    setDiscount('')
    setDownPayment('')
    setNotes('')
  }

  const field = (label: string, el: React.ReactNode) => (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      {el}
    </label>
  )
  const picker = (kind: 'logo' | 'qris', label: string) => (
    <div className="space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <div className="flex items-center gap-2">
        {p[kind] ? (
          <>
            <img src={p[kind]} alt="" className="h-12 max-w-24 rounded-lg border bg-white object-contain" />
            <Button variant="ghost" size="icon" aria-label={t('Hapus gambar', 'Remove image')} onClick={() => setP((q) => ({ ...q, [kind]: '' }))}>
              <X />
            </Button>
          </>
        ) : (
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm text-foreground hover:bg-muted">
            <ImagePlus className="size-4" />
            {t('Pilih gambar', 'Choose image')}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => void pickImage(kind, e.target.files?.[0])} />
          </label>
        )}
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <h2 className="text-sm font-semibold">{t('Usaha kamu (tersimpan di perangkat)', 'Your business (kept on this device)')}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {field(t('Nama usaha / nama kamu', 'Business / your name'), <input value={p.seller.name} onChange={(e) => setSeller({ name: e.target.value })} className={inputCls} />)}
          {field(t('Alamat & kontak', 'Address & contact'), <textarea rows={2} value={p.seller.address} onChange={(e) => setSeller({ address: e.target.value })} className={inputCls} />)}
          {field(t('Rekening / cara bayar', 'Bank account / how to pay'), <textarea rows={3} value={p.payment} onChange={(e) => setP({ ...p, payment: e.target.value })} placeholder={t('BCA 123 456 7890 a.n. …', 'Bank, account number, name…')} className={inputCls} />)}
          <div className="space-y-4">
            {field(t('Nama penanda tangan (opsional)', 'Signer name (optional)'), <input value={p.signer} onChange={(e) => setP({ ...p, signer: e.target.value })} className={inputCls} />)}
            <div className="flex flex-wrap gap-6">
              {picker('logo', 'Logo')}
              {picker('qris', 'QRIS')}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold">{t('Invoice ini', 'This invoice')}</h2>
        <div className="grid gap-4 sm:grid-cols-4">
          {field(t('Nomor', 'Number'), <input value={number} onChange={(e) => setNumber(e.target.value)} className={inputCls} />)}
          {field(t('Tanggal', 'Date'), <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />)}
          {field(t('Tempo (hari)', 'Terms (days)'), <input inputMode="numeric" value={termDays} onChange={(e) => setTermDays(e.target.value)} className={inputCls} />)}
          {field(
            t('Mata uang', 'Currency'),
            <select value={p.currency} onChange={(e) => setP({ ...p, currency: e.target.value })} className={inputCls}>
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code}
                </option>
              ))}
            </select>,
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {field(t('Ditagihkan kepada', 'Bill to'), <input value={buyer.name} onChange={(e) => setBuyer({ ...buyer, name: e.target.value })} className={inputCls} />)}
          {field(t('Alamat pelanggan', 'Customer address'), <textarea rows={2} value={buyer.address} onChange={(e) => setBuyer({ ...buyer, address: e.target.value })} className={inputCls} />)}
        </div>
      </section>

      <section className="space-y-3">
        <p className="text-xs font-medium text-muted-foreground">{t('Item', 'Items')}</p>
        {lines.map((l) => (
          <div key={l.id} className="grid grid-cols-[1fr_4.5rem_7.5rem_auto] items-center gap-2">
            <input aria-label={t('Nama item', 'Item name')} value={l.name} onChange={(e) => setLine(l.id, { name: e.target.value })} placeholder={t('Nama item / jasa', 'Item / service')} className={inputCls} />
            <input aria-label={t('Jumlah', 'Qty')} inputMode="decimal" value={l.qty} onChange={(e) => setLine(l.id, { qty: e.target.value })} className={inputCls + ' text-right'} />
            <input aria-label={t('Harga satuan', 'Unit price')} inputMode="decimal" value={l.price} onChange={(e) => setLine(l.id, { price: e.target.value })} placeholder={t('Harga', 'Price')} className={inputCls + ' text-right'} />
            <Button variant="ghost" size="icon" aria-label={t('Hapus item', 'Remove item')} disabled={lines.length === 1} onClick={() => setLines(lines.filter((x) => x.id !== l.id))}>
              <Trash2 />
            </Button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => setLines([...lines, blankLine(Math.max(0, ...lines.map((x) => x.id)) + 1)])}>
          <Plus />
          {t('Tambah item', 'Add item')}
        </Button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Segmented label={t('Diskon dalam', 'Discount in')} value={discountKind} onChange={setDiscountKind} options={[{ value: 'amount', label: currency.symbol }, { value: 'percent', label: '%' }]} />
          <input aria-label={t('Diskon', 'Discount')} inputMode="decimal" value={discount} onChange={(e) => setDiscount(e.target.value)} className={inputCls} />
        </div>
        <div className="grid grid-cols-[6rem_1fr] gap-2">
          {field(t('Pajak', 'Tax'), <input value={p.taxLabel} onChange={(e) => setP({ ...p, taxLabel: e.target.value })} className={inputCls} />)}
          {field('%', <input inputMode="decimal" value={p.taxPercent} onChange={(e) => setP({ ...p, taxPercent: e.target.value })} placeholder="11" className={inputCls} />)}
        </div>
        {field(t('Uang muka (sudah dibayar)', 'Down payment (already paid)'), <input inputMode="decimal" value={downPayment} onChange={(e) => setDownPayment(e.target.value)} className={inputCls} />)}
        {field(t('Catatan', 'Notes'), <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputCls} />)}
      </section>

      <div className="space-y-1 rounded-xl border bg-muted/40 p-4 text-sm">
        <p className="text-muted-foreground">
          Subtotal {money(sum.subtotal, currency)}
          {sum.discount ? ` · ${t('Diskon', 'Discount')} ${money(sum.discount, currency)}` : ''}
          {sum.tax ? ` · ${p.taxLabel || t('Pajak', 'Tax')} ${money(sum.tax, currency)}` : ''}
          {sum.downPayment ? ` · ${t('Uang muka', 'Down payment')} ${money(sum.downPayment, currency)}` : ''}
        </p>
        <p className="text-xl font-semibold tabular-nums">{money(sum.downPayment ? sum.due : sum.total, currency)}</p>
        {words && <p>{words}</p>}
      </div>

      {error && <ErrorNote message={error} />}
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => void download()} disabled={busy}>
          <Download />
          {t('Unduh PDF', 'Download PDF')}
        </Button>
        <Button variant="ghost" onClick={next}>
          {t('Invoice berikutnya', 'Next invoice')}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {t(
          'Data usaha, logo, QRIS, dan nomor terakhir tersimpan di browser ini; tidak dikirim ke mana pun. “Invoice berikutnya” menaikkan nomor dan mengosongkan pelanggan serta item.',
          'Your business details, logo, QRIS and the last number are kept in this browser; nothing is sent anywhere. “Next invoice” bumps the number and clears the customer and items.',
        )}
      </p>
    </div>
  )
}
