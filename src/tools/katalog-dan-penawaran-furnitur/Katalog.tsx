import { useState } from 'react'
import { FileDown, Trash2 } from 'lucide-react'
import { Field, Note, inputCls, num, rp } from '@/components/tool/Form'
import { FileDrop } from '@/components/tool/FileDrop'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { decodeImage } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Furniture catalogue and price list: product photos with name, size,
// material, finish and price → an A4 PDF with a cover, a grid of 2 or 4
// products a page, and a closing price list with order terms and contact.
// Photos stay in memory only (scaled to 1400 px); the text is remembered.

interface Item { id: string; url: string; w: number; h: number; name: string; size: string; material: string; price: string }
interface Info { shop: string; title: string; contact: string; terms: string; per: '2' | '4'; date: string }

async function load(file: File) {
  const img = await decodeImage(file)
  const k = Math.min(1, 1400 / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * k)
  c.height = Math.round(img.height * k)
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'
  g.fillRect(0, 0, c.width, c.height)
  g.drawImage(img.source, 0, 0, c.width, c.height)
  img.close()
  return { url: c.toDataURL('image/jpeg', 0.85), w: c.width, h: c.height }
}

async function buildPdf(info: Info, items: Item[]) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
  const W = 210, H = 297, M = 15
  const money = (s: string) => (num(s) ? rp(num(s)) : 'Hubungi kami')
  const footer = (n: number) => { pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8); pdf.setTextColor(130); pdf.text(info.shop, M, H - 8); pdf.text(String(n), W - M, H - 8, { align: 'right' }) }
  const fit = (it: Item, x: number, y: number, w: number, h: number) => {
    const k = Math.min(w / it.w, h / it.h)
    pdf.addImage(it.url, 'JPEG', x + (w - it.w * k) / 2, y + (h - it.h * k) / 2, it.w * k, it.h * k)
  }
  // Cover
  pdf.setFillColor(24, 24, 24); pdf.rect(0, 0, W, H, 'F')
  if (items[0]) fit(items[0], M, 40, W - 2 * M, 150)
  pdf.setTextColor(200, 240, 60); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(11); pdf.text(info.shop.toUpperCase(), M, 25)
  pdf.setTextColor(245); pdf.setFontSize(30); pdf.text(pdf.splitTextToSize(info.title || 'Katalog', W - 2 * M), M, 215)
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(11); pdf.setTextColor(170)
  pdf.text(new Date(`${info.date}T12:00`).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }), M, 245)
  pdf.text(pdf.splitTextToSize(info.contact, W - 2 * M), M, 255)
  // Product pages
  const per = info.per === '2' ? 2 : 4
  const cols = per === 2 ? 1 : 2
  const cw = (W - 2 * M - (cols - 1) * 8) / cols
  const ch = (H - 2 * M - 15 - 8) / 2
  let pageNo = 1
  for (let i = 0; i < items.length; i += per) {
    pdf.addPage(); pageNo++
    items.slice(i, i + per).forEach((it, j) => {
      const x = M + (j % cols) * (cw + 8), y = M + Math.floor(j / cols) * (ch + 8)
      const imgH = ch - (per === 2 ? 26 : 30)
      pdf.setFillColor(245, 245, 245); pdf.rect(x, y, cw, imgH, 'F')
      fit(it, x + 2, y + 2, cw - 4, imgH - 4)
      pdf.setTextColor(20); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(per === 2 ? 13 : 11)
      pdf.text(pdf.splitTextToSize(it.name || '-', cw - 40)[0], x, y + imgH + 7)
      pdf.text(money(it.price), x + cw, y + imgH + 7, { align: 'right' })
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.setTextColor(100)
      pdf.text(pdf.splitTextToSize([it.size, it.material].filter(Boolean).join(' · '), cw).slice(0, 2), x, y + imgH + 13)
    })
    footer(pageNo)
  }
  // Price list
  pdf.addPage(); pageNo++
  pdf.setTextColor(20); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(16); pdf.text('Daftar Harga', M, M + 6)
  let y = M + 18
  pdf.setFontSize(9); pdf.text('Produk', M, y); pdf.text('Ukuran', 95, y); pdf.text('Harga', W - M, y, { align: 'right' })
  pdf.setDrawColor(200); pdf.line(M, y + 2, W - M, y + 2); y += 8
  pdf.setFont('helvetica', 'normal')
  for (const it of items) {
    if (y > H - 50) { footer(pageNo); pdf.addPage(); pageNo++; y = M + 6 }
    pdf.text(pdf.splitTextToSize(it.name || '-', 75)[0], M, y)
    pdf.text(pdf.splitTextToSize(it.size || '', 60)[0], 95, y)
    pdf.text(money(it.price), W - M, y, { align: 'right' }); y += 7
  }
  if (info.terms) { y += 6; pdf.setFont('helvetica', 'bold'); pdf.text('Ketentuan', M, y); pdf.setFont('helvetica', 'normal'); pdf.text(pdf.splitTextToSize(info.terms, W - 2 * M), M, y + 6) }
  footer(pageNo)
  return pdf.output('blob')
}

export default function Katalog() {
  const t = useT()
  const [info, setInfo] = useSaved<Info>('katalog-dan-penawaran-furnitur', () => ({ shop: 'Mebel Jati Jepara', title: 'Katalog Furnitur 2027', contact: 'WA 0812-0000-0000 · Jl. Raya Jepara No. 1', terms: 'Harga belum termasuk ongkos kirim. DP 50%, pelunasan sebelum kirim. Pengerjaan 3–4 minggu. Ukuran dan warna bisa dipesan khusus.', per: '4', date: todayIso() }))
  const [items, setItems] = useState<Item[]>([])
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k: keyof Info) => (v: string) => setInfo({ ...info, [k]: v })
  const upd = (id: string, p: Partial<Item>) => setItems((a) => a.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const add = async (files: File[]) => {
    setErr('')
    try {
      const out: Item[] = []
      for (const f of files) out.push({ id: rowId(), ...(await load(f)), name: f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), size: '', material: '', price: '' })
      setItems((a) => [...a, ...out])
    } catch { setErr(t('Ada foto yang tidak bisa dibaca.', 'A photo could not be read.')) }
  }
  const save = async () => {
    setBusy(true)
    try { downloadBlob(await buildPdf(info, items), `${(info.title || 'katalog').replace(/[^\w-]+/g, '-')}.pdf`) } catch { setErr(t('Gagal membuat PDF.', 'Could not build the PDF.')) }
    setBusy(false)
  }
  const total = items.reduce((a, x) => a + num(x.price), 0)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Nama usaha', 'Business name')} numeric={false} value={info.shop} onChange={set('shop')} />
        <Field label={t('Judul katalog', 'Catalogue title')} numeric={false} value={info.title} onChange={set('title')} />
        <Field label={t('Kontak', 'Contact')} numeric={false} value={info.contact} onChange={set('contact')} />
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Ketentuan pesan (dicetak di daftar harga)', 'Order terms (printed on the price list)')}</span>
        <textarea className={`${inputCls} min-h-16`} value={info.terms} onChange={(e) => setInfo({ ...info, terms: e.target.value })} />
      </label>
      <Segmented label={t('Produk per halaman', 'Products per page')} value={info.per} options={[{ value: '2', label: '2' }, { value: '4', label: '4' }]} onChange={set('per')} />
      <FileDrop accept="image/*" multiple label={t('Tambah foto produk', 'Add product photos')} onFiles={add} />
      {err && <ErrorNote message={err} />}
      {items.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((it) => (
            <div key={it.id} className="flex gap-3 rounded-lg border p-2">
              <img src={it.url} alt="" className="size-24 shrink-0 rounded object-cover" />
              <div className="min-w-0 flex-1 space-y-1">
                <input className={`${inputCls} h-8 py-1 text-sm font-medium`} value={it.name} onChange={(e) => upd(it.id, { name: e.target.value })} aria-label={t('Nama produk', 'Product name')} placeholder={t('Nama produk', 'Product name')} />
                <input className={`${inputCls} h-8 py-1 text-sm`} value={it.size} onChange={(e) => upd(it.id, { size: e.target.value })} placeholder={t('Ukuran, mis. 200 × 90 × 75 cm', 'Size, e.g. 200 × 90 × 75 cm')} aria-label={t('Ukuran', 'Size')} />
                <div className="flex gap-1">
                  <input className={`${inputCls} h-8 min-w-0 flex-1 basis-0 py-1 text-sm`} value={it.material} onChange={(e) => upd(it.id, { material: e.target.value })} placeholder={t('Bahan & finishing', 'Material & finish')} aria-label={t('Bahan', 'Material')} />
                  <input className={`${inputCls} h-8 max-w-28 py-1 text-right text-sm`} inputMode="numeric" value={it.price} onChange={(e) => upd(it.id, { price: e.target.value })} placeholder={t('Harga', 'Price')} aria-label={t('Harga', 'Price')} />
                  <button type="button" onClick={() => setItems(items.filter((x) => x.id !== it.id))} aria-label={t('Hapus', 'Delete')} className="px-1 text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" disabled={!items.length || busy} onClick={save} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50"><FileDown className="size-4" />{busy ? t('Membuat PDF…', 'Building PDF…') : t('Unduh katalog PDF', 'Download catalogue PDF')}</button>
        {items.length > 0 && <span className="text-sm text-muted-foreground">{t(`${items.length} produk · total harga ${rp(total)}`, `${items.length} products · prices total ${rp(total)}`)}</span>}
      </div>
      <Note>{t('Foto hanya diproses di perangkat ini dan tidak disimpan; nama usaha, judul dan ketentuan diingat. Produk tanpa harga ditulis "Hubungi kami". Foto pertama dipakai sebagai sampul.', 'Photos are processed on this device only and not stored; business name, title and terms are remembered. Products without a price read "Hubungi kami" (contact us). The first photo is the cover.')}</Note>
    </div>
  )
}
