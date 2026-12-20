import { useState } from 'react'
import { Printer } from 'lucide-react'
import { Field, Note, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, todayIso } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { printLabels } from '../label-harga-rak/print'

// Home-industry food labels with the items Indonesian labelling rules ask
// for: product name, ingredients, net weight, producer and address, P-IRT
// number, production code/date and "baik digunakan sebelum" date, plus a
// halal certificate number as text (the official logo is not reproduced).

interface S {
  name: string
  ingredients: string
  net: string
  producer: string
  address: string
  pirt: string
  halal: string
  storage: string
  shelf: string
  batch: string
  copies: string
  size: 'm' | 'l'
}

const START = (): S => ({
  name: 'Keripik Singkong Balado',
  ingredients: 'Singkong, minyak sawit, cabai, bawang merah, gula, garam, penguat rasa (mononatrium glutamat)',
  net: '200 g',
  producer: 'Dapur Bu Sari',
  address: 'Jl. Melati No. 5, Bandung',
  pirt: '',
  halal: '',
  storage: 'Simpan di tempat kering dan sejuk. Tutup rapat setelah dibuka.',
  shelf: '90',
  batch: '',
  copies: '12',
  size: 'm',
})

export default function LabelMakanan() {
  const t = useT()
  const [s, setS] = useSaved<S>('label-makanan', START)
  const [made, setMade] = useState(todayIso())
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const exp = new Date(`${made}T12:00:00`)
  exp.setDate(exp.getDate() + Math.round(num(s.shelf)))
  const d = (x: Date) => x.toLocaleDateString(locale(), { day: '2-digit', month: 'short', year: 'numeric' })
  const code = s.batch || made.replace(/-/g, '').slice(2)
  const [w, h] = s.size === 'm' ? [70, 50] : [100, 70]
  const k = s.size === 'm' ? 1 : 1.35

  const html = () => `<div style="padding:2mm 2.5mm;height:100%;box-sizing:border-box;display:flex;flex-direction:column;gap:0.8mm;font-size:${2.1 * k}mm;line-height:1.25">
    <div style="font-size:${4 * k}mm;font-weight:800;line-height:1.1">${escapeHtml(s.name)}</div>
    <div><b>${t('Komposisi', 'Ingredients')}:</b> ${escapeHtml(s.ingredients)}</div>
    <div style="display:flex;justify-content:space-between;gap:2mm"><span><b>${t('Berat bersih', 'Net weight')}:</b> ${escapeHtml(s.net)}</span>${s.halal ? `<span style="font-weight:700;border:0.3mm solid #000;border-radius:1mm;padding:0 1mm">HALAL ${escapeHtml(s.halal)}</span>` : ''}</div>
    <div><b>${t('Diproduksi oleh', 'Produced by')}:</b> ${escapeHtml(s.producer)}, ${escapeHtml(s.address)}</div>
    ${s.pirt ? `<div><b>P-IRT No.</b> ${escapeHtml(s.pirt)}</div>` : ''}
    <div style="margin-top:auto;display:flex;justify-content:space-between;gap:2mm;font-weight:600"><span>${t('Kode produksi', 'Batch')}: ${escapeHtml(code)}</span><span>${t('Baik digunakan sebelum', 'Best before')}: ${d(exp)}</span></div>
    ${s.storage ? `<div style="font-size:${1.8 * k}mm;color:#333">${escapeHtml(s.storage)}</div>` : ''}
  </div>`
  const print = () => printLabels(t('Label makanan', 'Food labels'), Array.from({ length: Math.max(1, Math.round(num(s.copies))) }, html), w, h)

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-3">
        <Field label={t('Nama produk', 'Product name')} numeric={false} value={s.name} onChange={set('name')} />
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">{t('Komposisi (urut dari yang terbanyak)', 'Ingredients (largest first)')}<textarea className={`${inputCls} min-h-20`} value={s.ingredients} onChange={(e) => set('ingredients')(e.target.value)} /></label>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('Berat/isi bersih', 'Net weight')} numeric={false} value={s.net} onChange={set('net')} />
          <Field label={t('Nama produsen', 'Producer')} numeric={false} value={s.producer} onChange={set('producer')} />
          <Field label={t('Alamat produsen', 'Producer address')} numeric={false} value={s.address} onChange={set('address')} className="col-span-2" />
          <Field label={t('Nomor P-IRT', 'P-IRT number')} numeric={false} value={s.pirt} onChange={set('pirt')} placeholder="2063273010123-26" />
          <Field label={t('Nomor sertifikat halal', 'Halal certificate no.')} numeric={false} value={s.halal} onChange={set('halal')} placeholder="ID32110000…" />
          <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal produksi', 'Production date')}<input type="date" className={inputCls} value={made} onChange={(e) => setMade(e.target.value)} /></label>
          <Field label={t('Daya simpan (hari)', 'Shelf life (days)')} value={s.shelf} onChange={set('shelf')} />
          <Field label={t('Kode produksi (kosong = dari tanggal)', 'Batch code (blank = from date)')} numeric={false} value={s.batch} onChange={set('batch')} />
          <Field label={t('Jumlah label', 'Copies')} value={s.copies} onChange={set('copies')} />
        </div>
        <Field label={t('Cara penyimpanan', 'Storage')} numeric={false} value={s.storage} onChange={set('storage')} />
        <Segmented label={t('Ukuran', 'Size')} value={s.size} onChange={(v) => setS({ ...s, size: v })} options={[{ value: 'm', label: '70 × 50 mm' }, { value: 'l', label: '100 × 70 mm' }]} />
      </div>
      <div className="space-y-3">
        <div className="mx-auto overflow-hidden rounded border bg-white text-black" style={{ width: `${w * 4}px`, height: `${h * 4}px` }} dangerouslySetInnerHTML={{ __html: html().replace(/(\d+(?:\.\d+)?)mm/g, (_, n) => `${Number(n) * 4}px`) }} />
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak di kertas stiker A4', 'Print on A4 sticker paper')}</button>
        <Note>{t('Label pangan olahan wajib memuat nama produk, komposisi, berat bersih, nama dan alamat produsen, nomor izin edar (P-IRT/BPOM), kode produksi dan tanggal kedaluwarsa. Logo halal resmi dari BPJPH tidak digambar di sini; tempelkan file logo resmi bila sudah bersertifikat. Periksa juga aturan label terbaru dari BPOM/dinas kesehatan.', 'Indonesian processed-food labels must show product name, ingredients, net weight, producer name and address, registration number (P-IRT/BPOM), batch code and expiry date. The official halal logo is not drawn here; use the official artwork once certified. Check current BPOM labelling rules too.')}</Note>
      </div>
    </div>
  )
}
