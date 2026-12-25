import { useState } from 'react'
import { Download, FileText, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { todayIso } from '@/lib/ledger'
import { docxBlob, printBlocks, type Block } from '@/lib/simple-doc'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { parseNumber, toWords } from '@/tools/terbilang/terbilang'
import { loadRab, rabSections } from '@/tools/opname-pekerjaan/rab'

// Renovation / building quote letter for a contractor: work items (typed or
// pulled from the saved RAB), full contract (materials + labour) or labour
// only, overhead and VAT, payment stages that must add up to 100%, duration,
// validity and warranty → a letter in Indonesian with the amount in words,
// printable or as Word.

interface Item { id: string; name: string; price: string }
interface Stage { id: string; name: string; pct: string }
interface S {
  company: string; address: string; phone: string; city: string
  no: string; date: string; to: string; toAddr: string; project: string; place: string
  scheme: 'full' | 'jasa'; overhead: string; vat: string
  days: string; valid: string; warranty: string; signer: string; role: string
  items: Item[]; stages: Stage[]
}

const words = (n: number) => {
  const p = parseNumber(String(Math.round(n)))
  return p ? toWords(p, { lang: 'id', currency: true, case: 'sentence' }) : ''
}

export default function Borongan() {
  const t = useT()
  const [s, setS] = useSaved<S>('penawaran-harga-borongan', () => ({
    company: 'CV Bangun Karya', address: 'Jl. Melati No. 12, Bandung', phone: '0812-0000-0000', city: 'Bandung',
    no: '015/PNW/XII/2026', date: todayIso(), to: 'Bapak Andi', toAddr: 'Jl. Kenanga 5, Bandung', project: 'Renovasi dapur dan kamar mandi', place: 'Jl. Kenanga 5, Bandung',
    scheme: 'full', overhead: '0', vat: '0', days: '45', valid: '14', warranty: '3', signer: 'Budi Santoso', role: 'Direktur',
    items: [
      { id: rowId(), name: 'Pekerjaan bongkaran dan persiapan', price: '3500000' },
      { id: rowId(), name: 'Pekerjaan pasangan dan plesteran', price: '12500000' },
      { id: rowId(), name: 'Pekerjaan keramik lantai dan dinding', price: '18000000' },
      { id: rowId(), name: 'Pekerjaan sanitair dan instalasi air', price: '9500000' },
      { id: rowId(), name: 'Pekerjaan pengecatan', price: '4200000' },
    ],
    stages: [
      { id: rowId(), name: 'Uang muka saat tanda tangan kontrak', pct: '30' },
      { id: rowId(), name: 'Progres pekerjaan 50%', pct: '30' },
      { id: rowId(), name: 'Pekerjaan selesai 100%', pct: '35' },
      { id: rowId(), name: 'Setelah masa pemeliharaan', pct: '5' },
    ],
  }))
  const [msg, setMsg] = useState('')
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const sub = s.items.reduce((a, i) => a + num(i.price), 0)
  const oh = (sub * num(s.overhead)) / 100
  const vat = ((sub + oh) * num(s.vat)) / 100
  const total = Math.ceil((sub + oh + vat) / 1000) * 1000
  const stageSum = s.stages.reduce((a, x) => a + num(x.pct), 0)

  const fromRab = () => {
    const r = loadRab()
    if (!r) return setMsg(t('Belum ada RAB tersimpan di perangkat ini.', 'No saved RAB on this device yet.'))
    setS({ ...s, project: s.project || r.project, items: rabSections(r).map((x) => ({ id: rowId(), name: x.name, price: String(Math.round(x.value)) })), overhead: r.overhead || s.overhead, vat: r.vat || s.vat })
    setMsg(t('Bagian RAB dimuat.', 'RAB sections loaded.'))
  }

  const blocks = (): Block[] => {
    const scheme = s.scheme === 'full' ? 'borongan penuh (bahan dan upah kerja)' : 'borongan jasa/upah kerja (bahan disediakan pemilik)'
    const rows = [['No', 'Uraian pekerjaan', 'Jumlah (Rp)'], ...s.items.map((i, k) => [String(k + 1), i.name, rp(num(i.price)).replace('Rp', '').trim()]), ['', 'Jumlah', rp(sub).replace('Rp', '').trim()]]
    if (oh) rows.push(['', `Jasa/overhead ${s.overhead}%`, rp(oh).replace('Rp', '').trim()])
    if (vat) rows.push(['', `PPN ${s.vat}%`, rp(vat).replace('Rp', '').trim()])
    rows.push(['', 'Total penawaran (dibulatkan)', rp(total).replace('Rp', '').trim()])
    return [
      { kind: 'p', text: s.company, bold: true },
      { kind: 'p', text: [s.address, s.phone && `Telp. ${s.phone}`].filter(Boolean).join(' · ') },
      { kind: 'p', text: `${s.city}, ${new Date(s.date + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}` },
      { kind: 'p', text: `Nomor: ${s.no}\nPerihal: Penawaran harga ${s.project}` },
      { kind: 'p', text: `Kepada Yth.\n${s.to}\n${s.toAddr}` },
      { kind: 'p', text: `Dengan hormat,\nBersama surat ini kami mengajukan penawaran harga untuk ${s.project} di ${s.place || s.toAddr} dengan sistem ${scheme}, dengan rincian sebagai berikut:` },
      { kind: 'table', rows, header: true, widths: [8, 62, 30] },
      { kind: 'p', text: `Terbilang: ${words(total)}`, italic: true },
      { kind: 'p', text: 'Syarat dan ketentuan:', bold: true },
      { kind: 'list', ordered: true, items: [
        `Waktu pelaksanaan ${s.days} hari kalender sejak uang muka diterima.`,
        `Pembayaran bertahap: ${s.stages.map((x) => `${x.pct}% ${x.name.toLowerCase()}`).join('; ')}.`,
        `Masa pemeliharaan/garansi pekerjaan ${s.warranty} bulan setelah serah terima.`,
        'Pekerjaan tambah/kurang di luar rincian di atas dihitung dan disepakati tersendiri.',
        `Penawaran ini berlaku ${s.valid} hari sejak tanggal surat.`,
      ] },
      { kind: 'p', text: 'Demikian penawaran ini kami sampaikan. Atas perhatian dan kepercayaan Bapak/Ibu, kami ucapkan terima kasih.' },
      { kind: 'p', text: `Hormat kami,\n${s.company}\n\n\n\n${s.signer}\n${s.role}` },
    ]
  }
  const fileName = `penawaran-${(s.project || 'borongan').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nama usaha', 'Business name')} numeric={false} value={s.company} onChange={set('company')} />
        <Field label={t('Alamat usaha', 'Business address')} numeric={false} value={s.address} onChange={set('address')} />
        <Field label={t('Telepon', 'Phone')} numeric={false} value={s.phone} onChange={set('phone')} />
        <Field label={t('Kota surat', 'City')} numeric={false} value={s.city} onChange={set('city')} />
        <Field label={t('Nomor surat', 'Letter no.')} numeric={false} value={s.no} onChange={set('no')} />
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={s.date} onChange={set('date')} />
        <Field label={t('Kepada', 'To')} numeric={false} value={s.to} onChange={set('to')} />
        <Field label={t('Alamat pemilik', 'Client address')} numeric={false} value={s.toAddr} onChange={set('toAddr')} />
        <Field label={t('Nama pekerjaan', 'Job')} numeric={false} value={s.project} onChange={set('project')} />
        <Field label={t('Lokasi pekerjaan', 'Site')} numeric={false} value={s.place} onChange={set('place')} />
        <Field label={t('Penanda tangan', 'Signed by')} numeric={false} value={s.signer} onChange={set('signer')} />
        <Field label={t('Jabatan', 'Title')} numeric={false} value={s.role} onChange={set('role')} />
      </div>
      <Segmented label={t('Sistem borongan', 'Contract type')} value={s.scheme} options={[{ value: 'full', label: t('Borongan penuh (bahan + upah)', 'Full (materials + labour)') }, { value: 'jasa', label: t('Borongan jasa (upah saja)', 'Labour only') }]} onChange={(v) => setS({ ...s, scheme: v as S['scheme'] })} />
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-medium">{t('Rincian pekerjaan', 'Work items')}</h3><button type="button" onClick={fromRab} className="inline-flex h-8 items-center gap-2 rounded-lg border px-3 text-xs"><Download className="size-3.5" />{t('Ambil dari RAB tersimpan', 'Load from saved RAB')}</button></div>
        {msg && <p className="text-xs text-muted-foreground">{msg}</p>}
        {s.items.map((i) => (
          <div key={i.id} className="flex gap-2">
            <input className={`${inputCls} min-w-0 flex-1 basis-0`} value={i.name} onChange={(e) => setS({ ...s, items: s.items.map((x) => (x.id === i.id ? { ...x, name: e.target.value } : x)) })} aria-label={t('Uraian', 'Item')} />
            <input className={`${inputCls} max-w-40 text-right`} inputMode="numeric" value={i.price} onChange={(e) => setS({ ...s, items: s.items.map((x) => (x.id === i.id ? { ...x, price: e.target.value } : x)) })} aria-label={t('Harga', 'Price')} />
            <button type="button" onClick={() => setS({ ...s, items: s.items.filter((x) => x.id !== i.id) })} aria-label={t('Hapus', 'Delete')} className="px-1 text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, items: [...s.items, { id: rowId(), name: '', price: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah item', 'Add item')}</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Field label={t('Overhead/jasa (%)', 'Overhead (%)')} value={s.overhead} onChange={set('overhead')} />
        <Field label={t('PPN (%)', 'VAT (%)')} value={s.vat} onChange={set('vat')} />
        <Field label={t('Waktu kerja (hari)', 'Duration (days)')} value={s.days} onChange={set('days')} />
        <Field label={t('Berlaku (hari)', 'Valid (days)')} value={s.valid} onChange={set('valid')} />
        <Field label={t('Garansi (bulan)', 'Warranty (months)')} value={s.warranty} onChange={set('warranty')} />
      </div>
      <div className="space-y-2">
        <h3 className="text-sm font-medium">{t('Tahap pembayaran', 'Payment stages')}</h3>
        {s.stages.map((x) => (
          <div key={x.id} className="flex gap-2">
            <input className={`${inputCls} max-w-20 text-right`} inputMode="decimal" value={x.pct} onChange={(e) => setS({ ...s, stages: s.stages.map((y) => (y.id === x.id ? { ...y, pct: e.target.value } : y)) })} aria-label="%" />
            <input className={`${inputCls} min-w-0 flex-1 basis-0`} value={x.name} onChange={(e) => setS({ ...s, stages: s.stages.map((y) => (y.id === x.id ? { ...y, name: e.target.value } : y)) })} aria-label={t('Tahap', 'Stage')} />
            <span className="w-36 self-center text-right text-sm tabular-nums text-muted-foreground">{rp((total * num(x.pct)) / 100)}</span>
            <button type="button" onClick={() => setS({ ...s, stages: s.stages.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Delete')} className="px-1 text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, stages: [...s.stages, { id: rowId(), name: '', pct: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah tahap', 'Add stage')}</button>
      </div>
      <Stats cols={3}>
        <Stat label={t('Jumlah pekerjaan', 'Subtotal')} value={rp(sub)} />
        <Stat label={t('Total penawaran', 'Quote total')} value={rp(total)} tone="good" sub={t('dibulatkan ke ribuan', 'rounded to thousands')} />
        <Stat label={t('Tahap pembayaran', 'Payment stages')} value={`${stageSum}%`} tone={stageSum === 100 ? 'good' : 'bad'} sub={stageSum === 100 ? t('pas 100%', 'adds up to 100%') : t('harus 100%', 'must be 100%')} />
      </Stats>
      <p className="text-sm italic text-muted-foreground">{t('Terbilang', 'In words')}: {words(total)}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => printBlocks(`Penawaran ${s.project}`, blocks())} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / PDF', 'Print / PDF')}</button>
        <button type="button" onClick={async () => downloadBlob(await docxBlob(blocks()), `${fileName}.docx`)} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileText className="size-4" />Word</button>
      </div>
      <Note>{t('Surat dibuat dalam bahasa Indonesia. Untuk rincian volume per item, susun dulu di RAB Sederhana lalu lampirkan RAB-nya; surat ini meringkas per bagian pekerjaan. Kop dengan logo bisa dibuat di Pembuat Kop Surat.', 'The letter is written in Indonesian. For quantities per item, build the bill in Simple RAB and attach it; this letter summarises by work section. A letterhead with a logo can be made with the Letterhead Maker.')}</Note>
    </div>
  )
}
