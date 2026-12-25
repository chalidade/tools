import { MessageCircle, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { addDaysIso, waNumber } from '@/tools/nota-laundry/receipt'
import { parseNumber, toWords } from '@/tools/terbilang/terbilang'

// Welding/fabrication shop quote or invoice: materials (hollow, plate,
// paint…), labour and other costs as lines with qty × price, a profit
// margin on materials, deposit and the amount in words → an A4 document
// to print or a WhatsApp message. One form switches between quote
// (with validity) and invoice (with deposit and balance).

interface Line { id: string; kind: 'bahan' | 'jasa' | 'lain'; name: string; qty: string; unit: string; price: string }
interface S { doc: 'penawaran' | 'nota'; shop: string; addr: string; phone: string; no: string; date: string; cust: string; custPhone: string; job: string; margin: string; dp: string; valid: string; days: string; lines: Line[] }

const KIND: Record<Line['kind'], [string, string]> = { bahan: ['Bahan', 'Materials'], jasa: ['Jasa', 'Labour'], lain: ['Lain-lain', 'Other'] }
const words = (n: number) => { const p = parseNumber(String(Math.round(n))); return p ? toWords(p, { lang: 'id', currency: true, case: 'sentence' }) : '' }

export default function NotaLas() {
  const t = useT()
  const [s, setS] = useSaved<S>('nota-dan-penawaran-bengkel-las', () => ({
    doc: 'penawaran', shop: 'Bengkel Las Maju Jaya', addr: 'Jl. Raya No. 8', phone: '0812-0000-0000', no: '001', date: todayIso(), cust: '', custPhone: '', job: 'Pagar besi hollow 8 m × 1,5 m', margin: '10', dp: '0', valid: '14', days: '7',
    lines: [
      { id: rowId(), kind: 'bahan', name: 'Hollow 40×40×1,6 mm', qty: '14', unit: 'btg', price: '145000' },
      { id: rowId(), kind: 'bahan', name: 'Hollow 20×40×1,4 mm', qty: '18', unit: 'btg', price: '95000' },
      { id: rowId(), kind: 'bahan', name: 'Cat besi + meni + thinner', qty: '1', unit: 'paket', price: '450000' },
      { id: rowId(), kind: 'bahan', name: 'Kawat las, mata gerinda', qty: '1', unit: 'paket', price: '250000' },
      { id: rowId(), kind: 'jasa', name: 'Ongkos las & pasang', qty: '12', unit: 'm²', price: '250000' },
      { id: rowId(), kind: 'lain', name: 'Transport', qty: '1', unit: 'ls', price: '150000' },
    ],
  }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const sum = (k: Line['kind']) => s.lines.filter((l) => l.kind === k).reduce((a, l) => a + num(l.qty) * num(l.price), 0)
  const mat = sum('bahan'), lab = sum('jasa'), oth = sum('lain')
  const margin = (mat * num(s.margin)) / 100
  const total = Math.ceil((mat + margin + lab + oth) / 1000) * 1000
  const dp = num(s.dp)
  const isQuote = s.doc === 'penawaran'
  const title = isQuote ? 'SURAT PENAWARAN HARGA' : 'NOTA'
  const dmy = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  const upd = (id: string, p: Partial<Line>) => setS({ ...s, lines: s.lines.map((l) => (l.id === id ? { ...l, ...p } : l)) })
  // Margin is spread over material lines so the customer sees final prices.
  const shown = (l: Line) => num(l.price) * (l.kind === 'bahan' ? 1 + num(s.margin) / 100 : 1)

  const print = () => {
    const e = escapeHtml
    const rows = s.lines.filter((l) => num(l.price)).map((l, i) => `<tr><td>${i + 1}</td><td>${e(l.name)}</td><td class="n">${e(l.qty)}</td><td>${e(l.unit)}</td><td class="n">${Math.round(shown(l)).toLocaleString('id-ID')}</td><td class="n">${Math.round(num(l.qty) * shown(l)).toLocaleString('id-ID')}</td></tr>`).join('')
    printHtml(`${title} ${s.no}`, `<div style="display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:6px"><div><b style="font-size:16px">${e(s.shop)}</b><br>${e(s.addr)}<br>${e(s.phone)}</div><div style="text-align:right"><b style="font-size:15px">${title}</b><br>No. ${e(s.no)}<br>${dmy(s.date)}</div></div>
      <p>Kepada: <b>${e(s.cust || '-')}</b>${s.custPhone ? ` · ${e(s.custPhone)}` : ''}<br>Pekerjaan: ${e(s.job)}</p>
      <table><thead><tr><th>No</th><th>Uraian</th><th class="n">Vol</th><th>Sat</th><th class="n">Harga</th><th class="n">Jumlah</th></tr></thead><tbody>${rows}<tr><td></td><td colspan="4"><b>Total</b></td><td class="n"><b>${rp(total)}</b></td></tr>${!isQuote && dp ? `<tr><td></td><td colspan="4">Uang muka</td><td class="n">${rp(dp)}</td></tr><tr><td></td><td colspan="4"><b>Sisa</b></td><td class="n"><b>${rp(total - dp)}</b></td></tr>` : ''}</tbody></table>
      <p><i>Terbilang: ${e(words(isQuote || !dp ? total : total - dp))}</i></p>
      ${isQuote ? `<p>Waktu pengerjaan ±${e(s.days)} hari kerja. Penawaran berlaku sampai ${dmy(addDaysIso(s.date, num(s.valid)))}. Harga bisa berubah bila ukuran atau bahan berubah.</p>` : ''}
      <table style="margin-top:28px;border:0"><tr><td style="border:0;text-align:center;width:50%">${isQuote ? 'Pemesan' : 'Penerima'}<br><br><br><br>( ${e(s.cust || '..................')} )</td><td style="border:0;text-align:center">Hormat kami<br><br><br><br>( ${e(s.shop)} )</td></tr></table>`)
  }
  const wa = () => {
    const txt = [`*${s.shop}*`, `${isQuote ? 'Penawaran' : 'Nota'} ${s.no} · ${dmy(s.date)}`, s.job, '', ...s.lines.filter((l) => num(l.price)).map((l) => `- ${l.name} ${l.qty} ${l.unit}: ${rp(num(l.qty) * shown(l))}`), '', `*Total ${rp(total)}*`, ...(!isQuote && dp ? [`Uang muka ${rp(dp)}`, `*Sisa ${rp(total - dp)}*`] : []), ...(isQuote ? [`Pengerjaan ±${s.days} hari, berlaku s.d. ${dmy(addDaysIso(s.date, num(s.valid)))}`] : [])].join('\n')
    return `https://wa.me/${waNumber(s.custPhone)}?text=${encodeURIComponent(txt)}`
  }

  return (
    <div className="space-y-5">
      <Segmented label={t('Dokumen', 'Document')} value={s.doc} options={[{ value: 'penawaran', label: t('Penawaran', 'Quote') }, { value: 'nota', label: t('Nota', 'Invoice') }]} onChange={set('doc')} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nama bengkel', 'Shop name')} numeric={false} value={s.shop} onChange={set('shop')} />
        <Field label={t('Alamat', 'Address')} numeric={false} value={s.addr} onChange={set('addr')} />
        <Field label={t('Telepon', 'Phone')} numeric={false} value={s.phone} onChange={set('phone')} />
        <Field label={t('Nomor', 'Number')} numeric={false} value={s.no} onChange={set('no')} />
        <Field label={t('Pelanggan', 'Customer')} numeric={false} value={s.cust} onChange={set('cust')} />
        <Field label={t('WhatsApp pelanggan', 'Customer WhatsApp')} numeric={false} value={s.custPhone} onChange={set('custPhone')} />
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={s.date} onChange={(v) => setS({ ...s, date: v || todayIso() })} />
        <Field label={t('Pekerjaan', 'Job')} numeric={false} value={s.job} onChange={set('job')} />
      </div>
      <div className="space-y-2">
        {s.lines.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center gap-2">
            <select className="h-9 rounded-lg border bg-background px-2 text-sm" value={l.kind} onChange={(e) => upd(l.id, { kind: e.target.value as Line['kind'] })} aria-label={t('Jenis', 'Type')}>{Object.entries(KIND).map(([k, [id, en]]) => <option key={k} value={k}>{t(id, en)}</option>)}</select>
            <input className={`${inputCls} h-9 min-w-0 flex-1 basis-44 py-1 text-sm`} value={l.name} onChange={(e) => upd(l.id, { name: e.target.value })} aria-label={t('Uraian', 'Item')} />
            <input className={`${inputCls} h-9 max-w-16 py-1 text-right text-sm`} inputMode="decimal" value={l.qty} onChange={(e) => upd(l.id, { qty: e.target.value })} aria-label={t('Volume', 'Qty')} />
            <input className={`${inputCls} h-9 max-w-16 py-1 text-sm`} value={l.unit} onChange={(e) => upd(l.id, { unit: e.target.value })} aria-label={t('Satuan', 'Unit')} />
            <input className={`${inputCls} h-9 max-w-28 py-1 text-right text-sm`} inputMode="numeric" value={l.price} onChange={(e) => upd(l.id, { price: e.target.value })} aria-label={t('Harga', 'Price')} />
            <button type="button" onClick={() => setS({ ...s, lines: s.lines.filter((x) => x.id !== l.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, lines: [...s.lines, { id: rowId(), kind: 'bahan', name: '', qty: '1', unit: 'btg', price: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah baris', 'Add line')}</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Untung bahan (%)', 'Material margin (%)')} value={s.margin} onChange={set('margin')} hint={t('masuk ke harga bahan', 'built into material prices')} />
        {isQuote ? <>
          <Field label={t('Lama pengerjaan (hari)', 'Lead time (days)')} value={s.days} onChange={set('days')} />
          <Field label={t('Berlaku (hari)', 'Valid (days)')} value={s.valid} onChange={set('valid')} />
        </> : <Field label={t('Uang muka (Rp)', 'Deposit (Rp)')} value={s.dp} onChange={set('dp')} />}
      </div>
      <Stats cols={4}>
        <Stat label={t('Bahan', 'Materials')} value={rp(mat + margin)} sub={t(`modal ${rp(mat)}`, `cost ${rp(mat)}`)} />
        <Stat label={t('Jasa', 'Labour')} value={rp(lab)} />
        <Stat label={t('Total', 'Total')} value={rp(total)} tone="good" sub={!isQuote && dp ? t(`sisa ${rp(total - dp)}`, `balance ${rp(total - dp)}`) : undefined} />
        <Stat label={t('Laba kotor', 'Gross profit')} value={rp(margin + lab)} sub={t('untung bahan + jasa', 'margin + labour')} />
      </Stats>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / PDF', 'Print / PDF')}</button>
        <a href={s.custPhone ? wa() : undefined} target="_blank" rel="noreferrer" className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm ${s.custPhone ? '' : 'pointer-events-none opacity-40'}`}><MessageCircle className="size-4" />WhatsApp</a>
      </div>
      <Note>{t('Dokumen dicetak dalam bahasa Indonesia. Untuk menghitung batang hollow dan berat besi pagar, pakai Kalkulator Pagar & Teralis; untuk kawat las, Kalkulator Kawat Las.', 'Documents print in Indonesian. To count hollow lengths and steel weight, use the Fence & Window Grille Calculator; for electrodes, the Welding Electrode Calculator.')}</Note>
    </div>
  )
}
