import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Copy, Download, Eye, EyeOff, Eraser, Minus, PaintBucket, Pencil, Play, Plus, Redo2, Trash2, Undo2 } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { PALETTES, blankFrame, cloneFrame, composite, floodFill, hexToPx, linePoints, resizeLayer, setPx, type Frame, type Mirror } from './pixel'

type Tool = 'pen' | 'eraser' | 'fill' | 'line'
const SIZES = [8, 16, 32, 64, 128]
const MAX_UNDO = 50

export default function PixelArt() {
  const t = useT()
  const [size, setSize] = useState(16)
  const [frames, setFrames] = useState<Frame[]>(() => [blankFrame(16, 1)])
  const [fi, setFi] = useState(0)
  const [li, setLi] = useState(0)
  const [hidden, setHidden] = useState<boolean[]>([false])
  const [tool, setTool] = useState<Tool>('pen')
  const [mirror, setMirror] = useState<Mirror>('none')
  const [color, setColor] = useState('#ff004d')
  const [palName, setPalName] = useState('pico')
  const [custom, setCustom] = useState<string[]>([])
  const [fps, setFps] = useState(6)
  const [playing, setPlaying] = useState(false)
  const [scale, setScale] = useState(16)
  const [busy, setBusy] = useState(false)
  const [ver, setVer] = useState(0)

  const canvas = useRef<HTMLCanvasElement>(null)
  const undo = useRef<Frame[][]>([])
  const redo = useRef<Frame[][]>([])
  const drag = useRef<{ x: number; y: number; snap: Frame } | null>(null)
  const framesRef = useRef(frames)
  framesRef.current = frames

  const cell = Math.max(2, Math.min(24, Math.floor(512 / size)))
  const px = hexToPx(color)
  const bump = () => setVer((v) => v + 1)

  const render = useCallback(
    (frame: Frame) => {
      const c = canvas.current
      if (!c) return
      const ctx = c.getContext('2d')!
      const rgba = composite(frame, size, hidden)
      const img = new ImageData(rgba, size, size)
      const off = document.createElement('canvas')
      off.width = off.height = size
      off.getContext('2d')!.putImageData(img, 0, 0)
      ctx.imageSmoothingEnabled = false
      // checkerboard behind transparent pixels
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#d4d4d4' : '#f4f4f4'
        ctx.fillRect(x * cell, y * cell, cell, cell)
      }
      ctx.drawImage(off, 0, 0, size * cell, size * cell)
      if (cell >= 8) {
        ctx.strokeStyle = 'rgba(0,0,0,.12)'
        ctx.lineWidth = 1
        ctx.beginPath()
        for (let i = 0; i <= size; i++) {
          ctx.moveTo(i * cell + 0.5, 0); ctx.lineTo(i * cell + 0.5, size * cell)
          ctx.moveTo(0, i * cell + 0.5); ctx.lineTo(size * cell, i * cell + 0.5)
        }
        ctx.stroke()
      }
    },
    [size, cell, hidden],
  )
  useEffect(() => {
    if (!playing) render(frames[fi] ?? frames[0])
  }, [frames, fi, render, ver, playing])

  // animation preview
  useEffect(() => {
    if (!playing) return
    let i = 0
    const id = setInterval(() => {
      i = (i + 1) % framesRef.current.length
      render(framesRef.current[i])
    }, 1000 / fps)
    return () => clearInterval(id)
  }, [playing, fps, render])

  const pushUndo = () => {
    undo.current.push(framesRef.current.map(cloneFrame))
    if (undo.current.length > MAX_UNDO) undo.current.shift()
    redo.current = []
  }
  const restore = (snap: Frame[]) => {
    setFrames(snap)
    setFi((f) => Math.min(f, snap.length - 1))
    setHidden((h) => (snap[0].layers.length === h.length ? h : snap[0].layers.map(() => false)))
    setLi((l) => Math.min(l, snap[0].layers.length - 1))
  }
  const doUndo = () => {
    const s = undo.current.pop()
    if (!s) return
    redo.current.push(framesRef.current.map(cloneFrame))
    restore(s)
  }
  const doRedo = () => {
    const s = redo.current.pop()
    if (!s) return
    undo.current.push(framesRef.current.map(cloneFrame))
    restore(s)
  }

  const cellAt = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    const x = Math.floor(((e.clientX - r.left) / r.width) * size)
    const y = Math.floor(((e.clientY - r.top) / r.height) * size)
    return { x: Math.max(0, Math.min(size - 1, x)), y: Math.max(0, Math.min(size - 1, y)) }
  }
  const layer = () => framesRef.current[fi].layers[li]

  function paint(x: number, y: number, fromX?: number, fromY?: number) {
    const l = layer()
    const c = tool === 'eraser' ? 0 : px
    const pts = fromX === undefined ? [[x, y]] : linePoints(fromX, fromY!, x, y)
    for (const [a, b] of pts) setPx(l, size, a, b, c, mirror)
  }
  function down(e: React.PointerEvent) {
    if (playing || hidden[li]) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const { x, y } = cellAt(e)
    pushUndo()
    if (tool === 'fill') {
      floodFill(layer(), size, x, y, px)
      bump()
      return
    }
    drag.current = { x, y, snap: cloneFrame(framesRef.current[fi]) }
    if (tool === 'line') return
    paint(x, y)
    bump()
  }
  function move(e: React.PointerEvent) {
    const d = drag.current
    if (!d) return
    const { x, y } = cellAt(e)
    if (tool === 'line') {
      // redraw from the snapshot so the preview line follows the pointer
      framesRef.current[fi].layers[li].set(d.snap.layers[li])
      for (const [a, b] of linePoints(d.x, d.y, x, y)) setPx(layer(), size, a, b, px, mirror)
    } else {
      paint(x, y, d.x, d.y)
      d.x = x
      d.y = y
    }
    bump()
  }
  const up = () => {
    drag.current = null
    setFrames((f) => [...f]) // commit
  }

  const changeSize = (n: number) => {
    if (n === size) return
    if (!window.confirm(t('Ganti ukuran? Gambar dipotong atau diperluas dari pojok kiri atas.', 'Change size? The drawing is cropped or padded from the top-left corner.'))) return
    pushUndo()
    setFrames((fs) => fs.map((f) => ({ layers: f.layers.map((l) => resizeLayer(l, size, n)) })))
    setSize(n)
  }
  const addFrame = (copy: boolean) => {
    pushUndo()
    setFrames((fs) => {
      const nf = copy ? cloneFrame(fs[fi]) : blankFrame(size, fs[0].layers.length)
      return [...fs.slice(0, fi + 1), nf, ...fs.slice(fi + 1)]
    })
    setFi(fi + 1)
  }
  const delFrame = () => {
    if (frames.length < 2) return
    pushUndo()
    setFrames((fs) => fs.filter((_, i) => i !== fi))
    setFi(Math.max(0, fi - 1))
  }
  const addLayer = () => {
    if (frames[0].layers.length >= 4) return
    pushUndo()
    setFrames((fs) => fs.map((f) => ({ layers: [...f.layers, new Uint32Array(size * size)] })))
    setHidden((h) => [...h, false])
    setLi(frames[0].layers.length)
  }
  const delLayer = () => {
    if (frames[0].layers.length < 2) return
    pushUndo()
    setFrames((fs) => fs.map((f) => ({ layers: f.layers.filter((_, i) => i !== li) })))
    setHidden((h) => h.filter((_, i) => i !== li))
    setLi(Math.max(0, li - 1))
  }
  const clearLayer = () => {
    pushUndo()
    layer().fill(0)
    setFrames((f) => [...f])
  }

  async function pngOf(frame: Frame, s: number) {
    const rgba = composite(frame, size, hidden)
    const small = document.createElement('canvas')
    small.width = small.height = size
    small.getContext('2d')!.putImageData(new ImageData(rgba, size, size), 0, 0)
    const out = document.createElement('canvas')
    out.width = out.height = size * s
    const ctx = out.getContext('2d')!
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(small, 0, 0, size * s, size * s)
    return new Promise<Blob>((res, rej) => out.toBlob((b) => (b ? res(b) : rej(new Error('png'))), 'image/png'))
  }
  async function savePng() {
    setBusy(true)
    try {
      downloadBlob(await pngOf(frames[fi], scale), `pixel-art-${size}x${size}.png`)
    } finally { setBusy(false) }
  }
  async function saveGif() {
    setBusy(true)
    try {
      const { GIFEncoder, quantize, applyPalette } = await import('gifenc')
      const s = Math.max(1, Math.round(Math.min(scale, 512 / size)))
      const w = size * s
      const enc = GIFEncoder()
      for (const f of frames) {
        const rgba = composite(f, size, hidden)
        const big = new Uint8Array(w * w * 4)
        for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
          const si = (Math.floor(y / s) * size + Math.floor(x / s)) * 4
          big.set(rgba.subarray(si, si + 4), (y * w + x) * 4)
        }
        const palette = quantize(big, 256, { format: 'rgba4444', oneBitAlpha: true })
        const index = applyPalette(big, palette, 'rgba4444')
        const ti = palette.findIndex((p) => p.length === 4 && p[3] === 0)
        enc.writeFrame(index, w, w, { palette, delay: Math.max(20, Math.round(1000 / fps / 10) * 10), transparent: ti >= 0, transparentIndex: Math.max(ti, 0), dispose: 2 })
      }
      enc.finish()
      downloadBlob(new Blob([enc.bytes() as BlobPart], { type: 'image/gif' }), `pixel-art-${size}x${size}.gif`)
    } finally { setBusy(false) }
  }

  const palette = useMemo(() => [...PALETTES[palName], ...custom], [palName, custom])
  const tools: [Tool, React.ReactNode, string][] = [
    ['pen', <Pencil key="p" className="size-4" />, t('Pensil', 'Pencil')],
    ['eraser', <Eraser key="e" className="size-4" />, t('Penghapus', 'Eraser')],
    ['fill', <PaintBucket key="f" className="size-4" />, t('Ember', 'Bucket')],
    ['line', <Minus key="l" className="size-4 -rotate-45" />, t('Garis', 'Line')],
  ]
  const btn = 'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm disabled:opacity-40'

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Kanvas', 'Canvas')} value={size} onChange={changeSize} options={SIZES.map((s) => ({ value: s, label: `${s}×${s}` }))} />
        <Segmented label={t('Cermin', 'Mirror')} value={mirror} onChange={setMirror} options={[{ value: 'none', label: t('Mati', 'Off') }, { value: 'h', label: '↔' }, { value: 'v', label: '↕' }, { value: 'both', label: '✛' }]} />
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {tools.map(([k, icon, label]) => (
              <button key={k} type="button" aria-pressed={tool === k} onClick={() => setTool(k)} className={`${btn} ${tool === k ? 'bg-brand-fill text-brand-ink' : ''}`}>{icon}{label}</button>
            ))}
            <button type="button" className={btn} onClick={doUndo} aria-label={t('Batalkan', 'Undo')}><Undo2 className="size-4" /></button>
            <button type="button" className={btn} onClick={doRedo} aria-label={t('Ulangi', 'Redo')}><Redo2 className="size-4" /></button>
          </div>
          <div className="max-w-full overflow-auto rounded-xl border p-1">
            <canvas
              ref={canvas}
              width={size * cell}
              height={size * cell}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              className="touch-none"
              style={{ width: size * cell, height: size * cell, cursor: 'crosshair' }}
              aria-label={t('Kanvas pixel art', 'Pixel art canvas')}
            />
          </div>
        </div>

        <div className="min-w-56 flex-1 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <select value={palName} onChange={(e) => setPalName(e.target.value)} className="rounded-lg border bg-background px-2 py-1.5 text-sm" aria-label={t('Palet', 'Palette')}>
                <option value="pico">{t('Palet 16 warna', '16-colour palette')}</option>
                <option value="gameboy">Game Boy</option>
                <option value="pastel">Pastel</option>
              </select>
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label={t('Warna', 'Colour')} className="h-8 w-10 rounded border bg-background" />
              <button type="button" className={btn} onClick={() => setCustom((c) => (c.includes(color) ? c : [...c, color].slice(-16)))}>{t('Simpan warna', 'Save colour')}</button>
            </div>
            <div className="flex flex-wrap gap-1">
              {palette.map((p) => (
                <button key={p} type="button" aria-label={p} onClick={() => { setColor(p); if (tool === 'eraser') setTool('pen') }} className={`size-6 rounded border ${p === color ? 'ring-2 ring-brand-2' : ''}`} style={{ background: p }} />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">{t('Lapisan (bawah → atas)', 'Layers (bottom → top)')}</p>
            <div className="flex flex-wrap gap-1.5">
              {frames[0].layers.map((_, i) => (
                <span key={i} className={`inline-flex items-center rounded-lg border ${li === i ? 'bg-brand-fill text-brand-ink' : ''}`}>
                  <button type="button" className="px-2.5 py-1.5 text-sm" onClick={() => setLi(i)}>{i + 1}</button>
                  <button type="button" className="px-1.5 py-1.5" aria-label={t('Tampilkan/sembunyikan', 'Show/hide')} onClick={() => setHidden((h) => h.map((v, j) => (j === i ? !v : v)))}>
                    {hidden[i] ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                  </button>
                </span>
              ))}
              <button type="button" className={btn} onClick={addLayer} disabled={frames[0].layers.length >= 4} aria-label={t('Tambah lapisan', 'Add layer')}><Plus className="size-4" /></button>
              <button type="button" className={btn} onClick={delLayer} disabled={frames[0].layers.length < 2} aria-label={t('Hapus lapisan', 'Delete layer')}><Minus className="size-4" /></button>
              <button type="button" className={btn} onClick={clearLayer}><Trash2 className="size-4" />{t('Kosongkan', 'Clear')}</button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border p-3">
        <p className="text-xs font-medium text-muted-foreground">{t('Frame animasi', 'Animation frames')}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {frames.map((_, i) => (
            <button key={i} type="button" onClick={() => { setPlaying(false); setFi(i) }} aria-pressed={fi === i} className={`${btn} ${fi === i ? 'bg-brand-fill text-brand-ink' : ''}`}>{i + 1}</button>
          ))}
          <button type="button" className={btn} onClick={() => addFrame(false)}><Plus className="size-4" />{t('Kosong', 'Blank')}</button>
          <button type="button" className={btn} onClick={() => addFrame(true)}><Copy className="size-4" />{t('Salin', 'Copy')}</button>
          <button type="button" className={btn} onClick={delFrame} disabled={frames.length < 2}><Trash2 className="size-4" /></button>
          <button type="button" className={`${btn} ${playing ? 'bg-brand-fill text-brand-ink' : ''}`} onClick={() => setPlaying((p) => !p)} disabled={frames.length < 2}><Play className="size-4" />{playing ? t('Berhenti', 'Stop') : t('Putar', 'Play')}</button>
          <label className="flex items-center gap-1.5 text-sm">
            {fps} fps
            <input type="range" min={1} max={24} value={fps} onChange={(e) => setFps(Number(e.target.value))} aria-label="fps" />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Pembesaran ekspor', 'Export scale')} value={scale} onChange={setScale} options={[1, 4, 8, 16, 32].map((s) => ({ value: s, label: `${s}×` }))} />
        <button type="button" disabled={busy} onClick={savePng} className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-brand-ink disabled:opacity-50"><Download className="size-4" />PNG ({size * scale}×{size * scale})</button>
        <button type="button" disabled={busy || frames.length < 2} onClick={saveGif} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm disabled:opacity-50"><Download className="size-4" />GIF</button>
      </div>
      <p className="text-xs text-muted-foreground">{t('Diperbesar tanpa blur (tetangga terdekat). Gambar tidak disimpan otomatis: unduh sebelum menutup halaman.', 'Scaled up without blur (nearest neighbour). Drawings are not saved automatically: download before closing the page.')}</p>
    </div>
  )
}
