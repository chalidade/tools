import { useEffect, useState } from 'react'
import { Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { qrMatrix, toSvg } from '@/tools/qr/render'

// Kanban cards: parts with number, name, quantity per box, container,
// where they come from and go to, rack location and how many cards circulate
// → withdrawal or production cards numbered 1/N, each with a QR code of the
// part number and quantity, printed 4 or 8 per A4 to laminate.

interface Part { id: string; no: string; name: string; qty: string; box: string; from: string; to: string; loc: string; cards: string }
interface S { kind: 'withdrawal' | 'production'; per: '4' | '8'; color: string; parts: Part[] }
const COLORS = ['#facc15', '#60a5fa', '#4ade80', '#f472b6', '#fb923c', '#ffffff']

export default function Kanban() {
  const t = useT()
  const [s, setS] = useSaved<S>('kartu-kanban', () => ({ kind: 'withdrawal', per: '4', color: '#facc15', parts: [
    { id: rowId(), no: 'BR-01-A', name: 'Bracket kiri', qty: '50', box: 'Box plastik B3', from: 'Press line 2', to: 'Assembly line A', loc: 'Rak A-03', cards: '3' },
    { id: rowId(), no: 'BL-M8x20', name: 'Baut M8 × 20', qty: '500', box: 'Bin kecil', from: 'Gudang', to: 'Assembly line A', loc: 'Rak C-11', cards: '2' },
  ] }))
  const [qrs, setQrs] = useState<Record<string, string>>({})
  useEffect(() => {
    let live = true
    void Promise.all(s.parts.map(async (p) => [p.id, toSvg(await qrMatrix(`${p.no}|${p.qty}`, 'M'), { fg: '#000', bg: '#fff', margin: 1, style: 'square', logo: null })] as const)).then((r) => { if (live) setQrs(Object.fromEntries(r)) })
    return () => { live = false }
  }, [s.parts])
  const upd = (id: string, k: keyof Part, v: string) => setS({ ...s, parts: s.parts.map((p) => (p.id === id ? { ...p, [k]: v } : p)) })
  const title = s.kind === 'withdrawal' ? t('KANBAN PENGAMBILAN', 'WITHDRAWAL KANBAN') : t('KANBAN PRODUKSI', 'PRODUCTION KANBAN')
  const e = escapeHtml
  const card = (p: Part, i: number, n: number) => `<div class="kb" style="border-top:10mm solid ${s.color}"><div class="hd">${e(title)}<span>${i}/${n}</span></div><div class="row"><div class="main"><p class="lbl">${t('No. part', 'Part no.')}</p><p class="no">${e(p.no)}</p><p class="nm">${e(p.name)}</p></div><div class="qr">${qrs[p.id] ?? ''}</div></div><table><tr><td><p class="lbl">${t('Isi per kemasan', 'Qty per container')}</p><b class="big">${e(p.qty)}</b> pcs</td><td><p class="lbl">${t('Kemasan', 'Container')}</p>${e(p.box)}</td></tr><tr><td><p class="lbl">${t('Dari', 'From')}</p>${e(p.from)}</td><td><p class="lbl">${t('Ke', 'To')}</p>${e(p.to)}</td></tr><tr><td colspan="2"><p class="lbl">${t('Lokasi', 'Location')}</p>${e(p.loc)}</td></tr></table></div>`
  const html = () => {
    const cards = s.parts.flatMap((p) => { const n = Math.max(1, Math.min(50, num(p.cards))); return Array.from({ length: n }, (_, i) => card(p, i + 1, n)) })
    const h = s.per === '4' ? '118mm' : '56mm'
    return `<style>.grid{display:grid;grid-template-columns:1fr 1fr;gap:6mm}.kb{border:1.5px solid #000;height:${h};box-sizing:border-box;padding:3mm;display:flex;flex-direction:column;gap:2mm;break-inside:avoid;font-size:${s.per === '4' ? 12 : 9}px}.hd{display:flex;justify-content:space-between;font-weight:800;letter-spacing:.05em}.row{display:flex;gap:3mm}.main{flex:1}.no{font-size:${s.per === '4' ? 26 : 16}px;font-weight:800;margin:0;color:#000}.nm{margin:0;color:#000}.qr{width:${s.per === '4' ? 28 : 16}mm}.qr svg{width:100%;height:auto}.lbl{font-size:.75em;color:#666;margin:0}.big{font-size:1.6em}.kb table{margin:0}.kb td{border:1px solid #999;vertical-align:top}</style><div class="grid">${cards.join('')}</div>`
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Jenis kartu', 'Card type')} value={s.kind} options={[{ value: 'withdrawal', label: t('Pengambilan', 'Withdrawal') }, { value: 'production', label: t('Produksi', 'Production') }]} onChange={(v) => setS({ ...s, kind: v as S['kind'] })} />
        <Segmented label={t('Per A4', 'Per A4')} value={s.per} options={[{ value: '4', label: '4' }, { value: '8', label: '8' }]} onChange={(v) => setS({ ...s, per: v as S['per'] })} />
        <div className="space-y-1 text-sm"><p>{t('Warna strip', 'Strip colour')}</p><div className="flex gap-1.5">{COLORS.map((c) => <button key={c} type="button" onClick={() => setS({ ...s, color: c })} aria-label={c} className={`size-8 rounded-md border-2 ${s.color === c ? 'border-brand-2' : 'border-transparent'}`} style={{ background: c }} />)}</div></div>
      </div>
      {s.parts.map((p) => (
        <div key={p.id} className="space-y-2 rounded-lg border p-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Field label={t('No. part', 'Part no.')} numeric={false} value={p.no} onChange={(v) => upd(p.id, 'no', v)} />
            <Field label={t('Nama part', 'Part name')} numeric={false} value={p.name} onChange={(v) => upd(p.id, 'name', v)} />
            <Field label={t('Isi per kemasan', 'Qty per container')} value={p.qty} onChange={(v) => upd(p.id, 'qty', v)} />
            <Field label={t('Kemasan', 'Container')} numeric={false} value={p.box} onChange={(v) => upd(p.id, 'box', v)} />
            <Field label={t('Dari (proses / supplier)', 'From (process / supplier)')} numeric={false} value={p.from} onChange={(v) => upd(p.id, 'from', v)} />
            <Field label={t('Ke (line / pemakai)', 'To (line / user)')} numeric={false} value={p.to} onChange={(v) => upd(p.id, 'to', v)} />
            <Field label={t('Lokasi rak', 'Rack location')} numeric={false} value={p.loc} onChange={(v) => upd(p.id, 'loc', v)} />
            <Field label={t('Jumlah kartu beredar', 'Cards in circulation')} value={p.cards} onChange={(v) => upd(p.id, 'cards', v)} />
          </div>
          <button type="button" onClick={() => setS({ ...s, parts: s.parts.filter((x) => x.id !== p.id) })} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" />{t('Hapus part', 'Remove part')}</button>
        </div>
      ))}
      <button type="button" onClick={() => setS({ ...s, parts: [...s.parts, { id: rowId(), no: '', name: '', qty: '', box: '', from: '', to: '', loc: '', cards: '2' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah part', 'Add part')}</button>
      {s.parts[0] && <div className="max-w-md overflow-hidden rounded-lg bg-white p-3 text-black [&_.big]:text-lg [&_.hd]:flex [&_.hd]:justify-between [&_.hd]:font-extrabold [&_.lbl]:text-[10px] [&_.lbl]:text-neutral-500 [&_.main]:flex-1 [&_.no]:text-2xl [&_.no]:font-extrabold [&_.qr]:w-24 [&_.row]:flex [&_.row]:gap-3 [&_td]:border [&_td]:border-neutral-400 [&_td]:p-1 [&_table]:mt-2 [&_table]:w-full [&_table]:text-sm" dangerouslySetInnerHTML={{ __html: card(s.parts[0], 1, Math.max(1, num(s.parts[0].cards))).replace('border-top:10mm', 'border:1.5px solid #000;padding:8px;border-top:24px') }} />}
      <button type="button" onClick={() => printHtml(t('Kartu kanban', 'Kanban cards'), html())} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak semua kartu', 'Print all cards')}</button>
      <Note>{t('Jumlah kartu ≈ (pemakaian per hari × waktu tunggu dalam hari × (1 + stok pengaman)) ÷ isi per kemasan. QR berisi nomor part dan isi kemasan (format "no|isi") untuk dipindai saat ambil atau isi ulang. Laminating agar awet.', 'Number of cards ≈ (daily usage × lead time in days × (1 + safety stock)) ÷ quantity per container. The QR holds the part number and quantity ("no|qty") to scan on pick-up or refill. Laminate them to last.')}</Note>
    </div>
  )
}
