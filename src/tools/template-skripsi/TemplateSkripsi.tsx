import { useState } from 'react'
import { FileDown, Plus, Trash2 } from 'lucide-react'
import { Field, Note, dec, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { PRESETS, buildDocx, roman, subLabel, type Chapter, type Format, type Front, type Info, type Logo } from './skripsi'

interface State {
  info: Info
  fmt: Format
  front: Front
  chapters: Chapter[]
}

const initial = (): State => ({
  info: { kind: 'Skripsi', title: '', name: '', nim: '', prodi: '', faculty: '', university: '', city: '', year: String(new Date().getFullYear()), advisors: 'Pembimbing I\nPembimbing II', purpose: 'Diajukan untuk memenuhi salah satu syarat memperoleh gelar Sarjana' },
  fmt: { top: 4, left: 4, bottom: 3, right: 3, font: 'Times New Roman', size: 12, spacing: 2, indent: 1.25, pageNum: 'bottom-center', subStyle: 'decimal' },
  front: { approval: true, statement: true, preface: true, abstractId: true, abstractEn: true, toc: true, tables: true, figures: true, appendices: true },
  chapters: PRESETS.kuanti,
})

const FRONT_LABELS: [keyof Front, [string, string]][] = [
  ['approval', ['Lembar pengesahan', 'Approval page']],
  ['statement', ['Pernyataan keaslian', 'Originality statement']],
  ['preface', ['Kata pengantar', 'Preface']],
  ['abstractId', ['Abstrak', 'Abstract (Indonesian)']],
  ['abstractEn', ['Abstract (Inggris)', 'Abstract (English)']],
  ['toc', ['Daftar isi otomatis', 'Automatic table of contents']],
  ['tables', ['Daftar tabel', 'List of tables']],
  ['figures', ['Daftar gambar', 'List of figures']],
  ['appendices', ['Daftar lampiran', 'List of appendices']],
]

/** A margin in cm. Keeps the text as typed, so "3," can become "3,5". */
function Cm({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const [text, setText] = useState(() => String(value))
  return (
    <Field
      label={label}
      value={text}
      onChange={(v) => {
        setText(v)
        onChange(Math.min(8, Math.max(0, dec(v))))
      }}
    />
  )
}

export default function TemplateSkripsi() {
  const t = useT()
  const [s, setS] = useSaved<State>('template-skripsi', initial)
  const [logo, setLogo] = useState<Logo | null>(null)
  const [busy, setBusy] = useState(false)
  const info = (p: Partial<Info>) => setS({ ...s, info: { ...s.info, ...p } })
  const fmt = (p: Partial<Format>) => setS({ ...s, fmt: { ...s.fmt, ...p } })
  const chap = (chapters: Chapter[]) => setS({ ...s, chapters })

  const pickLogo = async (f: File | undefined) => {
    if (!f) return setLogo(null)
    const bmp = await createImageBitmap(f)
    setLogo({ data: await f.arrayBuffer(), type: f.type === 'image/png' ? 'png' : 'jpg', w: bmp.width, h: bmp.height })
    bmp.close()
  }

  const download = async () => {
    setBusy(true)
    try {
      const blob = await buildDocx(s.info, s.fmt, s.front, s.chapters.filter((c) => c.title.trim()), logo)
      downloadBlob(blob, `${s.info.kind.toLowerCase().replace(/\s+/g, '-')}-${(s.info.name || 'template').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.docx`)
    } finally {
      setBusy(false)
    }
  }

  // page preview, A4 at 1 cm = 8 px
  const k = 8
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">{t('Identitas', 'Details')}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Jenis', 'Type')}
            <select className={inputCls} value={s.info.kind} onChange={(e) => info({ kind: e.target.value })}>
              {['Skripsi', 'Tugas Akhir', 'Tesis', 'Disertasi', 'Laporan Kerja Praktik', 'Proposal Skripsi'].map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
          <Field className="sm:col-span-2" label={t('Judul', 'Title')} value={s.info.title} onChange={(v) => info({ title: v })} numeric={false} />
          <Field label={t('Nama', 'Name')} value={s.info.name} onChange={(v) => info({ name: v })} numeric={false} />
          <Field label={t('NIM', 'Student ID (NIM)')} value={s.info.nim} onChange={(v) => info({ nim: v })} numeric={false} />
          <Field label={t('Tahun', 'Year')} value={s.info.year} onChange={(v) => info({ year: v })} />
          <Field label={t('Program studi', 'Study programme')} value={s.info.prodi} onChange={(v) => info({ prodi: v })} numeric={false} />
          <Field label={t('Fakultas', 'Faculty')} value={s.info.faculty} onChange={(v) => info({ faculty: v })} numeric={false} />
          <Field label={t('Universitas', 'University')} value={s.info.university} onChange={(v) => info({ university: v })} numeric={false} />
          <Field label={t('Kota', 'City')} value={s.info.city} onChange={(v) => info({ city: v })} numeric={false} />
          <Field className="sm:col-span-2" label={t('Kalimat tujuan di sampul', 'Purpose line on the cover')} value={s.info.purpose} onChange={(v) => info({ purpose: v })} numeric={false} />
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Pembimbing (satu per baris)', 'Advisors (one per line)')}
            <textarea className={inputCls} rows={2} value={s.info.advisors} onChange={(e) => info({ advisors: e.target.value })} />
          </label>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground sm:col-span-2">
            {t('Logo kampus (PNG/JPG, opsional)', 'Campus logo (PNG/JPG, optional)')}
            <input type="file" accept="image/png,image/jpeg" className="block text-sm" onChange={(e) => pickLogo(e.target.files?.[0])} />
          </label>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-[1fr_auto]">
        <div className="space-y-3">
          <h2 className="text-sm font-semibold">{t('Format (sesuaikan dengan pedoman kampus)', 'Format (match your campus guide)')}</h2>
          <div className="grid grid-cols-4 gap-3">
            <Cm label={t('Atas (cm)', 'Top (cm)')} value={s.fmt.top} onChange={(v) => fmt({ top: v })} />
            <Cm label={t('Kiri', 'Left')} value={s.fmt.left} onChange={(v) => fmt({ left: v })} />
            <Cm label={t('Bawah', 'Bottom')} value={s.fmt.bottom} onChange={(v) => fmt({ bottom: v })} />
            <Cm label={t('Kanan', 'Right')} value={s.fmt.right} onChange={(v) => fmt({ right: v })} />
          </div>
          <div className="flex flex-wrap gap-4">
            <Segmented label="Font" value={s.fmt.font} onChange={(v) => fmt({ font: v })} options={['Times New Roman', 'Arial', 'Calibri'].map((v) => ({ value: v, label: v }))} />
            <Segmented label={t('Ukuran', 'Size')} value={s.fmt.size} onChange={(v) => fmt({ size: v })} options={[11, 12].map((v) => ({ value: v, label: `${v} pt` }))} />
            <Segmented label={t('Spasi', 'Line spacing')} value={s.fmt.spacing} onChange={(v) => fmt({ spacing: v })} options={[1, 1.5, 2].map((v) => ({ value: v, label: String(v) }))} />
          </div>
          <div className="flex flex-wrap gap-4">
            <Segmented
              label={t('Nomor halaman', 'Page number')}
              value={s.fmt.pageNum}
              onChange={(v) => fmt({ pageNum: v })}
              options={[
                { value: 'bottom-center', label: t('Bawah tengah', 'Bottom centre') },
                { value: 'bottom-right', label: t('Bawah kanan', 'Bottom right') },
                { value: 'top-right', label: t('Atas kanan', 'Top right') },
              ]}
            />
            <Segmented label={t('Subbab', 'Sections')} value={s.fmt.subStyle} onChange={(v) => fmt({ subStyle: v })} options={[{ value: 'decimal', label: '1.1' }, { value: 'letter', label: 'A.' }]} />
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {FRONT_LABELS.map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={s.front[key]} onChange={(e) => setS({ ...s, front: { ...s.front, [key]: e.target.checked } })} />
                {t(...label)}
              </label>
            ))}
          </div>
        </div>
        <div className="relative mx-auto shrink-0 rounded border bg-white shadow-sm" style={{ width: 21 * k, height: 29.7 * k }} aria-hidden>
          <div className="absolute border border-dashed border-sky-400 bg-sky-50" style={{ top: s.fmt.top * k, left: s.fmt.left * k, right: s.fmt.right * k, bottom: s.fmt.bottom * k }}>
            <div className="mt-2 text-center text-[7px] font-bold text-black">BAB I<br />PENDAHULUAN</div>
            {Array.from({ length: Math.floor(18 / s.fmt.spacing) }, (_, i) => <div key={i} className="mx-1 bg-neutral-300" style={{ height: 2, marginTop: 3 * s.fmt.spacing, marginLeft: i % 6 === 0 ? 10 : 4 }} />)}
          </div>
          <span className="absolute left-1 top-0.5 text-[8px] text-neutral-500">{s.fmt.top}</span>
          <span className="absolute left-0.5 top-1/2 text-[8px] text-neutral-500">{s.fmt.left}</span>
          <span className={`absolute text-[8px] text-black ${s.fmt.pageNum === 'top-right' ? 'right-2 top-2' : s.fmt.pageNum === 'bottom-right' ? 'bottom-2 right-2' : 'bottom-2 left-1/2'}`}>1</span>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-sm font-semibold">{t('Bab dan subbab', 'Chapters and sections')}</h2>
          <div className="flex gap-1 text-xs">
            {([['kuanti', ['Kuantitatif', 'Quantitative']], ['kuali', ['Kualitatif', 'Qualitative']], ['ta', ['Tugas akhir teknik', 'Engineering project']]] as const).map(([key, label]) => (
              <button key={key} type="button" onClick={() => chap(PRESETS[key])} className="rounded-lg border px-2.5 py-1.5 hover:bg-muted">{t(label[0], label[1])}</button>
            ))}
          </div>
        </div>
        {s.chapters.map((c, i) => (
          <div key={i} className="space-y-2 rounded-xl border p-3">
            <div className="flex items-center gap-2">
              <span className="w-14 shrink-0 text-sm font-semibold">BAB {roman(i + 1)}</span>
              <input className={inputCls} value={c.title} onChange={(e) => chap(s.chapters.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
              <button type="button" onClick={() => chap(s.chapters.filter((_, j) => j !== i))} className="p-2 text-muted-foreground hover:text-foreground" aria-label={t('Hapus bab', 'Remove chapter')}><Trash2 className="size-4" /></button>
            </div>
            <textarea
              className={`${inputCls} text-sm`}
              rows={Math.max(2, c.subs.length)}
              value={c.subs.join('\n')}
              onChange={(e) => chap(s.chapters.map((x, j) => (j === i ? { ...x, subs: e.target.value.split('\n') } : x)))}
              aria-label={t('Subbab, satu per baris', 'Sections, one per line')}
            />
            <p className="text-xs text-muted-foreground">{c.subs.filter(Boolean).slice(0, 3).map((x, j) => `${subLabel(s.fmt, i + 1, j)} ${x}`).join(' · ')}{c.subs.length > 3 ? ' …' : ''}</p>
          </div>
        ))}
        <button type="button" onClick={() => chap([...s.chapters, { title: '', subs: [] }])} className="inline-flex items-center gap-1 text-sm text-brand-2"><Plus className="size-4" /> {t('Tambah bab', 'Add chapter')}</button>
      </section>

      <button type="button" disabled={busy} onClick={download} className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-fill px-5 text-sm font-medium text-brand-ink disabled:opacity-50">
        <FileDown className="size-4" /> {busy ? t('Menyusun…', 'Building…') : t('Unduh template Word (DOCX)', 'Download Word template (DOCX)')}
      </button>
      <Note>
        {t(
          'Isi file: sampul, halaman awal bernomor romawi (i, ii, …), BAB I dst. bernomor 1, 2, …, daftar pustaka dan lampiran. Judul bab dan subbab memakai gaya Heading 1/2, jadi daftar isi terisi otomatis: saat Word menanyakan "update fields", pilih Yes (atau klik kanan daftar isi → Update Field).',
          'The file is in Indonesian, as Indonesian campuses require. It has a cover, roman-numbered front matter (i, ii, …), chapters numbered 1, 2, …, references and appendices. Chapter and section titles use Heading 1/2, so the table of contents fills in by itself: when Word asks to update fields, choose Yes (or right-click the TOC → Update Field).',
        )}
      </Note>
    </div>
  )
}
