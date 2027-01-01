import { useRef, useState } from 'react'
import { Download, Printer, Trash2, Undo2 } from 'lucide-react'
import { Note, inputCls } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useT } from '@/lib/i18n'
import { svgToPng } from '@/tools/pembuat-grafik-dari-csv/chart'
import { LEVEL_COLORS, OUTLINE, regionAt } from './body'

// Tap where it hurts: markers on a front and back body figure, each with
// the region name (patient's left/right worked out), a kind of complaint,
// a severity colour and a note; save as PNG or print for the record or to
// explain to the patient. Nothing is saved.

type View = 'front' | 'back'
interface M { id: number; view: View; x: number; y: number; kind: string; level: number; note: string }
type P = [string, string]
const KINDS: P[] = [['Nyeri', 'Pain'], ['Bengkak', 'Swelling'], ['Luka', 'Wound'], ['Ruam / gatal', 'Rash / itch'], ['Kebas / kesemutan', 'Numbness / tingling'], ['Memar', 'Bruise'], ['Benjolan', 'Lump']]

export default function Anatomi() {
  const t = useT()
  const [marks, setMarks] = useState<M[]>([])
  const [kind, setKind] = useState(0)
  const [level, setLevel] = useState(4)
  const [sel, setSel] = useState<number | null>(null)
  const [name, setName] = useState('')
  const next = useRef(1)
  const add = (view: View, e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget, pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse())
    const id = next.current++
    setMarks([...marks, { id, view, x: Math.round(p.x), y: Math.round(p.y), kind: t(...KINDS[kind]), level, note: '' }]); setSel(id)
  }
  const color = (l: number) => LEVEL_COLORS[Math.min(6, Math.round(l * 0.6))]
  const figure = (view: View, ox = 0, interactive = true) => {
    const ms = marks.filter((m) => m.view === view)
    const body = `<g transform="translate(${ox},0)"><text x="100" y="8" text-anchor="middle" font-size="10" font-family="Arial" fill="#555">${escapeHtml(view === 'front' ? t('DEPAN', 'FRONT') : t('BELAKANG', 'BACK'))}</text>${OUTLINE.map((d) => `<path d="${d}" fill="#f3e8dc" stroke="#6b5b4b" stroke-width="1.4"/>`).join('')}${view === 'back' ? '<path d="M100 84V236" stroke="#b8a898" stroke-width="1" stroke-dasharray="3 3"/>' : '<circle cx="100" cy="190" r="2" fill="#b8a898"/>'}<text x="${view === 'front' ? 14 : 186}" y="436" font-size="8" font-family="Arial" fill="#777" text-anchor="middle">${escapeHtml(t('kanan', 'right'))}</text><text x="${view === 'front' ? 186 : 14}" y="436" font-size="8" font-family="Arial" fill="#777" text-anchor="middle">${escapeHtml(t('kiri', 'left'))}</text>${ms.map((m) => `<circle cx="${m.x}" cy="${m.y}" r="8" fill="${color(m.level)}" stroke="${interactive && sel === m.id ? '#000' : '#fff'}" stroke-width="2"/><text x="${m.x}" y="${m.y + 3.5}" text-anchor="middle" font-size="9" font-weight="700" font-family="Arial" fill="#fff">${marks.indexOf(m) + 1}</text>`).join('')}</g>`
    return body
  }
  const legend = () => marks.map((m, i) => { const [id, en] = regionAt(m.x, m.y, m.view); return `${i + 1}. ${t(id, en)} — ${m.kind}, ${t('skala', 'level')} ${m.level}/10${m.note ? ` — ${m.note}` : ''}` })
  const fullSvg = () => {
    const lines = legend()
    const h = 450 + lines.length * 16 + (name ? 20 : 0)
    return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 ${h}" width="840" height="${h * 2}"><rect width="100%" height="100%" fill="#fff"/>${name ? `<text x="10" y="14" font-size="11" font-weight="700" font-family="Arial">${escapeHtml(name)}</text>` : ''}<g transform="translate(0,${name ? 20 : 0})">${figure('front', 5, false)}${figure('back', 215, false)}${lines.map((l, i) => `<text x="10" y="${456 + i * 16}" font-size="10" font-family="Arial" fill="#111">${escapeHtml(l)}</text>`).join('')}</g></svg>`, h }
  }
  const png = async () => { const { svg, h } = fullSvg(); downloadBlob(await svgToPng(svg, 840, h * 2), 'lokasi-keluhan.png') }
  const print = () => printHtml(t('Lokasi keluhan', 'Complaint sites'), `<div style="max-width:170mm;margin:auto">${fullSvg().svg.replace(/width="840" height="\d+"/, 'width="100%"')}</div>`)
  const cur = marks.find((m) => m.id === sel)
  const upd = (p: Partial<M>) => setMarks(marks.map((m) => (m.id === sel ? { ...m, ...p } : m)))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <label className="space-y-1 text-sm"><span>{t('Jenis keluhan', 'Complaint')}</span><select className={`${inputCls} w-48 max-w-48`} value={kind} onChange={(e) => setKind(Number(e.target.value))}>{KINDS.map((k, i) => <option key={i} value={i}>{t(...k)}</option>)}</select></label>
        <label className="space-y-1 text-sm"><span>{t(`Skala ${level}/10`, `Level ${level}/10`)}</span><input type="range" min={0} max={10} value={level} onChange={(e) => setLevel(Number(e.target.value))} className="block w-48" style={{ accentColor: color(level) }} /></label>
        <input className={`${inputCls} w-56 max-w-56`} value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Nama pasien (opsional)', 'Patient name (optional)')} aria-label={t('Nama pasien', 'Patient name')} />
      </div>
      <p className="text-sm text-muted-foreground">{t('Ketuk gambar tubuh di tempat keluhan. Ketuk penanda di daftar untuk mengubahnya.', 'Tap the body where the complaint is. Tap a marker in the list to edit it.')}</p>
      <div className="grid grid-cols-2 gap-3 rounded-xl border bg-white p-3">
        {(['front', 'back'] as View[]).map((v) => <svg key={v} viewBox="0 0 200 440" className="mx-auto w-full max-w-64 cursor-crosshair" onClick={(e) => add(v, e)} role="img" aria-label={v === 'front' ? t('Tubuh depan', 'Body front') : t('Tubuh belakang', 'Body back')} dangerouslySetInnerHTML={{ __html: figure(v) }} />)}
      </div>
      {marks.length > 0 && <ol className="space-y-1 text-sm">{marks.map((m, i) => { const [id, en] = regionAt(m.x, m.y, m.view); return <li key={m.id}><button type="button" onClick={() => setSel(m.id)} className={`flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left ${sel === m.id ? 'border-brand-2' : ''}`}><span className="flex size-6 items-center justify-center rounded-full text-xs font-bold text-white" style={{ background: color(m.level) }}>{i + 1}</span><span className="flex-1">{t(id, en)} · {m.kind} · {m.level}/10{m.note && ` · ${m.note}`}</span></button></li> })}</ol>}
      {cur && <div className="flex flex-wrap items-end gap-2 rounded-xl border p-3 text-sm">
        <label className="space-y-1"><span>{t('Jenis', 'Kind')}</span><select className={`${inputCls} w-44 max-w-44`} value={cur.kind} onChange={(e) => upd({ kind: e.target.value })}>{KINDS.map((k, i) => <option key={i}>{t(...k)}</option>)}</select></label>
        <label className="space-y-1"><span>{t(`Skala ${cur.level}/10`, `Level ${cur.level}/10`)}</span><input type="range" min={0} max={10} value={cur.level} onChange={(e) => upd({ level: Number(e.target.value) })} className="block w-40" /></label>
        <input className={`${inputCls} min-w-0 flex-1 basis-48`} value={cur.note} onChange={(e) => upd({ note: e.target.value })} placeholder={t('Catatan (mis. sejak 2 hari, menjalar)', 'Note (e.g. 2 days, radiating)')} aria-label={t('Catatan', 'Note')} />
        <button type="button" onClick={() => { setMarks(marks.filter((m) => m.id !== sel)); setSel(null) }} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-red-500"><Trash2 className="size-4" />{t('Hapus', 'Delete')}</button>
      </div>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void png()} disabled={!marks.length} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><Download className="size-4" />PNG</button>
        <button type="button" onClick={print} disabled={!marks.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-40"><Printer className="size-4" />{t('Cetak', 'Print')}</button>
        <button type="button" onClick={() => setMarks(marks.slice(0, -1))} disabled={!marks.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-40"><Undo2 className="size-4" />{t('Batalkan terakhir', 'Undo last')}</button>
        <button type="button" onClick={() => { setMarks([]); setSel(null) }} disabled={!marks.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-40"><Trash2 className="size-4" />{t('Hapus semua', 'Clear all')}</button>
      </div>
      <Note>{t('Pada gambar depan, sisi kanan pasien ada di kiri layar; nama sisi dihitung otomatis. Gambar tubuh disederhanakan untuk edukasi dan catatan, bukan atlas anatomi. Penanda tidak disimpan; unduh PNG atau cetak sebelum menutup halaman.', 'On the front view the patient\'s right is on the left of the screen; sides are named for you. The figure is simplified for education and notes, not an anatomy atlas. Markers are not saved; download the PNG or print before closing.')}</Note>
    </div>
  )
}
