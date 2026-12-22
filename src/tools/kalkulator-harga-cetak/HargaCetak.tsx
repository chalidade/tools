import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Print shop quote: pages × copies on a paper size and stock, black or
// colour per printed side, plus binding and lamination per copy. The price
// list is the shop's own, kept on this device.

type Paper = 'A4' | 'F4' | 'A3'
type Stock = 'hvs70' | 'hvs80' | 'art150' | 'art260'
type Bind = 'none' | 'steples' | 'spiral' | 'softcover' | 'hardcover'
interface Prices {
  bw: number
  color: number
  f4: number
  a3: number
  stock: Record<Stock, number>
  bind: Record<Bind, number>
  lamin: number
  bulkSheets: number
  bulkPct: number
}
const DEFAULT: Prices = {
  bw: 300,
  color: 1500,
  f4: 10,
  a3: 100,
  stock: { hvs70: 0, hvs80: 50, art150: 1000, art260: 2500 },
  bind: { none: 0, steples: 1000, spiral: 8000, softcover: 5000, hardcover: 35000 },
  lamin: 3000,
  bulkSheets: 500,
  bulkPct: 10,
}
const STOCK: Record<Stock, [string, string]> = { hvs70: ['HVS 70 g', 'Bond 70 g'], hvs80: ['HVS 80 g', 'Bond 80 g'], art150: ['Art paper 150 g', 'Art paper 150 g'], art260: ['Art carton 260 g', 'Art card 260 g'] }
const BIND: Record<Bind, [string, string]> = { none: ['Tanpa jilid', 'No binding'], steples: ['Steples', 'Staple'], spiral: ['Spiral', 'Spiral'], softcover: ['Lakban/soft cover', 'Tape/soft cover'], hardcover: ['Hard cover', 'Hard cover'] }

export default function HargaCetak() {
  const t = useT()
  const [p, setP] = useSaved<Prices>('kalkulator-harga-cetak', () => DEFAULT, (stored, blank) => ({ ...blank, ...(stored as Partial<Prices>), stock: { ...blank.stock, ...(stored as Prices).stock }, bind: { ...blank.bind, ...(stored as Prices).bind } }))
  const [o, setO] = useState({ pages: '50', copies: '10', colorPct: '0', paper: 'A4' as Paper, stock: 'hvs70' as Stock, duplex: true, bind: 'none' as Bind, lamin: '0' })
  const [edit, setEdit] = useState(false)

  const pages = Math.round(num(o.pages))
  const copies = Math.max(1, Math.round(num(o.copies)) || 1)
  const sheetsPer = o.duplex ? Math.ceil(pages / 2) : pages
  const sheets = sheetsPer * copies
  const sizeMul = o.paper === 'A3' ? 1 + p.a3 / 100 : o.paper === 'F4' ? 1 + p.f4 / 100 : 1
  const colorPages = Math.round((pages * Math.min(100, num(o.colorPct))) / 100)
  const printPer = ((pages - colorPages) * p.bw + colorPages * p.color) * sizeMul
  const paperPer = sheetsPer * p.stock[o.stock] * sizeMul
  const bindPer = p.bind[o.bind]
  const laminPer = num(o.lamin) * p.lamin
  const per = printPer + paperPer + bindPer + laminPer
  const gross = per * copies
  const bulk = sheets >= p.bulkSheets && p.bulkSheets > 0 ? ((printPer + paperPer) * copies * p.bulkPct) / 100 : 0
  const total = Math.ceil((gross - bulk) / 500) * 500

  const quote = t(
    `Rincian harga cetak\n${pages} halaman × ${copies} rangkap, ${o.paper} ${STOCK[o.stock][0]}, ${o.duplex ? 'bolak-balik' : '1 sisi'}${colorPages ? `, ${colorPages} hlm warna` : ''}\nCetak: ${rp(printPer * copies)}\nKertas: ${rp(paperPer * copies)}${bindPer ? `\nJilid ${BIND[o.bind][0]}: ${rp(bindPer * copies)}` : ''}${laminPer ? `\nLaminasi: ${rp(laminPer * copies)}` : ''}${bulk ? `\nDiskon jumlah banyak: −${rp(bulk)}` : ''}\nTotal: ${rp(total)} (${rp(total / copies)} per rangkap)`,
    `Print quote\n${pages} pages × ${copies} copies, ${o.paper} ${STOCK[o.stock][1]}, ${o.duplex ? 'double-sided' : 'single-sided'}${colorPages ? `, ${colorPages} colour pages` : ''}\nPrinting: ${rp(printPer * copies)}\nPaper: ${rp(paperPer * copies)}${bindPer ? `\n${BIND[o.bind][1]} binding: ${rp(bindPer * copies)}` : ''}${laminPer ? `\nLamination: ${rp(laminPer * copies)}` : ''}${bulk ? `\nBulk discount: −${rp(bulk)}` : ''}\nTotal: ${rp(total)} (${rp(total / copies)} per copy)`,
  )
  const pf = (label: string, value: number, on: (n: number) => void) => <Field label={label} value={String(value)} onChange={(x) => on(num(x))} />

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Halaman per rangkap', 'Pages per copy')} value={o.pages} onChange={(x) => setO({ ...o, pages: x })} />
        <Field label={t('Jumlah rangkap', 'Copies')} value={o.copies} onChange={(x) => setO({ ...o, copies: x })} />
        <Field label={t('Halaman berwarna (%)', 'Colour pages (%)')} value={o.colorPct} onChange={(x) => setO({ ...o, colorPct: x })} hint={t('0 = hitam putih, 100 = semua warna', '0 = black only, 100 = all colour')} />
        <Field label={t('Lembar laminasi per rangkap', 'Laminated sheets per copy')} value={o.lamin} onChange={(x) => setO({ ...o, lamin: x })} hint={t('mis. 2 untuk cover depan-belakang', 'e.g. 2 for front and back cover')} />
      </div>
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Ukuran', 'Size')} value={o.paper} onChange={(x) => setO({ ...o, paper: x })} options={(['A4', 'F4', 'A3'] as Paper[]).map((x) => ({ value: x, label: x }))} />
        <Segmented label={t('Sisi', 'Sides')} value={o.duplex ? 2 : 1} onChange={(x) => setO({ ...o, duplex: x === 2 })} options={[{ value: 1, label: t('1 sisi', 'Single') }, { value: 2, label: t('Bolak-balik', 'Double') }]} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Kertas', 'Paper')}<select className={inputCls} value={o.stock} onChange={(e) => setO({ ...o, stock: e.target.value as Stock })}>{(Object.keys(STOCK) as Stock[]).map((k) => <option key={k} value={k}>{t(...STOCK[k])}</option>)}</select></label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Jilid', 'Binding')}<select className={inputCls} value={o.bind} onChange={(e) => setO({ ...o, bind: e.target.value as Bind })}>{(Object.keys(BIND) as Bind[]).map((k) => <option key={k} value={k}>{t(...BIND[k])}{p.bind[k] ? ` · ${rp(p.bind[k])}` : ''}</option>)}</select></label>
      </div>

      <Stats cols={3}>
        <Stat label={t('Total harga', 'Total')} value={rp(total)} sub={bulk ? t(`termasuk diskon ${fmt(p.bulkPct, 0)}%`, `incl. ${fmt(p.bulkPct, 0)}% discount`) : undefined} />
        <Stat label={t('Per rangkap', 'Per copy')} value={rp(total / copies)} />
        <Stat label={t('Lembar kertas', 'Sheets')} value={fmt(sheets, 0)} sub={t(`${fmt(sheets / 500, 1)} rim`, `${fmt(sheets / 500, 1)} reams`)} />
      </Stats>
      <ul className="divide-y rounded-xl border text-sm">
        {[
          [t('Cetak', 'Printing'), printPer * copies],
          [t('Kertas', 'Paper'), paperPer * copies],
          [t('Jilid', 'Binding'), bindPer * copies],
          [t('Laminasi', 'Lamination'), laminPer * copies],
          [t('Diskon jumlah banyak', 'Bulk discount'), -bulk],
        ]
          .filter(([, v]) => v)
          .map(([k, v]) => <li key={k as string} className="flex justify-between p-2"><span>{k}</span><span className="tabular-nums">{rp(v as number)}</span></li>)}
      </ul>
      <CopyButton text={quote} label={t('Salin rincian untuk pelanggan', 'Copy quote for customer')} variant="outline" />

      <details className="rounded-xl border p-4" open={edit} onToggle={(e) => setEdit((e.target as HTMLDetailsElement).open)}>
        <summary className="cursor-pointer text-sm font-medium">{t('Daftar harga toko (tersimpan di perangkat ini)', 'Shop price list (kept on this device)')}</summary>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {pf(t('Hitam putih per sisi', 'Black per side'), p.bw, (n) => setP({ ...p, bw: n }))}
          {pf(t('Warna per sisi', 'Colour per side'), p.color, (n) => setP({ ...p, color: n }))}
          {pf(t('Tambahan F4 (%)', 'F4 extra (%)'), p.f4, (n) => setP({ ...p, f4: n }))}
          {pf(t('Tambahan A3 (%)', 'A3 extra (%)'), p.a3, (n) => setP({ ...p, a3: n }))}
          {(Object.keys(STOCK) as Stock[]).map((k) => <span key={k}>{pf(`${t(...STOCK[k])} ${t('per lembar', 'per sheet')}`, p.stock[k], (n) => setP({ ...p, stock: { ...p.stock, [k]: n } }))}</span>)}
          {(Object.keys(BIND) as Bind[]).filter((k) => k !== 'none').map((k) => <span key={k}>{pf(`${t('Jilid', 'Binding')} ${t(...BIND[k])}`, p.bind[k], (n) => setP({ ...p, bind: { ...p.bind, [k]: n } }))}</span>)}
          {pf(t('Laminasi per lembar', 'Lamination per sheet'), p.lamin, (n) => setP({ ...p, lamin: n }))}
          {pf(t('Diskon mulai (lembar)', 'Discount from (sheets)'), p.bulkSheets, (n) => setP({ ...p, bulkSheets: n }))}
          {pf(t('Diskon (%)', 'Discount (%)'), p.bulkPct, (n) => setP({ ...p, bulkPct: n }))}
        </div>
        <button type="button" onClick={() => setP(DEFAULT)} className="mt-3 text-sm text-muted-foreground underline">{t('Kembalikan harga contoh', 'Reset to sample prices')}</button>
      </details>
      <Note>{t('Harga cetak dihitung per sisi tercetak; harga kertas per lembar. Total dibulatkan ke atas Rp500. Harga contoh hanya awal, ganti dengan harga tokomu.', 'Printing is priced per printed side; paper per sheet. The total rounds up to Rp500. The sample prices are a start: replace them with your own.')}</Note>
    </div>
  )
}
