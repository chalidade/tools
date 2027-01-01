import { MessageCircle, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { addDaysIso } from '@/tools/nota-laundry/receipt'
import { parseNumber, toWords } from '@/tools/terbilang/terbilang'

// Interior design quotation: furniture and fit-out items grouped by room
// (name, specification, qty, unit, price), a design fee (percent of the
// work or per m²), discount, VAT and a payment schedule in stages → an A4
// quotation to print or save as PDF, or a short WhatsApp summary.

interface Item { id: string; name: string; spec: string; qty: string; unit: string; price: string }
interface Room { id: string; name: string; items: Item[] }
interface S {
  studio: string; addr: string; contact: string; no: string; date: string; client: string; project: string
  feeMode: 'persen' | 'm2'; fee: string; area: string; disc: string; vat: string; valid: string; days: string; terms: string; rooms: Room[]
}

const blank = (): Item => ({ id: rowId(), name: '', spec: '', qty: '1', unit: 'unit', price: '' })
const words = (n: number) => { const p = parseNumber(String(Math.round(n))); return p ? toWords(p, { lang: 'id', currency: true, case: 'sentence' }) : '' }

export default function PenawaranInterior() {
  const t = useT()
  const [s, setS] = useSaved<S>('penawaran-desain-interior', () => ({
    studio: 'Studio Ruang Hangat', addr: 'Jl. Melati No. 5, Bandung', contact: 'WA 0812-0000-0000', no: 'QI-001', date: todayIso(), client: '', project: 'Apartemen 2BR',
    feeMode: 'persen', fee: '10', area: '45', disc: '0', vat: '0', valid: '14', days: '45', terms: '50% saat tanda tangan\n40% saat produksi selesai\n10% setelah serah terima',
    rooms: [
      { id: rowId(), name: 'Ruang tamu', items: [{ id: rowId(), name: 'Backdrop TV', spec: 'HPL motif kayu, LED strip, 240 × 270 cm', qty: '1', unit: 'unit', price: '6500000' }, { id: rowId(), name: 'Sofa 3 dudukan', spec: 'Rangka jati, kain linen', qty: '1', unit: 'unit', price: '8500000' }] },
      { id: rowId(), name: 'Kamar utama', items: [{ id: rowId(), name: 'Lemari pakaian built-in', spec: 'Multipleks 18 mm, HPL, soft-close', qty: '2.4', unit: 'm', price: '3200000' }, { id: rowId(), name: 'Headboard', spec: 'Panel busa + kain, 180 cm', qty: '1', unit: 'unit', price: '3500000' }] },
    ],
  }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const line = (i: Item) => num(i.qty) * num(i.price)
  const roomSum = (r: Room) => r.items.reduce((a, i) => a + line(i), 0)
  const work = s.rooms.reduce((a, r) => a + roomSum(r), 0)
  const fee = s.feeMode === 'persen' ? (work * num(s.fee)) / 100 : num(s.fee) * num(s.area)
  const disc = (work * num(s.disc)) / 100
  const before = work + fee - disc
  const vat = (before * num(s.vat)) / 100
  const total = Math.round(before + vat)
  const stages = s.terms.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => ({ l, p: parseFloat(l) || 0 }))
  const dmy = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  const updRoom = (id: string, p: Partial<Room>) => setS({ ...s, rooms: s.rooms.map((r) => (r.id === id ? { ...r, ...p } : r)) })
  const updItem = (rid: string, iid: string, p: Partial<Item>) => setS({ ...s, rooms: s.rooms.map((r) => (r.id === rid ? { ...r, items: r.items.map((i) => (i.id === iid ? { ...i, ...p } : i)) } : r)) })

  const print = () => {
    const e = escapeHtml
    const money = (n: number) => Math.round(n).toLocaleString('id-ID')
    const body = s.rooms.map((r, k) => `<tr style="background:#f4f4f4;font-weight:600"><td>${String.fromCharCode(65 + k)}</td><td colspan="4">${e(r.name)}</td><td class="n">${money(roomSum(r))}</td></tr>${r.items.filter((i) => i.name).map((i, j) => `<tr><td>${j + 1}</td><td><b>${e(i.name)}</b>${i.spec ? `<br><span style="color:#666">${e(i.spec)}</span>` : ''}</td><td class="n">${e(i.qty)}</td><td>${e(i.unit)}</td><td class="n">${money(num(i.price))}</td><td class="n">${money(line(i))}</td></tr>`).join('')}`).join('')
    const foot: [string, number][] = [['Jumlah pekerjaan', work], [s.feeMode === 'persen' ? `Jasa desain ${s.fee}%` : `Jasa desain ${s.area} m² × ${rp(num(s.fee))}`, fee]]
    if (disc) foot.push([`Diskon ${s.disc}%`, -disc])
    if (vat) foot.push([`PPN ${s.vat}%`, vat])
    foot.push(['TOTAL', total])
    printHtml(`Penawaran ${s.no}`, `<div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #000;padding-bottom:8px"><div><b style="font-size:18px">${e(s.studio)}</b><br>${e(s.addr)}<br>${e(s.contact)}</div><div style="text-align:right"><b style="font-size:15px">PENAWARAN DESAIN INTERIOR</b><br>No. ${e(s.no)}<br>${dmy(s.date)}</div></div>
      <p>Kepada: <b>${e(s.client || '-')}</b><br>Proyek: ${e(s.project)}</p>
      <table><thead><tr><th>No</th><th>Uraian & spesifikasi</th><th class="n">Vol</th><th>Sat</th><th class="n">Harga</th><th class="n">Jumlah</th></tr></thead><tbody>${body}${foot.map(([k, v]) => `<tr><td></td><td colspan="4" style="font-weight:600">${e(k)}</td><td class="n" style="font-weight:600">${money(v)}</td></tr>`).join('')}</tbody></table>
      <p><i>Terbilang: ${e(words(total))}</i></p>
      ${stages.length ? `<p><b>Termin pembayaran</b></p><table style="width:60%">${stages.map((x) => `<tr><td>${e(x.l)}</td><td class="n">${x.p ? money((total * x.p) / 100) : ''}</td></tr>`).join('')}</table>` : ''}
      <p>Waktu pengerjaan ±${e(s.days)} hari kerja setelah desain disetujui. Penawaran berlaku sampai ${dmy(addDaysIso(s.date, num(s.valid)))}. Perubahan desain atau spesifikasi setelah persetujuan dapat mengubah harga.</p>
      <table style="margin-top:28px;border:0"><tr><td style="border:0;text-align:center;width:50%">Disetujui oleh<br><br><br><br>( ${e(s.client || '..................')} )</td><td style="border:0;text-align:center">Hormat kami<br><br><br><br>( ${e(s.studio)} )</td></tr></table>`)
  }
  const wa = () => `https://wa.me/?text=${encodeURIComponent([`*${s.studio}*`, `Penawaran ${s.no} · ${s.project}`, '', ...s.rooms.map((r) => `- ${r.name}: ${rp(roomSum(r))}`), `- Jasa desain: ${rp(fee)}`, ...(disc ? [`- Diskon: -${rp(disc)}`] : []), ...(vat ? [`- PPN: ${rp(vat)}`] : []), '', `*Total ${rp(total)}*`].join('\n'))}`

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nama studio', 'Studio name')} numeric={false} value={s.studio} onChange={set('studio')} />
        <Field label={t('Alamat', 'Address')} numeric={false} value={s.addr} onChange={set('addr')} />
        <Field label={t('Kontak', 'Contact')} numeric={false} value={s.contact} onChange={set('contact')} />
        <Field label={t('Nomor', 'Number')} numeric={false} value={s.no} onChange={set('no')} />
        <Field label={t('Klien', 'Client')} numeric={false} value={s.client} onChange={set('client')} />
        <Field label={t('Proyek', 'Project')} numeric={false} value={s.project} onChange={set('project')} />
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={s.date} onChange={(v) => setS({ ...s, date: v || todayIso() })} />
      </div>
      {s.rooms.map((r) => (
        <div key={r.id} className="space-y-2 rounded-lg border p-3">
          <div className="flex items-center gap-2">
            <input className={`${inputCls} h-9 min-w-0 flex-1 py-1 font-medium`} value={r.name} onChange={(e) => updRoom(r.id, { name: e.target.value })} aria-label={t('Ruang', 'Room')} />
            <span className="text-sm tabular-nums">{rp(roomSum(r))}</span>
            <button type="button" onClick={() => setS({ ...s, rooms: s.rooms.filter((x) => x.id !== r.id) })} aria-label={t('Hapus ruang', 'Delete room')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
          {r.items.map((i) => (
            <div key={i.id} className="flex flex-wrap items-center gap-2">
              <input className={`${inputCls} h-9 min-w-0 flex-1 basis-36 py-1 text-sm`} value={i.name} onChange={(e) => updItem(r.id, i.id, { name: e.target.value })} placeholder={t('Item', 'Item')} aria-label={t('Item', 'Item')} />
              <input className={`${inputCls} h-9 min-w-0 flex-[2] basis-48 py-1 text-sm`} value={i.spec} onChange={(e) => updItem(r.id, i.id, { spec: e.target.value })} placeholder={t('Bahan, ukuran, finishing', 'Material, size, finish')} aria-label={t('Spesifikasi', 'Specification')} />
              <input className={`${inputCls} h-9 max-w-16 py-1 text-right text-sm`} inputMode="decimal" value={i.qty} onChange={(e) => updItem(r.id, i.id, { qty: e.target.value })} aria-label={t('Volume', 'Qty')} />
              <input className={`${inputCls} h-9 max-w-16 py-1 text-sm`} value={i.unit} onChange={(e) => updItem(r.id, i.id, { unit: e.target.value })} aria-label={t('Satuan', 'Unit')} />
              <input className={`${inputCls} h-9 max-w-28 py-1 text-right text-sm`} inputMode="numeric" value={i.price} onChange={(e) => updItem(r.id, i.id, { price: e.target.value })} placeholder={t('Harga', 'Price')} aria-label={t('Harga', 'Price')} />
              <button type="button" onClick={() => updRoom(r.id, { items: r.items.filter((x) => x.id !== i.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
            </div>
          ))}
          <button type="button" onClick={() => updRoom(r.id, { items: [...r.items, blank()] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Item', 'Item')}</button>
        </div>
      ))}
      <button type="button" onClick={() => setS({ ...s, rooms: [...s.rooms, { id: rowId(), name: t('Ruang baru', 'New room'), items: [blank()] }] })} className="inline-flex items-center gap-1 text-sm font-medium"><Plus className="size-4" />{t('Tambah ruang', 'Add room')}</button>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="block space-y-1 text-sm"><span>{t('Jasa desain', 'Design fee')}</span>
          <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.feeMode} onChange={(e) => setS({ ...s, feeMode: e.target.value as S['feeMode'], fee: e.target.value === 'persen' ? '10' : '250000' })}>
            <option value="persen">{t('Persen dari pekerjaan', 'Percent of the work')}</option><option value="m2">{t('Per m²', 'Per m²')}</option>
          </select>
        </label>
        <Field label={s.feeMode === 'persen' ? t('Jasa (%)', 'Fee (%)') : t('Jasa per m²', 'Fee per m²')} value={s.fee} onChange={set('fee')} />
        {s.feeMode === 'm2' && <Field label={t('Luas desain (m²)', 'Design area (m²)')} value={s.area} onChange={set('area')} />}
        <Field label={t('Diskon (%)', 'Discount (%)')} value={s.disc} onChange={set('disc')} />
        <Field label={t('PPN (%)', 'VAT (%)')} value={s.vat} onChange={set('vat')} />
        <Field label={t('Lama pengerjaan (hari)', 'Lead time (days)')} value={s.days} onChange={set('days')} />
        <Field label={t('Berlaku (hari)', 'Valid (days)')} value={s.valid} onChange={set('valid')} />
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Termin pembayaran (satu per baris, awali dengan persen)', 'Payment stages (one per line, starting with the percent)')}</span>
        <textarea className={`${inputCls} min-h-20`} value={s.terms} onChange={(e) => setS({ ...s, terms: e.target.value })} />
      </label>
      <Stats cols={4}>
        <Stat label={t('Pekerjaan', 'Work')} value={rp(work)} />
        <Stat label={t('Jasa desain', 'Design fee')} value={rp(fee)} />
        <Stat label={t('Total', 'Total')} value={rp(total)} tone="good" />
        <Stat label={t('Termin pertama', 'First payment')} value={stages[0]?.p ? rp((total * stages[0].p) / 100) : '–'} sub={stages.reduce((a, x) => a + x.p, 0) !== 100 && stages.length ? t('jumlah termin bukan 100%', 'stages do not add up to 100%') : undefined} tone={stages.length && stages.reduce((a, x) => a + x.p, 0) !== 100 ? 'bad' : undefined} />
      </Stats>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / PDF', 'Print / PDF')}</button>
        <a href={wa()} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><MessageCircle className="size-4" />{t('Ringkasan WhatsApp', 'WhatsApp summary')}</a>
      </div>
      <Note>{t('Dokumen dicetak dalam bahasa Indonesia. Pilih "Simpan sebagai PDF" di jendela cetak untuk mengirim penawaran sebagai file. Ringkasan WhatsApp dibuka tanpa nomor tujuan; pilih klien di WhatsApp.', 'The document prints in Indonesian. Choose "Save as PDF" in the print dialog to send it as a file. The WhatsApp summary opens without a recipient; pick the client in WhatsApp.')}</Note>
    </div>
  )
}
