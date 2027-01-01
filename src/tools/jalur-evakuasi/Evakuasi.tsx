import { useState, type MouseEvent } from 'react'
import { Check, ImageDown, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react'
import { Field, Note, dec, inputCls } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { svgToPng } from '@/tools/denah-sederhana/plan'
import { MARKS, evacSvg, type Evac, type MarkKind } from './evac'

// Evacuation route poster: a simple floor plan (rooms typed as size and
// position on a metre grid), markers placed by tapping the plan (exits,
// assembly point, extinguishers, first aid, alarm, you-are-here) and
// routes drawn point by point → a printable A4 poster with a legend, or a
// PNG. Saved on this device.

type Tool = MarkKind | 'route' | 'erase'
const PX = 36

const sample = (): Evac => ({
  title: 'JALUR EVAKUASI', width: 20, height: 12,
  rooms: [
    { id: rowId(), name: 'Produksi', x: 0, y: 0, w: 12, h: 8 }, { id: rowId(), name: 'Gudang', x: 12, y: 0, w: 8, h: 8 },
    { id: rowId(), name: 'Kantor', x: 0, y: 8, w: 6, h: 4 }, { id: rowId(), name: 'Lorong', x: 6, y: 8, w: 14, h: 4 },
  ],
  marks: [{ id: rowId(), kind: 'exit', x: 20, y: 10 }, { id: rowId(), kind: 'apar', x: 11.5, y: 7.5 }, { id: rowId(), kind: 'here', x: 4, y: 4 }, { id: rowId(), kind: 'assembly', x: 20.6, y: 12.6 }],
  routes: [{ id: rowId(), pts: [[4, 4], [8, 4], [8, 10], [19.5, 10]] }],
})

export default function Evakuasi() {
  const t = useT()
  const [p, setP] = useSaved<Evac>('jalur-evakuasi', sample)
  const [tool, setTool] = useState<Tool>('route')
  const [draft, setDraft] = useState<[number, number][]>([])
  const labels = Object.fromEntries((Object.keys(MARKS) as MarkKind[]).map((k) => [k, t(MARKS[k].label[0], MARKS[k].label[1])])) as Record<MarkKind, string>
  const live: Evac = draft.length ? { ...p, routes: [...p.routes, { id: 'draft', pts: draft }] } : p
  const { svg, W, H } = evacSvg(live, PX, labels, t('Keterangan', 'Legend'))
  const snap = (v: number) => Math.round(v * 2) / 2

  const click = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = snap(((e.clientX - r.left) / r.width) * (W / PX) - 1)
    const y = snap(((e.clientY - r.top) / r.height) * (H / PX) - 1)
    if (x < -1 || y < -1 || x > p.width + 1 || y > p.height + 1) return
    if (tool === 'route') setDraft([...draft, [x, y]])
    else if (tool === 'erase') {
      const d = (a: number, b: number) => Math.hypot(a - x, b - y)
      const m = p.marks.find((k) => d(k.x, k.y) < 0.8)
      if (m) return setP({ ...p, marks: p.marks.filter((k) => k !== m) })
      const rt = p.routes.find((q) => q.pts.some(([a, b]) => d(a, b) < 0.8))
      if (rt) setP({ ...p, routes: p.routes.filter((q) => q !== rt) })
    } else setP({ ...p, marks: [...p.marks, { id: rowId(), kind: tool, x, y }] })
  }
  const finish = () => { if (draft.length > 1) setP({ ...p, routes: [...p.routes, { id: rowId(), pts: draft }] }); setDraft([]) }
  const idLabels = Object.fromEntries((Object.keys(MARKS) as MarkKind[]).map((k) => [k, MARKS[k].label[0]])) as Record<MarkKind, string>
  const poster = () => evacSvg(p, 60, idLabels, 'Keterangan', true)
  const [sure, setSure] = useState(false)
  const updRoom = (id: string, k: string, v: string) => setP({ ...p, rooms: p.rooms.map((r) => (r.id === id ? { ...r, [k]: k === 'name' ? v : dec(v) } : r)) })
  const tools: [Tool, string][] = [['route', t('Jalur', 'Route')], ...(Object.keys(MARKS) as MarkKind[]).map((k) => [k, labels[k]] as [Tool, string]), ['erase', t('Hapus', 'Erase')]]

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2"><Field label={t('Judul poster', 'Poster title')} numeric={false} value={p.title} onChange={(v) => setP({ ...p, title: v })} /></div>
        <Field label={t('Lebar denah (m)', 'Plan width (m)')} value={String(p.width)} onChange={(v) => setP({ ...p, width: Math.min(80, Math.max(4, dec(v))) })} />
        <Field label={t('Panjang denah (m)', 'Plan depth (m)')} value={String(p.height)} onChange={(v) => setP({ ...p, height: Math.min(60, Math.max(4, dec(v))) })} />
      </div>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={t('Alat', 'Tool')}>
        {tools.map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={tool === k} onClick={() => { if (k !== 'route') finish(); setTool(k) }} className={`rounded-full border px-3 py-1 text-sm ${tool === k ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{l}</button>)}
        {tool === 'route' && <button type="button" onClick={finish} disabled={draft.length < 2} className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm disabled:opacity-40"><Check className="size-4" />{t('Selesai jalur', 'Finish route')}</button>}
      </div>
      <p className="text-xs text-muted-foreground">{tool === 'route' ? t('Ketuk titik-titik jalur dari dalam ruang menuju pintu darurat, lalu tekan Selesai jalur. Panah muncul di ujung.', 'Tap the route’s points from inside toward the exit, then press Finish route. The arrow goes at the end.') : tool === 'erase' ? t('Ketuk tanda atau jalur untuk menghapusnya.', 'Tap a marker or route to delete it.') : t('Ketuk denah untuk menaruh tanda.', 'Tap the plan to place the marker.')}</p>
      <div className="overflow-x-auto rounded-lg border bg-white">
        <div onClick={click} className="cursor-crosshair" style={{ minWidth: Math.min(W, 720) }} dangerouslySetInnerHTML={{ __html: svg.replace('<svg ', '<svg style="width:100%;height:auto;display:block" ') }} />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Ruang (posisi dan ukuran dalam meter)', 'Rooms (position and size in metres)')}</p>
        {p.rooms.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center gap-2 text-sm">
            <input className={`${inputCls} h-9 min-w-0 flex-1 basis-32 py-1`} value={r.name} onChange={(e) => updRoom(r.id, 'name', e.target.value)} aria-label={t('Nama ruang', 'Room name')} />
            {(['x', 'y', 'w', 'h'] as const).map((k) => <label key={k} className="flex items-center gap-1 text-xs text-muted-foreground">{k === 'x' ? 'X' : k === 'y' ? 'Y' : k === 'w' ? t('L', 'W') : t('P', 'D')}<input className={`${inputCls} h-9 w-16 max-w-16 py-1 text-right text-sm`} inputMode="decimal" defaultValue={r[k]} onBlur={(e) => updRoom(r.id, k, e.target.value)} aria-label={k} /></label>)}
            <button type="button" onClick={() => setP({ ...p, rooms: p.rooms.filter((x) => x.id !== r.id) })} aria-label={t('Hapus ruang', 'Delete room')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setP({ ...p, rooms: [...p.rooms, { id: rowId(), name: t('Ruang', 'Room'), x: 0, y: 0, w: 4, h: 4 }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah ruang', 'Add room')}</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => { const { svg: s } = poster(); printHtml(p.title, `${s.replace('<svg ', '<svg style="width:100%;height:auto" ')}<p style="color:#000;margin-top:10px">Bila terjadi keadaan darurat: tetap tenang, ikuti jalur hijau ke pintu darurat, jangan memakai lift, berkumpul di titik kumpul dan lapor ke petugas.</p>`) }} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak poster', 'Print poster')}</button>
        <button type="button" onClick={async () => { const q = poster(); downloadBlob(await svgToPng(q.svg, q.W, q.H), 'jalur-evakuasi.png') }} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><ImageDown className="size-4" />PNG</button>
        <button type="button" onBlur={() => setSure(false)} onClick={() => { if (!sure) { setSure(true); return } setSure(false); setP(sample()); setDraft([]) }} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><RotateCcw className="size-4" />{sure ? t('Yakin? Denah diganti contoh', 'Sure? Replaces your plan') : t('Muat contoh', 'Load sample')}</button>
      </div>
      <Note>{t('Denah ini skematis, bukan gambar teknik. Pasang poster di setiap lantai dekat tangga dan pintu, dengan arah denah sesuai posisi orang yang melihatnya, dan tandai "Anda di sini" berbeda di tiap poster. Poster dicetak dalam bahasa Indonesia.', 'The plan is schematic, not a technical drawing. Post it on every floor near stairs and doors, oriented to match the viewer, with a different "you are here" on each copy. The poster prints in Indonesian.')}</Note>
    </div>
  )
}
