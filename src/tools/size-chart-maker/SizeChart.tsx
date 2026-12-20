import { useEffect, useRef, useState } from 'react'
import { Download, Minus, Plus } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { canvasBlob, newCanvas } from '@/lib/image'
import { useSaved } from '@/lib/use-saved'
import { tr, useT } from '@/lib/i18n'

// Size chart editor drawn to a square (or tall) PNG for marketplace listings.

interface Chart {
  title: string
  unit: 'cm' | 'inch'
  cols: string[]
  rows: string[][]
  note: string
  accent: string
  shape: 'square' | 'tall'
}

const START = (): Chart => ({
  title: 'SIZE CHART KAOS',
  unit: 'cm',
  cols: ['Size', 'Lebar dada', 'Panjang', 'Lengan'],
  rows: [
    ['S', '48', '68', '20'],
    ['M', '50', '70', '21'],
    ['L', '52', '72', '22'],
    ['XL', '54', '74', '23'],
    ['XXL', '56', '76', '24'],
  ],
  note: 'Toleransi ukuran 1–2 cm. Diukur dalam keadaan kaos rata.',
  accent: '#111111',
  shape: 'square',
})

function draw(c: Chart, scale = 1) {
  const W = 1080 * scale
  const rowsN = c.rows.length
  const H = c.shape === 'square' ? W : Math.round(W * 1.25)
  const cv = newCanvas(W, H)
  const x = cv.getContext('2d')!
  x.fillStyle = '#fff'
  x.fillRect(0, 0, W, H)
  const pad = 70 * scale
  x.fillStyle = c.accent
  x.font = `800 ${64 * scale}px system-ui, sans-serif`
  x.textAlign = 'center'
  x.fillText(c.title, W / 2, pad + 50 * scale)
  x.font = `500 ${28 * scale}px system-ui, sans-serif`
  x.fillStyle = '#666'
  x.fillText(c.unit === 'cm' ? tr('Ukuran dalam cm', 'Size in cm') : tr('Ukuran dalam inci', 'Size in inches'), W / 2, pad + 100 * scale)
  const top = pad + 150 * scale
  const bottom = H - pad - (c.note ? 90 * scale : 20 * scale)
  const rowH = Math.min(110 * scale, (bottom - top) / (rowsN + 1))
  const colW = (W - pad * 2) / c.cols.length
  // header
  x.fillStyle = c.accent
  x.beginPath()
  x.roundRect(pad, top, W - pad * 2, rowH, 18 * scale)
  x.fill()
  x.font = `700 ${Math.min(34, rowH / scale / 2.6) * scale}px system-ui, sans-serif`
  x.fillStyle = '#fff'
  c.cols.forEach((h, i) => x.fillText(h, pad + colW * (i + 0.5), top + rowH * 0.62))
  c.rows.forEach((r, j) => {
    const y = top + rowH * (j + 1)
    if (j % 2 === 0) {
      x.fillStyle = '#f2f2f2'
      x.fillRect(pad, y, W - pad * 2, rowH)
    }
    r.forEach((v, i) => {
      x.fillStyle = i === 0 ? c.accent : '#222'
      x.font = `${i === 0 ? 800 : 500} ${Math.min(40, rowH / scale / 2.4) * scale}px system-ui, sans-serif`
      x.fillText(v, pad + colW * (i + 0.5), y + rowH * 0.64)
    })
  })
  if (c.note) {
    x.fillStyle = '#555'
    x.font = `400 ${26 * scale}px system-ui, sans-serif`
    x.fillText(c.note, W / 2, H - pad, W - pad * 2)
  }
  return cv
}

export default function SizeChart() {
  const t = useT()
  const [c, setC] = useSaved<Chart>('size-chart-maker', START)
  const [url, setUrl] = useState('')
  const timer = useRef(0)
  useEffect(() => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setUrl(draw(c, 0.5).toDataURL('image/png')), 150)
  }, [c])

  const setCell = (j: number, i: number, v: string) => setC({ ...c, rows: c.rows.map((r, rj) => (rj === j ? r.map((x, ri) => (ri === i ? v : x)) : r)) })
  const convert = (to: 'cm' | 'inch') => {
    if (to === c.unit) return
    const k = to === 'inch' ? 1 / 2.54 : 2.54
    setC({ ...c, unit: to, rows: c.rows.map((r) => r.map((v, i) => (i === 0 || !/^[\d.,\s–-]+$/.test(v) ? v : v.replace(/\d+(?:[.,]\d+)?/g, (n) => String(Math.round(Number(n.replace(',', '.')) * k * 10) / 10))))) })
  }
  const save = async () => downloadBlob(await canvasBlob(draw(c, 1)), `${c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'size-chart'}.png`)

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <Field label={t('Judul', 'Title')} numeric={false} value={c.title} onChange={(v) => setC({ ...c, title: v })} />
        <div className="flex flex-wrap gap-3">
          <Segmented label={t('Satuan', 'Unit')} value={c.unit} onChange={convert} options={[{ value: 'cm', label: 'cm' }, { value: 'inch', label: 'inch' }]} />
          <Segmented label={t('Bentuk', 'Shape')} value={c.shape} onChange={(v) => setC({ ...c, shape: v })} options={[{ value: 'square', label: '1:1' }, { value: 'tall', label: '4:5' }]} />
          <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Warna', 'Colour')}<input type="color" className="block h-10 w-14 rounded-lg border" value={c.accent} onChange={(e) => setC({ ...c, accent: e.target.value })} /></label>
        </div>
        <div className="overflow-x-auto">
          <table className="text-sm">
            <thead><tr>{c.cols.map((h, i) => <th key={i} className="p-1"><input className={`${inputCls} min-w-20 font-semibold`} value={h} onChange={(e) => setC({ ...c, cols: c.cols.map((x, k) => (k === i ? e.target.value : x)) })} /></th>)}</tr></thead>
            <tbody>{c.rows.map((r, j) => <tr key={j}>{r.map((v, i) => <td key={i} className="p-1"><input className={`${inputCls} min-w-20`} value={v} onChange={(e) => setCell(j, i, e.target.value)} /></td>)}</tr>)}</tbody>
          </table>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <button type="button" onClick={() => setC({ ...c, rows: [...c.rows, c.cols.map(() => '')] })} className="inline-flex items-center gap-1 rounded-lg border px-2 py-1"><Plus className="size-3.5" />{t('Baris', 'Row')}</button>
          <button type="button" disabled={c.rows.length < 2} onClick={() => setC({ ...c, rows: c.rows.slice(0, -1) })} className="inline-flex items-center gap-1 rounded-lg border px-2 py-1"><Minus className="size-3.5" />{t('Baris', 'Row')}</button>
          <button type="button" disabled={c.cols.length > 7} onClick={() => setC({ ...c, cols: [...c.cols, t('Ukuran', 'Measure')], rows: c.rows.map((r) => [...r, '']) })} className="inline-flex items-center gap-1 rounded-lg border px-2 py-1"><Plus className="size-3.5" />{t('Kolom', 'Column')}</button>
          <button type="button" disabled={c.cols.length < 3} onClick={() => setC({ ...c, cols: c.cols.slice(0, -1), rows: c.rows.map((r) => r.slice(0, -1)) })} className="inline-flex items-center gap-1 rounded-lg border px-2 py-1"><Minus className="size-3.5" />{t('Kolom', 'Column')}</button>
        </div>
        <Field label={t('Catatan di bawah', 'Footnote')} numeric={false} value={c.note} onChange={(v) => setC({ ...c, note: v })} />
      </div>
      <div className="space-y-3">
        {url && <img src={url} alt={t('Pratinjau size chart', 'Size chart preview')} className="w-full rounded-xl border" />}
        <button type="button" onClick={save} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Download className="size-4" />{t('Simpan PNG 1080 px', 'Save 1080 px PNG')}</button>
        <Note>{t('Ganti satuan cm ⇄ inch mengubah angka otomatis. Gambar 1080 px pas untuk foto produk Shopee, Tokopedia dan TikTok Shop.', 'Switching cm ⇄ inch converts the numbers. A 1080 px image suits marketplace product photos.')}</Note>
      </div>
    </div>
  )
}
