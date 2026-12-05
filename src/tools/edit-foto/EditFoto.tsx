import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Download, FlipHorizontal, FlipVertical, Loader2, RotateCw, Save, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { downloadBlob, withExtension } from '@/lib/download'
import { tr, useLang, useT } from '@/lib/i18n'
import { canvasBlob, decodeImage, newCanvas, type DecodedImage } from '@/lib/image'
import { cn } from '@/lib/utils'
import { NEUTRAL, SLIDERS, applyEdit, combine, isNeutral, parseCube, scaled, type Key, type Lut, type Params } from './adjust'
import { PRESETS } from './presets'

const PREVIEW_SIDE = 960
const EXPORT_SIDE = 4096
const STORE = 'edit-foto-presets'

interface Mine {
  name: string
  params: Params
}
interface Geo {
  turns: number
  flipH: boolean
  flipV: boolean
}

function loadMine(): Mine[] {
  try {
    const v = JSON.parse(localStorage.getItem(STORE) ?? '[]')
    return Array.isArray(v) ? v.filter((m) => m && typeof m.name === 'string' && m.params) : []
  } catch {
    return []
  }
}

/** Draws the photo (rotated/flipped) onto a canvas at most `maxSide` px on its long side. */
function draw(img: DecodedImage, geo: Geo, maxSide: number) {
  const swap = geo.turns % 2 === 1
  const sw = swap ? img.height : img.width
  const sh = swap ? img.width : img.height
  const k = Math.min(1, maxSide / Math.max(sw, sh))
  const c = newCanvas(sw * k, sh * k)
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.translate(c.width / 2, c.height / 2)
  ctx.rotate((geo.turns * Math.PI) / 2)
  ctx.scale(geo.flipH ? -1 : 1, geo.flipV ? -1 : 1)
  const w = (swap ? c.height : c.width)
  const h = (swap ? c.width : c.height)
  ctx.drawImage(img.source, -w / 2, -h / 2, w, h)
  return c
}

function render(img: DecodedImage, geo: Geo, params: Params, lut: Lut | null, lutStrength: number, maxSide: number) {
  const c = draw(img, geo, maxSide)
  if (!isNeutral(params) || lut) {
    const ctx = c.getContext('2d', { willReadFrequently: true })!
    const data = ctx.getImageData(0, 0, c.width, c.height)
    applyEdit(data.data, c.width, c.height, params, lut, lutStrength)
    ctx.putImageData(data, 0, 0)
  }
  return c
}

export default function EditFoto() {
  const t = useT()
  const idx = useLang() === 'en' ? 1 : 0
  const [files, setFiles] = useState<File[]>([])
  const [current, setCurrent] = useState(0)
  const [manual, setManual] = useState<Params>(NEUTRAL)
  const [presetKey, setPresetKey] = useState<string | null>(null)
  const [strength, setStrength] = useState(100)
  const [geo, setGeo] = useState<Geo>({ turns: 0, flipH: false, flipV: false })
  const [lut, setLut] = useState<Lut | null>(null)
  const [lutName, setLutName] = useState('')
  const [lutStrength, setLutStrength] = useState(100)
  const [mine, setMine] = useState<Mine[]>(loadMine)
  const [saveName, setSaveName] = useState('')
  const [comparing, setComparing] = useState(false)
  const [busy, setBusy] = useState<{ done: number; total: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(0)
  const imgRef = useRef<DecodedImage | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const presetParams = useMemo<Partial<Params> | null>(() => {
    if (!presetKey) return null
    return PRESETS.find((p) => p.id === presetKey)?.params ?? mine.find((m) => `m:${m.name}` === presetKey)?.params ?? null
  }, [presetKey, mine])
  const params = useMemo(() => combine(presetParams ? scaled(presetParams, strength / 100) : NEUTRAL, manual), [presetParams, strength, manual])

  useEffect(() => () => imgRef.current?.close(), [])

  useEffect(() => {
    const f = files[current]
    if (!f) return
    let alive = true
    decodeImage(f).then(
      (img) => {
        if (!alive) return img.close()
        imgRef.current?.close()
        imgRef.current = img
        setReady((n) => n + 1)
      },
      () => alive && setError(t('Foto tidak bisa dibaca.', 'That photo could not be read.')),
    )
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, current])

  // Redraw the preview on the next frame whenever anything changes.
  useEffect(() => {
    const img = imgRef.current
    const target = canvasRef.current
    if (!img || !target) return
    const id = requestAnimationFrame(() => {
      const c = comparing ? draw(img, geo, PREVIEW_SIDE) : render(img, geo, params, lut, lutStrength / 100, PREVIEW_SIDE)
      target.width = c.width
      target.height = c.height
      target.getContext('2d')!.drawImage(c, 0, 0)
    })
    return () => cancelAnimationFrame(id)
  }, [ready, geo, params, lut, lutStrength, comparing])

  const setKey = (k: Key, v: number) => setManual((m) => ({ ...m, [k]: v }))
  const reset = () => {
    setManual(NEUTRAL)
    setPresetKey(null)
    setGeo({ turns: 0, flipH: false, flipV: false })
    setLut(null)
    setLutName('')
  }

  function pick(list: File[]) {
    setError(null)
    setFiles(list)
    setCurrent(0)
  }

  async function pickLut(list: File[]) {
    setError(null)
    try {
      setLut(parseCube(await list[0].text()))
      setLutName(list[0].name)
    } catch {
      setError(t('File .cube tidak dikenali (hanya LUT 3D yang didukung).', 'Unrecognised .cube file (only 3D LUTs are supported).'))
    }
  }

  const saveMine = useCallback(() => {
    const name = saveName.trim()
    if (!name) return
    const next = [...mine.filter((m) => m.name !== name), { name, params: { ...params } }]
    setMine(next)
    setSaveName('')
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* storage blocked: the preset lasts until the tab closes */
    }
  }, [mine, params, saveName])

  function removeMine(name: string) {
    const next = mine.filter((m) => m.name !== name)
    setMine(next)
    if (presetKey === `m:${name}`) setPresetKey(null)
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      /* ignore */
    }
  }

  function exportMine() {
    downloadBlob(new Blob([JSON.stringify(mine, null, 2)], { type: 'application/json' }), 'edit-foto-preset.json')
  }

  async function importMine(list: File[]) {
    try {
      const v = JSON.parse(await list[0].text())
      if (!Array.isArray(v)) throw new Error()
      const ok: Mine[] = v
        .filter((m) => m && typeof m.name === 'string' && m.params && typeof m.params === 'object')
        .map((m) => ({ name: String(m.name).slice(0, 40), params: { ...NEUTRAL, ...Object.fromEntries(Object.entries(m.params).filter(([k, x]) => k in NEUTRAL && typeof x === 'number')) } }))
      const next = [...mine.filter((m) => !ok.some((o) => o.name === m.name)), ...ok]
      setMine(next)
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      setError(t('File preset tidak valid.', 'Invalid preset file.'))
    }
  }

  async function exportAll(all: boolean) {
    const list = all ? files : [files[current]]
    setBusy({ done: 0, total: list.length })
    setError(null)
    try {
      const out: { name: string; blob: Blob }[] = []
      for (const f of list) {
        const img = await decodeImage(f)
        try {
          const png = f.type === 'image/png'
          const c = render(img, geo, params, lut, lutStrength / 100, EXPORT_SIDE)
          const blob = await canvasBlob(c, png ? 'image/png' : 'image/jpeg', 0.92)
          out.push({ name: withExtension(f.name, png ? 'png' : 'jpg').replace(/(\.[^.]+)$/, '-edit$1'), blob })
        } finally {
          img.close()
        }
        setBusy((b) => b && { ...b, done: b.done + 1 })
        await new Promise((r) => setTimeout(r))
      }
      if (out.length === 1) downloadBlob(out[0].blob, out[0].name)
      else {
        const { default: JSZip } = await import('jszip')
        const zip = new JSZip()
        const used = new Set<string>()
        for (const o of out) {
          let n = o.name
          for (let i = 2; used.has(n); i++) n = o.name.replace(/(\.[^.]+)$/, `-${i}$1`)
          used.add(n)
          zip.file(n, o.blob)
        }
        downloadBlob(await zip.generateAsync({ type: 'blob', compression: 'STORE' }), 'edit-foto.zip')
      }
    } catch {
      setError(t('Foto gagal diproses.', 'Could not process the photos.'))
    } finally {
      setBusy(null)
    }
  }

  if (!files.length) {
    return (
      <div className="space-y-4">
        {error && <ErrorNote message={error} />}
        <FileDrop accept="image/*" multiple label={t('Tarik foto ke sini', 'Drop photos here')} onFiles={pick} />
      </div>
    )
  }

  const chip = (active: boolean) =>
    cn('rounded-lg border px-3 py-1.5 text-sm transition-colors', active ? 'border-primary bg-primary/10 font-medium' : 'hover:bg-muted')

  return (
    <div className="space-y-6">
      {error && <ErrorNote message={error} />}
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-3">
          <div className="flex justify-center rounded-xl border bg-muted/40 p-2">
            <canvas ref={canvasRef} className="max-h-[70vh] max-w-full rounded" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onPointerDown={() => setComparing(true)}
              onPointerUp={() => setComparing(false)}
              onPointerLeave={() => setComparing(false)}
              onPointerCancel={() => setComparing(false)}
            >
              {t('Tahan: lihat asli', 'Hold: show original')}
            </Button>
            <Button variant="outline" size="icon" aria-label={t('Putar 90°', 'Rotate 90°')} onClick={() => setGeo((g) => ({ ...g, turns: (g.turns + 1) % 4 }))}><RotateCw /></Button>
            <Button variant="outline" size="icon" aria-label={t('Balik horizontal', 'Flip horizontally')} onClick={() => setGeo((g) => ({ ...g, flipH: !g.flipH }))}><FlipHorizontal /></Button>
            <Button variant="outline" size="icon" aria-label={t('Balik vertikal', 'Flip vertically')} onClick={() => setGeo((g) => ({ ...g, flipV: !g.flipV }))}><FlipVertical /></Button>
            <Button variant="ghost" onClick={reset}>{t('Atur ulang', 'Reset')}</Button>
            <Button variant="ghost" onClick={() => setFiles([])}>{t('Ganti foto', 'Change photos')}</Button>
          </div>
          {files.length > 1 && (
            <div className="flex flex-wrap gap-1 text-sm">
              {files.map((f, i) => (
                <button key={i} onClick={() => setCurrent(i)} className={chip(i === current)}>{f.name.length > 18 ? f.name.slice(0, 16) + '…' : f.name}</button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5">
          {SLIDERS.map((s) => (
            <label key={s.key} className="block space-y-1 text-sm">
              <span className="flex justify-between"><span>{s.label[idx]}</span><span className="tabular-nums text-muted-foreground">{manual[s.key]}</span></span>
              <input type="range" min={s.min} max={100} value={manual[s.key]} onChange={(e) => setKey(s.key, Number(e.target.value))} onDoubleClick={() => setKey(s.key, 0)} className="w-full" />
            </label>
          ))}
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">{t('Preset', 'Presets')}</h2>
        <div className="flex flex-wrap gap-2">
          <button className={chip(presetKey === null)} onClick={() => setPresetKey(null)}>{t('Tanpa preset', 'No preset')}</button>
          {PRESETS.map((p) => (
            <button key={p.id} className={chip(presetKey === p.id)} onClick={() => setPresetKey(p.id)}>{p.name[idx]}</button>
          ))}
          {mine.map((m) => (
            <span key={m.name} className={cn(chip(presetKey === `m:${m.name}`), 'inline-flex items-center gap-1')}>
              <button onClick={() => setPresetKey(`m:${m.name}`)}>{m.name}</button>
              <button aria-label={t('Hapus preset', 'Delete preset')} onClick={() => removeMine(m.name)}><Trash2 className="size-3.5" /></button>
            </span>
          ))}
        </div>
        {presetKey && (
          <label className="block max-w-sm space-y-1 text-sm">
            <span className="flex justify-between"><span>{t('Kekuatan preset', 'Preset strength')}</span><span className="tabular-nums text-muted-foreground">{strength}%</span></span>
            <input type="range" min={0} max={100} value={strength} onChange={(e) => setStrength(Number(e.target.value))} className="w-full" />
          </label>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <input value={saveName} onChange={(e) => setSaveName(e.target.value)} maxLength={40} placeholder={t('Nama preset sendiri', 'Name for your preset')} className="rounded-lg border bg-background px-3 py-2 text-sm" />
          <Button variant="outline" onClick={saveMine} disabled={!saveName.trim()}><Save />{t('Simpan setelan', 'Save settings')}</Button>
          <Button variant="ghost" onClick={exportMine} disabled={!mine.length}>{t('Ekspor JSON', 'Export JSON')}</Button>
          <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2 text-sm hover:bg-muted">
            <Upload className="size-4" />{t('Impor JSON', 'Import JSON')}
            <input type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importMine([f]); e.target.value = '' }} />
          </label>
        </div>
        <p className="text-xs text-muted-foreground">{t('Preset sendiri tersimpan di perangkat ini saja.', 'Your presets are stored on this device only.')}</p>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">{t('LUT .cube milikmu (opsional)', 'Your own .cube LUT (optional)')}</h2>
        {lut ? (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span>{lutName} · {lut.size}³</span>
            <label className="flex items-center gap-2">{t('Kekuatan', 'Strength')}
              <input type="range" min={0} max={100} value={lutStrength} onChange={(e) => setLutStrength(Number(e.target.value))} />
              <span className="tabular-nums">{lutStrength}%</span>
            </label>
            <Button variant="ghost" size="sm" onClick={() => { setLut(null); setLutName('') }}>{t('Lepas', 'Remove')}</Button>
          </div>
        ) : (
          <FileDrop accept=".cube" label={t('Tarik file .cube ke sini', 'Drop a .cube file here')} onFiles={pickLut} />
        )}
      </section>

      <div className="flex flex-wrap gap-3">
        <Button size="lg" disabled={!!busy} onClick={() => exportAll(false)}>
          {busy ? <Loader2 className="animate-spin" /> : <Download />}
          {t('Unduh foto ini', 'Download this photo')}
        </Button>
        {files.length > 1 && (
          <Button size="lg" variant="outline" disabled={!!busy} onClick={() => exportAll(true)}>
            {busy ? `${busy.done}/${busy.total}` : tr(`Terapkan ke ${files.length} foto (ZIP)`, `Apply to all ${files.length} photos (ZIP)`)}
          </Button>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {t('Foto diproses di perangkatmu; hasil sampai 4096 px sisi terpanjang, JPG (PNG tetap PNG).', 'Photos are processed on your device; output up to 4096 px on the long side, JPG (PNG stays PNG).')}
      </p>
    </div>
  )
}
