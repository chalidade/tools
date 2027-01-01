import { MessageCircle, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { addDaysIso, printReceipt, waNumber } from '@/tools/nota-laundry/receipt'

// AC service receipt: shop, customer, units serviced and the jobs done
// (preset prices for cleaning, freon top-up, moving, install, parts) with
// quantity → total, warranty end and the next cleaning date; printed on a
// 58/80 mm thermal roll or sent to the customer on WhatsApp. Receipt
// numbers count up on this device.

interface Job { id: string; name: string; qty: string; price: string }
interface S { shop: string; shopPhone: string; tech: string; no: string; date: string; cust: string; phone: string; addr: string; units: string; jobs: Job[]; warranty: string; nextMonths: string; paper: '58' | '80'; dp: string }

const PRESETS: [string, string, string][] = [
  ['Cuci AC split 0,5–1 PK', 'AC split cleaning 0.5–1 HP', '75000'],
  ['Cuci AC split 1,5–2 PK', 'AC split cleaning 1.5–2 HP', '90000'],
  ['Tambah freon R32', 'R32 refrigerant top-up', '150000'],
  ['Isi freon full R32', 'R32 full recharge', '350000'],
  ['Bongkar pasang AC', 'Move AC (remove & reinstall)', '350000'],
  ['Pasang baru (pipa 3 m)', 'New install (3 m pipe)', '300000'],
  ['Pipa tambahan per meter', 'Extra pipe per metre', '110000'],
  ['Ganti kapasitor', 'Replace capacitor', '175000'],
  ['Las/tambal kebocoran', 'Weld/fix leak', '200000'],
  ['Cek & perbaikan', 'Check & repair', '100000'],
]

export default function NotaAc() {
  const t = useT()
  const [s, setS] = useSaved<S>('nota-servis-ac', () => ({
    shop: 'Sejuk Teknik', shopPhone: '0812-0000-0000', tech: '', no: '1', date: todayIso(), cust: '', phone: '', addr: '', units: '1× Daikin 1 PK (kamar depan)',
    jobs: [{ id: rowId(), name: PRESETS[0][0], qty: '1', price: PRESETS[0][2] }], warranty: '30', nextMonths: '3', paper: '58', dp: '0',
  }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const total = s.jobs.reduce((a, j) => a + num(j.qty) * num(j.price), 0)
  const due = Math.max(0, total - num(s.dp))
  const until = addDaysIso(s.date, num(s.warranty))
  const next = addDaysIso(s.date, Math.round(num(s.nextMonths) * 30.4))
  const dmy = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  const upd = (id: string, p: Partial<Job>) => setS({ ...s, jobs: s.jobs.map((j) => (j.id === id ? { ...j, ...p } : j)) })
  const nota = `${String(num(s.no)).padStart(4, '0')}`

  const print = () => {
    const e = escapeHtml
    printReceipt(
      `Nota ${nota}`,
      `<h1>${e(s.shop)}</h1><p class="c">${e(s.shopPhone)}</p><hr><p>No. ${nota} · ${dmy(s.date)}</p><p>${e(s.cust)}${s.phone ? ` · ${e(s.phone)}` : ''}</p>${s.addr ? `<p>${e(s.addr)}</p>` : ''}<p>Unit: ${e(s.units)}</p><hr><table>${s.jobs
        .filter((j) => num(j.price))
        .map((j) => `<tr><td>${e(j.name)}${num(j.qty) !== 1 ? ` ×${num(j.qty)}` : ''}</td><td class="n">${Math.round(num(j.qty) * num(j.price)).toLocaleString('id-ID')}</td></tr>`)
        .join('')}</table><hr><table><tr><td class="b">TOTAL</td><td class="n big">${rp(total)}</td></tr>${num(s.dp) ? `<tr><td>DP</td><td class="n">${rp(num(s.dp))}</td></tr><tr><td class="b">SISA</td><td class="n b">${rp(due)}</td></tr>` : ''}</table><hr>${num(s.warranty) ? `<p>Garansi servis s.d. ${dmy(until)}</p>` : ''}<p>Cuci berikutnya: ${dmy(next)}</p>${s.tech ? `<p>Teknisi: ${e(s.tech)}</p>` : ''}<p class="c">Terima kasih</p>`,
      s.paper === '80' ? 80 : 58,
    )
    setS({ ...s, no: String(num(s.no) + 1) })
  }
  const wa = () => {
    const lines = [`*${s.shop}*`, `Nota ${nota} · ${dmy(s.date)}`, `Unit: ${s.units}`, '', ...s.jobs.filter((j) => num(j.price)).map((j) => `- ${j.name}${num(j.qty) !== 1 ? ` ×${num(j.qty)}` : ''}: ${rp(num(j.qty) * num(j.price))}`), '', `*Total ${rp(total)}*`, ...(num(s.dp) ? [`Sisa ${rp(due)}`] : []), ...(num(s.warranty) ? [`Garansi s.d. ${dmy(until)}`] : []), `Jadwal cuci berikutnya: ${dmy(next)}`, 'Terima kasih 🙏']
    return `https://wa.me/${waNumber(s.phone)}?text=${encodeURIComponent(lines.join('\n'))}`
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nama usaha', 'Business name')} numeric={false} value={s.shop} onChange={set('shop')} />
        <Field label={t('Telepon usaha', 'Business phone')} numeric={false} value={s.shopPhone} onChange={set('shopPhone')} />
        <Field label={t('Teknisi', 'Technician')} numeric={false} value={s.tech} onChange={set('tech')} />
        <Field label={t('Nomor nota', 'Receipt no.')} value={s.no} onChange={set('no')} />
        <Field label={t('Pelanggan', 'Customer')} numeric={false} value={s.cust} onChange={set('cust')} />
        <Field label={t('WhatsApp pelanggan', 'Customer WhatsApp')} numeric={false} value={s.phone} onChange={set('phone')} />
        <Field label={t('Alamat', 'Address')} numeric={false} value={s.addr} onChange={set('addr')} />
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={s.date} onChange={(v) => setS({ ...s, date: v || todayIso() })} />
      </div>
      <Field label={t('Unit AC (merek, PK, ruangan)', 'AC units (brand, HP, room)')} numeric={false} value={s.units} onChange={set('units')} />
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Pekerjaan', 'Jobs')}</p>
        {s.jobs.map((j) => (
          <div key={j.id} className="flex flex-wrap items-center gap-2">
            <input className={`${inputCls} h-9 min-w-0 flex-1 basis-48 py-1 text-sm`} value={j.name} onChange={(e) => upd(j.id, { name: e.target.value })} list="ac-jobs" aria-label={t('Pekerjaan', 'Job')} />
            <input className={`${inputCls} h-9 max-w-16 py-1 text-right text-sm`} inputMode="decimal" value={j.qty} onChange={(e) => upd(j.id, { qty: e.target.value })} aria-label={t('Jumlah', 'Qty')} />
            <input className={`${inputCls} h-9 max-w-32 py-1 text-right text-sm`} inputMode="numeric" value={j.price} onChange={(e) => upd(j.id, { price: e.target.value })} aria-label={t('Harga', 'Price')} />
            <button type="button" onClick={() => setS({ ...s, jobs: s.jobs.filter((x) => x.id !== j.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <datalist id="ac-jobs">{PRESETS.map(([id]) => <option key={id} value={id} />)}</datalist>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map(([id, en, price]) => (
            <button key={id} type="button" onClick={() => setS({ ...s, jobs: [...s.jobs, { id: rowId(), name: id, qty: '1', price }] })} className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs hover:border-[var(--brand-2)]"><Plus className="size-3" />{t(id, en)}</button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Garansi (hari)', 'Warranty (days)')} value={s.warranty} onChange={set('warranty')} />
        <Field label={t('Cuci berikutnya (bulan)', 'Next cleaning (months)')} value={s.nextMonths} onChange={set('nextMonths')} />
        <Field label={t('Uang muka (Rp)', 'Deposit (Rp)')} value={s.dp} onChange={set('dp')} />
        <Segmented label={t('Kertas', 'Paper')} value={s.paper} options={[{ value: '58', label: '58 mm' }, { value: '80', label: '80 mm' }]} onChange={set('paper')} />
      </div>
      <Stats cols={3}>
        <Stat label={t('Total', 'Total')} value={rp(total)} tone="good" sub={num(s.dp) ? t(`sisa ${rp(due)}`, `due ${rp(due)}`) : undefined} />
        <Stat label={t('Garansi sampai', 'Warranty until')} value={num(s.warranty) ? dmy(until) : '–'} />
        <Stat label={t('Cuci berikutnya', 'Next cleaning')} value={dmy(next)} />
      </Stats>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak nota', 'Print receipt')}</button>
        <a href={s.phone ? wa() : undefined} target="_blank" rel="noreferrer" aria-disabled={!s.phone} className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm ${s.phone ? '' : 'pointer-events-none opacity-40'}`}><MessageCircle className="size-4" />{t('Kirim ke WhatsApp', 'Send on WhatsApp')}</a>
      </div>
      <Note>{t('Nomor nota naik otomatis setiap kali dicetak. Nota dicetak dalam bahasa Indonesia. Simpan pelanggan ke Pengingat Servis Pelanggan agar jadwal cuci berikutnya tidak terlewat.', 'The receipt number goes up each time you print. The receipt prints in Indonesian. Add the customer to the Customer Service Reminder so the next cleaning is not missed.')}</Note>
    </div>
  )
}
