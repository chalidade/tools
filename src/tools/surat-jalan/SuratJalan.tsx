import { useState } from 'react'
import { Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, fmt, num, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Delivery note (surat jalan / DO): sender, recipient and address, the
// reference order, vehicle plate and driver, and the items with quantity,
// unit and note → numbered SJ/YYYY/MM/NNN, printed in 2–4 copies each
// labelled (white for the customer, then the others) with signature boxes
// for sender, driver and recipient. The number counts up per note.

interface Line { id: string; name: string; qty: string; unit: string; note: string }
interface S { seq: number; prefix: string; date: string; from: string; fromAddr: string; to: string; toAddr: string; ref: string; plate: string; driver: string; lines: Line[]; copies: '2' | '3' | '4'; note: string }
const COPY = [['ASLI · untuk penerima', 'ORIGINAL · recipient'], ['COPY 1 · arsip pengirim', 'COPY 1 · sender file'], ['COPY 2 · ekspedisi / sopir', 'COPY 2 · carrier / driver'], ['COPY 3 · gudang', 'COPY 3 · warehouse']]

export default function SuratJalan() {
  const t = useT()
  const [s, setS] = useSaved<S>('surat-jalan', () => ({ seq: 1, prefix: 'SJ', date: todayIso(), from: 'CV Sumber Makmur', fromAddr: 'Jl. Raya Industri No. 12, Bekasi · 0812-0000-0000', to: 'Toko Berkah Jaya', toAddr: 'Jl. Pasar Baru No. 5, Bandung', ref: 'PO-2026-118', plate: 'B 9123 KXT', driver: 'Darmo', copies: '3', note: '', lines: [
    { id: rowId(), name: 'Semen 50 kg', qty: '80', unit: 'sak', note: '' }, { id: rowId(), name: 'Besi beton 10 mm', qty: '120', unit: 'batang', note: 'panjang 12 m' },
  ] }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const [sure, setSure] = useState(false)
  const [y, m] = s.date.split('-')
  const no = `${s.prefix}/${y}/${m}/${String(s.seq).padStart(3, '0')}`
  const upd = (id: string, k: keyof Line, v: string) => setS({ ...s, lines: s.lines.map((l) => (l.id === id ? { ...l, [k]: v } : l)) })
  const total = s.lines.reduce((a, l) => a + num(l.qty), 0)
  const dateLabel = new Date(`${s.date}T00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

  const page = (copy: number) => {
    const e = escapeHtml
    return `<div class="sj"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><b style="font-size:16px">${e(s.from)}</b><br><span style="color:#444">${e(s.fromAddr)}</span></div><div style="text-align:right"><b style="font-size:18px">SURAT JALAN</b><br>No. ${e(no)}<br><span style="font-size:10px;border:1px solid #000;padding:1px 4px">${COPY[copy][0]}</span></div></div>
<table style="margin-top:8px"><tr><td style="width:50%;vertical-align:top"><b>Kepada:</b><br>${e(s.to)}<br>${e(s.toAddr)}</td><td style="vertical-align:top">Tanggal: ${e(dateLabel)}<br>No. PO / ref: ${e(s.ref)}<br>Kendaraan: ${e(s.plate)}<br>Sopir: ${e(s.driver)}</td></tr></table>
<table><thead><tr><th style="width:6%">No</th><th>Nama barang</th><th class="n" style="width:12%">Jumlah</th><th style="width:12%">Satuan</th><th style="width:28%">Keterangan</th></tr></thead><tbody>${s.lines.map((l, i) => `<tr><td>${i + 1}</td><td>${e(l.name)}</td><td class="n">${fmt(num(l.qty), 0)}</td><td>${e(l.unit)}</td><td>${e(l.note)}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="2">Total</td><td class="n">${fmt(total, 0)}</td><td colspan="2"></td></tr></tfoot></table>
${s.note.trim() ? `<p style="color:#000">Catatan: ${e(s.note)}</p>` : ''}<p style="font-size:10px">Barang diterima dalam keadaan baik dan jumlah sesuai. Keluhan setelah ditandatangani tidak dilayani.</p>
<table style="margin-top:6px"><tr>${['Pengirim', 'Sopir', 'Penerima'].map((r) => `<td style="border:0;text-align:center;width:33%">${r}<br><br><br><br>( ........................ )</td>`).join('')}</tr></table></div>`
  }
  const print = () => printHtml(no, `<style>.sj{break-after:page}.sj:last-child{break-after:auto}</style>${Array.from({ length: Number(s.copies) }, (_, i) => page(i)).join('')}`)
  const next = () => { if (!sure) { setSure(true); return } setSure(false); setS({ ...s, seq: s.seq + 1, date: todayIso(), to: '', toAddr: '', ref: '', note: '', lines: [{ id: rowId(), name: '', qty: '', unit: '', note: '' }] }) }

  return (
    <div className="space-y-5">
      <p className="font-mono text-lg font-bold">{no}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Awalan nomor', 'Number prefix')} numeric={false} value={s.prefix} onChange={set('prefix')} />
        <Field label={t('Nomor urut', 'Sequence')} value={String(s.seq)} onChange={(v) => setS({ ...s, seq: Math.max(1, num(v)) })} />
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={s.date} onChange={set('date')} />
        <Field label={t('No. PO / referensi', 'PO / reference')} numeric={false} value={s.ref} onChange={set('ref')} />
        <Field label={t('Pengirim', 'Sender')} numeric={false} value={s.from} onChange={set('from')} />
        <div className="col-span-1 sm:col-span-3"><Field label={t('Alamat & telepon pengirim', 'Sender address & phone')} numeric={false} value={s.fromAddr} onChange={set('fromAddr')} /></div>
        <Field label={t('Penerima', 'Recipient')} numeric={false} value={s.to} onChange={set('to')} />
        <div className="col-span-1 sm:col-span-3"><Field label={t('Alamat penerima', 'Recipient address')} numeric={false} value={s.toAddr} onChange={set('toAddr')} /></div>
        <Field label={t('No. kendaraan', 'Vehicle plate')} numeric={false} value={s.plate} onChange={set('plate')} />
        <Field label={t('Sopir', 'Driver')} numeric={false} value={s.driver} onChange={set('driver')} />
      </div>
      <div className="space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">{t('Barang', 'Items')}</p>
        {s.lines.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <input className={`${inputCls} min-w-0 flex-1 basis-40`} value={l.name} onChange={(e) => upd(l.id, 'name', e.target.value)} placeholder={t('nama barang', 'item')} aria-label={t('Nama barang', 'Item')} />
            <input className={`${inputCls} w-20 max-w-20 text-right`} inputMode="decimal" value={l.qty} onChange={(e) => upd(l.id, 'qty', e.target.value)} placeholder={t('jumlah', 'qty')} aria-label={t('Jumlah', 'Qty')} />
            <input className={`${inputCls} w-24 max-w-24`} value={l.unit} onChange={(e) => upd(l.id, 'unit', e.target.value)} placeholder={t('satuan', 'unit')} aria-label={t('Satuan', 'Unit')} />
            <input className={`${inputCls} min-w-0 flex-1 basis-32`} value={l.note} onChange={(e) => upd(l.id, 'note', e.target.value)} placeholder={t('keterangan', 'note')} aria-label={t('Keterangan', 'Note')} />
            <button type="button" onClick={() => setS({ ...s, lines: s.lines.filter((x) => x.id !== l.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, lines: [...s.lines, { id: rowId(), name: '', qty: '', unit: '', note: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah barang', 'Add item')}</button>
      </div>
      <Field label={t('Catatan', 'Note')} numeric={false} value={s.note} onChange={set('note')} />
      <Segmented label={t('Jumlah rangkap', 'Copies')} value={s.copies} options={[{ value: '2', label: '2' }, { value: '3', label: '3' }, { value: '4', label: '4' }]} onChange={(v) => setS({ ...s, copies: v as S['copies'] })} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t(`Cetak ${s.copies} rangkap`, `Print ${s.copies} copies`)}</button>
        <button type="button" onClick={next} onBlur={() => setSure(false)} className="inline-flex h-10 items-center rounded-lg border px-3 text-sm">{sure ? t('Yakin? Isian dikosongkan', 'Sure? The form is cleared') : t(`Surat jalan baru (no. ${s.seq + 1})`, `New delivery note (no. ${s.seq + 1})`)}</button>
      </div>
      <Note>{t('Tiap rangkap dicetak di halaman sendiri dengan label Asli/Copy, jadi bisa dicetak di kertas biasa tanpa kertas NCR. Pengirim, nomor urut dan isian terakhir tersimpan di perangkat ini.', 'Each copy prints on its own page labelled Original/Copy, so plain paper works without carbonless forms. Sender, sequence and the last note are saved on this device.')}</Note>
    </div>
  )
}
