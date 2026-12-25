import { useState } from 'react'
import { ArrowDown, ArrowUp, FileDown, Trash2 } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { FileDrop } from '@/components/tool/FileDrop'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { decodeImage } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Client design presentation: moodboard, plans, renders and sketches with a
// section, title and caption each → an A4 landscape PDF with a cover page,
// one or two pictures a page, page numbers and the studio's name. Pictures
// stay in memory only (scaled to 2000 px); the text is remembered.

interface Pic { id: string; url: string; w: number; h: number; section: string; title: string; caption: string }
interface Info { project: string; client: string; studio: string; date: string; phase: string; theme: 'gelap' | 'terang'; per: '1' | '2' }

const SECTIONS: [string, string][] = [['Moodboard', 'Moodboard'], ['Denah', 'Plan'], ['Tampak', 'Elevation'], ['Potongan', 'Section'], ['Render', 'Render'], ['Detail', 'Detail']]

async function load(file: File) {
  const img = await decodeImage(file)
  const k = Math.min(1, 2000 / Math.max(img.width, img.height))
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

async function buildPdf(info: Info, pics: Pic[]) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' })
  const W = 297, H = 210
  const dark = info.theme === 'gelap'
  const bg = dark ? [18, 18, 18] : [255, 255, 255]
  const fg = dark ? [240, 240, 240] : [20, 20, 20]
  const dim = dark ? [150, 150, 150] : [110, 110, 110]
  const accent = dark ? [200, 240, 60] : [60, 110, 20]
  const page = () => { pdf.setFillColor(bg[0], bg[1], bg[2]); pdf.rect(0, 0, W, H, 'F') }
  const color = (c: number[]) => pdf.setTextColor(c[0], c[1], c[2])
  const fit = (p: Pic, x: number, y: number, w: number, h: number) => {
    const k = Math.min(w / p.w, h / p.h)
    const iw = p.w * k, ih = p.h * k
    pdf.addImage(p.url, 'JPEG', x + (w - iw) / 2, y + (h - ih) / 2, iw, ih)
  }
  // Cover
  page()
  if (pics[0]) fit(pics[0], 150, 20, 130, 170)
  pdf.setFillColor(accent[0], accent[1], accent[2]); pdf.rect(18, 40, 30, 1.5, 'F')
  color(dim); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(11); pdf.text(info.phase.toUpperCase(), 18, 34)
  color(fg); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(28)
  pdf.text(pdf.splitTextToSize(info.project || 'Proyek', 125), 18, 58)
  pdf.setFont('helvetica', 'normal'); pdf.setFontSize(12); color(dim)
  pdf.text([info.client, info.date].filter(Boolean), 18, 150)
  color(fg); pdf.setFont('helvetica', 'bold'); pdf.text(info.studio, 18, 185)
  // Content pages
  const per = info.per === '2' ? 2 : 1
  let n = 1
  for (let i = 0; i < pics.length; i += per) {
    pdf.addPage(); page(); n++
    const group = pics.slice(i, i + per)
    const head = group[0]
    color(accent); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.text(head.section.toUpperCase(), 15, 14)
    group.forEach((p, k) => {
      const x = per === 1 ? 15 : 15 + k * 136.5
      const w = per === 1 ? 267 : 130.5
      fit(p, x, 20, w, per === 1 ? 160 : 150)
      color(fg); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(12)
      const ty = per === 1 ? 188 : 180
      pdf.text(p.title, x, ty)
      color(dim); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9)
      pdf.text(pdf.splitTextToSize(p.caption, w).slice(0, 3), x, ty + 5)
    })
    color(dim); pdf.setFontSize(8)
    pdf.text(`${info.studio} · ${info.project}`, 15, 203)
    pdf.text(String(n), W - 15, 203, { align: 'right' })
  }
  return pdf.output('blob')
}

export default function Presentasi() {
  const t = useT()
  const [info, setInfo] = useSaved<Info>('template-presentasi-desain', () => ({ project: '', client: '', studio: '', date: todayIso(), phase: 'Konsep desain', theme: 'gelap', per: '1' }))
  const [pics, setPics] = useState<Pic[]>([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const set = (k: keyof Info) => (v: string) => setInfo({ ...info, [k]: v })
  const add = async (files: File[]) => {
    setErr('')
    const out: Pic[] = []
    for (const f of files) {
      try {
        const r = await load(f)
        const name = f.name.replace(/\.[^.]+$/, '')
        const sec = /denah|plan/i.test(name) ? 'Denah' : /tampak|elev/i.test(name) ? 'Tampak' : /potong|section/i.test(name) ? 'Potongan' : /mood/i.test(name) ? 'Moodboard' : /detail/i.test(name) ? 'Detail' : 'Render'
        out.push({ id: rowId(), ...r, section: sec, title: name.replace(/[-_]+/g, ' '), caption: '' })
      } catch {
        setErr(t(`Gambar ${f.name} tidak bisa dibuka.`, `Could not open ${f.name}.`))
      }
    }
    setPics((p) => [...p, ...out])
  }
  const upd = (id: string, p: Partial<Pic>) => setPics((x) => x.map((q) => (q.id === id ? { ...q, ...p } : q)))
  const move = (i: number, d: number) => setPics((x) => { const y = [...x]; const j = i + d; if (j < 0 || j >= y.length) return x; [y[i], y[j]] = [y[j], y[i]]; return y })

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Nama proyek', 'Project name')} numeric={false} value={info.project} onChange={set('project')} />
        <Field label={t('Klien', 'Client')} numeric={false} value={info.client} onChange={set('client')} />
        <Field label={t('Studio / arsitek', 'Studio / architect')} numeric={false} value={info.studio} onChange={set('studio')} />
        <Field label={t('Tahap', 'Phase')} numeric={false} value={info.phase} onChange={set('phase')} placeholder="Konsep desain / Pra-rencana / DED" />
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={info.date} onChange={set('date')} />
      </div>
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Tema', 'Theme')} value={info.theme} options={[{ value: 'gelap', label: t('Gelap', 'Dark') }, { value: 'terang', label: t('Terang', 'Light') }]} onChange={set('theme')} />
        <Segmented label={t('Gambar per halaman', 'Pictures per page')} value={info.per} options={[{ value: '1', label: '1' }, { value: '2', label: '2' }]} onChange={set('per')} />
      </div>
      <FileDrop accept="image/*" multiple label={t('Tarik moodboard, denah, render ke sini', 'Drop moodboards, plans, renders here')} onFiles={add} />
      {err && <ErrorNote message={err} />}
      <div className="space-y-3">
        {pics.map((p, i) => (
          <div key={p.id} className="flex gap-3 rounded-lg border p-2">
            <img src={p.url} alt="" className="h-24 w-32 shrink-0 rounded object-cover" />
            <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[140px_1fr]">
              <select className="h-9 rounded-lg border bg-background px-2 text-sm" value={p.section} onChange={(e) => upd(p.id, { section: e.target.value })} aria-label={t('Bagian', 'Section')}>
                {SECTIONS.map(([id, en]) => <option key={id} value={id}>{t(id, en)}</option>)}
              </select>
              <input className={`${inputCls} h-9 py-1 text-sm`} value={p.title} onChange={(e) => upd(p.id, { title: e.target.value })} placeholder={t('Judul', 'Title')} aria-label={t('Judul', 'Title')} />
              <input className={`${inputCls} h-9 py-1 text-sm sm:col-span-2`} value={p.caption} onChange={(e) => upd(p.id, { caption: e.target.value })} placeholder={t('Keterangan singkat (konsep, material, ukuran)', 'Short caption (concept, materials, size)')} aria-label={t('Keterangan', 'Caption')} />
            </div>
            <div className="flex flex-col gap-1 text-muted-foreground">
              <button type="button" onClick={() => move(i, -1)} aria-label={t('Naik', 'Up')}><ArrowUp className="size-4" /></button>
              <button type="button" onClick={() => move(i, 1)} aria-label={t('Turun', 'Down')}><ArrowDown className="size-4" /></button>
              <button type="button" onClick={() => setPics((x) => x.filter((q) => q.id !== p.id))} aria-label={t('Hapus', 'Delete')} className="hover:text-red-500"><Trash2 className="size-4" /></button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" disabled={!pics.length || busy} onClick={async () => { setBusy(true); try { downloadBlob(await buildPdf(info, pics), `presentasi-${(info.project || 'desain').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`) } finally { setBusy(false) } }} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><FileDown className="size-4" />{busy ? t('Menyusun…', 'Building…') : t(`Unduh PDF (${Math.ceil(pics.length / +info.per) + 1} halaman)`, `Download PDF (${Math.ceil(pics.length / +info.per) + 1} pages)`)}</button>
      <Note>{t('Gambar pertama juga jadi gambar sampul. Urutkan dengan panah; gambar tidak disimpan di perangkat (hanya teks), jadi unduh PDF sebelum menutup halaman. Semua diproses di browser, tidak ada yang di-upload.', 'The first picture is also the cover picture. Reorder with the arrows; pictures are not stored (only the text), so download the PDF before closing the page. Everything runs in the browser; nothing is uploaded.')}</Note>
    </div>
  )
}
