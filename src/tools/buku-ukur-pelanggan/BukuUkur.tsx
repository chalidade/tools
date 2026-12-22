import { useState } from 'react'
import { FileSpreadsheet, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// A tailor's measurement book: body measurements per customer (in cm), kept
// on this device, with a printable measurement card and an Excel copy.

type Kind = 'atas' | 'bawah'
const MEASURES: { id: string; kind: Kind; label: [string, string] }[] = [
  { id: 'lb', kind: 'atas', label: ['Lingkar badan/dada', 'Chest'] },
  { id: 'lpg', kind: 'atas', label: ['Lingkar pinggang', 'Waist'] },
  { id: 'lpp', kind: 'atas', label: ['Lingkar panggul', 'Hip'] },
  { id: 'll', kind: 'atas', label: ['Lingkar leher', 'Neck'] },
  { id: 'lbh', kind: 'atas', label: ['Lebar bahu', 'Shoulder width'] },
  { id: 'pbaju', kind: 'atas', label: ['Panjang baju', 'Top length'] },
  { id: 'pl', kind: 'atas', label: ['Panjang lengan', 'Sleeve length'] },
  { id: 'lla', kind: 'atas', label: ['Lingkar lengan atas', 'Upper arm'] },
  { id: 'lkl', kind: 'atas', label: ['Lingkar kerung lengan', 'Armhole'] },
  { id: 'lpgl', kind: 'atas', label: ['Lingkar pergelangan', 'Wrist'] },
  { id: 'td', kind: 'atas', label: ['Tinggi dada', 'Bust point'] },
  { id: 'jd', kind: 'atas', label: ['Jarak dada', 'Bust span'] },
  { id: 'pcel', kind: 'bawah', label: ['Panjang celana', 'Trouser length'] },
  { id: 'prok', kind: 'bawah', label: ['Panjang rok', 'Skirt length'] },
  { id: 'lpinggangb', kind: 'bawah', label: ['Lingkar pinggang (bawah)', 'Waist (bottoms)'] },
  { id: 'lpanggulb', kind: 'bawah', label: ['Lingkar panggul (bawah)', 'Hip (bottoms)'] },
  { id: 'lpaha', kind: 'bawah', label: ['Lingkar paha', 'Thigh'] },
  { id: 'llutut', kind: 'bawah', label: ['Lingkar lutut', 'Knee'] },
  { id: 'lkaki', kind: 'bawah', label: ['Lingkar kaki/bawah', 'Hem'] },
  { id: 'pesak', kind: 'bawah', label: ['Panjang pesak', 'Rise'] },
]

interface Customer {
  id: string
  name: string
  phone: string
  date: string
  size: Record<string, string>
  note: string
}

export default function BukuUkur() {
  const t = useT()
  const [book, setBook] = useSaved<{ shop: string; customers: Customer[] }>('buku-ukur-pelanggan', () => ({ shop: '', customers: [] }))
  const [sel, setSel] = useState('')
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<Kind>('atas')
  const cur = book.customers.find((c) => c.id === sel)
  const list = book.customers.filter((c) => `${c.name} ${c.phone}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name))
  const label = (m: (typeof MEASURES)[number]) => t(...m.label)

  const add = () => {
    const c: Customer = { id: rowId(), name: q.trim(), phone: '', date: todayIso(), size: {}, note: '' }
    setBook({ ...book, customers: [...book.customers, c] })
    setSel(c.id)
    setQ('')
  }
  const upd = (p: Partial<Customer>) => cur && setBook({ ...book, customers: book.customers.map((c) => (c.id === cur.id ? { ...c, ...p } : c)) })

  const card = (c: Customer) => {
    const rows = (k: Kind) =>
      MEASURES.filter((m) => m.kind === k && c.size[m.id]?.trim())
        .map((m) => `<tr><td>${escapeHtml(label(m))}</td><td class="n">${escapeHtml(c.size[m.id])} cm</td></tr>`)
        .join('')
    const top = rows('atas')
    const bottom = rows('bawah')
    return `<div style="border:1px solid #999;border-radius:6px;padding:10px 12px;margin-bottom:12px;break-inside:avoid"><h1>${escapeHtml(book.shop || t('Kartu Ukur', 'Measurement Card'))}</h1><p><b>${escapeHtml(c.name)}</b>${c.phone ? ` · ${escapeHtml(c.phone)}` : ''} · ${t('diukur', 'measured')} ${new Date(`${c.date}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })}</p><div style="display:flex;gap:16px">${top ? `<div style="flex:1"><h2>${t('Atasan', 'Top')}</h2><table>${top}</table></div>` : ''}${bottom ? `<div style="flex:1"><h2>${t('Bawahan', 'Bottoms')}</h2><table>${bottom}</table></div>` : ''}</div>${c.note ? `<p>${t('Catatan', 'Notes')}: ${escapeHtml(c.note)}</p>` : ''}</div>`
  }
  const excel = () =>
    saveXlsx(`buku-ukur-${todayIso()}.xlsx`, [
      {
        name: t('Ukuran', 'Measurements'),
        rows: [[t('Nama', 'Name'), 'HP', t('Tanggal', 'Date'), ...MEASURES.map(label), t('Catatan', 'Notes')], ...book.customers.map((c) => [c.name, c.phone, c.date, ...MEASURES.map((m) => (c.size[m.id] ? Number(c.size[m.id].replace(',', '.')) || c.size[m.id] : null)), c.note])],
      },
    ])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <Field label={t('Nama penjahit/konveksi (judul kartu)', 'Tailor name (card title)')} numeric={false} value={book.shop} onChange={(v) => setBook({ ...book, shop: v })} className="min-w-48 flex-1" />
        <button type="button" onClick={excel} disabled={!book.customers.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><FileSpreadsheet className="size-4" />Excel</button>
      </div>

      {cur ? (
        <div className="space-y-4 rounded-xl border p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={t('Nama pelanggan', 'Customer name')} numeric={false} value={cur.name} onChange={(v) => upd({ name: v })} />
            <Field label={t('No. HP', 'Phone')} type="tel" value={cur.phone} onChange={(v) => upd({ phone: v })} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal ukur', 'Measured on')}<input type="date" className={inputCls} value={cur.date} onChange={(e) => upd({ date: e.target.value })} /></label>
          </div>
          <Segmented label={t('Bagian', 'Part')} value={kind} onChange={setKind} options={[{ value: 'atas', label: t('Atasan', 'Top') }, { value: 'bawah', label: t('Bawahan', 'Bottoms') }]} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {MEASURES.filter((m) => m.kind === kind).map((m) => (
              <Field key={m.id} label={`${label(m)} (cm)`} value={cur.size[m.id] ?? ''} onChange={(v) => upd({ size: { ...cur.size, [m.id]: v } })} />
            ))}
          </div>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Catatan (model, bahan, kebiasaan longgar/pas)', 'Notes (style, fabric, loose/fitted preference)')}
            <textarea rows={2} className={inputCls} value={cur.note} onChange={(e) => upd({ note: e.target.value })} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => printHtml(`${t('Kartu ukur', 'Measurement card')} ${cur.name}`, card(cur))} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak kartu ukur', 'Print card')}</button>
            <button type="button" onClick={() => setSel('')} className="inline-flex h-9 items-center rounded-lg border px-3 text-sm">{t('Kembali ke daftar', 'Back to list')}</button>
            <button type="button" onClick={() => confirm(t(`Hapus ukuran ${cur.name}?`, `Delete ${cur.name}?`)) && (setBook({ ...book, customers: book.customers.filter((c) => c.id !== cur.id) }), setSel(''))} className="ml-auto inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" />{t('Hapus', 'Delete')}</button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            <input className={inputCls} placeholder={t('Cari atau ketik nama baru…', 'Search or type a new name…')} value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="button" onClick={add} className="inline-flex h-10 shrink-0 items-center gap-1 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Pelanggan', 'Customer')}</button>
          </div>
          <ul className="divide-y rounded-xl border">
            {list.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => setSel(c.id)} className="flex w-full items-center justify-between gap-3 p-3 text-left">
                  <span>{c.name || t('(tanpa nama)', '(no name)')}<span className="block text-xs text-muted-foreground">{c.phone}</span></span>
                  <span className="text-xs text-muted-foreground">{Object.values(c.size).filter((v) => v.trim()).length} {t('ukuran', 'measurements')}</span>
                </button>
              </li>
            ))}
            {!list.length && <li className="p-4 text-center text-sm text-muted-foreground">{t('Belum ada pelanggan. Ketik nama lalu tekan + Pelanggan.', 'No customers yet. Type a name and press + Customer.')}</li>}
          </ul>
          {book.customers.length > 1 && (
            <button type="button" onClick={() => printHtml(t('Kartu ukur', 'Measurement cards'), list.map(card).join(''))} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak semua kartu', 'Print all cards')}</button>
          )}
        </>
      )}
      <Note>{t('Ukuran disimpan di perangkat ini saja. Simpan Excel sesekali sebagai cadangan.', 'Measurements stay on this device only. Save to Excel now and then as a backup.')}</Note>
    </div>
  )
}
