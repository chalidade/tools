import { FileSpreadsheet, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react'
import { Field, Note, inputCls, num, rp } from '@/components/tool/Form'
import { tr, useT } from '@/lib/i18n'
import { exportXlsx, itemTotal, printDoc, roman, sectionTotal, totals, type LineItem, type Section } from '@/lib/line-items'
import { rowId, useSaved } from '@/lib/use-saved'
import { todayIso } from '@/lib/ledger'
import { example } from './example'

interface Rab {
  project: string
  place: string
  owner: string
  date: string
  overhead: string
  vat: string
  sections: Section[]
}

const blankItem = (): LineItem => ({ id: rowId(), name: '', unit: 'm²', qty: '', price: '' })
const blank = (): Rab => ({ project: '', place: '', owner: '', date: todayIso(), overhead: '10', vat: '0', sections: example() })

const units = () => ['m²', 'm³', "m'", 'm', tr('bh', 'pcs'), 'unit', tr('titik', 'point'), 'ls', 'kg', tr('zak', 'bag'), tr('hari', 'day'), tr('OH', 'man-day')]

export default function RabSederhana() {
  const t = useT()
  const [d, setD] = useSaved<Rab>('rab-sederhana', blank)
  const adj = { overhead: num(d.overhead), vat: num(d.vat) }
  const sum = totals(d.sections, adj)

  const setSection = (id: string, f: (s: Section) => Section) => setD((x) => ({ ...x, sections: x.sections.map((s) => (s.id === id ? f(s) : s)) }))
  const setItem = (sid: string, iid: string, patch: Partial<LineItem>) =>
    setSection(sid, (s) => ({ ...s, items: s.items.map((it) => (it.id === iid ? { ...it, ...patch } : it)) }))

  const info = () => ({
    title: d.project ? `${t('RAB', 'Bill of Quantities:')} ${d.project}` : t('Rencana Anggaran Biaya', 'Bill of Quantities'),
    lines: [d.place && `${t('Lokasi', 'Location')}: ${d.place}`, d.owner && `${t('Pemilik', 'Owner')}: ${d.owner}`, d.date && `${t('Tanggal', 'Date')}: ${d.date}`].filter(Boolean) as string[],
    fileBase: `${t('rab', 'boq')}-${(d.project || t('proyek', 'project')).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
  })

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-4">
        <Field numeric={false} label={t('Nama pekerjaan', 'Project')} value={d.project} onChange={(v) => setD({ ...d, project: v })} placeholder={t('Rumah tinggal 1 lantai', 'Single-storey house')} />
        <Field numeric={false} label={t('Lokasi', 'Location')} value={d.place} onChange={(v) => setD({ ...d, place: v })} />
        <Field numeric={false} label={t('Pemilik', 'Owner')} value={d.owner} onChange={(v) => setD({ ...d, owner: v })} />
        <Field numeric={false} type="date" label={t('Tanggal', 'Date')} value={d.date} onChange={(v) => setD({ ...d, date: v })} />
      </div>

      {d.sections.map((s, i) => (
        <section key={s.id} className="space-y-2 rounded-xl border p-3 sm:p-4">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">{roman(i + 1)}</span>
            <input value={s.name} onChange={(e) => setSection(s.id, (x) => ({ ...x, name: e.target.value }))} className={inputCls + ' font-semibold'} placeholder={t('Kelompok pekerjaan', 'Work group')} aria-label={t('Kelompok pekerjaan', 'Work group')} />
            <button type="button" onClick={() => setD({ ...d, sections: d.sections.filter((x) => x.id !== s.id) })} className="rounded-lg p-2 text-muted-foreground hover:text-foreground" aria-label={t('Hapus kelompok', 'Remove group')}>
              <Trash2 className="size-4" />
            </button>
          </div>
          <div className="hidden grid-cols-[1fr_5rem_5rem_8rem_8rem_2rem] gap-2 px-1 text-[11px] text-muted-foreground sm:grid">
            <span>{t('Uraian', 'Description')}</span>
            <span>{t('Volume', 'Qty')}</span>
            <span>{t('Satuan', 'Unit')}</span>
            <span>{t('Harga satuan', 'Unit price')}</span>
            <span className="text-right">{t('Jumlah', 'Amount')}</span>
          </div>
          {s.items.map((it) => (
            <div key={it.id} className="grid grid-cols-[1fr_auto] gap-2 border-b pb-2 sm:grid-cols-[1fr_5rem_5rem_8rem_8rem_2rem] sm:items-center sm:border-0 sm:pb-0">
              <input value={it.name} onChange={(e) => setItem(s.id, it.id, { name: e.target.value })} className={inputCls + ' col-span-2 sm:col-span-1'} placeholder={t('Uraian pekerjaan', 'Item')} aria-label={t('Uraian', 'Description')} />
              <div className="col-span-2 grid grid-cols-3 gap-2 sm:contents">
                <input inputMode="decimal" value={it.qty} onChange={(e) => setItem(s.id, it.id, { qty: e.target.value })} className={inputCls} placeholder={t('Vol', 'Qty')} aria-label={t('Volume', 'Qty')} />
                <input list="rab-units" value={it.unit} onChange={(e) => setItem(s.id, it.id, { unit: e.target.value })} className={inputCls} aria-label={t('Satuan', 'Unit')} />
                <input inputMode="decimal" value={it.price} onChange={(e) => setItem(s.id, it.id, { price: e.target.value })} className={inputCls} placeholder="Rp" aria-label={t('Harga satuan', 'Unit price')} />
              </div>
              <span className="text-sm font-semibold tabular-nums sm:text-right">{rp(itemTotal(it))}</span>
              <button type="button" onClick={() => setSection(s.id, (x) => ({ ...x, items: x.items.filter((y) => y.id !== it.id) }))} className="justify-self-end rounded-lg p-2 text-muted-foreground hover:text-foreground" aria-label={t('Hapus baris', 'Remove row')}>
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <div className="flex items-center justify-between gap-2 pt-1">
            <button type="button" onClick={() => setSection(s.id, (x) => ({ ...x, items: [...x.items, blankItem()] }))} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
              <Plus className="size-4" /> {t('Baris', 'Row')}
            </button>
            <span className="text-sm tabular-nums">
              {t('Jumlah', 'Subtotal')} {roman(i + 1)}: <b>{rp(sectionTotal(s))}</b>
            </span>
          </div>
        </section>
      ))}
      <datalist id="rab-units">
        {units().map((u) => (
          <option key={u} value={u} />
        ))}
      </datalist>

      <button type="button" onClick={() => setD({ ...d, sections: [...d.sections, { id: rowId(), name: '', items: [blankItem()] }] })} className="inline-flex items-center gap-1 rounded-xl border px-4 py-2 text-sm hover:bg-muted">
        <Plus className="size-4" /> {t('Kelompok pekerjaan', 'Work group')}
      </button>

      <div className="grid gap-4 rounded-xl border bg-muted/40 p-4 sm:grid-cols-[12rem_1fr]">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-1">
          <Field label={t('Jasa/overhead (%)', 'Overhead (%)')} value={d.overhead} onChange={(v) => setD({ ...d, overhead: v })} hint={t('Keuntungan & biaya umum, biasanya 10–15%', 'Profit & general costs, often 10–15%')} />
          <Field label={t('PPN (%)', 'VAT (%)')} value={d.vat} onChange={(v) => setD({ ...d, vat: v })} hint={t('Isi 11 atau 12 bila pakai PPN', '0 if not charged')} />
        </div>
        <ul className="space-y-1 self-end text-sm tabular-nums">
          <li className="flex justify-between"><span className="text-muted-foreground">{t('Jumlah', 'Subtotal')}</span><b>{rp(sum.subtotal)}</b></li>
          {adj.overhead > 0 && <li className="flex justify-between"><span className="text-muted-foreground">{t('Jasa/overhead', 'Overhead')}</span><b>{rp(sum.overhead)}</b></li>}
          {adj.vat > 0 && <li className="flex justify-between"><span className="text-muted-foreground">{t('PPN', 'VAT')}</span><b>{rp(sum.vat)}</b></li>}
          <li className="flex justify-between border-t pt-1 text-base"><span>{t('Total', 'Total')}</span><b>{rp(sum.total)}</b></li>
          <li className="flex justify-between text-muted-foreground"><span>{t('Dibulatkan', 'Rounded')}</span><span>{rp(sum.rounded)}</span></li>
        </ul>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void exportXlsx(info(), d.sections, adj)} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          <FileSpreadsheet className="size-4" /> Excel
        </button>
        <button type="button" onClick={() => printDoc(info(), d.sections, adj)} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium hover:bg-muted">
          <Printer className="size-4" /> {t('Cetak / PDF', 'Print / PDF')}
        </button>
        <button
          type="button"
          onClick={() => window.confirm(t('Kosongkan RAB dan mulai dari contoh?', 'Clear and start again from the example?')) && setD(blank())}
          className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm text-muted-foreground hover:bg-muted"
        >
          <RotateCcw className="size-4" /> {t('Mulai ulang', 'Start over')}
        </button>
      </div>

      <Note>
        {t(
          'Tersimpan otomatis di perangkat ini saja. Harga satuan diisi sendiri dari harga toko dan upah setempat (atau AHSP daerahmu); contoh di awal hanya gambaran. Perkiraan, bukan penawaran resmi.',
          'Saved automatically on this device only. Fill in unit prices from your local suppliers and labour rates; the starting example is only an illustration. An estimate, not a formal quotation.',
        )}
      </Note>
    </div>
  )
}
