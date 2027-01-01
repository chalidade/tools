import { useMemo, useState } from 'react'
import { FileDown, ImagePlus, X } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { PT, layout, type Cert, type Measure, type Op, type Theme } from './layout'

// Training certificates in bulk: one template (three looks, colour, logo,
// two signers), a participant list pasted from Excel, an automatic number
// (001/PLT/XII/2026), {nama}/{name} in the text → one A4-landscape PDF with
// a page per participant, drawn with jsPDF in the browser.

interface S extends Omit<Cert, 'name' | 'number'> { numFmt: string; start: string; list: string }
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

const ctx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null
const measureCanvas: Measure = (s, size, bold, serif) => { if (!ctx) return s.length * size * PT * 0.5; ctx.font = `${bold ? 'bold ' : ''}${size}px ${serif ? '"Times New Roman",Times,serif' : 'Helvetica,Arial,sans-serif'}`; return ctx.measureText(s).width * PT }

function svgOf(ops: Op[]) {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 297 210" width="100%">${ops.map((o) => {
    if (o.k === 'rect') return `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="${o.fill ?? 'none'}" ${o.stroke ? `stroke="${o.stroke}" stroke-width="${o.lw ?? 0.3}"` : ''}/>`
    if (o.k === 'line') return `<line x1="${o.x1}" y1="${o.y1}" x2="${o.x2}" y2="${o.y2}" stroke="${o.color}" stroke-width="${o.lw}"/>`
    if (o.k === 'img') return `<image href="${o.src}" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" preserveAspectRatio="xMidYMid meet"/>`
    return `<text x="${o.x}" y="${o.y}" font-size="${o.size * PT}" font-family="${o.serif ? 'Times New Roman,Times,serif' : 'Helvetica,Arial,sans-serif'}" font-weight="${o.bold ? 700 : 400}" font-style="${o.italic ? 'italic' : 'normal'}" fill="${o.color}" text-anchor="${o.align === 'center' ? 'middle' : o.align === 'right' ? 'end' : 'start'}"${o.spacing ? ` letter-spacing="${o.spacing}"` : ''}>${esc(o.s)}</text>`
  }).join('')}</svg>`
}

export default function Sertifikat() {
  const t = useT()
  const [s, setS] = useSaved<S>('sertifikat-pelatihan-instan', () => ({
    org: 'PT Maju Bersama Indonesia', title: 'Sertifikat', given: 'diberikan kepada', role: 'sebagai Peserta',
    body: 'atas partisipasinya dalam Pelatihan Komunikasi Efektif yang diselenggarakan pada 15–16 Desember 2026 di Jakarta.',
    place: 'Jakarta', date: '16 Desember 2026', s1t: 'Fasilitator', s1n: 'Dian Lestari, M.Psi.', s2t: 'Kepala Divisi SDM', s2n: 'Budi Santoso',
    color: '#1e3a8a', theme: 'klasik', logo: '', numFmt: '{no}/PLT/{bulan}/{tahun}', start: '1',
    list: 'Aisyah Putri\nBima Saputra\nCitra Dewi Anggraini\nDimas Pratama',
  }))
  const [busy, setBusy] = useState(false)
  const [idx, setIdx] = useState(0)
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const people = s.list.split(/\r?\n/).map((l) => l.split('\t').map((c) => c.trim())).filter((c) => c[0])
  const now = new Date()
  const number = (i: number) => s.numFmt.replace('{no}', String((Number(s.start) || 1) + i).padStart(3, '0')).replace('{bulan}', ROMAN[now.getMonth()]).replace('{tahun}', String(now.getFullYear()))
  const certOf = (i: number): Cert => { const [name, role] = people[i] ?? ['Nama Peserta']; return { ...s, name, role: role || s.role, number: s.numFmt ? number(i) : '', body: s.body.replace(/\{nama\}|\{name\}/g, name) } }
  const cur = Math.min(idx, Math.max(0, people.length - 1))
  const preview = useMemo(() => svgOf(layout(certOf(cur), measureCanvas)), [s, cur]) // eslint-disable-line react-hooks/exhaustive-deps

  const onLogo = (f: File | undefined) => { if (!f) return; const r = new FileReader(); r.onload = () => setS({ ...s, logo: String(r.result) }); r.readAsDataURL(f) }
  const pdf = async () => {
    setBusy(true)
    try {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
      const font = (bold: boolean, italic: boolean, serif: boolean) => doc.setFont(serif ? 'times' : 'helvetica', bold && italic ? 'bolditalic' : bold ? 'bold' : italic ? 'italic' : 'normal')
      const measure: Measure = (str, size, bold, serif) => { font(bold, false, serif); doc.setFontSize(size); return doc.getTextWidth(str) }
      people.forEach((_, i) => {
        if (i) doc.addPage()
        for (const o of layout(certOf(i), measure)) {
          if (o.k === 'rect') { if (o.fill) { doc.setFillColor(o.fill.slice(0, 7)); if (o.fill.length > 7) { doc.setGState(doc.GState({ opacity: parseInt(o.fill.slice(7), 16) / 255 })) } } if (o.stroke) { doc.setDrawColor(o.stroke); doc.setLineWidth(o.lw ?? 0.3) } doc.rect(o.x, o.y, o.w, o.h, o.fill && o.stroke ? 'FD' : o.fill ? 'F' : 'S'); if (o.fill && o.fill.length > 7) doc.setGState(doc.GState({ opacity: 1 })) }
          else if (o.k === 'line') { doc.setDrawColor(o.color); doc.setLineWidth(o.lw); doc.line(o.x1, o.y1, o.x2, o.y2) }
          else if (o.k === 'img') { try { doc.addImage(o.src, o.x, o.y, o.w, o.h, undefined, 'FAST') } catch { /* unsupported image */ } }
          else { font(!!o.bold, !!o.italic, o.serif); doc.setFontSize(o.size); doc.setTextColor(o.color); doc.text(o.s, o.x, o.y, { align: o.align, charSpace: o.spacing ? o.spacing * 0.4 : 0 }) }
        }
      })
      downloadBlob(doc.output('blob'), `sertifikat-${people.length}.pdf`)
    } finally { setBusy(false) }
  }

  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm" dangerouslySetInnerHTML={{ __html: preview }} />
      {people.length > 1 && <div className="flex flex-wrap items-center gap-2 text-sm"><span className="text-muted-foreground">{t('Pratinjau', 'Preview')}:</span><select className={`${inputCls} w-60 max-w-60`} value={cur} onChange={(e) => setIdx(Number(e.target.value))} aria-label={t('Pratinjau peserta', 'Preview participant')}>{people.map((p, i) => <option key={i} value={i}>{i + 1}. {p[0]}</option>)}</select></div>}
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Gaya', 'Style')} value={s.theme} options={[{ value: 'klasik', label: t('klasik', 'classic') }, { value: 'modern', label: 'modern' }, { value: 'minimal', label: 'minimal' }]} onChange={(v) => setS({ ...s, theme: v as Theme })} />
        <div className="flex gap-1.5">{['#1e3a8a', '#065f46', '#7f1d1d', '#a16207', '#111827', '#6d28d9'].map((c) => <button key={c} type="button" onClick={() => setS({ ...s, color: c })} aria-label={c} className={`size-8 rounded-full ${s.color === c ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background' : ''}`} style={{ background: c }} />)}</div>
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm"><ImagePlus className="size-4" />{t('Logo', 'Logo')}<input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={(e) => onLogo(e.target.files?.[0])} /></label>
        {s.logo && <button type="button" onClick={() => setS({ ...s, logo: '' })} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><X className="size-4" />{t('Hapus logo', 'Remove logo')}</button>}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Penyelenggara', 'Organiser')} numeric={false} value={s.org} onChange={set('org')} />
        <Field label={t('Judul', 'Title')} numeric={false} value={s.title} onChange={set('title')} />
        <Field label={t('Format nomor ({no}, {bulan}, {tahun})', 'Number format ({no}, {bulan}, {tahun})')} numeric={false} value={s.numFmt} onChange={set('numFmt')} />
        <Field label={t('Kalimat pembuka', 'Lead-in')} numeric={false} value={s.given} onChange={set('given')} />
        <Field label={t('Peran (bawaan)', 'Role (default)')} numeric={false} value={s.role} onChange={set('role')} />
        <Field label={t('Nomor awal', 'First number')} value={s.start} onChange={set('start')} />
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Isi (boleh pakai {nama})', 'Body (may use {name})')}</span><textarea rows={2} className={`${inputCls} h-auto py-2`} value={s.body} onChange={(e) => set('body')(e.target.value)} /></label>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Tempat', 'Place')} numeric={false} value={s.place} onChange={set('place')} />
        <Field label={t('Tanggal', 'Date')} numeric={false} value={s.date} onChange={set('date')} />
        <span />
        <Field label={t('Jabatan penanda tangan 1', 'Signer 1 title')} numeric={false} value={s.s1t} onChange={set('s1t')} />
        <Field label={t('Nama penanda tangan 1', 'Signer 1 name')} numeric={false} value={s.s1n} onChange={set('s1n')} />
        <span />
        <Field label={t('Jabatan penanda tangan 2', 'Signer 2 title')} numeric={false} value={s.s2t} onChange={set('s2t')} />
        <Field label={t('Nama penanda tangan 2 (kosongkan bila satu)', 'Signer 2 name (blank for one)')} numeric={false} value={s.s2n} onChange={set('s2n')} />
      </div>
      <label className="block space-y-1 text-sm"><span>{t(`Peserta (${people.length}): satu nama per baris; kolom kedua dari Excel = peran khusus (mis. "sebagai Narasumber")`, `Participants (${people.length}): one name per line; a second Excel column = a custom role (e.g. "as Speaker")`)}</span><textarea rows={6} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={s.list} onChange={(e) => set('list')(e.target.value)} /></label>
      <button type="button" onClick={() => void pdf()} disabled={!people.length || busy} className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-fill px-5 font-medium text-brand-ink disabled:opacity-40"><FileDown className="size-5" />{busy ? t('Membuat…', 'Making…') : t(`Unduh PDF (${people.length} sertifikat)`, `Download PDF (${people.length} certificates)`)}</button>
      <Note>{t('Satu PDF A4 mendatar, satu halaman per peserta, dibuat di peramban; nama dan logo tidak diunggah. Tanda tangan bisa dibubuhkan basah setelah dicetak, atau gabungkan dengan alat Tanda Tangan PDF. Huruf memakai Times/Helvetica bawaan PDF, jadi aksara non-Latin belum didukung.', 'One A4-landscape PDF, a page per participant, made in the browser; names and logo are not uploaded. Sign after printing, or use the Sign PDF tool. Text uses the PDF\'s built-in Times/Helvetica, so non-Latin scripts are not supported yet.')}</Note>
    </div>
  )
}
