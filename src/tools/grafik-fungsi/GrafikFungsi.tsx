import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, Minus, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { fmt, inputCls } from '@/components/tool/Form'
import { IconButton } from '@/components/tool/IconButton'
import { downloadBlob } from '@/lib/download'
import { canvasBlob } from '@/lib/image'
import { useT } from '@/lib/i18n'
import { compile, extrema, niceStep, zeros } from './fn'

const COLORS = ['#3b82f6', '#ef4444', '#16a34a', '#a855f7', '#f59e0b']
interface View {
  cx: number
  cy: number
  /** Units across the width. */
  span: number
}
const HOME: View = { cx: 0, cy: 0, span: 20 }

interface Point {
  x: number
  y: number
  kind: [string, string]
  color: string
}

export default function GrafikFungsi() {
  const t = useT()
  const [exprs, setExprs] = useState(['x^2 - 4', '2x + 1'])
  const [view, setView] = useState<View>(HOME)
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number; y: number; v: View } | null>(null)
  const [size, setSize] = useState({ w: 800, h: 520 })

  const fns = useMemo(
    () =>
      exprs.map((s) => {
        if (!s.trim()) return { f: null, err: '' }
        try {
          return { f: compile(s), err: '' }
        } catch (e) {
          return { f: null, err: (e as Error).message }
        }
      }),
    [exprs],
  )

  const x0 = view.cx - view.span / 2
  const x1 = view.cx + view.span / 2
  const points = useMemo(() => {
    const out: Point[] = []
    fns.forEach(({ f }, i) => {
      if (!f) return
      const c = COLORS[i % COLORS.length]
      for (const x of zeros(f, x0, x1)) out.push({ x, y: 0, kind: ['Titik potong sumbu X (akar)', 'x-intercept (root)'], color: c })
      const y0 = f(0)
      if (Number.isFinite(y0) && x0 <= 0 && x1 >= 0) out.push({ x: 0, y: y0, kind: ['Titik potong sumbu Y', 'y-intercept'], color: c })
      for (const e of extrema(f, x0, x1)) out.push({ x: e.x, y: e.y, kind: e.max ? ['Maksimum lokal', 'Local maximum'] : ['Minimum lokal', 'Local minimum'], color: c })
      fns.forEach(({ f: g }, j) => {
        if (!g || j <= i) return
        for (const x of zeros((v) => f(v) - g(v), x0, x1)) out.push({ x, y: f(x), kind: [`Perpotongan f${i + 1} & f${j + 1}`, `Intersection f${i + 1} & f${j + 1}`], color: '#888' })
      })
    })
    return out
  }, [fns, x0, x1])

  useEffect(() => {
    const el = canvas.current?.parentElement
    if (!el) return
    const fit = () => setSize({ w: el.clientWidth, h: Math.round(Math.min(560, Math.max(320, el.clientWidth * 0.62))) })
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const dpr = window.devicePixelRatio || 1
    c.width = size.w * dpr
    c.height = size.h * dpr
    const ctx = c.getContext('2d')!
    ctx.scale(dpr, dpr)
    draw(ctx, size.w, size.h, view, fns.map((f) => f.f), points)
  }, [size, view, fns, points])

  const zoom = (k: number) => setView((v) => ({ ...v, span: Math.min(1e6, Math.max(1e-4, v.span * k)) }))

  const onWheel = (e: React.WheelEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    const k = e.deltaY > 0 ? 1.15 : 1 / 1.15
    const ppu = size.w / view.span
    const mx = view.cx + (e.clientX - r.left - size.w / 2) / ppu
    const my = view.cy - (e.clientY - r.top - size.h / 2) / ppu
    setView({ span: view.span * k, cx: mx - (mx - view.cx) * k, cy: my - (my - view.cy) * k })
  }

  const save = async () => {
    const c = document.createElement('canvas')
    c.width = 1600
    c.height = 1040
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, c.width, c.height)
    draw(ctx, c.width, c.height, { ...view }, fns.map((f) => f.f), points, true)
    ctx.font = '600 22px system-ui, sans-serif'
    exprs.forEach((s, i) => {
      if (!fns[i].f) return
      ctx.fillStyle = COLORS[i % COLORS.length]
      ctx.fillText(`f${i + 1}(x) = ${s}`, 24, 40 + i * 30)
    })
    downloadBlob(await canvasBlob(c, 'image/png'), `${t('grafik-fungsi', 'function-graph')}.png`)
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {exprs.map((s, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="shrink-0 whitespace-nowrap font-mono text-sm font-semibold" style={{ color: COLORS[i % COLORS.length] }}>
              f{i + 1}(x) =
            </span>
            <input className={`${inputCls} font-mono`} value={s} onChange={(e) => setExprs(exprs.map((x, j) => (j === i ? e.target.value : x)))} placeholder="x^2 - 2x + 1" spellCheck={false} />
            {exprs.length > 1 && <IconButton label={t('Hapus', 'Remove')} onClick={() => setExprs(exprs.filter((_, j) => j !== i))}><Trash2 className="size-4" /></IconButton>}
          </div>
        ))}
        {fns.some((f) => f.err) && <p className="text-xs text-red-500">{t('Ada rumus yang belum benar: periksa tanda dan kurung.', 'A formula is not valid yet: check operators and brackets.')}</p>}
        <div className="flex flex-wrap items-center gap-2">
          {exprs.length < 5 && (
            <button type="button" onClick={() => setExprs([...exprs, ''])} className="inline-flex items-center gap-1 text-sm text-brand-2">
              <Plus className="size-4" /> {t('Tambah fungsi', 'Add function')}
            </button>
          )}
          <div className="ml-auto flex gap-1">
            <IconButton label={t('Perbesar', 'Zoom in')} onClick={() => zoom(1 / 1.5)}><Plus className="size-4" /></IconButton>
            <IconButton label={t('Perkecil', 'Zoom out')} onClick={() => zoom(1.5)}><Minus className="size-4" /></IconButton>
            <IconButton label={t('Tampilan awal', 'Reset view')} onClick={() => setView(HOME)}><RotateCcw className="size-4" /></IconButton>
            <button type="button" onClick={save} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink">
              <Download className="size-4" /> PNG
            </button>
          </div>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border">
        <canvas
          ref={canvas}
          style={{ width: '100%', height: size.h, touchAction: 'none' }}
          className="block cursor-grab bg-white active:cursor-grabbing"
          onWheel={onWheel}
          onPointerDown={(e) => {
            ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
            drag.current = { x: e.clientX, y: e.clientY, v: view }
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d) return
            const ppu = size.w / d.v.span
            setView({ ...d.v, cx: d.v.cx - (e.clientX - d.x) / ppu, cy: d.v.cy + (e.clientY - d.y) / ppu })
          }}
          onPointerUp={() => (drag.current = null)}
        />
      </div>
      {points.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm tabular-nums">
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th className="py-1 text-left font-medium">{t('Titik penting (di area yang tampak)', 'Key points (in view)')}</th>
                <th className="text-right font-medium">x</th>
                <th className="text-right font-medium">y</th>
              </tr>
            </thead>
            <tbody>
              {points.slice(0, 40).map((p, i) => (
                <tr key={i} className="border-t">
                  <td className="py-1"><span className="mr-2 inline-block size-2.5 rounded-full" style={{ background: p.color }} />{t(...p.kind)}</td>
                  <td className="text-right">{fmt(p.x, 4)}</td>
                  <td className="text-right">{fmt(p.y, 4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        {t('Tulis seperti di buku: 2x^2 − 3x + 1, sin x, √(x+1), 1/x, e^x, ln x, |x| sebagai abs(x). Seret untuk menggeser, roda mouse untuk zoom.', 'Write it as in a textbook: 2x^2 − 3x + 1, sin x, √(x+1), 1/x, e^x, ln x, |x| as abs(x). Drag to pan, scroll to zoom.')}
      </p>
    </div>
  )
}

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, v: View, fns: (((x: number) => number) | null)[], points: Point[], print = false) {
  const ppu = w / v.span
  const X = (x: number) => w / 2 + (x - v.cx) * ppu
  const Y = (y: number) => h / 2 - (y - v.cy) * ppu
  const xmin = v.cx - v.span / 2
  const xmax = v.cx + v.span / 2
  const ymin = v.cy - h / ppu / 2
  const ymax = v.cy + h / ppu / 2
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, w, h)
  const step = niceStep(v.span, w / 70)
  const s = print ? 2 : 1
  ctx.lineWidth = 1
  ctx.font = `${11 * s}px system-ui, sans-serif`
  for (let gx = Math.ceil(xmin / step) * step; gx <= xmax; gx += step) {
    ctx.strokeStyle = '#eee'
    ctx.beginPath()
    ctx.moveTo(X(gx), 0)
    ctx.lineTo(X(gx), h)
    ctx.stroke()
    if (Math.abs(gx) > step / 2) {
      ctx.fillStyle = '#888'
      ctx.fillText(fmt(+gx.toPrecision(10), 6), X(gx) + 3, Math.min(h - 4, Math.max(12 * s, Y(0) + 13 * s)))
    }
  }
  for (let gy = Math.ceil(ymin / step) * step; gy <= ymax; gy += step) {
    ctx.strokeStyle = '#eee'
    ctx.beginPath()
    ctx.moveTo(0, Y(gy))
    ctx.lineTo(w, Y(gy))
    ctx.stroke()
    if (Math.abs(gy) > step / 2) {
      ctx.fillStyle = '#888'
      ctx.fillText(fmt(+gy.toPrecision(10), 6), Math.min(w - 40 * s, Math.max(3, X(0) + 4)), Y(gy) - 3)
    }
  }
  ctx.strokeStyle = '#444'
  ctx.lineWidth = 1.5 * s
  ctx.beginPath()
  ctx.moveTo(0, Y(0))
  ctx.lineTo(w, Y(0))
  ctx.moveTo(X(0), 0)
  ctx.lineTo(X(0), h)
  ctx.stroke()
  fns.forEach((f, i) => {
    if (!f) return
    ctx.strokeStyle = COLORS[i % COLORS.length]
    ctx.lineWidth = 2.5 * s
    ctx.beginPath()
    let pen = false
    let prev = NaN
    for (let px = 0; px <= w; px += 1) {
      const x = xmin + px / ppu
      const y = f(x)
      const py = Y(y)
      const jump = Number.isFinite(prev) && Math.abs(py - prev) > h * 2
      if (!Number.isFinite(y) || jump) {
        pen = false
        prev = NaN
        if (!Number.isFinite(y)) continue
      }
      const cy = Math.max(-h, Math.min(2 * h, py))
      if (pen) ctx.lineTo(px, cy)
      else ctx.moveTo(px, cy)
      pen = true
      prev = py
    }
    ctx.stroke()
  })
  for (const p of points) {
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(X(p.x), Y(p.y), 4 * s, 0, Math.PI * 2)
    ctx.fill()
  }
}
