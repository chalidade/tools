import { FileSpreadsheet, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Wedding budget: vendors grouped by category with the planned amount, the
// deal price, what has been paid (deposits) and when the rest is due.

interface Item {
  id: string
  cat: string
  name: string
  vendor: string
  plan: number
  deal: number
  paid: number
  due: string
}
interface Budget {
  couple: string
  date: string
  guests: number
  budget: number
  items: Item[]
}

const CATS: [string, string][] = [
  ['Akad & KUA', 'Ceremony'],
  ['Gedung/venue', 'Venue'],
  ['Katering', 'Catering'],
  ['Dekorasi', 'Decoration'],
  ['Rias & busana', 'Make-up & attire'],
  ['Dokumentasi', 'Photo & video'],
  ['Hiburan', 'Entertainment'],
  ['Undangan & souvenir', 'Invitations & favours'],
  ['Seserahan & mahar', 'Gifts & dowry'],
  ['Cincin', 'Rings'],
  ['Lain-lain', 'Other'],
]
const seed = (): Item[] =>
  [
    [0, 'Biaya nikah di luar KUA', 600000],
    [1, 'Sewa gedung', 25000000],
    [2, 'Katering prasmanan', 50000000],
    [3, 'Dekorasi pelaminan', 15000000],
    [4, 'MUA & busana pengantin', 10000000],
    [5, 'Foto & video', 8000000],
    [6, 'MC & musik', 5000000],
    [7, 'Undangan cetak & digital', 3000000],
    [7, 'Souvenir', 4000000],
    [8, 'Seserahan', 5000000],
    [9, 'Cincin kawin', 6000000],
  ].map(([c, name, plan]) => ({ id: rowId(), cat: CATS[c as number][0], name: name as string, vendor: '', plan: plan as number, deal: 0, paid: 0, due: '' }))

export default function Anggaran() {
  const t = useT()
  const [b, setB] = useSaved<Budget>('anggaran-pernikahan', () => ({ couple: '', date: '', guests: 500, budget: 150000000, items: seed() }))
  const cost = (x: Item) => x.deal || x.plan
  const total = b.items.reduce((a, x) => a + cost(x), 0)
  const paid = b.items.reduce((a, x) => a + x.paid, 0)
  const left = total - paid
  const upd = (id: string, p: Partial<Item>) => setB({ ...b, items: b.items.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const soon = b.items.filter((x) => x.due && cost(x) - x.paid > 0).sort((a, c) => a.due.localeCompare(c.due)).slice(0, 5)
  const days = b.date ? Math.ceil((new Date(`${b.date}T12:00:00`).getTime() - new Date(`${todayIso()}T12:00:00`).getTime()) / 86400000) : null
  const catLabel = (c: string) => {
    const pair = CATS.find((x) => x[0] === c)
    return pair ? t(...pair) : c
  }
  const groups = [...new Set([...CATS.map((c) => c[0]), ...b.items.map((x) => x.cat)])].filter((c) => b.items.some((x) => x.cat === c))
  const money = (v: number) => (v ? String(v) : '')
  const fmtD = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' })
  const excel = () =>
    saveXlsx(`anggaran-pernikahan-${todayIso()}.xlsx`, [
      {
        name: t('Anggaran', 'Budget'),
        rows: [[t('Kategori', 'Category'), t('Item', 'Item'), 'Vendor', t('Rencana', 'Planned'), t('Harga deal', 'Deal'), t('Dibayar', 'Paid'), t('Sisa', 'Left'), t('Jatuh tempo', 'Due')], ...b.items.map((x) => [catLabel(x.cat), x.name, x.vendor, x.plan, x.deal || null, x.paid, cost(x) - x.paid, x.due || null])],
        money: [3, 4, 5, 6],
      },
    ])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nama pasangan', 'Couple')} numeric={false} value={b.couple} onChange={(v) => setB({ ...b, couple: v })} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal acara', 'Wedding date')}<input type="date" className={inputCls} value={b.date} onChange={(e) => setB({ ...b, date: e.target.value })} /></label>
        <Field label={t('Jumlah tamu', 'Guests')} value={String(b.guests)} onChange={(v) => setB({ ...b, guests: num(v) })} />
        <Field label={t('Total dana', 'Total budget')} value={money(b.budget)} onChange={(v) => setB({ ...b, budget: num(v) })} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Total biaya', 'Total cost')} value={rp(total)} sub={b.budget ? `${Math.round((total / b.budget) * 100)}% ${t('dari dana', 'of budget')}` : undefined} tone={b.budget && total > b.budget ? 'bad' : undefined} />
        <Stat label={t('Sudah dibayar', 'Paid')} value={rp(paid)} tone="good" />
        <Stat label={t('Sisa bayar', 'Left to pay')} value={rp(left)} />
        <Stat label={b.guests ? t('Per tamu', 'Per guest') : t('Selisih dana', 'Budget gap')} value={b.guests ? rp(total / b.guests) : rp(b.budget - total)} sub={days !== null && days >= 0 ? t(`${days} hari lagi`, `${days} days to go`) : undefined} />
      </Stats>
      {soon.length > 0 && (
        <div className="rounded-xl border p-3 text-sm">
          <p className="mb-1 text-xs font-medium text-muted-foreground">{t('Pembayaran terdekat', 'Upcoming payments')}</p>
          {soon.map((x) => <p key={x.id} className={x.due < todayIso() ? 'text-red-500' : ''}>{fmtD(x.due)} · {x.name}{x.vendor ? ` (${x.vendor})` : ''}: <b>{rp(cost(x) - x.paid)}</b></p>)}
        </div>
      )}

      {groups.map((g) => {
        const list = b.items.filter((x) => x.cat === g)
        return (
          <div key={g} className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-muted-foreground"><span>{catLabel(g)}</span><span>{rp(list.reduce((a, x) => a + cost(x), 0))}</span></div>
            {list.map((x) => (
              <div key={x.id} className="grid grid-cols-2 gap-1.5 rounded-lg border p-2 sm:grid-cols-[1.6fr_1.2fr_1fr_1fr_1fr_1fr_auto] sm:items-center">
                <input className={`${inputCls} py-1.5 text-sm`} value={x.name} onChange={(e) => upd(x.id, { name: e.target.value })} aria-label="Item" />
                <input className={`${inputCls} py-1.5 text-sm`} value={x.vendor} placeholder="Vendor" onChange={(e) => upd(x.id, { vendor: e.target.value })} />
                <input inputMode="decimal" className={`${inputCls} py-1.5 text-sm`} value={money(x.plan)} placeholder={t('Rencana', 'Planned')} onChange={(e) => upd(x.id, { plan: num(e.target.value) })} aria-label={t('Rencana', 'Planned')} />
                <input inputMode="decimal" className={`${inputCls} py-1.5 text-sm`} value={money(x.deal)} placeholder={t('Harga deal', 'Deal')} onChange={(e) => upd(x.id, { deal: num(e.target.value) })} aria-label={t('Harga deal', 'Deal')} />
                <input inputMode="decimal" className={`${inputCls} py-1.5 text-sm`} value={money(x.paid)} placeholder={t('DP/dibayar', 'Paid')} onChange={(e) => upd(x.id, { paid: num(e.target.value) })} aria-label={t('Dibayar', 'Paid')} />
                <input type="date" className={`${inputCls} py-1.5 text-sm`} value={x.due} onChange={(e) => upd(x.id, { due: e.target.value })} aria-label={t('Jatuh tempo pelunasan', 'Balance due')} />
                <button type="button" onClick={() => setB({ ...b, items: b.items.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Remove')} className="justify-self-end text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
              </div>
            ))}
          </div>
        )
      })}
      <div className="flex flex-wrap gap-2">
        <select className="h-10 rounded-lg border bg-background px-2 text-sm" value="" onChange={(e) => e.target.value && setB({ ...b, items: [...b.items, { id: rowId(), cat: e.target.value, name: '', vendor: '', plan: 0, deal: 0, paid: 0, due: '' }] })} aria-label={t('Tambah item', 'Add item')}>
          <option value="">{t('+ Tambah item ke kategori…', '+ Add item to category…')}</option>
          {CATS.map((c) => <option key={c[0]} value={c[0]}>{t(...c)}</option>)}
        </select>
        <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Note>{t('Kolom: item, vendor, rencana, harga deal, sudah dibayar, jatuh tempo pelunasan. Biaya memakai harga deal jika diisi. Tersimpan di perangkat ini saja.', 'Columns: item, vendor, planned, deal price, paid, balance due date. The cost uses the deal price when filled in. Saved on this device only.')}</Note>
    </div>
  )
}
