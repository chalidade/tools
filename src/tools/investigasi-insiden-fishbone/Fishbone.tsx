import { ImageDown, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { svgToPng } from '@/tools/denah-sederhana/plan'
import { fishboneSvg } from './fishbone'

// Incident investigation: a fishbone (Ishikawa) diagram built as you type
// — the problem, categories (Man, Machine, Method, Material, Environment,
// Management by default) and their causes — plus a 5 Why chain for the
// cause you pick, the root cause and actions → PNG/SVG or a printed page.

interface Cat { id: string; name: string; causes: string }
interface S { problem: string; cats: Cat[]; pick: string; why: string[]; root: string; actions: string }
const DEFAULT: [string, string][] = [['Manusia', 'Pekerja baru belum dilatih\nTerburu-buru mengejar target'], ['Mesin / alat', 'Pelindung mesin dilepas\nTidak ada interlock'], ['Metode', 'SOP tidak ada di lokasi\nTidak ada izin kerja'], ['Material', 'Lantai licin oli'], ['Lingkungan', 'Penerangan kurang\nBising'], ['Manajemen', 'Inspeksi rutin tidak berjalan']]

export default function Fishbone() {
  const t = useT()
  const [s, setS] = useSaved<S>('investigasi-insiden-fishbone', () => ({ problem: 'Jari operator terjepit mesin press', cats: DEFAULT.map(([name, causes]) => ({ id: rowId(), name, causes })), pick: 'Pelindung mesin dilepas', why: ['Pelindung mengganggu saat setel cetakan', 'Desain pelindung tidak bisa dibuka cepat', 'Pembelian mesin tidak melibatkan K3', '', ''], root: '', actions: 'Pasang pelindung berengsel dengan interlock\nLibatkan K3 dalam pembelian mesin\nPelatihan LOTO untuk setel cetakan' }))
  const upd = (id: string, p: Partial<Cat>) => setS({ ...s, cats: s.cats.map((c) => (c.id === id ? { ...c, ...p } : c)) })
  const bones = s.cats.map((c) => ({ name: c.name, causes: c.causes.split('\n').map((x) => x.trim()).filter(Boolean) }))
  const { svg, W, H } = fishboneSvg(s.problem, bones)
  const all = bones.flatMap((b) => b.causes)
  const lastWhy = [...s.why].reverse().find((w) => w.trim()) ?? ''

  const png = async () => downloadBlob(await svgToPng(fishboneSvg(s.problem, bones, s.problem).svg, W, H), 'fishbone.png')
  const svgFile = () => downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), 'fishbone.svg')
  const print = () => {
    const e = escapeHtml
    printHtml('Investigasi insiden', `<h1>Investigasi insiden: ${e(s.problem)}</h1><div style="margin:8px 0">${svg.replace('<svg ', '<svg style="width:100%;height:auto" ')}</div>
      <h2>5 Why${s.pick ? `: ${e(s.pick)}` : ''}</h2><table>${s.why.map((w, i) => (w.trim() ? `<tr><td style="width:14%">Mengapa ${i + 1}</td><td>${e(w)}</td></tr>` : '')).join('')}<tr><td><b>Akar masalah</b></td><td><b>${e(s.root || lastWhy)}</b></td></tr></table>
      <h2>Tindakan</h2><ol>${s.actions.split('\n').filter((x) => x.trim()).map((x) => `<li>${e(x)}</li>`).join('')}</ol>`)
  }

  return (
    <div className="space-y-5">
      <Field label={t('Masalah / insiden (kepala ikan)', 'Problem / incident (fish head)')} numeric={false} value={s.problem} onChange={(v) => setS({ ...s, problem: v })} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {s.cats.map((c) => (
          <div key={c.id} className="space-y-1 rounded-lg border p-2">
            <div className="flex items-center gap-1">
              <input className={`${inputCls} h-8 min-w-0 flex-1 py-1 text-sm font-medium`} value={c.name} onChange={(e) => upd(c.id, { name: e.target.value })} aria-label={t('Kategori', 'Category')} />
              <button type="button" onClick={() => setS({ ...s, cats: s.cats.filter((x) => x.id !== c.id) })} aria-label={t('Hapus kategori', 'Delete category')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
            </div>
            <textarea className={`${inputCls} min-h-20 text-sm`} value={c.causes} onChange={(e) => upd(c.id, { causes: e.target.value })} placeholder={t('Satu penyebab per baris', 'One cause per line')} aria-label={t(`Penyebab ${c.name}`, `Causes: ${c.name}`)} />
          </div>
        ))}
        {s.cats.length < 8 && <button type="button" onClick={() => setS({ ...s, cats: [...s.cats, { id: rowId(), name: t('Kategori', 'Category'), causes: '' }] })} className="inline-flex min-h-20 items-center justify-center gap-1 rounded-lg border border-dashed text-sm"><Plus className="size-4" />{t('Kategori', 'Category')}</button>}
      </div>
      <div className="overflow-x-auto rounded-lg border bg-white p-2" dangerouslySetInnerHTML={{ __html: svg.replace('<svg ', `<svg style="min-width:${Math.min(W, 900)}px;width:100%;height:auto" `) }} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / PDF', 'Print / PDF')}</button>
        <button type="button" onClick={() => void png()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><ImageDown className="size-4" />PNG</button>
        <button type="button" onClick={svgFile} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm">SVG</button>
      </div>
      <div className="space-y-2 rounded-lg border p-3">
        <label className="block space-y-1 text-sm"><span className="font-medium">{t('5 Why untuk penyebab', '5 Why for cause')}</span>
          <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.pick} onChange={(e) => setS({ ...s, pick: e.target.value })}>
            <option value="">{t('Pilih penyebab dari diagram…', 'Pick a cause from the diagram…')}</option>{all.map((c, i) => <option key={i} value={c}>{c}</option>)}
          </select>
        </label>
        {s.why.map((w, i) => (
          <div key={i} className="flex items-center gap-2" style={{ paddingLeft: `${i * 12}px` }}>
            <span className="w-24 shrink-0 text-xs text-muted-foreground">{t(`Mengapa ${i + 1}?`, `Why ${i + 1}?`)}</span>
            <input className={`${inputCls} h-9 min-w-0 flex-1 py-1 text-sm`} value={w} onChange={(e) => setS({ ...s, why: s.why.map((x, j) => (j === i ? e.target.value : x)) })} aria-label={t(`Mengapa ${i + 1}`, `Why ${i + 1}`)} />
          </div>
        ))}
        <Field label={t('Akar masalah', 'Root cause')} numeric={false} value={s.root} onChange={(v) => setS({ ...s, root: v })} placeholder={lastWhy} />
        <label className="block space-y-1 text-sm"><span>{t('Tindakan (satu per baris)', 'Actions (one per line)')}</span><textarea className={`${inputCls} min-h-20`} value={s.actions} onChange={(e) => setS({ ...s, actions: e.target.value })} /></label>
      </div>
      <Note>{t('Diagram tulang ikan memetakan semua kemungkinan penyebab per kategori (6M); 5 Why lalu menggali satu penyebab terpenting sampai ke akar masalah yang bisa diperbaiki oleh sistem, bukan hanya menyalahkan orang. Tiap kategori menampilkan maksimal sekitar 8 penyebab agar tetap terbaca.', 'The fishbone maps every possible cause by category (6M); 5 Why then digs into the most important one until you reach a root cause the system can fix, rather than blaming a person. Keep to about 8 causes per category so it stays readable.')}</Note>
    </div>
  )
}
