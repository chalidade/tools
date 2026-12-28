import { useRef, useState } from 'react'
import { FileDown, ImageDown, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { Field, Note, fmt, inputCls, num } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { tr, useT } from '@/lib/i18n'
import { rowId, useSaved } from '@/lib/use-saved'
import { cn } from '@/lib/utils'
import { area, exportPx, planPdf, planSvg, snap, svgToPng, type Plan, type Room } from './plan'

const blank = (): Plan => ({
  title: tr('Denah rumah', 'House plan'),
  width: 9,
  height: 12,
  grid: 0.5,
  wall: 0.15,
  rooms: [
    { id: rowId(), name: tr('Teras', 'Porch'), x: 0, y: 0, w: 9, h: 2 },
    { id: rowId(), name: tr('R. Tamu', 'Living room'), x: 0, y: 2, w: 4.5, h: 4 },
    { id: rowId(), name: tr('K. Tidur 1', 'Bedroom 1'), x: 4.5, y: 2, w: 4.5, h: 4 },
    { id: rowId(), name: tr('R. Keluarga', 'Family room'), x: 0, y: 6, w: 5.5, h: 4 },
    { id: rowId(), name: tr('K. Tidur 2', 'Bedroom 2'), x: 5.5, y: 6, w: 3.5, h: 3 },
    { id: rowId(), name: tr('KM', 'Bath'), x: 5.5, y: 9, w: 1.5, h: 2 },
    { id: rowId(), name: tr('Dapur', 'Kitchen'), x: 0, y: 10, w: 5.5, h: 2 },
  ],
})

const PX = 40 // editor pixels per metre (the SVG scales to fit)
const PAD = 0.6

type Drag = { kind: 'new'; x0: number; y0: number; id: string } | { kind: 'move'; id: string; dx: number; dy: number } | { kind: 'size'; id: string }

/** A number box that keeps what is being typed ("4." on the way to "4.5") until it loses focus. */
function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <div onBlur={() => setDraft(null)}>
      <Field
        label={label}
        value={draft ?? String(value)}
        onChange={(v) => {
          setDraft(v)
          onChange(num(v))
        }}
      />
    </div>
  )
}

export default function DenahSederhana() {
  const t = useT()
  const [p, setP] = useSaved<Plan>('denah-sederhana', blank)
  const [sel, setSel] = useState<string | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<Drag | null>(null)
  const [busy, setBusy] = useState(false)

  const W = (p.width + PAD * 2) * PX
  const H = (p.height + PAD * 2) * PX
  const g = p.grid > 0 ? p.grid : 0.5

  const toM = (e: React.PointerEvent) => {
    const svg = svgRef.current!
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const q = pt.matrixTransform(svg.getScreenCTM()!.inverse())
    return { x: q.x / PX - PAD, y: q.y / PX - PAD }
  }
  const clampX = (v: number) => Math.min(p.width, Math.max(0, v))
  const clampY = (v: number) => Math.min(p.height, Math.max(0, v))
  const setRoom = (id: string, patch: Partial<Room>) => setP((x) => ({ ...x, rooms: x.rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)) }))

  const down = (e: React.PointerEvent, room?: Room, handle = false) => {
    e.stopPropagation()
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
    const m = toM(e)
    if (room && handle) drag.current = { kind: 'size', id: room.id }
    else if (room) {
      drag.current = { kind: 'move', id: room.id, dx: m.x - room.x, dy: m.y - room.y }
      setSel(room.id)
    } else {
      const id = rowId()
      const x0 = clampX(snap(m.x, g))
      const y0 = clampY(snap(m.y, g))
      drag.current = { kind: 'new', x0, y0, id }
      setP((x) => ({ ...x, rooms: [...x.rooms, { id, name: `${t('Ruang', 'Room')} ${x.rooms.length + 1}`, x: x0, y: y0, w: 0, h: 0 }] }))
      setSel(id)
    }
  }
  const move = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const m = toM(e)
    if (d.kind === 'new') {
      const x1 = clampX(snap(m.x, g))
      const y1 = clampY(snap(m.y, g))
      setRoom(d.id, { x: Math.min(d.x0, x1), y: Math.min(d.y0, y1), w: Math.abs(x1 - d.x0), h: Math.abs(y1 - d.y0) })
    } else if (d.kind === 'move') {
      const r = p.rooms.find((x) => x.id === d.id)
      if (!r) return
      setRoom(d.id, { x: Math.min(p.width - r.w, Math.max(0, snap(m.x - d.dx, g))), y: Math.min(p.height - r.h, Math.max(0, snap(m.y - d.dy, g))) })
    } else {
      const r = p.rooms.find((x) => x.id === d.id)
      if (!r) return
      setRoom(d.id, { w: Math.max(g, clampX(snap(m.x, g)) - r.x), h: Math.max(g, clampY(snap(m.y, g)) - r.y) })
    }
  }
  const up = () => {
    const d = drag.current
    drag.current = null
    // A click without dragging on empty space makes no zero-size room.
    if (d?.kind === 'new') setP((x) => ({ ...x, rooms: x.rooms.filter((r) => r.id !== d.id || (r.w > 0 && r.h > 0)) }))
  }

  const selected = p.rooms.find((r) => r.id === sel)
  const total = p.rooms.reduce((a, r) => a + area(r), 0)
  const labels = { area: t('Luas ruang', 'Room area') }
  const base = (p.title || t('denah', 'floor-plan')).toLowerCase().replace(/[^a-z0-9]+/g, '-')

  const savePng = async () => {
    setBusy(true)
    try {
      const { svg, W, H } = planSvg(p, exportPx(p, 100), { ...labels, scaleNote: t('skala grafis', 'graphic scale') })
      downloadBlob(await svgToPng(svg, W, H), `${base}.png`)
    } finally {
      setBusy(false)
    }
  }
  const savePdf = async () => {
    setBusy(true)
    try {
      downloadBlob(await planPdf(p, labels), `${base}.pdf`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Field numeric={false} className="col-span-2" label={t('Judul', 'Title')} value={p.title} onChange={(v) => setP({ ...p, title: v })} />
        <NumField label={t('Lebar lahan (m)', 'Plot width (m)')} value={p.width} onChange={(v) => v >= 1 && setP({ ...p, width: Math.min(100, v) })} />
        <NumField label={t('Panjang lahan (m)', 'Plot depth (m)')} value={p.height} onChange={(v) => v >= 1 && setP({ ...p, height: Math.min(100, v) })} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Grid', 'Grid')}
          <select value={p.grid} onChange={(e) => setP({ ...p, grid: Number(e.target.value) })} className={inputCls}>
            {[0.1, 0.25, 0.5, 1].map((v) => (
              <option key={v} value={v}>
                {fmt(v)} m
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="text-xs text-muted-foreground">{t('Seret di area kosong untuk membuat ruang, seret ruang untuk memindah, seret sudut kanan bawah untuk mengubah ukuran.', 'Drag on empty space to draw a room, drag a room to move it, drag its bottom-right corner to resize.')}</p>

      <div className="overflow-hidden rounded-xl border bg-white">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="block max-h-[70vh] w-full touch-none select-none"
          onPointerDown={(e) => down(e)}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          role="img"
          aria-label={t('Denah', 'Floor plan')}
        >
          <g transform={`translate(${PAD * PX} ${PAD * PX})`}>
            {Array.from({ length: Math.floor(p.width / g + 1e-9) + 1 }, (_, i) => (
              <line key={`x${i}`} x1={i * g * PX} y1={0} x2={i * g * PX} y2={p.height * PX} stroke={Math.abs((i * g) % 1) < 1e-9 ? '#ddd' : '#f2f2f2'} />
            ))}
            {Array.from({ length: Math.floor(p.height / g + 1e-9) + 1 }, (_, i) => (
              <line key={`y${i}`} x1={0} y1={i * g * PX} x2={p.width * PX} y2={i * g * PX} stroke={Math.abs((i * g) % 1) < 1e-9 ? '#ddd' : '#f2f2f2'} />
            ))}
            <rect width={p.width * PX} height={p.height * PX} fill="none" stroke="#999" strokeDasharray="6 4" />
            {p.rooms.map((r) => (
              <g key={r.id} onPointerDown={(e) => down(e, r)} className="cursor-move">
                <rect x={r.x * PX} y={r.y * PX} width={r.w * PX} height={r.h * PX} fill={r.id === sel ? '#ecfccb' : '#fff'} stroke="#111" strokeWidth={Math.max(1.5, p.wall * PX * 0.5)} />
                <text x={(r.x + r.w / 2) * PX} y={(r.y + r.h / 2) * PX} fontSize={12} fontWeight={600} textAnchor="middle" fill="#111">
                  {r.name}
                </text>
                <text x={(r.x + r.w / 2) * PX} y={(r.y + r.h / 2) * PX + 14} fontSize={10} textAnchor="middle" fill="#555">
                  {fmt(r.w)}×{fmt(r.h)} · {fmt(area(r))} m²
                </text>
                {r.id === sel && <rect x={(r.x + r.w) * PX - 8} y={(r.y + r.h) * PX - 8} width={16} height={16} fill="#65a30d" className="cursor-nwse-resize" onPointerDown={(e) => down(e, r, true)} />}
              </g>
            ))}
          </g>
        </svg>
      </div>

      {selected && (
        <div className="grid grid-cols-2 items-end gap-2 rounded-xl border p-3 sm:grid-cols-[1fr_5rem_5rem_5rem_5rem_auto]">
          <Field numeric={false} className="col-span-2 sm:col-span-1" label={t('Nama ruang', 'Room name')} value={selected.name} onChange={(v) => setRoom(selected.id, { name: v })} />
          <NumField key={`x${selected.id}`} label="X (m)" value={selected.x} onChange={(v) => setRoom(selected.id, { x: v })} />
          <NumField key={`y${selected.id}`} label="Y (m)" value={selected.y} onChange={(v) => setRoom(selected.id, { y: v })} />
          <NumField key={`w${selected.id}`} label={t('Lebar (m)', 'Width (m)')} value={selected.w} onChange={(v) => setRoom(selected.id, { w: v })} />
          <NumField key={`h${selected.id}`} label={t('Panjang (m)', 'Depth (m)')} value={selected.h} onChange={(v) => setRoom(selected.id, { h: v })} />
          <button type="button" onClick={() => (setP({ ...p, rooms: p.rooms.filter((r) => r.id !== selected.id) }), setSel(null))} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm hover:bg-muted">
            <Trash2 className="size-4" /> {t('Hapus', 'Delete')}
          </button>
        </div>
      )}

      <ul className="grid gap-1 text-sm tabular-nums sm:grid-cols-2">
        {p.rooms.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => setSel(r.id)} className={cn('flex w-full justify-between rounded-lg px-3 py-1.5 text-left', r.id === sel ? 'bg-brand-fill text-brand-ink' : 'bg-muted/40')}>
              <span>{r.name}</span>
              <span>{fmt(area(r))} m²</span>
            </button>
          </li>
        ))}
        <li className="flex justify-between px-3 py-1.5 font-semibold sm:col-span-2">
          <span>{t('Total luas ruang', 'Total room area')}</span>
          <span>
            {fmt(total)} m² {t('dari lahan', 'of')} {fmt(p.width * p.height)} m²
          </span>
        </li>
      </ul>

      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => void savePdf()} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
          <FileDown className="size-4" /> PDF A4
        </button>
        <button type="button" disabled={busy} onClick={() => void savePng()} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50">
          <ImageDown className="size-4" /> PNG
        </button>
        <button type="button" onClick={() => setP({ ...p, rooms: [...p.rooms, { id: rowId(), name: `${t('Ruang', 'Room')} ${p.rooms.length + 1}`, x: 0, y: 0, w: Math.min(3, p.width), h: Math.min(3, p.height) }] })} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm hover:bg-muted">
          <Plus className="size-4" /> {t('Ruang', 'Room')}
        </button>
        <button type="button" onClick={() => window.confirm(t('Hapus denah dan mulai dari contoh?', 'Clear the plan and start from the example?')) && (setP(blank()), setSel(null))} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm text-muted-foreground hover:bg-muted">
          <RotateCcw className="size-4" /> {t('Mulai ulang', 'Start over')}
        </button>
      </div>

      <Note>
        {t(
          'Tersimpan di perangkat ini. PDF dicetak dengan skala standar terbesar yang muat di A4 lanskap (misalnya 1:100), tertulis di bawah gambar. Untuk sketsa dan diskusi dengan tukang atau pemilik, bukan gambar kerja/IMB.',
          'Saved on this device. The PDF uses the largest standard scale that fits A4 landscape (e.g. 1:100), printed under the drawing. For sketches and talking to builders or owners, not construction or permit drawings.',
        )}
      </Note>
    </div>
  )
}
