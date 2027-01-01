import { useState } from 'react'
import { Camera, Printer, X } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { loadPhoto } from '@/tools/laporan-kecelakaan-nearmiss/photo'

// 5S / 5R workplace audit: area, auditor and date; five items per pillar
// (Ringkas, Rapi, Resik, Rawat, Rajin) scored 0–4 with a note; a photo per
// pillar → score per pillar and overall, a radar chart, the items scored
// lowest as findings, and a one-page A4 report. Photos stay in memory.

const PILLARS: [string, string, string, [string, string][]][] = [
  ['Ringkas', 'Sort', 'Seiri', [['Barang tidak perlu sudah disingkirkan dari area', 'Unneeded items removed from the area'], ['Ada area karantina / tag merah untuk barang ragu', 'Red-tag area for doubtful items'], ['Tidak ada stok berlebih di tempat kerja', 'No excess stock at workstations'], ['Alat dan cetakan rusak sudah dipisahkan', 'Broken tools and dies separated'], ['Papan informasi hanya berisi info terbaru', 'Notice boards show current information only']]],
  ['Rapi', 'Set in order', 'Seiton', [['Setiap barang punya tempat dan label', 'Every item has a labelled place'], ['Garis lantai dan jalur jalan jelas', 'Floor lines and walkways are clear'], ['Alat mudah diambil dan dikembalikan', 'Tools easy to take and return'], ['APAR, P3K dan jalur darurat tidak terhalang', 'Extinguishers, first aid and exits unobstructed'], ['Batas stok minimum/maksimum terlihat', 'Min/max stock levels visible']]],
  ['Resik', 'Shine', 'Seiso', [['Lantai bersih dari debu, oli dan sampah', 'Floor free of dust, oil and rubbish'], ['Mesin dan peralatan bersih', 'Machines and equipment clean'], ['Jadwal dan PIC kebersihan tersedia', 'Cleaning schedule and owners in place'], ['Sumber kotoran dan kebocoran ditangani', 'Sources of dirt and leaks dealt with'], ['Tempat sampah terpilah dan tidak penuh', 'Bins sorted and not overflowing']]],
  ['Rawat', 'Standardize', 'Seiketsu', [['Standar 5R tertulis dan dipajang', '5S standards written and displayed'], ['Foto kondisi standar tersedia', 'Photos of the standard condition available'], ['Kontrol visual (warna, label) seragam', 'Visual controls (colours, labels) consistent'], ['Hasil audit sebelumnya ditindaklanjuti', 'Previous audit findings followed up'], ['Checklist harian diisi', 'Daily checklist filled in']]],
  ['Rajin', 'Sustain', 'Shitsuke', [['Karyawan paham dan menjalankan 5R tanpa disuruh', 'Staff know and practise 5S unprompted'], ['APD dipakai sesuai aturan', 'PPE worn as required'], ['Audit rutin terjadwal', 'Regular audits scheduled'], ['Ada pelatihan / sosialisasi 5R', '5S training / briefings held'], ['Pimpinan ikut patroli 5R', 'Managers join 5S patrols']]],
]
const LEVEL: [string, string][] = [['0 Tidak ada', '0 None'], ['1 Buruk', '1 Poor'], ['2 Cukup', '2 Fair'], ['3 Baik', '3 Good'], ['4 Sangat baik', '4 Excellent']]
interface S { area: string; auditor: string; date: string; scores: number[][]; notes: string[][] }
const blank = () => PILLARS.map(() => [2, 2, 2, 2, 2])

function radar(vals: number[], names: string[]) {
  const W = 300, c = 150, r = 105
  const pt = (i: number, v: number) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / vals.length; return [c + Math.cos(a) * r * v, c + Math.sin(a) * r * v] }
  const o = [`<rect width="${W}" height="${W}" fill="#fff"/>`]
  ;[0.25, 0.5, 0.75, 1].forEach((k) => o.push(`<polygon points="${vals.map((_, i) => pt(i, k).join(',')).join(' ')}" fill="none" stroke="#ddd"/>`))
  vals.forEach((_, i) => { const [x, y] = pt(i, 1); o.push(`<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="#ddd"/>`); const [lx, ly] = pt(i, 1.2); o.push(`<text x="${lx}" y="${ly + 4}" font-size="12" text-anchor="middle" fill="#333">${names[i]}</text>`) })
  o.push(`<polygon points="${vals.map((v, i) => pt(i, v).join(',')).join(' ')}" fill="rgba(34,197,94,.35)" stroke="#16a34a" stroke-width="2"/>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" style="width:100%;max-width:300px;height:auto" font-family="Helvetica, Arial, sans-serif">${o.join('')}</svg>`
}

export default function Audit5r() {
  const t = useT()
  const [s, setS] = useSaved<S>('checklist-5s-5r', () => ({ area: 'Line A / Assembly', auditor: '', date: todayIso(), scores: blank(), notes: PILLARS.map(() => ['', '', '', '', '']) }))
  const [photos, setPhotos] = useState<(string | null)[]>(PILLARS.map(() => null))
  const [open, setOpen] = useState(0)
  const pillarPct = s.scores.map((r) => r.reduce((a, b) => a + b, 0) / (r.length * 4))
  const total = pillarPct.reduce((a, b) => a + b, 0) / pillarPct.length
  const findings = s.scores.flatMap((r, p) => r.map((v, i) => ({ p, i, v }))).filter((x) => x.v <= 1)
  const grade = (x: number) => (x >= 0.85 ? t('Sangat baik', 'Excellent') : x >= 0.7 ? t('Baik', 'Good') : x >= 0.5 ? t('Cukup', 'Fair') : t('Perlu perbaikan', 'Needs work'))
  const setScore = (p: number, i: number, v: number) => setS({ ...s, scores: s.scores.map((r, a) => (a === p ? r.map((x, b) => (b === i ? v : x)) : r)) })
  const setNote = (p: number, i: number, v: string) => setS({ ...s, notes: s.notes.map((r, a) => (a === p ? r.map((x, b) => (b === i ? v : x)) : r)) })
  const names = PILLARS.map(([id, en]) => t(id, en))

  const print = () => {
    const e = escapeHtml
    printHtml(`Audit 5R ${s.area}`, `<h1>Audit 5R</h1><p>${e(s.area)} · ${e(s.date)} · Auditor: ${e(s.auditor || '-')} · Skor ${fmt(total * 100, 0)}% (${grade(total)})</p>
<div style="display:flex;gap:16px;align-items:center"><div style="width:240px">${radar(pillarPct, PILLARS.map((p) => p[0]))}</div><table style="flex:1">${PILLARS.map((p, i) => `<tr><td>${p[0]} (${p[2]})</td><td class="n">${fmt(pillarPct[i] * 100, 0)}%</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="n"><b>${fmt(total * 100, 0)}%</b></td></tr></table></div>
${PILLARS.map((p, pi) => `<h2>${p[0]} · ${fmt(pillarPct[pi] * 100, 0)}%</h2><table>${p[3].map((it, i) => `<tr><td>${e(it[0])}</td><td class="n" style="width:30px">${s.scores[pi][i]}</td><td style="width:35%">${e(s.notes[pi][i])}</td></tr>`).join('')}</table>${photos[pi] ? `<img src="${photos[pi]}" style="max-height:110px;margin:4px 0">` : ''}`).join('')}`)
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Area', 'Area')} numeric={false} value={s.area} onChange={(v) => setS({ ...s, area: v })} />
        <Field label="Auditor" numeric={false} value={s.auditor} onChange={(v) => setS({ ...s, auditor: v })} />
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={s.date} onChange={(v) => setS({ ...s, date: v })} />
      </div>
      <div className="grid items-center gap-4 sm:grid-cols-[300px_1fr]">
        <div className="rounded-lg bg-white p-2" dangerouslySetInnerHTML={{ __html: radar(pillarPct, names) }} />
        <Stats cols={3}>
          <Stat label={t('Skor total', 'Total score')} value={`${fmt(total * 100, 0)}%`} sub={grade(total)} tone={total >= 0.7 ? 'good' : 'bad'} />
          {PILLARS.map((p, i) => <Stat key={p[0]} label={`${t(p[0], p[1])} · ${p[2]}`} value={`${fmt(pillarPct[i] * 100, 0)}%`} tone={pillarPct[i] >= 0.7 ? 'good' : 'bad'} />)}
        </Stats>
      </div>
      <div className="flex flex-wrap gap-1.5">{PILLARS.map((p, i) => <button key={p[0]} type="button" onClick={() => setOpen(i)} className={`h-9 rounded-lg border px-3 text-sm ${open === i ? 'bg-brand-fill text-brand-ink' : ''}`}>{i + 1}. {t(p[0], p[1])}</button>)}</div>
      <div className="space-y-3 rounded-lg border p-3">
        {PILLARS[open][3].map(([id, en], i) => (
          <div key={id} className="space-y-1.5 border-b pb-3 last:border-0 last:pb-0">
            <p className="text-sm">{t(id, en)}</p>
            <div className="flex flex-wrap gap-1">{LEVEL.map(([lid, len], v) => <button key={v} type="button" onClick={() => setScore(open, i, v)} className={`h-8 rounded-md border px-2 text-xs ${s.scores[open][i] === v ? (v >= 3 ? 'border-green-500 bg-green-500/15' : v <= 1 ? 'border-red-500 bg-red-500/15' : 'border-brand-2') : ''}`}>{t(lid, len)}</button>)}</div>
            <input className={`${inputCls} h-8 py-1 text-sm`} value={s.notes[open][i]} onChange={(e) => setNote(open, i, e.target.value)} placeholder={t('catatan / temuan', 'note / finding')} aria-label={t('Catatan', 'Note')} />
          </div>
        ))}
        <div className="flex items-center gap-3">
          {photos[open] ? <div className="relative"><img src={photos[open]!} alt="" className="h-24 rounded border object-cover" /><button type="button" onClick={() => setPhotos(photos.map((x, i) => (i === open ? null : x)))} aria-label={t('Hapus foto', 'Remove photo')} className="absolute -right-2 -top-2 rounded-full bg-background p-0.5"><X className="size-4" /></button></div>
            : <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm"><Camera className="size-4" />{t(`Foto ${PILLARS[open][0]}`, `Photo for ${PILLARS[open][1]}`)}<input type="file" accept="image/*" capture="environment" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const url = await loadPhoto(f, 900); setPhotos((ph) => ph.map((x, i) => (i === open ? url : x))) }} /></label>}
        </div>
      </div>
      {findings.length > 0 && <div className="rounded-lg border p-3 text-sm"><p className="mb-1 font-medium">{t(`Temuan (skor 0–1): ${findings.length}`, `Findings (score 0–1): ${findings.length}`)}</p><ul className="list-disc pl-5">{findings.map((f) => <li key={`${f.p}-${f.i}`}>{t(PILLARS[f.p][0], PILLARS[f.p][1])}: {t(PILLARS[f.p][3][f.i][0], PILLARS[f.p][3][f.i][1])}{s.notes[f.p][f.i] && ` · ${s.notes[f.p][f.i]}`}</li>)}</ul></div>}
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak laporan audit', 'Print audit report')}</button>
      <Note>{t('5R: Ringkas, Rapi, Resik, Rawat, Rajin (5S: Seiri, Seiton, Seiso, Seiketsu, Shitsuke). Skor dan catatan tersimpan di perangkat ini; foto hanya ada di memori sampai halaman ditutup, jadi cetak atau simpan PDF dulu.', '5S: Sort, Set in order, Shine, Standardize, Sustain. Scores and notes are saved on this device; photos stay in memory until the page closes, so print or save as PDF first.')}</Note>
    </div>
  )
}
