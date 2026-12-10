import { useEffect, useRef, useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { canvasBlob, decodeImage, newCanvas, type DecodedImage } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { drawCard, SIZES, type BgKind, type CardOpts, type Ratio, type Style } from './card'

const PRESETS: Record<Style, Pick<CardOpts, 'c1' | 'c2' | 'ink' | 'accent'>> = {
  classic: { c1: '#f4efe6', c2: '#e7dcc8', ink: '#2b2620', accent: '#b4532a' },
  bold: { c1: '#111111', c2: '#2a2a2a', ink: '#ffffff', accent: '#c8f560' },
  minimal: { c1: '#ffffff', c2: '#f1f1f1', ink: '#151515', accent: '#151515' },
  band: { c1: '#1d3557', c2: '#457b9d', ink: '#111111', accent: '#ffd166' },
}

export default function KartuKutipan() {
  const t = useT()
  const [o, setO] = useState<CardOpts>(() => ({
    quote: t('Yang penting bukan seberapa cepat kamu berjalan, tapi kamu tidak berhenti.', 'It does not matter how slowly you go, as long as you do not stop.'),
    author: t('Nama Penulis', 'Author Name'),
    handle: '',
    style: 'classic',
    bg: 'color',
    dim: 45,
    ...PRESETS.classic,
  }))
  const [ratio, setRatio] = useState<Ratio>('feed')
  const [photo, setPhoto] = useState<DecodedImage | null>(null)
  const ref = useRef<HTMLCanvasElement>(null)
  const set = (p: Partial<CardOpts>) => setO((x) => ({ ...x, ...p }))
  const [W, H] = SIZES[ratio]
  const pic = photo ? (photo.source as CanvasImageSource & { width: number; height: number }) : null

  useEffect(() => {
    const c = ref.current
    if (!c) return
    c.width = W
    c.height = H
    drawCard(c.getContext('2d')!, W, H, o, pic)
  }, [o, W, H, pic])

  async function pick(f: File | undefined) {
    if (!f) return
    const img = await decodeImage(f)
    photo?.close()
    setPhoto(img)
    set({ bg: 'photo', ink: '#ffffff', accent: o.style === 'band' ? '#ffffff' : o.accent })
  }

  async function save() {
    const c = newCanvas(W, H)
    drawCard(c.getContext('2d')!, W, H, o, pic)
    downloadBlob(await canvasBlob(c, 'image/png'), `kutipan-${ratio}.png`)
  }

  const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm'
  const color = (label: string, v: string, on: (v: string) => void) => (
    <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
      {label}
      <input type="color" value={v} onChange={(e) => on(e.target.value)} className="h-8 w-10 rounded border bg-transparent" />
    </label>
  )
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex justify-center rounded-2xl border bg-muted/40 p-3">
        <canvas ref={ref} className="max-h-[75vh] w-auto max-w-full rounded-lg shadow" aria-label={t('Pratinjau kartu', 'Card preview')} />
      </div>
      <div className="h-fit space-y-4 rounded-2xl border bg-card p-4">
        <textarea className={field} rows={4} value={o.quote} onChange={(e) => set({ quote: e.target.value })} aria-label={t('Kutipan', 'Quote')} />
        <input className={field} placeholder={t('Nama penulis', 'Author')} value={o.author} onChange={(e) => set({ author: e.target.value })} />
        <input className={field} placeholder={t('@akun (opsional)', '@handle (optional)')} value={o.handle} onChange={(e) => set({ handle: e.target.value })} />
        <Segmented<Style>
          label={t('Gaya', 'Style')}
          value={o.style}
          options={[
            { value: 'classic', label: t('Klasik', 'Classic') },
            { value: 'bold', label: 'Bold' },
            { value: 'minimal', label: 'Mono' },
            { value: 'band', label: t('Pita', 'Band') },
          ]}
          onChange={(v) => set({ style: v, ...(o.bg === 'photo' ? {} : PRESETS[v]) })}
        />
        <Segmented<Ratio>
          label={t('Ukuran', 'Size')}
          value={ratio}
          options={[
            { value: 'story', label: 'Story 9:16' },
            { value: 'feed', label: 'Feed 4:5' },
            { value: 'square', label: '1:1' },
          ]}
          onChange={setRatio}
        />
        <Segmented<BgKind>
          label={t('Latar', 'Background')}
          value={o.bg}
          options={[
            { value: 'color', label: t('Warna', 'Color') },
            { value: 'gradient', label: 'Gradient' },
            { value: 'photo', label: t('Foto', 'Photo') },
          ]}
          onChange={(v) => set({ bg: v })}
        />
        {o.bg === 'photo' ? (
          <>
            <input type="file" accept="image/*" onChange={(e) => void pick(e.target.files?.[0])} className="block w-full text-xs" aria-label={t('Foto latar', 'Background photo')} />
            <label className="block space-y-1 text-xs font-medium text-muted-foreground">
              {t('Gelapkan foto', 'Darken photo')}: {o.dim}%
              <input type="range" min={0} max={80} value={o.dim} onChange={(e) => set({ dim: +e.target.value })} className="w-full" />
            </label>
          </>
        ) : (
          <div className="flex flex-wrap gap-4">
            {color(t('Latar', 'Background'), o.c1, (v) => set({ c1: v }))}
            {o.bg === 'gradient' && color(t('Latar 2', 'Background 2'), o.c2, (v) => set({ c2: v }))}
          </div>
        )}
        <div className="flex flex-wrap gap-4">
          {color(t('Teks', 'Text'), o.ink, (v) => set({ ink: v }))}
          {color(t('Aksen', 'Accent'), o.accent, (v) => set({ accent: v }))}
        </div>
        <Button className="w-full" onClick={() => void save()}>
          <Download />
          {t('Unduh PNG', 'Download PNG')}
        </Button>
        <p className="text-xs text-muted-foreground">{t('Hanya gaya kartu milik sendiri, bukan tiruan tampilan postingan platform mana pun.', "Our own card styles only, never a copy of any platform's post layout.")}</p>
      </div>
    </div>
  )
}
