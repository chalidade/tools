import { ArrowDown, ArrowUp, Check, ClipboardCopy, Download, FileText, Plus, Printer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'
import { MONTHS } from '@/tools/kalender-cetak/calendar'
import { copyRich } from '@/tools/format-tabel-apa/apa'

// Research timeline (Gantt) for proposals: phases and activities over
// months (or weeks), each with a start and a length, drawn as the familiar
// shaded table; copied as a rich table for Word/Docs, saved as .docx or a
// PNG, or printed. Month headers can be names from a start month or
// "Bulan 1…n".

interface Act { id: string; name: string; phase: boolean; start: string; len: string }
interface S { title: string; unit: 'bulan' | 'minggu'; count: string; startMonth: number; startYear: string; named: boolean; color: string; acts: Act[] }

const SAMPLE = (): Act[] => [
  ['Tahap persiapan', 1, 0, 1], ['Studi literatur', 0, 1, 2], ['Penyusunan proposal & instrumen', 0, 2, 2], ['Seminar proposal & perizinan', 0, 3, 1],
  ['Tahap pelaksanaan', 1, 0, 1], ['Uji coba instrumen', 0, 4, 1], ['Pengumpulan data', 0, 5, 2], ['Analisis data', 0, 6, 2],
  ['Tahap pelaporan', 1, 0, 1], ['Penulisan laporan', 0, 7, 3], ['Seminar hasil & revisi', 0, 9, 1], ['Publikasi artikel', 0, 10, 2],
].map(([name, phase, start, len]) => ({ id: rowId(), name: name as string, phase: !!phase, start: String(start), len: String(len) }))

export default function Gantt() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('gantt-penelitian', () => ({ title: 'Jadwal Pelaksanaan Penelitian', unit: 'bulan', count: '12', startMonth: 2, startYear: '2027', named: false, color: '#4b5563', acts: SAMPLE() }))
  const [done, setDone] = useState(false)
  const N = Math.max(1, Math.min(36, Math.floor(Number(s.count) || 12)))
  const setA = (id: string, patch: Partial<Act>) => setS({ ...s, acts: s.acts.map((a) => (a.id === id ? { ...a, ...patch } : a)) })
  const move = (i: number, d: number) => { const a = [...s.acts]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; setS({ ...s, acts: a }) }
  const label = (k: number) => {
    if (s.unit === 'minggu' || !s.named) return String(k + 1)
    const m = (s.startMonth + k) % 12
    return (en ? MONTHS[m][1] : MONTHS[m][0]).slice(0, 3)
  }
  const on = (a: Act, k: number) => { const st = Math.floor(Number(a.start) || 1) - 1; return k >= st && k < st + Math.max(1, Math.floor(Number(a.len) || 1)) }
  const unitWord = s.unit === 'bulan' ? t('Bulan', 'Month') : t('Minggu', 'Week')
  const years = s.named && s.unit === 'bulan' ? (() => { const out: { y: number; n: number }[] = []; for (let k = 0; k < N; k++) { const y = (Number(s.startYear) || 0) + Math.floor((s.startMonth + k) / 12); if (out.length && out[out.length - 1].y === y) out[out.length - 1].n++; else out.push({ y, n: 1 }) } return out })() : null
  let no = 0
  const numbered = s.acts.map((a) => (a.phase ? '' : String(++no)))
  const html = () => {
    const b = 'border:1px solid #000;padding:2pt 4pt;font-size:10pt'
    const head2 = years ? `<tr>${years.map((y) => `<th colspan="${y.n}" style="${b};text-align:center">${y.y}</th>`).join('')}</tr>` : ''
    return `<div style="font-family:'Times New Roman',serif;color:#000"><p style="margin:0 0 6pt;font-weight:bold">${s.title.replace(/</g, '&lt;')}</p><table style="border-collapse:collapse;font-family:'Times New Roman',serif"><thead><tr><th rowspan="${years ? 3 : 2}" style="${b}">No</th><th rowspan="${years ? 3 : 2}" style="${b}">${t('Kegiatan', 'Activity')}</th><th colspan="${N}" style="${b};text-align:center">${unitWord}${years ? '' : ` ke-`}</th></tr>${head2}<tr>${Array.from({ length: N }, (_, k) => `<th style="${b};text-align:center;width:18pt">${label(k)}</th>`).join('')}</tr></thead><tbody>${s.acts.map((a, i) => `<tr><td style="${b};text-align:center">${numbered[i]}</td><td style="${b};${a.phase ? 'font-weight:bold' : ''}">${a.name.replace(/</g, '&lt;')}</td>${Array.from({ length: N }, (_, k) => `<td style="${b};${!a.phase && on(a, k) ? `background:${s.color}` : ''}">&nbsp;</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  }
  const plain = () => [['No', t('Kegiatan', 'Activity'), ...Array.from({ length: N }, (_, k) => label(k))].join('\t'), ...s.acts.map((a, i) => [numbered[i], a.name, ...Array.from({ length: N }, (_, k) => (!a.phase && on(a, k) ? '■' : ''))].join('\t'))].join('\n')
  const copy = async () => { await copyRich(html(), plain()); setDone(true); window.setTimeout(() => setDone(false), 1500) }
  const docx = async () => {
    const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, ShadingType, PageOrientation } = await import('docx')
    const bd = { style: BorderStyle.SINGLE, size: 4, color: '000000' }
    const borders = { top: bd, bottom: bd, left: bd, right: bd }
    const run = (text: string, bold = false) => new TextRun({ text, bold, font: 'Times New Roman', size: 20 })
    const c = (text: string, o: { bold?: boolean; fill?: boolean; center?: boolean; span?: number } = {}) => new TableCell({ borders, columnSpan: o.span, shading: o.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: s.color.replace('#', '') } : undefined, children: [new Paragraph({ alignment: o.center ? AlignmentType.CENTER : AlignmentType.LEFT, children: [run(text, o.bold)] })] })
    const rows = [
      new TableRow({ tableHeader: true, children: [c('No', { bold: true, center: true }), c(t('Kegiatan', 'Activity'), { bold: true }), ...Array.from({ length: N }, (_, k) => c(label(k), { bold: true, center: true }))] }),
      ...s.acts.map((a, i) => new TableRow({ children: [c(numbered[i], { center: true }), c(a.name, { bold: a.phase }), ...Array.from({ length: N }, (_, k) => c('', { fill: !a.phase && on(a, k) }))] })),
    ]
    const doc = new Document({ sections: [{ properties: { page: { size: { orientation: N > 12 ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT } } }, children: [new Paragraph({ spacing: { after: 120 }, children: [run(s.title, true)] }), new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows })] }] })
    downloadBlob(await Packer.toBlob(doc), 'jadwal-penelitian.docx')
  }
  const png = async () => {
    const rowH = 22, nameW = 260, cw = 26, W = 40 + nameW + N * cw + 10, H = 50 + (s.acts.length + 1) * rowH
    const e = (x: string) => x.replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[ch]!)
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Times New Roman,serif" font-size="12"><rect width="${W}" height="${H}" fill="#fff"/><text x="10" y="22" font-weight="700" font-size="14">${e(s.title)}</text>${Array.from({ length: N }, (_, k) => `<text x="${40 + nameW + k * cw + cw / 2}" y="${44}" text-anchor="middle" font-weight="700">${label(k)}</text>`).join('')}${s.acts.map((a, i) => { const y0 = 50 + i * rowH; return `<text x="14" y="${y0 + 15}" text-anchor="middle">${numbered[i]}</text><text x="40" y="${y0 + 15}"${a.phase ? ' font-weight="700"' : ''}>${e(a.name)}</text>${Array.from({ length: N }, (_, k) => `<rect x="${40 + nameW + k * cw}" y="${y0}" width="${cw}" height="${rowH}" fill="${!a.phase && on(a, k) ? s.color : '#fff'}" stroke="#000" stroke-width="0.6"/>`).join('')}<line x1="2" x2="${40 + nameW}" y1="${y0 + rowH}" y2="${y0 + rowH}" stroke="#ccc"/>` }).join('')}</svg>`
    const { svgToPng } = await import('@/tools/pembuat-grafik-dari-csv/chart')
    downloadBlob(await svgToPng(svg, W, H), 'jadwal-penelitian.png')
  }
  const print = () => printHtml(s.title, `<style>@page{size:A4 ${N > 12 ? 'landscape' : 'portrait'}}td,th{border:1px solid #000!important}</style>${html()}`)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2"><Field label={t('Judul tabel', 'Table title')} numeric={false} value={s.title} onChange={(v) => setS({ ...s, title: v })} /></div>
        <Segmented label={t('Satuan', 'Unit')} value={s.unit} options={[{ value: 'bulan', label: t('bulan', 'months') }, { value: 'minggu', label: t('minggu', 'weeks') }]} onChange={(v) => setS({ ...s, unit: v as S['unit'] })} />
        <Field label={t(`Jumlah ${s.unit}`, s.unit === 'bulan' ? 'Months' : 'Weeks')} value={s.count} onChange={(v) => setS({ ...s, count: v })} />
      </div>
      {s.unit === 'bulan' && <div className="flex flex-wrap items-end gap-3 text-sm">
        <label className="flex h-10 items-center gap-2"><input type="checkbox" checked={s.named} onChange={(e) => setS({ ...s, named: e.target.checked })} />{t('Pakai nama bulan', 'Use month names')}</label>
        {s.named && <><select className={`${inputCls} w-36 max-w-36`} value={s.startMonth} onChange={(e) => setS({ ...s, startMonth: +e.target.value })} aria-label={t('Bulan mulai', 'Start month')}>{MONTHS.map((m, i) => <option key={i} value={i}>{t(...m)}</option>)}</select><input className={`${inputCls} w-24 max-w-24`} value={s.startYear} onChange={(e) => setS({ ...s, startYear: e.target.value })} aria-label={t('Tahun mulai', 'Start year')} /></>}
        <label className="flex h-10 items-center gap-2">{t('Warna arsir', 'Fill colour')}<input type="color" value={s.color} onChange={(e) => setS({ ...s, color: e.target.value })} className="h-8 w-10 rounded border" /></label>
      </div>}
      <div className="space-y-1.5">
        {s.acts.map((a, i) => (
          <div key={a.id} className={`flex flex-wrap items-center gap-2 ${a.phase ? 'pt-2' : ''}`}>
            <input className={`${inputCls} min-w-0 flex-1 basis-56 ${a.phase ? 'font-semibold' : ''}`} value={a.name} onChange={(e) => setA(a.id, { name: e.target.value })} aria-label={t('Kegiatan', 'Activity')} />
            {!a.phase && <><label className="flex items-center gap-1 text-xs">{t('mulai', 'start')}<input className={`${inputCls} w-16 max-w-16`} inputMode="numeric" value={a.start} onChange={(e) => setA(a.id, { start: e.target.value })} /></label>
              <label className="flex items-center gap-1 text-xs">{t('lama', 'length')}<input className={`${inputCls} w-16 max-w-16`} inputMode="numeric" value={a.len} onChange={(e) => setA(a.id, { len: e.target.value })} /></label></>}
            <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={a.phase} onChange={(e) => setA(a.id, { phase: e.target.checked })} />{t('judul tahap', 'phase heading')}</label>
            <button type="button" onClick={() => move(i, -1)} aria-label={t('Naik', 'Up')} className="rounded border p-1"><ArrowUp className="size-3.5" /></button>
            <button type="button" onClick={() => move(i, 1)} aria-label={t('Turun', 'Down')} className="rounded border p-1"><ArrowDown className="size-3.5" /></button>
            <button type="button" onClick={() => setS({ ...s, acts: s.acts.filter((x) => x.id !== a.id) })} aria-label={t('Hapus', 'Delete')} className="rounded border p-1 text-red-500"><Trash2 className="size-3.5" /></button>
          </div>
        ))}
        <div className="flex gap-2 pt-1">
          <button type="button" onClick={() => { const last = [...s.acts].reverse().find((a) => !a.phase); const st = last ? Math.floor(Number(last.start) || 1) + Math.floor(Number(last.len) || 1) : 1; setS({ ...s, acts: [...s.acts, { id: rowId(), name: '', phase: false, start: String(Math.min(st, N)), len: '1' }] }) }} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Kegiatan', 'Activity')}</button>
          <button type="button" onClick={() => setS({ ...s, acts: [...s.acts, { id: rowId(), name: t('Tahap baru', 'New phase'), phase: true, start: '1', len: '1' }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Judul tahap', 'Phase heading')}</button>
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl border bg-white p-4"><div dangerouslySetInnerHTML={{ __html: html() }} /></div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void copy()} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">{done ? <Check className="size-4" /> : <ClipboardCopy className="size-4" />}{done ? t('Tersalin', 'Copied') : t('Salin ke Word / Google Docs', 'Copy for Word / Google Docs')}</button>
        <button type="button" onClick={() => void docx()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileText className="size-4" />.docx</button>
        <button type="button" onClick={() => void png()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />PNG</button>
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak', 'Print')}</button>
      </div>
      <Note>{t('Mulai dan lama dihitung dalam satuan yang dipilih (bulan ke-1 = bulan pertama penelitian). Judul tahap tampil tebal tanpa arsir dan tanpa nomor. Tabel yang disalin tetap berupa tabel saat ditempel ke Word atau Google Docs.', 'Start and length are in the chosen unit (month 1 = the first month of the study). Phase headings are bold, unshaded and unnumbered. The copied table stays a table when pasted into Word or Google Docs.')}</Note>
    </div>
  )
}
