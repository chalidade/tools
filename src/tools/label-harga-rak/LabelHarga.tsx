import { useState } from 'react'
import { Plus, Printer, Trash2 } from 'lucide-react'
import { Note, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { drawBarcode, drawingToSvg, encodeBarcode } from '../barcode/barcode'
import { printLabels } from './print'

// Shelf price labels in bulk: name, size, price (and a crossed-out old
// price for promos), with an EAN-13 or Code 128 barcode, printed on A4.

interface Item {
  id: string
  name: string
  size: string
  price: string
  old: string
  code: string
  copies: string
}

const SIZES = { s: [50, 25], m: [60, 35], l: [90, 50] } as const

function barcodeSvg(code: string) {
  const c = code.replace(/\s/g, '')
  if (!c) return ''
  const digits = /^\d+$/.test(c)
  let r = digits && (c.length === 12 || c.length === 13) ? encodeBarcode('ean13', c) : encodeBarcode('code128', c)
  if (!r.ok) r = encodeBarcode('code128', c)
  if (!r.ok) return ''
  return drawingToSvg(drawBarcode(r.code, { module: 1, height: 28, showText: true, quiet: 4 }))
}

export default function LabelHarga() {
  const t = useT()
  const [items, setItems] = useSaved<Item[]>('label-harga-rak', () => [{ id: rowId(), name: 'Minyak Goreng 2 L', size: '2 L', price: '36500', old: '39000', code: '8991002101234', copies: '4' }])
  const [size, setSize] = useState<keyof typeof SIZES>('m')
  const [bulk, setBulk] = useState('')
  const upd = (id: string, p: Partial<Item>) => setItems(items.map((i) => (i.id === id ? { ...i, ...p } : i)))
  const money = (v: string) => `Rp${Math.round(num(v)).toLocaleString(locale())}`
  const [w, h] = SIZES[size]

  const html = (i: Item) => {
    const bc = barcodeSvg(i.code)
    const big = size === 'l' ? 11 : size === 'm' ? 8 : 6.5
    return `<div style="padding:1.5mm 2mm;height:100%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between">
      <div style="font-size:${big * 0.42}mm;font-weight:600;line-height:1.15;max-height:2.4em;overflow:hidden">${escapeHtml(i.name)}${i.size ? ` <span style="font-weight:400;color:#555">${escapeHtml(i.size)}</span>` : ''}</div>
      <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:1mm">
        <div>${num(i.old) > num(i.price) ? `<div style="font-size:${big * 0.3}mm;text-decoration:line-through;color:#777">${money(i.old)}</div>` : ''}<div style="font-size:${big}mm;font-weight:800;line-height:1">${money(i.price)}</div></div>
        ${bc ? `<div style="width:${size === 's' ? 20 : 26}mm">${bc.replace('<svg ', '<svg style="width:100%;height:auto" ')}</div>` : ''}
      </div></div>`
  }
  const print = () => printLabels(t('Label harga', 'Price labels'), items.flatMap((i) => Array.from({ length: Math.max(1, Math.round(num(i.copies) || 1)) }, () => html(i))), w, h)
  const addBulk = () => {
    const more = bulk
      .split('\n')
      .map((l) => l.split(/[;\t|]/).map((x) => x.trim()))
      .filter((p) => p[0])
      .map(([name, price = '', code = '', size = '']) => ({ id: rowId(), name, price, code, size, old: '', copies: '1' }))
    setItems([...items, ...more])
    setBulk('')
  }

  return (
    <div className="space-y-5">
      <Segmented label={t('Ukuran label', 'Label size')} value={size} onChange={setSize} options={[{ value: 's', label: '50 × 25 mm' }, { value: 'm', label: '60 × 35 mm' }, { value: 'l', label: '90 × 50 mm' }]} />
      <div className="space-y-2">
        {items.map((i) => (
          <div key={i.id} className="grid grid-cols-2 gap-2 rounded-xl border p-3 sm:grid-cols-[2fr_1fr_1fr_1fr_1.5fr_4rem_auto]">
            <input className={inputCls} placeholder={t('Nama barang', 'Item name')} value={i.name} onChange={(e) => upd(i.id, { name: e.target.value })} />
            <input className={inputCls} placeholder={t('Isi/ukuran', 'Size')} value={i.size} onChange={(e) => upd(i.id, { size: e.target.value })} />
            <input className={inputCls} inputMode="decimal" placeholder={t('Harga', 'Price')} value={i.price} onChange={(e) => upd(i.id, { price: e.target.value })} />
            <input className={inputCls} inputMode="decimal" placeholder={t('Harga coret', 'Old price')} value={i.old} onChange={(e) => upd(i.id, { old: e.target.value })} />
            <input className={`${inputCls} font-mono`} placeholder={t('Barcode (opsional)', 'Barcode (optional)')} value={i.code} onChange={(e) => upd(i.id, { code: e.target.value })} />
            <input className={inputCls} inputMode="numeric" aria-label={t('Jumlah label', 'Copies')} title={t('Jumlah label', 'Copies')} value={i.copies} onChange={(e) => upd(i.id, { copies: e.target.value })} />
            <button type="button" onClick={() => setItems(items.filter((x) => x.id !== i.id))} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setItems([...items, { id: rowId(), name: '', size: '', price: '', old: '', code: '', copies: '1' }])} className="inline-flex items-center gap-1 text-sm text-brand-2"><Plus className="size-4" />{t('Barang', 'Item')}</button>
      </div>

      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">{t('Pratinjau', 'Preview')}</p>
        <div className="flex flex-wrap gap-2">
          {items.slice(0, 6).map((i) => <div key={i.id} className="overflow-hidden rounded border bg-white text-black" style={{ width: `${w * 3.2}px`, height: `${h * 3.2}px`, zoom: 1 }} dangerouslySetInnerHTML={{ __html: html(i).replace(/(\d+(?:\.\d+)?)mm/g, (_, n) => `${Number(n) * 3.2}px`) }} />)}
        </div>
      </div>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak label (A4)', 'Print labels (A4)')}</button>
      <details className="rounded-xl border p-4">
        <summary className="cursor-pointer text-sm font-medium">{t('Tempel banyak barang dari Excel', 'Paste many items from Excel')}</summary>
        <textarea className={`${inputCls} mt-3 min-h-28 font-mono text-sm`} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={t('Nama ; harga ; barcode ; ukuran (satu baris satu barang, kolom Excel juga bisa)', 'Name ; price ; barcode ; size (one per line, Excel columns work too)')} />
        <button type="button" onClick={addBulk} className="mt-2 inline-flex h-9 items-center rounded-lg border px-3 text-sm">{t('Tambahkan', 'Add')}</button>
      </details>
      <Note>{t('Barcode 12–13 angka dicetak sebagai EAN-13 (angka cek dihitung otomatis bila 12 angka), selain itu Code 128. Cetak di kertas stiker A4 tanpa pengaturan "fit to page" agar ukurannya pas.', 'Barcodes of 12–13 digits print as EAN-13 (check digit added for 12), anything else as Code 128. Print on A4 sticker paper without "fit to page" so the size is exact.')}</Note>
    </div>
  )
}
