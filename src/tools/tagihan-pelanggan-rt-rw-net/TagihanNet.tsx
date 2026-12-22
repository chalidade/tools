import { useState } from 'react'
import { ChevronLeft, ChevronRight, FileSpreadsheet, MessageCircle, Plus, Printer, Trash2, X } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { printReceipt, waNumber } from '@/tools/nota-laundry/receipt'

// Billing book for a neighbourhood internet (RT/RW net) operator: packages,
// customers, who has paid this month, who is past the grace period and due
// for isolation, WhatsApp bills and notices, and small payment receipts.

interface Pkg {
  id: string
  name: string
  price: number
}
interface Customer {
  id: string
  name: string
  phone: string
  address: string
  user: string // PPPoE/hotspot username
  pkg: string
  dueDay: number
  active: boolean
}
interface Pay {
  id: string
  cust: string
  period: string
  amount: number
  date: string
}
interface Book {
  isp: string
  account: string
  grace: number
  width: 58 | 80
  pkgs: Pkg[]
  customers: Customer[]
  pays: Pay[]
}

const thisMonth = () => todayIso().slice(0, 7)
const shift = (p: string, d: number) => {
  const [y, m] = p.split('-').map(Number)
  const x = new Date(y, m - 1 + d, 1)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`
}

export default function TagihanNet() {
  const t = useT()
  const [b, setB] = useSaved<Book>('tagihan-pelanggan-rt-rw-net', () => ({
    isp: '',
    account: '',
    grace: 3,
    width: 58,
    pkgs: [
      { id: 'p1', name: '10 Mbps', price: 100000 },
      { id: 'p2', name: '20 Mbps', price: 150000 },
      { id: 'p3', name: '30 Mbps', price: 200000 },
    ],
    customers: [],
    pays: [],
  }))
  const [period, setPeriod] = useState(thisMonth())
  const [tab, setTab] = useState<'tagihan' | 'pelanggan' | 'paket'>('tagihan')
  const [edit, setEdit] = useState<Customer | null>(null)
  const [np, setNp] = useState({ name: '', price: '' })
  const [q, setQ] = useState('')
  const pkg = (c: Customer) => b.pkgs.find((p) => p.id === c.pkg)
  const bill = (c: Customer) => pkg(c)?.price ?? 0
  const paid = (c: Customer) => b.pays.filter((x) => x.cust === c.id && x.period === period).reduce((a, x) => a + x.amount, 0)
  const monthName = (p: string) => new Date(`${p}-15T12:00:00`).toLocaleDateString(locale(), { month: 'long', year: 'numeric' })
  const dueDate = (c: Customer) => `${period}-${String(Math.min(28, c.dueDay)).padStart(2, '0')}`
  const lateDays = (c: Customer) => Math.floor((new Date(`${todayIso()}T12:00:00`).getTime() - new Date(`${dueDate(c)}T12:00:00`).getTime()) / 86400000)
  const state = (c: Customer) => (paid(c) >= bill(c) ? 'lunas' : lateDays(c) > b.grace ? 'isolir' : lateDays(c) > 0 ? 'telat' : 'belum')
  const active = b.customers.filter((c) => c.active)
  const shown = active.filter((c) => `${c.name} ${c.user} ${c.address}`.toLowerCase().includes(q.toLowerCase()))
  const expected = active.reduce((a, c) => a + bill(c), 0)
  const got = b.pays.filter((x) => x.period === period).reduce((a, x) => a + x.amount, 0)
  const isolir = active.filter((c) => state(c) === 'isolir')

  const record = (c: Customer) => {
    const x: Pay = { id: rowId(), cust: c.id, period, amount: bill(c) - paid(c), date: todayIso() }
    setB({ ...b, pays: [...b.pays, x] })
    return x
  }
  const receipt = (c: Customer, x: Pay) =>
    printReceipt(
      t('Bukti bayar', 'Receipt'),
      `<h1>${escapeHtml(b.isp || 'INTERNET')}</h1><hr><p>${escapeHtml(c.name)}${c.user ? ` (${escapeHtml(c.user)})` : ''}</p><p>${t('Paket', 'Plan')}: ${escapeHtml(pkg(c)?.name ?? '')}</p><p>${t('Periode', 'Period')}: ${monthName(x.period)}</p><p>${t('Tanggal bayar', 'Paid on')}: ${new Date(`${x.date}T12:00:00`).toLocaleDateString(locale())}</p><hr><table><tr><td class="big">TOTAL</td><td class="n big">${rp(x.amount)}</td></tr></table><p class="c b">${t('LUNAS', 'PAID')}</p><hr><p class="c">${t('Terima kasih', 'Thank you')}</p>`,
      b.width,
    )
  const wa = (c: Customer, kind: 'tagih' | 'isolir' | 'terima') => {
    const due = bill(c) - paid(c)
    const d = new Date(`${dueDate(c)}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'long' })
    const msg = {
      tagih: t(`Halo ${c.name}, tagihan internet ${b.isp} paket ${pkg(c)?.name} bulan ${monthName(period)} sebesar ${rp(due)}, jatuh tempo ${d}.${b.account ? `\nPembayaran: ${b.account}` : ''}\nTerima kasih 🙏`, `Hi ${c.name}, your ${b.isp} internet bill (${pkg(c)?.name}) for ${monthName(period)} is ${rp(due)}, due ${d}.${b.account ? `\nPay to: ${b.account}` : ''}\nThank you 🙏`),
      isolir: t(`Halo ${c.name}, tagihan internet bulan ${monthName(period)} (${rp(due)}) sudah lewat ${lateDays(c)} hari dari jatuh tempo, sehingga layanan diisolir sementara. Layanan aktif kembali setelah pembayaran.${b.account ? `\nPembayaran: ${b.account}` : ''}`, `Hi ${c.name}, your internet bill for ${monthName(period)} (${rp(due)}) is ${lateDays(c)} days overdue, so the service is suspended. It comes back once paid.${b.account ? `\nPay to: ${b.account}` : ''}`),
      terima: t(`Terima kasih ${c.name}, pembayaran internet bulan ${monthName(period)} sudah kami terima. Layanan aktif.`, `Thank you ${c.name}, we received your internet payment for ${monthName(period)}. Your service is active.`),
    }[kind]
    return `https://wa.me/${waNumber(c.phone)}?text=${encodeURIComponent(msg)}`
  }
  const excel = () =>
    saveXlsx(`tagihan-${period}.xlsx`, [
      { name: monthName(period), rows: [[t('Nama', 'Name'), 'User', t('Paket', 'Plan'), t('Tagihan', 'Bill'), t('Dibayar', 'Paid'), 'Status'], ...active.map((c) => [c.name, c.user, pkg(c)?.name ?? '', bill(c), paid(c), state(c)])], money: [3, 4] },
    ])
  const TAG = { lunas: ['Lunas', 'Paid', 'text-emerald-600 dark:text-emerald-400'], belum: ['Belum', 'Unpaid', 'text-muted-foreground'], telat: ['Telat', 'Late', 'text-amber-600 dark:text-amber-400'], isolir: ['Isolir', 'Suspend', 'text-red-500'] } as const
  const btn = 'inline-flex size-9 items-center justify-center rounded-lg border'

  return (
    <div className="space-y-5">
      <Segmented label={t('Menu', 'Menu')} value={tab} onChange={setTab} options={[{ value: 'tagihan', label: t('Tagihan', 'Bills') }, { value: 'pelanggan', label: t(`Pelanggan (${b.customers.length})`, `Customers (${b.customers.length})`) }, { value: 'paket', label: t('Paket & pengaturan', 'Plans & settings') }]} />

      {tab === 'tagihan' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPeriod(shift(period, -1))} aria-label={t('Bulan sebelumnya', 'Previous month')} className="inline-flex size-10 items-center justify-center rounded-lg border"><ChevronLeft className="size-4" /></button>
            <p className="min-w-36 text-center font-semibold">{monthName(period)}</p>
            <button type="button" onClick={() => setPeriod(shift(period, 1))} aria-label={t('Bulan berikutnya', 'Next month')} className="inline-flex size-10 items-center justify-center rounded-lg border"><ChevronRight className="size-4" /></button>
            <button type="button" onClick={excel} className="ml-auto inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
          </div>
          <Stats cols={3}>
            <Stat label={t('Terkumpul', 'Collected')} value={rp(got)} sub={t(`dari ${rp(expected)}`, `of ${rp(expected)}`)} />
            <Stat label={t('Belum bayar', 'Outstanding')} value={rp(Math.max(0, expected - got))} tone={expected > got ? 'bad' : 'good'} />
            <Stat label={t(`Perlu isolir (> ${b.grace} hari)`, `To suspend (> ${b.grace} days)`)} value={isolir.length} tone={isolir.length ? 'bad' : undefined} sub={isolir.map((c) => c.user || c.name).slice(0, 4).join(', ')} />
          </Stats>
          <input className={inputCls} placeholder={t('Cari nama, user, alamat…', 'Search name, user, address…')} value={q} onChange={(e) => setQ(e.target.value)} />
          <ul className="divide-y rounded-xl border text-sm">
            {shown.map((c) => {
              const st = state(c)
              const last = b.pays.filter((x) => x.cust === c.id && x.period === period).at(-1)
              return (
                <li key={c.id} className="flex flex-wrap items-center gap-2 p-2.5">
                  <span className="min-w-40 flex-1">{c.name}<span className="block text-xs text-muted-foreground">{[c.user, pkg(c)?.name, rp(bill(c)), t(`tgl ${c.dueDay}`, `day ${c.dueDay}`)].filter(Boolean).join(' · ')}</span></span>
                  <span className={`text-xs font-medium ${TAG[st][2]}`}>{t(TAG[st][0], TAG[st][1])}</span>
                  {st !== 'lunas' && <button type="button" onClick={() => receipt(c, record(c))} className="h-9 rounded-lg bg-brand-fill px-3 text-xs font-medium text-brand-ink">{t('Bayar', 'Paid')}</button>}
                  {c.phone && st !== 'lunas' && <a href={wa(c, st === 'isolir' ? 'isolir' : 'tagih')} target="_blank" rel="noopener noreferrer" aria-label={st === 'isolir' ? t('Kirim pemberitahuan isolir', 'Send suspension notice') : t('Kirim tagihan WA', 'Send bill on WhatsApp')} className={btn}><MessageCircle className="size-4" /></a>}
                  {last && <button type="button" onClick={() => receipt(c, last)} aria-label={t('Cetak bukti bayar', 'Print receipt')} className={btn}><Printer className="size-4" /></button>}
                  {c.phone && st === 'lunas' && <a href={wa(c, 'terima')} target="_blank" rel="noopener noreferrer" aria-label={t('Kirim terima kasih', 'Send thanks')} className={btn}><MessageCircle className="size-4" /></a>}
                  {last && <button type="button" onClick={() => setB({ ...b, pays: b.pays.filter((x) => x.id !== last.id) })} aria-label={t('Batalkan pembayaran', 'Undo payment')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button>}
                </li>
              )
            })}
            {!shown.length && <li className="p-4 text-center text-muted-foreground">{t('Belum ada pelanggan aktif.', 'No active customers yet.')}</li>}
          </ul>
        </div>
      )}

      {tab === 'pelanggan' && (
        <div className="space-y-3">
          <ul className="divide-y rounded-xl border text-sm">
            {b.customers.map((c) => (
              <li key={c.id}><button type="button" onClick={() => setEdit(c)} className={`flex w-full items-center justify-between p-2.5 text-left ${c.active ? '' : 'opacity-50'}`}><span>{c.name}<span className="block text-xs text-muted-foreground">{[c.user, c.address].filter(Boolean).join(' · ')}</span></span><span className="text-xs">{pkg(c)?.name}</span></button></li>
            ))}
          </ul>
          <button type="button" onClick={() => setEdit({ id: rowId(), name: '', phone: '', address: '', user: '', pkg: b.pkgs[0]?.id ?? '', dueDay: 10, active: true })} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Pelanggan baru', 'New customer')}</button>
          {edit && (
            <div className="space-y-3 rounded-xl border p-4">
              <div className="flex justify-end"><button type="button" onClick={() => setEdit(null)} aria-label={t('Tutup', 'Close')}><X className="size-4" /></button></div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <Field label={t('Nama', 'Name')} numeric={false} value={edit.name} onChange={(v) => setEdit({ ...edit, name: v })} />
                <Field label={t('No. HP', 'Phone')} type="tel" value={edit.phone} onChange={(v) => setEdit({ ...edit, phone: v })} />
                <Field label={t('User PPPoE/hotspot', 'PPPoE/hotspot user')} numeric={false} value={edit.user} onChange={(v) => setEdit({ ...edit, user: v })} />
                <Field label={t('Alamat', 'Address')} numeric={false} value={edit.address} onChange={(v) => setEdit({ ...edit, address: v })} />
                <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Paket', 'Plan')}<select className={inputCls} value={edit.pkg} onChange={(e) => setEdit({ ...edit, pkg: e.target.value })}>{b.pkgs.map((p) => <option key={p.id} value={p.id}>{p.name} · {rp(p.price)}</option>)}</select></label>
                <Field label={t('Jatuh tempo (tanggal)', 'Due day')} value={String(edit.dueDay)} onChange={(v) => setEdit({ ...edit, dueDay: Math.min(28, Math.max(1, Math.round(num(v)) || 1)) })} />
              </div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} />{t('Aktif berlangganan', 'Active')}</label>
              <div className="flex gap-2">
                <button type="button" onClick={() => edit.name.trim() && (setB({ ...b, customers: b.customers.some((c) => c.id === edit.id) ? b.customers.map((c) => (c.id === edit.id ? edit : c)) : [...b.customers, edit] }), setEdit(null))} className="h-9 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">{t('Simpan', 'Save')}</button>
                {b.customers.some((c) => c.id === edit.id) && <button type="button" onClick={() => confirm(t('Hapus pelanggan ini dan riwayat bayarnya?', 'Delete this customer and payments?')) && (setB({ ...b, customers: b.customers.filter((c) => c.id !== edit.id), pays: b.pays.filter((x) => x.cust !== edit.id) }), setEdit(null))} className="ml-auto text-sm text-muted-foreground hover:text-red-500">{t('Hapus', 'Delete')}</button>}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'paket' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label={t('Nama usaha', 'Business name')} numeric={false} value={b.isp} onChange={(v) => setB({ ...b, isp: v })} />
            <Field label={t('Rekening/QRIS', 'Payment account')} numeric={false} value={b.account} onChange={(v) => setB({ ...b, account: v })} />
            <Field label={t('Masa tenggang (hari)', 'Grace days')} value={String(b.grace)} onChange={(v) => setB({ ...b, grace: Math.round(num(v)) })} />
            <Segmented label={t('Kertas struk', 'Receipt paper')} value={b.width} onChange={(w) => setB({ ...b, width: w })} options={[{ value: 58, label: '58 mm' }, { value: 80, label: '80 mm' }]} />
          </div>
          <ul className="divide-y rounded-xl border text-sm">
            {b.pkgs.map((p) => <li key={p.id} className="flex items-center gap-2 p-2"><span className="flex-1">{p.name}</span><span className="tabular-nums">{rp(p.price)}</span><button type="button" onClick={() => setB({ ...b, pkgs: b.pkgs.filter((x) => x.id !== p.id) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button></li>)}
          </ul>
          <div className="grid grid-cols-[2fr_1fr_auto] items-end gap-2">
            <Field label={t('Nama paket', 'Plan name')} numeric={false} value={np.name} onChange={(v) => setNp({ ...np, name: v })} />
            <Field label={t('Harga/bulan', 'Price/month')} value={np.price} onChange={(v) => setNp({ ...np, price: v })} />
            <button type="button" onClick={() => np.name.trim() && (setB({ ...b, pkgs: [...b.pkgs, { id: rowId(), name: np.name.trim(), price: num(np.price) }] }), setNp({ name: '', price: '' }))} aria-label={t('Tambah paket', 'Add plan')} className="inline-flex h-10 items-center rounded-lg bg-brand-fill px-3 text-brand-ink"><Plus className="size-4" /></button>
          </div>
        </div>
      )}
      <Note>{t('Daftar isolir hanya pengingat: pemutusan tetap dilakukan di router (MikroTik dsb.). Data tersimpan di perangkat ini saja.', 'The suspension list is a reminder only: cutting the service is still done on the router (MikroTik etc.). Data stays on this device only.')}</Note>
    </div>
  )
}
