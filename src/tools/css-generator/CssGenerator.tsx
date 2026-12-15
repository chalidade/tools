import { useMemo, useState } from 'react'
import { Plus, Shuffle, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { IconButton } from '@/components/tool/IconButton'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { parseColor, type RGB } from '../color-picker/color'
import {
  blobRadius,
  glassCss,
  gradientCss,
  harmony,
  hex,
  randomBlob,
  ratio,
  shades,
  shadowCss,
  tw,
  type GradientKind,
  type Harmony,
  type Shadow,
  type Stop,
} from './css'

type Tab = 'gradient' | 'shadow' | 'radius' | 'glass' | 'palette'

const input = 'rounded-lg border bg-background px-2 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

function Slider({ label, value, min, max, step = 1, unit = '', onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (n: number) => void }) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="flex justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        <span className="font-mono">
          {value}
          {unit}
        </span>
      </span>
      <input type="range" className="w-full accent-[var(--brand-2)]" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  )
}

function Color({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return <input type="color" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="h-9 w-12 cursor-pointer rounded-lg border bg-background p-1" />
}

function Output({ css, tailwind }: { css: string; tailwind: string }) {
  const t = useT()
  return (
    <div className="space-y-3">
      {[
        { name: 'CSS', text: css },
        { name: 'Tailwind', text: tailwind },
      ].map((o) => (
        <div key={o.name} className="rounded-xl border bg-card">
          <div className="flex items-center justify-between border-b px-3 py-1.5">
            <span className="font-mono text-xs text-muted-foreground">{o.name}</span>
            <CopyButton text={o.text} label={t('Salin', 'Copy')} />
          </div>
          <pre className="overflow-x-auto p-3 font-mono text-xs break-all whitespace-pre-wrap">{o.text}</pre>
        </div>
      ))}
    </div>
  )
}

function GradientPanel() {
  const t = useT()
  const [kind, setKind] = useState<GradientKind>('linear')
  const [angle, setAngle] = useState(135)
  const [stops, setStops] = useState<Stop[]>([
    { color: '#a3e635', pos: 0 },
    { color: '#22d3ee', pos: 100 },
  ])
  const value = gradientCss(kind, angle, stops)
  const set = (i: number, patch: Partial<Stop>) => setStops(stops.map((s, j) => (j === i ? { ...s, ...patch } : s)))
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="h-48 rounded-2xl border" style={{ background: value }} />
        <Output css={`background: ${value};`} tailwind={`bg-${tw('image', value)}`.replace('bg-[image:', 'bg-[image:')} />
      </div>
      <div className="space-y-4">
        <Segmented
          label={t('Jenis', 'Type')}
          value={kind}
          onChange={setKind}
          options={[
            { value: 'linear', label: 'Linear' },
            { value: 'radial', label: 'Radial' },
            { value: 'conic', label: 'Conic' },
          ]}
        />
        {kind !== 'radial' && <Slider label={t('Sudut', 'Angle')} value={angle} min={0} max={360} unit="°" onChange={setAngle} />}
        <div className="space-y-2">
          {stops.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <Color label={t('Warna', 'Color')} value={s.color} onChange={(v) => set(i, { color: v })} />
              <input type="range" className="min-w-0 flex-1 accent-[var(--brand-2)]" aria-label={t('Posisi', 'Position')} min={0} max={100} value={s.pos} onChange={(e) => set(i, { pos: +e.target.value })} />
              <span className="w-10 text-right font-mono text-xs">{s.pos}%</span>
              <IconButton label={t('Hapus titik', 'Remove stop')} disabled={stops.length <= 2} onClick={() => setStops(stops.filter((_, j) => j !== i))}>
                <Trash2 />
              </IconButton>
            </div>
          ))}
        </div>
        <Button variant="outline" size="sm" disabled={stops.length >= 8} onClick={() => setStops([...stops, { color: '#f472b6', pos: 50 }])}>
          <Plus className="size-4" /> {t('Titik warna', 'Color stop')}
        </Button>
      </div>
    </div>
  )
}

function ShadowPanel() {
  const t = useT()
  const [list, setList] = useState<Shadow[]>([
    { x: 0, y: 4, blur: 6, spread: -1, color: '#000000', opacity: 0.1, inset: false },
    { x: 0, y: 12, blur: 24, spread: -4, color: '#000000', opacity: 0.15, inset: false },
  ])
  const [sel, setSel] = useState(0)
  const idx = Math.min(sel, list.length - 1)
  const cur = list[idx]
  const set = (patch: Partial<Shadow>) => setList(list.map((s, i) => (i === idx ? { ...s, ...patch } : s)))
  const value = shadowCss(list)
  const oneLine = value.replace(/,\n\s+/g, ', ')
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="grid h-48 place-items-center rounded-2xl border bg-muted/40">
          <div className="size-24 rounded-2xl border bg-background" style={{ boxShadow: value }} />
        </div>
        <Output css={`box-shadow: ${value};`} tailwind={`shadow-${tw('0', oneLine).replace('[0:', '[')}`} />
      </div>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {list.map((_, i) => (
            <Button key={i} size="sm" variant={i === idx ? 'default' : 'outline'} onClick={() => setSel(i)}>
              {t('Lapis', 'Layer')} {i + 1}
            </Button>
          ))}
          <Button
            size="sm"
            variant="ghost"
            aria-label={t('Tambah lapis', 'Add layer')}
            disabled={list.length >= 6}
            onClick={() => {
              setList([...list, { x: 0, y: 2, blur: 4, spread: 0, color: '#000000', opacity: 0.2, inset: false }])
              setSel(list.length)
            }}
          >
            <Plus className="size-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-label={t('Hapus lapis', 'Remove layer')}
            disabled={list.length <= 1}
            onClick={() => {
              setList(list.filter((_, i) => i !== idx))
              setSel(0)
            }}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
        <Slider label="X" value={cur.x} min={-50} max={50} unit="px" onChange={(x) => set({ x })} />
        <Slider label="Y" value={cur.y} min={-50} max={50} unit="px" onChange={(y) => set({ y })} />
        <Slider label="Blur" value={cur.blur} min={0} max={100} unit="px" onChange={(blur) => set({ blur })} />
        <Slider label="Spread" value={cur.spread} min={-50} max={50} unit="px" onChange={(spread) => set({ spread })} />
        <Slider label={t('Opasitas', 'Opacity')} value={cur.opacity} min={0} max={1} step={0.01} onChange={(opacity) => set({ opacity })} />
        <div className="flex items-center gap-3 text-sm">
          <Color label={t('Warna', 'Color')} value={cur.color} onChange={(color) => set({ color })} />
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={cur.inset} onChange={(e) => set({ inset: e.target.checked })} /> inset
          </label>
        </div>
      </div>
    </div>
  )
}

function RadiusPanel() {
  const t = useT()
  const [mode, setMode] = useState<'simple' | 'blob'>('simple')
  const [corners, setCorners] = useState([16, 16, 16, 16])
  const [seed, setSeed] = useState(7)
  const blob = useMemo(() => randomBlob(seed), [seed])
  const value = mode === 'simple' ? corners.map((c) => c + 'px').join(' ') : blobRadius(blob.h, blob.v)
  const names = [t('Kiri atas', 'Top left'), t('Kanan atas', 'Top right'), t('Kanan bawah', 'Bottom right'), t('Kiri bawah', 'Bottom left')]
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="grid h-48 place-items-center rounded-2xl border bg-muted/40">
          <div className="size-32 bg-gradient-brand" style={{ borderRadius: value }} />
        </div>
        <Output css={`border-radius: ${value};`} tailwind={`rounded-[${value.replace(/\s+/g, '_')}]`} />
      </div>
      <div className="space-y-4">
        <Segmented
          label={t('Bentuk', 'Shape')}
          value={mode}
          onChange={setMode}
          options={[
            { value: 'simple', label: t('Sudut', 'Corners') },
            { value: 'blob', label: 'Blob' },
          ]}
        />
        {mode === 'simple' ? (
          corners.map((c, i) => <Slider key={i} label={names[i]} value={c} min={0} max={100} unit="px" onChange={(n) => setCorners(corners.map((x, j) => (j === i ? n : x)))} />)
        ) : (
          <Button variant="outline" onClick={() => setSeed(seed + 1)}>
            <Shuffle className="size-4" /> {t('Acak bentuk', 'Shuffle shape')}
          </Button>
        )}
      </div>
    </div>
  )
}

function GlassPanel() {
  const t = useT()
  const [blur, setBlur] = useState(12)
  const [opacity, setOpacity] = useState(0.2)
  const [border, setBorder] = useState(0.3)
  const [color, setColor] = useState('#ffffff')
  const css = glassCss(blur, opacity, color, border)
  const rgb = parseColor(color) ?? { r: 255, g: 255, b: 255 }
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="relative grid h-48 place-items-center overflow-hidden rounded-2xl border" style={{ background: 'linear-gradient(135deg,#f472b6,#22d3ee 55%,#a3e635)' }}>
          <div className="absolute -top-6 left-8 size-24 rounded-full bg-yellow-300" />
          <div
            className="grid h-28 w-56 place-items-center text-sm font-medium text-white"
            style={{ background: `rgba(${rgb.r},${rgb.g},${rgb.b},${opacity})`, backdropFilter: `blur(${blur}px)`, WebkitBackdropFilter: `blur(${blur}px)`, border: `1px solid rgba(255,255,255,${border})`, borderRadius: 16 }}
          >
            Glass
          </div>
        </div>
        <Output css={css} tailwind={`bg-[${color}]/${Math.round(opacity * 100)} backdrop-blur-[${blur}px] border border-white/${Math.round(border * 100)} rounded-2xl`} />
      </div>
      <div className="space-y-4">
        <Slider label="Blur" value={blur} min={0} max={40} unit="px" onChange={setBlur} />
        <Slider label={t('Opasitas latar', 'Background opacity')} value={opacity} min={0} max={1} step={0.01} onChange={setOpacity} />
        <Slider label={t('Opasitas garis tepi', 'Border opacity')} value={border} min={0} max={1} step={0.01} onChange={setBorder} />
        <Color label={t('Warna', 'Color')} value={color} onChange={setColor} />
      </div>
    </div>
  )
}

const KINDS: [Harmony, string, string][] = [
  ['complementary', 'Komplementer', 'Complementary'],
  ['analogous', 'Analog', 'Analogous'],
  ['triadic', 'Triadik', 'Triadic'],
  ['split', 'Split-komplementer', 'Split-complementary'],
  ['tetradic', 'Tetradik', 'Tetradic'],
  ['mono', 'Monokrom', 'Monochrome'],
]

const WHITE: RGB = { r: 255, g: 255, b: 255 }
const BLACK: RGB = { r: 0, g: 0, b: 0 }

function Swatch({ c }: { c: RGB }) {
  const w = ratio(c, WHITE)
  const b = ratio(c, BLACK)
  const best = Math.max(w, b)
  return (
    <div className="grid min-h-20 min-w-0 flex-1 content-end p-1.5 text-[10px]" style={{ background: hex(c), color: w >= b ? '#fff' : '#000' }}>
      <span className="font-mono">{hex(c)}</span>
      <span>
        {best.toFixed(1)}:1 {best >= 4.5 ? 'AA' : best >= 3 ? 'AA large' : '—'}
      </span>
    </div>
  )
}

function PalettePanel() {
  const t = useT()
  const [base, setBase] = useState('#65a30d')
  const [kind, setKind] = useState<Harmony>('analogous')
  const rgb = parseColor(base) ?? { r: 101, g: 163, b: 13 }
  const colors = harmony(rgb, kind)
  const sc = shades(rgb)
  const vars = colors.map((c, i) => `  --color-${i + 1}: ${hex(c)};`).join('\n')
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">{t('Warna dasar', 'Base color')}</p>
          <div className="flex gap-2">
            <Color label={t('Warna dasar', 'Base color')} value={hex(rgb)} onChange={setBase} />
            <input className={`${input} w-28 font-mono`} value={base} onChange={(e) => setBase(e.target.value)} aria-label="HEX" />
          </div>
        </div>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Harmoni', 'Harmony')}
          <select className={`${input} block`} value={kind} onChange={(e) => setKind(e.target.value as Harmony)}>
            {KINDS.map(([v, id, en]) => (
              <option key={v} value={v}>
                {t(id, en)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex overflow-hidden rounded-2xl border">
        {colors.map((c, i) => (
          <Swatch key={i} c={c} />
        ))}
      </div>
      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground">{t('Shade (lebih gelap) dan tint (lebih terang)', 'Shades (darker) and tints (lighter)')}</p>
        <div className="flex overflow-hidden rounded-2xl border">
          {[...sc].reverse().map((s, i) => (
            <Swatch key={'s' + i} c={s.shade} />
          ))}
          <Swatch c={rgb} />
          {sc.map((s, i) => (
            <Swatch key={'t' + i} c={s.tint} />
          ))}
        </div>
      </div>
      <Output css={`:root {\n${vars}\n}`} tailwind={`colors: { ${colors.map((c, i) => `c${i + 1}: '${hex(c)}'`).join(', ')} }`} />
      <p className="text-xs text-muted-foreground">
        {t('Rasio kontras dihitung terhadap putih atau hitam, mana yang lebih baik. Untuk dua warna bebas, pakai Cek Kontras Warna.', 'Contrast is measured against white or black, whichever is better. For any two colors use the Color Contrast Checker.')}
      </p>
    </div>
  )
}

export default function CssGenerator() {
  const t = useT()
  const [tab, setTab] = useState<Tab>('gradient')
  return (
    <div className="space-y-5">
      <Segmented
        label={t('Generator', 'Generator')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'gradient', label: 'Gradient' },
          { value: 'shadow', label: 'Shadow' },
          { value: 'radius', label: 'Radius' },
          { value: 'glass', label: 'Glass' },
          { value: 'palette', label: t('Palet', 'Palette') },
        ]}
      />
      {tab === 'gradient' && <GradientPanel />}
      {tab === 'shadow' && <ShadowPanel />}
      {tab === 'radius' && <RadiusPanel />}
      {tab === 'glass' && <GlassPanel />}
      {tab === 'palette' && <PalettePanel />}
    </div>
  )
}
