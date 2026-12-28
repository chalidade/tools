import { useRef, useState } from 'react'
import { FileSpreadsheet, ImageDown } from 'lucide-react'
import { Field, Note, fmt, inputCls, num } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { saveXlsx } from '@/lib/ledger'
import { ParetoChart, svgToPngBlob } from './ParetoChart'
import { pareto, parseLines } from './pareto'

const round1 = (n: number) => Math.round(n * 10) / 10

export default function DiagramPareto() {
  const t = useT()
  const [text, setText] = useState(t('Gores 48\nPenyok 21\nWarna belang 64\nUkuran tidak pas 12\nKotor 9\nRetak 30\nLain-lain 6', 'Scratch 48\nDent 21\nUneven colour 64\nWrong size 12\nDirty 9\nCrack 30\nOther 6'))
  const [title, setTitle] = useState(t('Pareto cacat produk', 'Defect Pareto'))
  const [cutoff, setCutoff] = useState('80')
  const ref = useRef<SVGSVGElement>(null)
  const items = parseLines(text)
  const cut = Math.min(100, Math.max(1, num(cutoff) || 80))
  const bars = pareto(items, cut)
  const total = bars.reduce((a, b) => a + b.value, 0)
  const vital = bars.filter((b) => b.vital)

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-[18rem_1fr]">
        <div className="space-y-3">
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Kategori dan jumlah, satu per baris', 'Category and count, one per line')}
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={10} className={inputCls + ' font-mono text-sm'} />
            <span className="block text-[11px] font-normal">{t('Bisa ditempel dari Excel (dua kolom). Nama sama dijumlahkan.', 'Paste two columns from Excel. Same names are added up.')}</span>
          </label>
          <Field numeric={false} label={t('Judul', 'Title')} value={title} onChange={setTitle} />
          <Field label={t('Batas (%)', 'Cut-off (%)')} value={cutoff} onChange={setCutoff} />
        </div>
        <div className="space-y-3">
          <div className="overflow-hidden rounded-xl border bg-white">{bars.length ? <ParetoChart ref={ref} bars={bars} title={title} cutoff={cut} /> : <p className="p-6 text-sm text-neutral-500">{t('Isi data dulu.', 'Add data first.')}</p>}</div>
          <div className="flex flex-wrap gap-2">
          <button type="button" disabled={!bars.length} onClick={async () => ref.current && downloadBlob(await svgToPngBlob(ref.current), 'pareto.png')} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
            <ImageDown className="size-4" /> PNG
          </button>
          <button
            type="button"
            disabled={!bars.length}
            onClick={() => void saveXlsx('pareto.xlsx', [{ name: 'Pareto', rows: [[t('Kategori', 'Category'), t('Jumlah', 'Count'), '%', t('Kumulatif %', 'Cumulative %')], ...bars.map((b) => [b.label, b.value, round1(b.share), round1(b.cum)]), [t('Total', 'Total'), total, 100, null]] }])}
            className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
          >
            <FileSpreadsheet className="size-4" /> Excel
          </button>
          </div>
        </div>
      </div>

      {bars.length > 0 && (
        <>
          <p className="rounded-xl border bg-muted/40 p-4 text-sm">
            {t(
              `${vital.length} dari ${bars.length} kategori (${vital.map((b) => b.label).join(', ')}) menyumbang ${fmt(vital[vital.length - 1]?.cum ?? 0, 1)}% dari ${fmt(total)} kasus. Fokuskan perbaikan di sana dulu.`,
              `${vital.length} of ${bars.length} categories (${vital.map((b) => b.label).join(', ')}) make up ${fmt(vital[vital.length - 1]?.cum ?? 0, 1)}% of ${fmt(total)} cases. Fix those first.`,
            )}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums">
              <thead className="text-xs text-muted-foreground">
                <tr>
                  <th className="p-1 text-left font-medium">{t('Kategori', 'Category')}</th>
                  <th className="p-1 text-right font-medium">{t('Jumlah', 'Count')}</th>
                  <th className="p-1 text-right font-medium">%</th>
                  <th className="p-1 text-right font-medium">{t('Kumulatif', 'Cumulative')}</th>
                </tr>
              </thead>
              <tbody>
                {bars.map((b) => (
                  <tr key={b.label} className="border-t">
                    <td className="p-1">{b.vital ? <b>{b.label}</b> : b.label}</td>
                    <td className="p-1 text-right">{fmt(b.value)}</td>
                    <td className="p-1 text-right">{fmt(b.share, 1)}</td>
                    <td className="p-1 text-right">{fmt(b.cum, 1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <Note>{t('Batang diurutkan dari yang terbesar; "Lain-lain" selalu di paling kanan. Batang biru tua = kategori sampai garis batas 80% (prinsip Pareto: sebagian kecil penyebab memberi sebagian besar masalah).', 'Bars are sorted largest first; "Other" stays at the right. Dark bars are the categories up to the 80% line (the vital few).')}</Note>
    </div>
  )
}
