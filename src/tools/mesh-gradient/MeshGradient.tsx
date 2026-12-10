import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, Minus, Plus, Shuffle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { Segmented } from '@/components/tool/Segmented'
import { canvasBlob, newCanvas } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { drawMesh, meshCss, patternCss, patternSvg, randomColors, randomPoints, type MeshPoint, type PatternId, type PatternOpts } from './mesh'

const SIZES = {
  phone: [1290, 2796],
  desktop: [2560, 1440],
  square: [2048, 2048],
  story: [1080, 1920],
} as const
type SizeId = keyof typeof SIZES | 'custom'

const PATTERNS: { value: PatternId; label: [string, string] }[] = [
  { value: 'dots', label: ['Titik', 'Dots'] },
  { value: 'lines', label: ['Garis miring', 'Stripes'] },
  { value: 'grid', label: ['Kotak', 'Grid'] },
  { value: 'checker', label: ['Catur', 'Checker'] },
  { value: 'waves', label: ['Gelombang', 'Waves'] },
  { value: 'zigzag', label: ['Zigzag', 'Zigzag'] },
  { value: 'triangles', label: ['Segitiga', 'Triangles'] },
]

const svgToCanvas = async (svg: string, W: number, H: number) => {
  const img = new Image()
  img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    await img.decode()
    const c = newCanvas(W, H)
    c.getContext('2d')!.drawImage(img, 0, 0, W, H)
    return c
  } finally {
    URL.revokeObjectURL(img.src)
  }
}

export default function MeshGradient() {
  const t = useT()
  const [mode, setMode] = useState<'mesh' | 'pattern'>('mesh')
  const [sizeId, setSizeId] = useState<SizeId>('phone')
  const [custom, setCustom] = useState({ w: 1920, h: 1080 })
  const [points, setPoints] = useState<MeshPoint[]>(() => randomPoints(4))
  const [grain, setGrain] = useState(20)
  const [sharp, setSharp] = useState(3)
  const [pat, setPat] = useState<PatternOpts>({ kind: 'dots', fg: '#c8f560', bg: '#111111', size: 32, weight: 3 })
  const [selected, setSelected] = useState(0)
  const [saving, setSaving] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const drag = useRef<number | null>(null)

  const [W, H] = sizeId === 'custom' ? [custom.w, custom.h] : SIZES[sizeId]
  const previewScale = 480 / Math.max(W, H)
  const pw = Math.round(W * previewScale)
  const ph = Math.round(H * previewScale)

  useEffect(() => {
    if (mode !== 'mesh' || !canvasRef.current) return
    const c = canvasRef.current
    c.width = pw
    c.height = ph
    drawMesh(c.getContext('2d')!, pw, ph, { points, grain: grain * 0.6, sharpness: sharp })
  }, [mode, points, grain, sharp, pw, ph])

  // Tile size is in px of a 1080 px-wide picture, so a pattern looks the same at every export size.
  const kOut = Math.max(W, H) / 1080
  const scaled = (k: number): PatternOpts => ({ ...pat, size: pat.size * k, weight: pat.weight * k })
  const patSvgPreview = useMemo(() => {
    const s = kOut * previewScale
    return patternSvg({ ...pat, size: pat.size * s, weight: pat.weight * s }, pw, ph)
  }, [pat, pw, ph, previewScale, kOut])

  function movePoint(e: React.PointerEvent) {
    if (drag.current === null || !boxRef.current) return
    const r = boxRef.current.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    setPoints((ps) => ps.map((p, i) => (i === drag.current ? { ...p, x, y } : p)))
  }

  function shuffle() {
    if (mode === 'mesh') setPoints(randomPoints(points.length))
    else {
      const [fg, bg] = randomColors(2)
      setPat((p) => ({ ...p, kind: PATTERNS[Math.floor(Math.random() * PATTERNS.length)].value, fg, bg }))
    }
  }

  function addPoint() {
    if (points.length >= 8) return
    setPoints((ps) => [...ps, { x: Math.random(), y: Math.random(), color: randomColors(1)[0] }])
    setSelected(points.length)
  }
  function removePoint() {
    if (points.length <= 2) return
    setPoints((ps) => ps.filter((_, i) => i !== selected))
    setSelected(0)
  }

  async function savePng() {
    setSaving(true)
    try {
      let c: HTMLCanvasElement
      if (mode === 'mesh') {
        c = newCanvas(W, H)
        drawMesh(c.getContext('2d')!, W, H, { points, grain: grain * 0.6, sharpness: sharp })
      } else {
        c = await svgToCanvas(patternSvg(scaled(kOut), W, H), W, H)
      }
      downloadBlob(await canvasBlob(c, 'image/png'), `${mode === 'mesh' ? 'mesh-gradient' : 'pola'}-${W}x${H}.png`)
    } finally {
      setSaving(false)
    }
  }

  function saveSvg() {
    downloadBlob(new Blob([patternSvg(scaled(kOut), W, H)], { type: 'image/svg+xml' }), `pola-${pat.kind}.svg`)
  }

  const css = mode === 'mesh' ? meshCss(points) : patternCss(pat)
  const sel = points[selected] ?? points[0]

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <div className="flex justify-center rounded-2xl border bg-muted/40 p-3">
          <div
            ref={boxRef}
            className="relative touch-none overflow-hidden rounded-lg shadow"
            style={{ width: pw, maxWidth: '100%', aspectRatio: `${pw} / ${ph}` }}
            onPointerMove={movePoint}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          >
            {mode === 'mesh' ? (
              <>
                <canvas ref={canvasRef} className="size-full" aria-label={t('Pratinjau mesh gradient', 'Mesh gradient preview')} />
                {points.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={t(`Titik warna ${i + 1}`, `Color point ${i + 1}`)}
                    onPointerDown={(e) => {
                      e.currentTarget.parentElement?.setPointerCapture(e.pointerId)
                      drag.current = i
                      setSelected(i)
                    }}
                    className={`absolute size-6 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 shadow ${i === selected ? 'border-white ring-2 ring-black/40' : 'border-white/70'}`}
                    style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, background: p.color }}
                  />
                ))}
              </>
            ) : (
              <img alt={t('Pratinjau pola', 'Pattern preview')} className="size-full" src={`data:image/svg+xml,${encodeURIComponent(patSvgPreview)}`} />
            )}
          </div>
        </div>
        <div className="space-y-2 rounded-2xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">CSS</p>
            <CopyButton text={css} variant="outline" label={t('Salin CSS', 'Copy CSS')} />
          </div>
          <pre className="max-h-48 overflow-auto rounded-lg bg-muted/60 p-3 font-mono text-xs whitespace-pre-wrap">{css}</pre>
          {mode === 'mesh' && (
            <p className="text-xs text-muted-foreground">
              {t('CSS-nya pendekatan dengan radial-gradient; PNG adalah hasil yang persis.', 'The CSS is an approximation with radial gradients; the PNG is the exact result.')}
            </p>
          )}
        </div>
      </div>

      <div className="h-fit space-y-4 rounded-2xl border bg-card p-4">
        <Segmented
          label={t('Jenis', 'Type')}
          value={mode}
          options={[
            { value: 'mesh', label: 'Mesh gradient' },
            { value: 'pattern', label: t('Pola', 'Pattern') },
          ]}
          onChange={setMode}
        />
        <Button variant="outline" className="w-full" onClick={shuffle}>
          <Shuffle />
          {t('Acak', 'Randomize')}
        </Button>

        {mode === 'mesh' ? (
          <>
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">{t('Titik warna (geser di pratinjau)', 'Color points (drag in the preview)')}</p>
              <div className="flex flex-wrap items-center gap-2">
                {points.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelected(i)}
                    aria-label={t(`Pilih titik ${i + 1}`, `Select point ${i + 1}`)}
                    className={`size-7 rounded-md border ${i === selected ? 'ring-2 ring-brand-2' : ''}`}
                    style={{ background: p.color }}
                  />
                ))}
                <Button size="icon" variant="outline" aria-label={t('Tambah titik', 'Add point')} onClick={addPoint} disabled={points.length >= 8}>
                  <Plus />
                </Button>
                <Button size="icon" variant="outline" aria-label={t('Hapus titik terpilih', 'Remove selected point')} onClick={removePoint} disabled={points.length <= 2}>
                  <Minus />
                </Button>
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                {t('Warna titik terpilih', 'Selected point color')}
                <input
                  type="color"
                  value={sel.color}
                  onChange={(e) => setPoints((ps) => ps.map((p, i) => (i === selected ? { ...p, color: e.target.value } : p)))}
                  className="h-8 w-12 rounded border bg-transparent"
                />
              </label>
            </div>
            <label className="block space-y-1 text-xs font-medium text-muted-foreground">
              {t('Ketegasan batas warna', 'Edge sharpness')}: {sharp.toFixed(1)}
              <input type="range" min={1.5} max={6} step={0.1} value={sharp} onChange={(e) => setSharp(+e.target.value)} className="w-full" />
            </label>
            <label className="block space-y-1 text-xs font-medium text-muted-foreground">
              {t('Grain / noise', 'Grain / noise')}: {grain}
              <input type="range" min={0} max={100} value={grain} onChange={(e) => setGrain(+e.target.value)} className="w-full" />
            </label>
          </>
        ) : (
          <>
            <label className="block space-y-1 text-xs font-medium text-muted-foreground">
              {t('Pola', 'Pattern')}
              <select
                value={pat.kind}
                onChange={(e) => setPat({ ...pat, kind: e.target.value as PatternId })}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm text-foreground"
              >
                {PATTERNS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {t(...p.label)}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                {t('Motif', 'Ink')}
                <input type="color" value={pat.fg} onChange={(e) => setPat({ ...pat, fg: e.target.value })} className="h-8 w-12 rounded border bg-transparent" />
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                {t('Latar', 'Background')}
                <input type="color" value={pat.bg} onChange={(e) => setPat({ ...pat, bg: e.target.value })} className="h-8 w-12 rounded border bg-transparent" />
              </label>
            </div>
            <label className="block space-y-1 text-xs font-medium text-muted-foreground">
              {t('Ukuran motif', 'Tile size')}: {pat.size}px
              <input type="range" min={8} max={120} value={pat.size} onChange={(e) => setPat({ ...pat, size: +e.target.value })} className="w-full" />
            </label>
            <label className="block space-y-1 text-xs font-medium text-muted-foreground">
              {t('Tebal', 'Weight')}: {pat.weight}px
              <input type="range" min={1} max={20} value={pat.weight} onChange={(e) => setPat({ ...pat, weight: +e.target.value })} className="w-full" />
            </label>
          </>
        )}

        <Segmented
          label={t('Ukuran', 'Size')}
          value={sizeId}
          options={[
            { value: 'phone', label: t('Wallpaper HP', 'Phone') },
            { value: 'desktop', label: 'Desktop' },
            { value: 'story', label: 'Story' },
            { value: 'square', label: '1:1' },
            { value: 'custom', label: t('Bebas', 'Custom') },
          ]}
          onChange={setSizeId}
        />
        {sizeId === 'custom' && (
          <div className="flex items-center gap-2 text-sm">
            {(['w', 'h'] as const).map((k) => (
              <input
                key={k}
                type="number"
                min={64}
                max={8192}
                value={custom[k]}
                aria-label={k === 'w' ? t('Lebar', 'Width') : t('Tinggi', 'Height')}
                onChange={(e) => setCustom({ ...custom, [k]: Math.min(8192, Math.max(64, +e.target.value || 64)) })}
                className="w-24 rounded-lg border bg-background px-2 py-1.5 font-mono"
              />
            ))}
            <span className="text-xs text-muted-foreground">px</span>
          </div>
        )}
        <p className="font-mono text-xs text-muted-foreground">
          {W} × {H}
        </p>
        <Button className="w-full" disabled={saving} onClick={() => void savePng()}>
          <Download />
          {saving ? t('Menyimpan…', 'Saving…') : t('Unduh PNG', 'Download PNG')}
        </Button>
        {mode === 'pattern' && (
          <Button variant="outline" className="w-full" onClick={saveSvg}>
            <Download />
            {t('Unduh SVG', 'Download SVG')}
          </Button>
        )}
      </div>
    </div>
  )
}
