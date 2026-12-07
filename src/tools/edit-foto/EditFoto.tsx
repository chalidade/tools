import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, FlipHorizontal2, FlipVertical2, Loader2, Plus, RotateCcw, RotateCw, Save, Trash2, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { downloadBlob } from '@/lib/download'
import { tr, useT } from '@/lib/i18n'
import { canvasBlob, decodeImage, newCanvas } from '@/lib/image'
import { cn } from '@/lib/utils'
import { applySettings, NEUTRAL, parseCube, scaleSettings, type Lut, type NumericKey, type Settings } from './adjust'
import { PRESETS, presetSettings } from './presets'

interface Photo {
  id: number
  file: File
  name: string
  /** Small copy for the live preview. */
  preview: HTMLCanvasElement
  fullW: number
}
interface Transform {
  turns: number
  flipH: boolean
  flipV: boolean
}
interface SavedPreset {
  id: string
  name: string
  s: Settings
}

const ACCEPT = 'image/*,.heic,.heif'
const PREVIEW_SIDE = 1000
const EXPORT_SIDE = 4096
const STORE = 'tools.edit-foto.presets'
let nextId = 0

const SLIDERS: { key: NumericKey; label: readonly [string, string]; min: number }[] = [
  { key: 'exposure', label: ['Eksposur', 'Exposure'], min: -100 },
  { key: 'brightness', label: ['Kecerahan', 'Brightness'], min: -100 },
  { key: 'contrast', label: ['Kontras', 'Contrast'], min: -100 },
  { key: 'highlights', label: ['Highlight', 'Highlights'], min: -100 },
  { key: 'shadows', label: ['Bayangan', 'Shadows'], min: -100 },
  { key: 'saturation', label: ['Saturasi', 'Saturation'], min: -100 },
  { key: 'vibrance', label: ['Vibrance', 'Vibrance'], min: -100 },
  { key: 'warmth', label: ['Kehangatan', 'Warmth'], min: -100 },
  { key: 'tint', label: ['Tint', 'Tint'], min: -100 },
  { key: 'fade', label: ['Pudar (matte)', 'Fade (matte)'], min: 0 },
  { key: 'sharpness', label: ['Ketajaman', 'Sharpness'], min: 0 },
  { key: 'grain', label: ['Grain', 'Grain'], min: 0 },
  { key: 'vignette', label: ['Vinyet', 'Vignette'], min: -100 },
]

function loadSaved(): SavedPreset[] {
  try {
    const v = JSON.parse(localStorage.getItem(STORE) ?? '[]')
    return Array.isArray(v) ? v.filter((p) => p && typeof p.name === 'string' && p.s && typeof p.s === 'object') : []
  } catch {
    return []
  }
}

/** Preset (scaled by strength) plus the person's own slider changes. */
function combine(preset: Settings, strength: number, own: Settings): Settings {
  const base = scaleSettings(preset, strength)
  const out = { ...base }
  for (const { key } of SLIDERS) out[key] = Math.max(-100, Math.min(100, base[key] + own[key]))
  out.mono = base.mono || own.mono
  return out
}

/** Draws `src` turned and flipped into a new canvas at most `max` px long. */
function transformed(src: CanvasImageSource, w: number, h: number, t: Transform, max: number) {
  const k = Math.min(1, max / Math.max(w, h))
  const sw = Math.round(w * k)
  const sh = Math.round(h * k)
  const side = t.turns % 2 === 1
  const c = newCanvas(side ? sh : sw, side ? sw : sh)
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingQuality = 'high'
  ctx.translate(c.width / 2, c.height / 2)
  ctx.rotate((t.turns * Math.PI) / 2)
  ctx.scale(t.flipH ? -1 : 1, t.flipV ? -1 : 1)
  ctx.drawImage(src, -sw / 2, -sh / 2, sw, sh)
  return c
}

async function loadPhoto(file: File): Promise<Photo> {
  const img = await decodeImage(file)
  try {
    const preview = transformed(img.source, img.width, img.height, { turns: 0, flipH: false, flipV: false }, PREVIEW_SIDE)
    return { id: nextId++, file, name: file.name.replace(/\.[^.]+$/, ''), preview, fullW: img.width }
  } finally {
    img.close()
  }
}

export default function EditFoto() {
  const t = useT()
  const [photos, setPhotos] = useState<Photo[]>([])
  const [activeId, setActiveId] = useState(-1)
  const [presetId, setPresetId] = useState('none')
  const [strength, setStrength] = useState(100)
  const [own, setOwn] = useState<Settings>(NEUTRAL)
  const [tf, setTf] = useState<Transform>({ turns: 0, flipH: false, flipV: false })
  const [lut, setLut] = useState<{ name: string; lut: Lut } | null>(null)
  const [saved, setSaved] = useState<SavedPreset[]>(loadSaved)
  const [compare, setCompare] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const addRef = useRef<HTMLInputElement>(null)
  const lutRef = useRef<HTMLInputElement>(null)
  const importRef = useRef<HTMLInputElement>(null)

  const photo = photos.find((p) => p.id === activeId) ?? photos[0]
  const presetBase = useMemo(() => {
    const builtIn = PRESETS.find((p) => p.id === presetId)
    if (builtIn) return presetSettings(builtIn.s)
    const mine = saved.find((p) => p.id === presetId)
    return mine ? presetSettings(mine.s) : NEUTRAL
  }, [presetId, saved])
  const final = useMemo(() => combine(presetBase, strength / 100, own), [presetBase, strength, own])

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(saved))
    } catch {
      /* storage blocked */
    }
  }, [saved])

  // Live preview.
  useEffect(() => {
    const el = canvasRef.current
    if (!el || !photo) return
    const timer = setTimeout(() => {
      const c = transformed(photo.preview, photo.preview.width, photo.preview.height, tf, PREVIEW_SIDE)
      if (!compare) {
        const ctx = c.getContext('2d', { willReadFrequently: true })!
        const d = ctx.getImageData(0, 0, c.width, c.height)
        applySettings(d, final, lut?.lut ?? null, strength / 100, photo.preview.width / photo.fullW)
        ctx.putImageData(d, 0, 0)
      }
      el.width = c.width
      el.height = c.height
      el.getContext('2d')!.drawImage(c, 0, 0)
    }, 40)
    return () => clearTimeout(timer)
  }, [photo, tf, final, lut, strength, compare])

  async function add(files: File[]) {
    setError('')
    const added: Photo[] = []
    for (const f of files.filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name))) {
      try {
        added.push(await loadPhoto(f))
      } catch {
        setError(tr(`“${f.name}” tidak bisa dibaca.`, `“${f.name}” could not be read.`))
      }
    }
    if (added.length) {
      setPhotos((prev) => [...prev, ...added])
      if (!photos.length) setActiveId(added[0].id)
    }
  }

  async function render(p: Photo) {
    const img = await decodeImage(p.file)
    try {
      const c = transformed(img.source, img.width, img.height, tf, EXPORT_SIDE)
      const ctx = c.getContext('2d', { willReadFrequently: true })!
      const d = ctx.getImageData(0, 0, c.width, c.height)
      applySettings(d, final, lut?.lut ?? null, strength / 100, Math.min(1, EXPORT_SIDE / Math.max(img.width, img.height)))
      ctx.putImageData(d, 0, 0)
      return canvasBlob(c, 'image/jpeg', 0.92)
    } finally {
      img.close()
    }
  }

  async function download(all: boolean) {
    setBusy(true)
    setError('')
    try {
      const list = all ? photos : photo ? [photo] : []
      if (list.length === 1) return downloadBlob(await render(list[0]), `${list[0].name}-edit.jpg`)
      const { default: JSZip } = await import('jszip')
      const zip = new JSZip()
      const used = new Set<string>()
      for (const p of list) {
        let name = `${p.name}-edit.jpg`
        for (let n = 2; used.has(name); n++) name = `${p.name}-edit-${n}.jpg`
        used.add(name)
        zip.file(name, await render(p), { compression: 'STORE' })
      }
      downloadBlob(await zip.generateAsync({ type: 'blob' }), tr('foto-edit.zip', 'edited-photos.zip'))
    } catch {
      setError(t('Foto gagal disimpan. Coba foto yang lebih kecil.', 'The photo could not be saved. Try a smaller one.'))
    } finally {
      setBusy(false)
    }
  }

  async function openLut(file: File | undefined) {
    if (!file) return
    try {
      setLut({ name: file.name, lut: parseCube(await file.text()) })
      setError('')
    } catch {
      setError(t('File .cube ini tidak bisa dipakai (hanya LUT 3D).', 'This .cube file cannot be used (3D LUTs only).'))
    }
  }

  function saveMine() {
    const name = window.prompt(t('Nama preset', 'Preset name'), t('Presetku', 'My preset'))?.trim()
    if (!name) return
    const id = 'mine-' + Date.now().toString(36)
    setSaved((prev) => [...prev, { id, name, s: final }])
    setPresetId(id)
    setStrength(100)
    setOwn(NEUTRAL)
  }

  async function importPresets(file: File | undefined) {
    if (!file) return
    try {
      const list = JSON.parse(await file.text())
      const ok: SavedPreset[] = (Array.isArray(list) ? list : [list])
        .filter((p) => p && typeof p.name === 'string' && p.s && typeof p.s === 'object')
        .map((p) => ({ id: 'mine-' + Math.random().toString(36).slice(2, 9), name: p.name.slice(0, 40), s: { ...NEUTRAL, ...p.s } }))
      if (!ok.length) throw new Error('empty')
      setSaved((prev) => [...prev, ...ok])
    } catch {
      setError(t('File preset tidak dikenali.', 'Preset file not recognised.'))
    }
  }

  if (!photos.length)
    return (
      <div className="space-y-6">
        <FileDrop accept={ACCEPT} multiple label={t('Tarik foto ke sini', 'Drop photos here')} onFiles={(f) => void add(f)} />
        {error && <ErrorNote message={error} />}
        <p className="text-center text-xs text-muted-foreground">
          {t('Satu foto, atau banyak sekaligus dengan setelan yang sama. Semua diproses di perangkatmu.', 'One photo, or many at once with the same look. Everything runs on your device.')}
        </p>
      </div>
    )

  const chip = (id: string, label: string, extra?: React.ReactNode) => (
    <button
      key={id}
      type="button"
      onClick={() => {
        setPresetId(id)
        setStrength(100)
      }}
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-lg border px-3 py-1.5 text-sm transition-colors',
        presetId === id ? 'border-brand-2/60 bg-card font-medium' : 'text-muted-foreground hover:text-foreground',
      )}
    >
      {label}
      {extra}
    </button>
  )

  return (
    <div className="space-y-6">
      {error && <ErrorNote message={error} />}

      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((p) => (
            <Thumb key={p.id} photo={p} active={p === photo} onClick={() => setActiveId(p.id)} onRemove={() => setPhotos((prev) => prev.filter((x) => x.id !== p.id))} />
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-3">
          <div className="grid place-items-center rounded-2xl border bg-muted/40 p-2">
            <canvas ref={canvasRef} className="h-auto max-h-[70vh] w-auto max-w-full rounded-lg" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onPointerDown={() => setCompare(true)}
              onPointerUp={() => setCompare(false)}
              onPointerLeave={() => setCompare(false)}
              onKeyDown={(e) => e.key === ' ' && setCompare(true)}
              onKeyUp={() => setCompare(false)}
            >
              {t('Tahan untuk lihat aslinya', 'Hold to see original')}
            </Button>
            <Button variant="outline" size="icon" aria-label={t('Putar kiri', 'Rotate left')} onClick={() => setTf((p) => ({ ...p, turns: (p.turns + 3) % 4 }))}>
              <RotateCcw />
            </Button>
            <Button variant="outline" size="icon" aria-label={t('Putar kanan', 'Rotate right')} onClick={() => setTf((p) => ({ ...p, turns: (p.turns + 1) % 4 }))}>
              <RotateCw />
            </Button>
            <Button variant="outline" size="icon" aria-label={t('Balik horizontal', 'Flip horizontal')} onClick={() => setTf((p) => ({ ...p, flipH: !p.flipH }))}>
              <FlipHorizontal2 />
            </Button>
            <Button variant="outline" size="icon" aria-label={t('Balik vertikal', 'Flip vertical')} onClick={() => setTf((p) => ({ ...p, flipV: !p.flipV }))}>
              <FlipVertical2 />
            </Button>
          </div>
        </div>

        <div className="space-y-5">
          <section className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">{t('Preset', 'Presets')}</p>
            <div className="flex flex-wrap gap-1.5">
              {chip('none', t('Asli', 'Original'))}
              {PRESETS.map((p) => chip(p.id, t(p.name[0], p.name[1])))}
              {saved.map((p) =>
                chip(
                  p.id,
                  p.name,
                  <X
                    className="size-3.5 opacity-60 hover:opacity-100"
                    aria-label={t('Hapus preset', 'Delete preset')}
                    onClick={(e) => {
                      e.stopPropagation()
                      setSaved((prev) => prev.filter((x) => x.id !== p.id))
                      if (presetId === p.id) setPresetId('none')
                    }}
                  />,
                ),
              )}
            </div>
            {(presetId !== 'none' || lut) && (
              <Slider label={t('Kekuatan', 'Strength')} value={strength} min={0} max={100} onChange={setStrength} suffix="%" />
            )}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">{t('Atur sendiri', 'Adjust')}</p>
              <button type="button" className="text-xs text-muted-foreground hover:text-foreground" onClick={() => setOwn(NEUTRAL)}>
                {t('Reset', 'Reset')}
              </button>
            </div>
            {SLIDERS.map((sl) => (
              <Slider key={sl.key} label={t(sl.label[0], sl.label[1])} value={own[sl.key]} min={sl.min} max={100} onChange={(v) => setOwn((p) => ({ ...p, [sl.key]: v }))} />
            ))}
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={own.mono} onChange={(e) => setOwn((p) => ({ ...p, mono: e.target.checked }))} className="accent-[var(--brand-2)]" />
              {t('Hitam putih', 'Black & white')}
            </label>
          </section>

          <section className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">{t('Preset & LUT milikmu', 'Your presets & LUTs')}</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={saveMine}>
                <Save />
                {t('Simpan setelan', 'Save look')}
              </Button>
              <Button variant="outline" size="sm" onClick={() => lutRef.current?.click()}>
                <Upload />
                {lut ? lut.name : t('Buka LUT .cube', 'Open .cube LUT')}
              </Button>
              {lut && (
                <Button variant="ghost" size="sm" onClick={() => setLut(null)}>
                  <X />
                  LUT
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => importRef.current?.click()}>
                {t('Impor preset', 'Import presets')}
              </Button>
              {saved.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => downloadBlob(new Blob([JSON.stringify(saved.map(({ name, s }) => ({ name, s })), null, 2)], { type: 'application/json' }), 'toowl-presets.json')}
                >
                  {t('Ekspor preset', 'Export presets')}
                </Button>
              )}
            </div>
            <input ref={lutRef} type="file" accept=".cube" className="sr-only" onChange={(e) => (void openLut(e.target.files?.[0]), (e.target.value = ''))} />
            <input ref={importRef} type="file" accept=".json,application/json" className="sr-only" onChange={(e) => (void importPresets(e.target.files?.[0]), (e.target.value = ''))} />
          </section>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border bg-card p-4">
        <Button onClick={() => void download(false)} disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <Download />}
          {t('Unduh foto ini', 'Download this photo')}
        </Button>
        {photos.length > 1 && (
          <Button variant="outline" onClick={() => void download(true)} disabled={busy}>
            <Download />
            {t(`Terapkan ke semua (${photos.length} foto, ZIP)`, `Apply to all (${photos.length} photos, ZIP)`)}
          </Button>
        )}
        <Button variant="outline" onClick={() => addRef.current?.click()}>
          <Plus />
          {t('Tambah foto', 'Add photos')}
        </Button>
        <Button variant="ghost" onClick={() => setPhotos([])}>
          <Trash2 />
          {t('Tutup semua', 'Close all')}
        </Button>
        <input ref={addRef} type="file" accept={ACCEPT} multiple className="sr-only" onChange={(e) => (void add(Array.from(e.target.files ?? [])), (e.target.value = ''))} />
      </div>
    </div>
  )
}

function Slider(props: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <label className="block space-y-1">
      <span className="flex justify-between text-xs text-muted-foreground">
        {props.label}
        <span className="font-mono text-foreground">
          {props.value > 0 && props.min < 0 ? '+' : ''}
          {Math.round(props.value)}
          {props.suffix}
        </span>
      </span>
      <input
        type="range"
        min={props.min}
        max={props.max}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
        onDoubleClick={() => props.onChange(props.min < 0 ? 0 : props.suffix ? 100 : 0)}
        className="w-full accent-[var(--brand-2)]"
      />
    </label>
  )
}

function Thumb({ photo, active, onClick, onRemove }: { photo: Photo; active: boolean; onClick: () => void; onRemove: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const k = 64 / Math.max(photo.preview.width, photo.preview.height)
    el.width = Math.round(photo.preview.width * k)
    el.height = Math.round(photo.preview.height * k)
    el.getContext('2d')!.drawImage(photo.preview, 0, 0, el.width, el.height)
  }, [photo])
  return (
    <div className="relative shrink-0">
      <button type="button" onClick={onClick} className={cn('grid size-16 place-items-center overflow-hidden rounded-lg border bg-muted', active && 'border-brand-2 ring-2 ring-brand-2/40')}>
        <canvas ref={ref} />
      </button>
      <button type="button" onClick={onRemove} aria-label="×" className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full border bg-background text-muted-foreground">
        <X className="size-3" />
      </button>
    </div>
  )
}
