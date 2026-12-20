import { useState } from 'react'
import { ChevronLeft, ChevronRight, FileSpreadsheet, MessageCircle, Plus, Printer, Trash2, X } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { amountWords } from '@/tools/kwitansi/pdf'
import { waNumber } from '@/tools/nota-laundry/receipt'

// Monthly rent book for boarding houses and rentals: rooms and tenants, who
// has paid this month, receipts with the amount in words, and WhatsApp
// reminders before or after the due day.

interface Room {
  id: string
  name: string
  tenant: string
  phone: string
  rent: number
  dueDay: number
}
interface Payment {
  id: string
  room: string
  period: string // YYYY-MM
  amount: number
  date: string
  method: string
  no: number
}
interface Book {
  property: string
  owner: string
  account: string
  next: number
  rooms: Room[]
  payments: Payment[]
}

const thisMonth = () => todayIso().slice(0, 7)
const shiftMonth = (p: string, d: number) => {
  const [y, m] = p.split('-').map(Number)
  const x = new Date(y, m - 1 + d, 1)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`
}

export default function SewaBulanan() {
  const t = useT()
  const [b, setB] = useSaved<Book>('kwitansi-sewa-bulanan', () => ({ property: '', owner: '', account: '', next: 1, rooms: [], payments: [] }))
  const [period, setPeriod] = useState(thisMonth())
  const [pay, setPay] = useState<{ room: Room; amount: string; date: string; method: string } | null>(null)
  const [edit, setEdit] = useState<Room | null>(null)
  const monthName = (p: string) => new Date(`${p}-15T12:00:00`).toLocaleDateString(locale(), { month: 'long', year: 'numeric' })
  const paidFor = (r: Room) => b.payments.filter((x) => x.room === r.id && x.period === period)
  const paidSum = (r: Room) => paidFor(r).reduce((a, x) => a + x.amount, 0)
  const status = (r: Room) => {
    const due = r.rent - paidSum(r)
    if (due <= 0) return 'lunas'
    const today = todayIso()
    const dueDate = `${period}-${String(Math.min(28, r.dueDay)).padStart(2, '0')}`
    return today > dueDate ? 'telat' : 'belum'
  }
  const occupied = b.rooms.filter((r) => r.tenant.trim())
  const collected = b.payments.filter((x) => x.period === period).reduce((a, x) => a + x.amount, 0)
  const expected = occupied.reduce((a, r) => a + r.rent, 0)
  const fmtD = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })
  const noText = (n: number) => `KW-${String(n).padStart(4, '0')}`

  const receipt = (x: Payment) => {
    const r = b.rooms.find((y) => y.id === x.room)
    const box = `<div style="border:1.5px solid #000;padding:14px 18px;margin-bottom:18px;break-inside:avoid"><div style="display:flex;justify-content:space-between"><h1>${t('KWITANSI', 'RECEIPT')}</h1><p>No. ${noText(x.no)}</p></div><table style="margin-top:8px"><tr><td style="width:34%">${t('Sudah terima dari', 'Received from')}</td><td><b>${escapeHtml(r?.tenant ?? '')}</b></td></tr><tr><td>${t('Uang sejumlah', 'The sum of')}</td><td><i>${escapeHtml(amountWords(x.amount))}</i></td></tr><tr><td>${t('Untuk pembayaran', 'Being payment for')}</td><td>${t('Sewa', 'Rent')} ${escapeHtml(r?.name ?? '')}${b.property ? ` ${escapeHtml(b.property)}` : ''}, ${t('bulan', 'month of')} ${monthName(x.period)}${x.method ? ` (${escapeHtml(x.method)})` : ''}</td></tr></table><div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:14px"><div style="border:1.5px solid #000;padding:6px 14px;font-size:16px;font-weight:700">${rp(x.amount)}</div><div style="text-align:center">${fmtD(x.date)}<br><br><br><br>( ${escapeHtml(b.owner || '________________')} )</div></div></div>`
    printHtml(`${t('Kwitansi', 'Receipt')} ${noText(x.no)}`, box)
  }
  const waRemind = (r: Room) => {
    const due = r.rent - paidSum(r)
    const text = t(
      `Halo ${r.tenant}, mengingatkan sewa ${r.name}${b.property ? ` ${b.property}` : ''} bulan ${monthName(period)} sebesar ${rp(due)}, jatuh tempo tanggal ${r.dueDay}.${b.account ? `\nPembayaran ke: ${b.account}` : ''}\nAbaikan pesan ini jika sudah membayar. Terima kasih 🙏`,
      `Hi ${r.tenant}, a reminder that rent for ${r.name}${b.property ? ` ${b.property}` : ''} for ${monthName(period)} is ${rp(due)}, due on day ${r.dueDay}.${b.account ? `\nPay to: ${b.account}` : ''}\nPlease ignore this if you have paid. Thank you 🙏`,
    )
    return `https://wa.me/${waNumber(r.phone)}?text=${encodeURIComponent(text)}`
  }
  const waThanks = (r: Room, x: Payment) => {
    const text = t(
      `Terima kasih ${r.tenant}, pembayaran sewa ${r.name} bulan ${monthName(x.period)} sebesar ${rp(x.amount)} sudah kami terima pada ${fmtD(x.date)} (kwitansi ${noText(x.no)}).`,
      `Thank you ${r.tenant}, we received your rent for ${r.name}, ${monthName(x.period)}: ${rp(x.amount)} on ${fmtD(x.date)} (receipt ${noText(x.no)}).`,
    )
    return `https://wa.me/${waNumber(r.phone)}?text=${encodeURIComponent(text)}`
  }
  const savePay = () => {
    if (!pay || !num(pay.amount)) return
    const x: Payment = { id: rowId(), room: pay.room.id, period, amount: num(pay.amount), date: pay.date, method: pay.method.trim(), no: b.next }
    setB({ ...b, next: b.next + 1, payments: [...b.payments, x] })
    setPay(null)
    receipt(x)
  }
  const saveRoom = () => {
    if (!edit || !edit.name.trim()) return
    setB({ ...b, rooms: b.rooms.some((r) => r.id === edit.id) ? b.rooms.map((r) => (r.id === edit.id ? edit : r)) : [...b.rooms, edit] })
    setEdit(null)
  }
  const excel = () =>
    saveXlsx(`sewa-${period}.xlsx`, [
      { name: monthName(period), rows: [[t('Kamar', 'Room'), t('Penyewa', 'Tenant'), t('Sewa', 'Rent'), t('Dibayar', 'Paid'), 'Status'], ...b.rooms.map((r) => [r.name, r.tenant, r.rent, paidSum(r), r.tenant ? status(r) : '-'])], money: [2, 3] },
      { name: t('Pembayaran', 'Payments'), rows: [[t('No', 'No'), t('Tanggal', 'Date'), t('Periode', 'Period'), t('Kamar', 'Room'), t('Penyewa', 'Tenant'), t('Jumlah', 'Amount'), t('Cara', 'Method')], ...b.payments.map((x) => { const r = b.rooms.find((y) => y.id === x.room); return [noText(x.no), x.date, x.period, r?.name ?? '', r?.tenant ?? '', x.amount, x.method] })], money: [5] },
    ])
  const TAG = { lunas: ['Lunas', 'Paid', 'text-emerald-600 dark:text-emerald-400'], belum: ['Belum', 'Unpaid', 'text-muted-foreground'], telat: ['Telat', 'Late', 'text-red-500'] } as const

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Field label={t('Nama kos/kontrakan', 'Property name')} numeric={false} value={b.property} onChange={(v) => setB({ ...b, property: v })} />
        <Field label={t('Nama pemilik (tanda tangan)', 'Owner (signature)')} numeric={false} value={b.owner} onChange={(v) => setB({ ...b, owner: v })} />
        <Field label={t('Rekening/QRIS untuk pengingat', 'Account for reminders')} numeric={false} value={b.account} onChange={(v) => setB({ ...b, account: v })} placeholder="BCA 123456 a.n. …" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setPeriod(shiftMonth(period, -1))} aria-label={t('Bulan sebelumnya', 'Previous month')} className="inline-flex size-10 items-center justify-center rounded-lg border"><ChevronLeft className="size-4" /></button>
        <p className="min-w-36 text-center font-semibold">{monthName(period)}</p>
        <button type="button" onClick={() => setPeriod(shiftMonth(period, 1))} aria-label={t('Bulan berikutnya', 'Next month')} className="inline-flex size-10 items-center justify-center rounded-lg border"><ChevronRight className="size-4" /></button>
        <button type="button" onClick={excel} className="ml-auto inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Stats cols={3}>
        <Stat label={t('Terkumpul', 'Collected')} value={rp(collected)} sub={t(`dari ${rp(expected)}`, `of ${rp(expected)}`)} />
        <Stat label={t('Belum bayar', 'Outstanding')} value={rp(Math.max(0, expected - collected))} tone={expected > collected ? 'bad' : 'good'} />
        <Stat label={t('Kamar terisi', 'Occupied')} value={`${occupied.length} / ${b.rooms.length}`} />
      </Stats>

      <ul className="divide-y rounded-xl border text-sm">
        {b.rooms.map((r) => {
          const st = status(r)
          const pays = paidFor(r)
          return (
            <li key={r.id} className="flex flex-wrap items-center gap-2 p-3">
              <button type="button" onClick={() => setEdit(r)} className="min-w-40 flex-1 text-left"><b>{r.name}</b> {r.tenant || <span className="text-muted-foreground">{t('(kosong)', '(vacant)')}</span>}<span className="block text-xs text-muted-foreground">{rp(r.rent)} · {t('jatuh tempo tgl', 'due day')} {r.dueDay}</span></button>
              {r.tenant && <span className={`text-xs font-medium ${TAG[st][2]}`}>{t(TAG[st][0], TAG[st][1])}{st !== 'lunas' && paidSum(r) ? ` (${t('kurang', 'short')} ${rp(r.rent - paidSum(r))})` : ''}</span>}
              {r.tenant && st !== 'lunas' && <button type="button" onClick={() => setPay({ room: r, amount: String(r.rent - paidSum(r)), date: todayIso(), method: '' })} className="h-9 rounded-lg bg-brand-fill px-3 text-xs font-medium text-brand-ink">{t('Terima bayar', 'Record payment')}</button>}
              {r.tenant && r.phone && st !== 'lunas' && <a href={waRemind(r)} target="_blank" rel="noopener noreferrer" aria-label={t('Ingatkan via WA', 'Remind on WhatsApp')} className="inline-flex size-9 items-center justify-center rounded-lg border"><MessageCircle className="size-4" /></a>}
              {pays.map((x) => (
                <span key={x.id} className="inline-flex items-center gap-1">
                  <button type="button" onClick={() => receipt(x)} aria-label={`${t('Cetak kwitansi', 'Print receipt')} ${noText(x.no)}`} className="inline-flex h-9 items-center gap-1 rounded-lg border px-2 text-xs"><Printer className="size-3.5" />{noText(x.no)}</button>
                  {r.phone && <a href={waThanks(r, x)} target="_blank" rel="noopener noreferrer" aria-label={t('Kirim tanda terima WA', 'Send receipt on WhatsApp')} className="inline-flex size-9 items-center justify-center rounded-lg border"><MessageCircle className="size-3.5" /></a>}
                  <button type="button" onClick={() => confirm(t('Hapus pembayaran ini?', 'Delete this payment?')) && setB({ ...b, payments: b.payments.filter((y) => y.id !== x.id) })} aria-label={t('Hapus pembayaran', 'Delete payment')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button>
                </span>
              ))}
            </li>
          )
        })}
        {!b.rooms.length && <li className="p-4 text-center text-muted-foreground">{t('Belum ada kamar.', 'No rooms yet.')}</li>}
      </ul>
      <button type="button" onClick={() => setEdit({ id: rowId(), name: t(`Kamar ${b.rooms.length + 1}`, `Room ${b.rooms.length + 1}`), tenant: '', phone: '', rent: b.rooms.at(-1)?.rent ?? 0, dueDay: b.rooms.at(-1)?.dueDay ?? 5 })} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah kamar', 'Add room')}</button>

      {pay && (
        <div className="space-y-3 rounded-xl border p-4">
          <div className="flex items-center justify-between"><p className="font-semibold">{pay.room.name} · {pay.room.tenant} · {monthName(period)}</p><button type="button" onClick={() => setPay(null)} aria-label={t('Tutup', 'Close')}><X className="size-4" /></button></div>
          <div className="grid grid-cols-3 gap-3">
            <Field label={t('Jumlah', 'Amount')} value={pay.amount} onChange={(v) => setPay({ ...pay, amount: v })} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal bayar', 'Paid on')}<input type="date" className={inputCls} value={pay.date} onChange={(e) => setPay({ ...pay, date: e.target.value })} /></label>
            <Field label={t('Cara bayar', 'Method')} numeric={false} value={pay.method} onChange={(v) => setPay({ ...pay, method: v })} placeholder={t('tunai / transfer', 'cash / transfer')} />
          </div>
          {num(pay.amount) > 0 && <p className="text-xs italic text-muted-foreground">{amountWords(num(pay.amount))}</p>}
          <button type="button" onClick={savePay} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Simpan & cetak kwitansi', 'Save & print receipt')}</button>
        </div>
      )}
      {edit && (
        <div className="space-y-3 rounded-xl border p-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label={t('Nama/nomor kamar', 'Room')} numeric={false} value={edit.name} onChange={(v) => setEdit({ ...edit, name: v })} />
            <Field label={t('Penyewa (kosongkan jika kosong)', 'Tenant (empty if vacant)')} numeric={false} value={edit.tenant} onChange={(v) => setEdit({ ...edit, tenant: v })} />
            <Field label={t('No. HP penyewa', 'Tenant phone')} type="tel" value={edit.phone} onChange={(v) => setEdit({ ...edit, phone: v })} />
            <Field label={t('Sewa per bulan', 'Monthly rent')} value={edit.rent ? String(edit.rent) : ''} onChange={(v) => setEdit({ ...edit, rent: num(v) })} />
            <Field label={t('Jatuh tempo (tanggal)', 'Due day of month')} value={String(edit.dueDay)} onChange={(v) => setEdit({ ...edit, dueDay: Math.min(28, Math.max(1, Math.round(num(v)) || 1)) })} />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={saveRoom} className="h-9 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">{t('Simpan', 'Save')}</button>
            <button type="button" onClick={() => setEdit(null)} className="h-9 rounded-lg border px-3 text-sm">{t('Batal', 'Cancel')}</button>
            {b.rooms.some((r) => r.id === edit.id) && <button type="button" onClick={() => confirm(t('Hapus kamar ini beserta riwayat bayarnya?', 'Delete this room and its payments?')) && (setB({ ...b, rooms: b.rooms.filter((r) => r.id !== edit.id), payments: b.payments.filter((x) => x.room !== edit.id) }), setEdit(null))} className="ml-auto text-sm text-muted-foreground hover:text-red-500">{t('Hapus kamar', 'Delete room')}</button>}
          </div>
        </div>
      )}
      <Note>{t('Data tersimpan di perangkat ini saja. Simpan Excel sesekali sebagai cadangan.', 'Data stays on this device only. Save to Excel now and then as a backup.')}</Note>
    </div>
  )
}
