import { useEffect, useRef, useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { canvasBlob, newCanvas, UnreadableImageError } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { cutOut, photoCanvas } from '../remove-background/cutout'
import type { PatternId } from '../mesh-gradient/mesh'
import { drawProfile, loadPattern, type BgKind, type ProfileOpts, type RingKind } from './profile'

const OUT = 1024

export default function FotoProfil() {
  const t = useT()
  const [photo, setPhoto] = useState<HTMLCanvasElement | null>(null)
  const [cut, setCut] = useState<HTMLCanvasElement | null>(null)
  const [removeBg, setRemoveBg] = useState(true)
  const [cutting, setCutting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pattern, setPattern] = useState<HTMLImageElement | null>(null)
  const [o, setO] = useState<ProfileOpts>({
    bg: 'gradient',
    c1: '#c8f560',
    c2: '#2bb3a3',
    pattern: 'dots',
    ring: 'gradient',
    ringColor: '#f59e0b',
    ringColor2: '#db2777',
    ringWidth: 4,
    shadow: true,
    zoom: 1,
    dx: 0,
    dy: 0.04,
  })
  const set = (p: Partial<ProfileOpts>) => setO((x) => ({ ...x, ...p }))
  const ref = useRef<HTMLCanvasElement>(null)
  const smallRefs = useRef<(HTMLCanvasElement | null)[]>([])
  const drag = useRef<{ x: number; y: number; dx: number; dy: number } | null>(null)

  async function open(files: File[]) {
    setError(null)
    try {
      const c = await photoCanvas(files[0], 1400)
      setPhoto(c)
      setCut(null)
      set({ zoom: 1, dx: 0, dy: 0.04 })
    } catch (e) {
      if (e instanceof UnreadableImageError) setError(t('File ini bukan gambar yang bisa dibaca (JPG, PNG, WebP).', 'This is not a readable image (JPG, PNG, WebP).'))
      else throw e
    }
  }

  useEffect(() => {
    if (!photo || !removeBg || cut) return
    let stop = false
    setCutting(true)
    cutOut(photo)
      .then((c) => !stop && setCut(c))
      .catch(() => !stop && setError(t('Latar gagal dihapus di browser ini. Foto dipakai apa adanya.', "Couldn't remove the background in this browser. The photo is used as is.")))
      .finally(() => !stop && setCutting(false))
    return () => {
      stop = true
    }
  }, [photo, removeBg, cut, t])

  useEffect(() => {
    if (o.bg !== 'pattern') return
    void loadPattern(o.pattern, o.c2, o.c1, 64).then(setPattern)
  }, [o.bg, o.pattern, o.c1, o.c2])

  const subject = removeBg && cut ? cut : photo
  useEffect(() => {
    if (!subject) return
    const draw = (c: HTMLCanvasElement | null, S: number) => {
      if (!c) return
      c.width = S
      c.height = S
      drawProfile(c.getContext('2d')!, S, subject, o, pattern)
    }
    draw(ref.current, 480)
    smallRefs.current.forEach((c, i) => draw(c, [40, 96, 180][i] * 2))
  }, [subject, o, pattern])

  async function save() {
    if (!subject) return
    const c = newCanvas(OUT, OUT)
    drawProfile(c.getContext('2d')!, OUT, subject, o, pattern)
    downloadBlob(await canvasBlob(c, 'image/png'), 'foto-profil.png')
  }

  const colorInput = (label: string, v: string, on: (v: string) => void) => (
    <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
      {label}
      <input type="color" value={v} onChange={(e) => on(e.target.value)} className="h-8 w-10 rounded border bg-transparent" />
    </label>
  )
  const range = (label: string, v: number, on: (v: number) => void, min: number, max: number, step: number) => (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => on(+e.target.value)} className="w-full" />
    </label>
  )

  return (
    <div className="space-y-6">
      <FileDrop accept="image/*,.heic,.heif" label={photo ? t('Ganti foto', 'Change photo') : t('Tarik fotomu ke sini', 'Drop your photo here')} onFiles={(f) => void open(f)} />
      {error && <ErrorNote message={error} />}

      {photo && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <div className="flex justify-center rounded-2xl border bg-muted/40 p-4">
              <canvas
                ref={ref}
                className="aspect-square w-full max-w-[480px] cursor-grab touch-none rounded-full shadow active:cursor-grabbing"
                aria-label={t('Pratinjau foto profil (geser untuk memindah)', 'Profile photo preview (drag to move)')}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  drag.current = { x: e.clientX, y: e.clientY, dx: o.dx, dy: o.dy }
                }}
                onPointerMove={(e) => {
                  const d = drag.current
                  if (!d) return
                  const w = e.currentTarget.getBoundingClientRect().width
                  set({ dx: d.dx + (e.clientX - d.x) / w, dy: d.dy + (e.clientY - d.y) / w })
                }}
                onPointerUp={() => (drag.current = null)}
              />
            </div>
            {cutting && <p className="text-center text-sm text-muted-foreground">{t('Menghapus latar di perangkatmu…', 'Removing the background on your device…')}</p>}
            <div className="flex items-end justify-center gap-6">
              {[40, 96, 180].map((s, i) => (
                <div key={s} className="space-y-1 text-center">
                  <canvas ref={(el) => void (smallRefs.current[i] = el)} style={{ width: s, height: s }} className="rounded-full border" />
                  <p className="font-mono text-[10px] text-muted-foreground">{s}px</p>
                </div>
              ))}
            </div>
          </div>
          <div className="h-fit space-y-4 rounded-2xl border bg-card p-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={removeBg} onChange={(e) => setRemoveBg(e.target.checked)} />
              {t('Hapus latar foto', 'Remove photo background')}
            </label>
            <Segmented<BgKind>
              label={t('Latar', 'Background')}
              value={o.bg}
              options={[
                { value: 'color', label: t('Warna', 'Color') },
                { value: 'gradient', label: 'Gradient' },
                { value: 'pattern', label: t('Pola', 'Pattern') },
                { value: 'none', label: t('Transparan', 'Clear') },
              ]}
              onChange={(v) => set({ bg: v })}
            />
            {o.bg !== 'none' && (
              <div className="flex gap-4">
                {colorInput(t('Warna 1', 'Color 1'), o.c1, (v) => set({ c1: v }))}
                {o.bg !== 'color' && colorInput(t('Warna 2', 'Color 2'), o.c2, (v) => set({ c2: v }))}
              </div>
            )}
            {o.bg === 'pattern' && (
              <Segmented<PatternId>
                label={t('Pola', 'Pattern')}
                value={o.pattern}
                options={[
                  { value: 'dots', label: t('Titik', 'Dots') },
                  { value: 'lines', label: t('Garis', 'Stripes') },
                  { value: 'checker', label: t('Catur', 'Checker') },
                  { value: 'waves', label: t('Gelombang', 'Waves') },
                ]}
                onChange={(v) => set({ pattern: v })}
              />
            )}
            <Segmented<RingKind>
              label={t('Cincin', 'Ring')}
              value={o.ring}
              options={[
                { value: 'gradient', label: 'Gradient' },
                { value: 'solid', label: t('Polos', 'Solid') },
                { value: 'none', label: t('Tanpa', 'None') },
              ]}
              onChange={(v) => set({ ring: v })}
            />
            {o.ring !== 'none' && (
              <>
                <div className="flex gap-4">
                  {colorInput(t('Cincin 1', 'Ring 1'), o.ringColor, (v) => set({ ringColor: v }))}
                  {o.ring === 'gradient' && colorInput(t('Cincin 2', 'Ring 2'), o.ringColor2, (v) => set({ ringColor2: v }))}
                </div>
                {range(`${t('Tebal cincin', 'Ring width')}: ${o.ringWidth}%`, o.ringWidth, (v) => set({ ringWidth: v }), 1, 10, 0.5)}
              </>
            )}
            {range(`${t('Perbesar', 'Zoom')}: ${o.zoom.toFixed(2)}×`, o.zoom, (v) => set({ zoom: v }), 0.5, 2.5, 0.05)}
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={o.shadow} onChange={(e) => set({ shadow: e.target.checked })} />
              {t('Bayangan', 'Shadow')}
            </label>
            <Button className="w-full" disabled={cutting} onClick={() => void save()}>
              <Download />
              {t('Unduh PNG 1024 × 1024', 'Download PNG 1024 × 1024')}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
