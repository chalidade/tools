import { useMemo, useState } from 'react'
import { Download, Shuffle } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useLang, useT } from '@/lib/i18n'
import { randomInt } from '../undian/draw'
import { BGS, CLOTHES, COUNTS, HAIRS, LABELS, SKINS, avatarSvg, randomChoice, type Choice } from './parts'

type Opt = keyof typeof COUNTS

function Swatches({ label, colors, value, onChange }: { label: string; colors: string[]; value: number; onChange: (i: number) => void }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {colors.map((c, i) => (
          <button key={c} type="button" aria-label={c} aria-pressed={value === i} onClick={() => onChange(i)} className={`size-7 rounded-full border ${value === i ? 'ring-2 ring-brand-2 ring-offset-2 ring-offset-background' : ''}`} style={{ background: c }} />
        ))}
      </div>
    </div>
  )
}

export default function Avatar() {
  const t = useT()
  const lang = useLang()
  const [c, setC] = useState<Choice>(() => randomChoice(randomInt))
  const [round, setRound] = useState(true)
  const [busy, setBusy] = useState(false)
  const set = <K extends keyof Choice>(k: K, v: number) => setC((p) => ({ ...p, [k]: v }))
  const svg = useMemo(() => avatarSvg(c, round), [c, round])

  const title: Record<Opt, [string, string]> = {
    face: ['Bentuk wajah', 'Face shape'], hair: ['Rambut', 'Hair'], eyes: ['Mata', 'Eyes'], brows: ['Alis', 'Eyebrows'],
    mouth: ['Mulut', 'Mouth'], glasses: ['Kacamata', 'Glasses'], head: ['Penutup kepala', 'Headwear'], shirt: ['Baju', 'Clothes'],
  }
  const idx = lang === 'en' ? 1 : 0

  function saveSvg() {
    downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), 'avatar.svg')
  }
  async function savePng() {
    setBusy(true)
    try {
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
      const img = new Image()
      img.src = url
      await img.decode()
      const cv = document.createElement('canvas')
      cv.width = cv.height = 1024
      cv.getContext('2d')!.drawImage(img, 0, 0, 1024, 1024)
      URL.revokeObjectURL(url)
      const blob = await new Promise<Blob | null>((r) => cv.toBlob(r, 'image/png'))
      if (blob) downloadBlob(blob, 'avatar.png')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-[280px_1fr]">
      <div className="space-y-3">
        <div className="overflow-hidden rounded-xl border" dangerouslySetInnerHTML={{ __html: svg.replace('width="400" height="400"', 'width="100%" height="100%"') }} role="img" aria-label={t('Avatar buatanmu', 'Your avatar')} />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setC(randomChoice(randomInt))} className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-4 py-2 text-sm font-medium text-brand-ink"><Shuffle className="size-4" />{t('Acak', 'Randomise')}</button>
          <button type="button" disabled={busy} onClick={savePng} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm disabled:opacity-50"><Download className="size-4" />PNG</button>
          <button type="button" onClick={saveSvg} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm"><Download className="size-4" />SVG</button>
        </div>
        <Segmented label={t('Bentuk', 'Shape')} value={round ? 'round' : 'square'} onChange={(v) => setRound(v === 'round')} options={[{ value: 'round', label: t('Bulat', 'Round') }, { value: 'square', label: t('Persegi', 'Square') }]} />
      </div>
      <div className="space-y-4">
        {(Object.keys(COUNTS) as Opt[]).map((k) => (
          <Segmented key={k} label={title[k][idx]} value={c[k]} onChange={(v) => set(k, v)} options={LABELS[k][idx].map((label, i) => ({ value: i, label }))} />
        ))}
        <div className="grid gap-4 sm:grid-cols-2">
          <Swatches label={t('Warna kulit', 'Skin')} colors={SKINS} value={c.skin} onChange={(i) => set('skin', i)} />
          <Swatches label={t('Warna rambut', 'Hair colour')} colors={HAIRS} value={c.hairColor} onChange={(i) => set('hairColor', i)} />
          <Swatches label={t('Warna baju', 'Clothes colour')} colors={CLOTHES} value={c.shirtColor} onChange={(i) => set('shirtColor', i)} />
          <Swatches label={t('Warna hijab/peci/topi', 'Headwear colour')} colors={CLOTHES} value={c.headColor} onChange={(i) => set('headColor', i)} />
          <Swatches label={t('Latar', 'Background')} colors={BGS} value={c.bg} onChange={(i) => set('bg', i)} />
        </div>
        <p className="text-xs text-muted-foreground">{t('Semua bagian digambar sendiri sebagai SVG; tidak ada yang dikirim ke server.', 'Every part is drawn by us as SVG; nothing is sent to a server.')}</p>
      </div>
    </div>
  )
}
