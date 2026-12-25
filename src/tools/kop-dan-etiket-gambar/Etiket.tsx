import { FileDown, Image as ImageIcon } from 'lucide-react'
import { Field, Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { todayIso } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { PAPERS, sheet, toPdf, toSvg, type Block, type Paper } from './sheet'

// Drawing sheet frame and title block (etiket/kop gambar): firm, project,
// owner, location, drawing title, scale, sheet number, drawn/checked/approved,
// date, revision and notes → a vector PDF or SVG at true paper size, ready to
// print or to place under a drawing.

interface S extends Block { paper: Paper; binding: boolean }

export default function Etiket() {
  const t = useT()
  const [s, setS] = useSaved<S>('kop-dan-etiket-gambar', () => ({
    paper: 'A3', binding: true,
    firm: 'Studio Ruang Arsitek', firmLine: 'Jl. Merdeka 10, Yogyakarta · 0812-0000-0000', project: 'Rumah Tinggal 2 Lantai', owner: 'Bpk. Andi', place: 'Jl. Kenanga 5, Sleman',
    title: 'Denah Lantai 1', scale: '1 : 100', sheet: '01', sheets: '12', code: 'ARS-01', drawn: 'RA', checked: 'BS', approved: '', date: todayIso(), rev: '0', notes: 'Ukuran dalam satuan cm kecuali disebutkan lain.\nCek ukuran di lapangan sebelum pelaksanaan.',
  }))
  const set = (k: keyof Block) => (v: string) => setS({ ...s, [k]: v })
  const { W, H, prims } = sheet(s.paper, s, s.binding)
  const svg = toSvg(W, H, prims)
  const base = `etiket-${s.code || s.sheet}`.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  const fields: [keyof Block, string, string][] = [
    ['firm', 'Nama biro/kontraktor', 'Firm'], ['firmLine', 'Alamat & kontak', 'Address & contact'], ['project', 'Proyek', 'Project'], ['owner', 'Pemilik', 'Owner'],
    ['place', 'Lokasi', 'Location'], ['title', 'Judul gambar', 'Drawing title'], ['scale', 'Skala', 'Scale'], ['code', 'Kode gambar', 'Drawing code'],
    ['sheet', 'Nomor lembar', 'Sheet no.'], ['sheets', 'Jumlah lembar', 'Total sheets'], ['rev', 'Revisi', 'Revision'], ['date', 'Tanggal', 'Date'],
    ['drawn', 'Digambar', 'Drawn by'], ['checked', 'Diperiksa', 'Checked by'], ['approved', 'Disetujui', 'Approved by'],
  ]
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Ukuran kertas', 'Paper size')} value={s.paper} options={Object.keys(PAPERS).map((p) => ({ value: p, label: p }))} onChange={(v) => setS({ ...s, paper: v as Paper })} />
        <label className="inline-flex h-10 items-center gap-2 text-sm"><input type="checkbox" checked={s.binding} onChange={(e) => setS({ ...s, binding: e.target.checked })} />{t('Margin jilid kiri 25 mm', '25 mm binding margin')}</label>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {fields.map(([k, id, en]) => (
          <Field key={k} label={t(id, en)} numeric={false} type={k === 'date' ? 'date' : undefined} value={s[k]} onChange={set(k)} />
        ))}
      </div>
      <label className="block space-y-1 text-sm">
        <span>{t('Catatan (satu per baris, maks. 8)', 'Notes (one per line, max 8)')}</span>
        <textarea className="min-h-20 w-full rounded-lg border bg-background p-2 text-sm" value={s.notes} onChange={(e) => setS({ ...s, notes: e.target.value })} />
      </label>
      <div className="overflow-hidden rounded-lg border bg-white p-2" dangerouslySetInnerHTML={{ __html: svg.replace(/width="[\d.]+mm" height="[\d.]+mm"/, 'width="100%"') }} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={async () => downloadBlob(await toPdf(W, H, prims), `${base}.pdf`)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><FileDown className="size-4" />{t(`Unduh PDF ${s.paper}`, `Download ${s.paper} PDF`)}</button>
        <button type="button" onClick={() => downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${base}.svg`)} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><ImageIcon className="size-4" />SVG</button>
      </div>
      <Note>{t('PDF dibuat dalam ukuran kertas sebenarnya (vektor), jadi cetak dengan skala 100% atau "Actual size". SVG berukuran milimeter bisa diimpor ke CAD atau Inkscape sebagai bingkai gambar. Label kolom ditulis dua bahasa.', 'The PDF is at true paper size (vector), so print at 100% or "Actual size". The SVG is in millimetres and can be imported into CAD or Inkscape as a sheet frame. Column labels are bilingual.')}</Note>
    </div>
  )
}
