import { Download, ImagePlus, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { fitText, wrapText } from '@/lib/canvas-text'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Price list image for a private tutor: name, tagline, photo, a row per
// level/subject with its price and unit, perks and contacts → a PNG for an
// Instagram post (1080×1350) or story/WhatsApp status (1080×1920), drawn
// on a canvas in one of four colour themes.

interface Row { id: string; level: string; detail: string; price: string; unit: string }
interface S { name: string; tagline: string; perks: string; wa: string; ig: string; area: string; theme: number; story: boolean; rows: Row[] }
const THEMES = [
  { bg: '#0b0b0c', card: '#18181b', fg: '#fafafa', sub: '#a1a1aa', acc: '#c6f432', accInk: '#0b0b0c' },
  { bg: '#f6f1e7', card: '#ffffff', fg: '#1f2937', sub: '#6b7280', acc: '#e85d3f', accInk: '#ffffff' },
  { bg: '#0f3d5e', card: '#134e78', fg: '#ffffff', sub: '#bcd7ea', acc: '#ffd23f', accInk: '#0f3d5e' },
  { bg: '#ecfdf5', card: '#ffffff', fg: '#064e3b', sub: '#4b6b60', acc: '#10b981', accInk: '#ffffff' },
]

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r) }

export default function RateCard() {
  const t = useT()
  const [s, setS] = useSaved<S>('rate-card-guru-privat', () => ({
    name: 'Kak Rina Wulandari', tagline: 'Les privat Matematika & IPA · datang ke rumah atau online', perks: 'Materi sesuai kurikulum sekolah, laporan perkembangan tiap bulan, gratis 1x sesi coba', wa: '0812-3456-7890', ig: '@lespintar.rina', area: 'Bandung & sekitarnya', theme: 0, story: false,
    rows: [['SD kelas 1–3', 'Calistung, Matematika', '60.000', '/ sesi'], ['SD kelas 4–6', 'Matematika, IPA', '75.000', '/ sesi'], ['SMP', 'Matematika, IPA', '90.000', '/ sesi'], ['SMA', 'Matematika, Fisika', '110.000', '/ sesi'], ['Paket UTBK', '12 pertemuan + tryout', '1.200.000', '/ paket']].map(([level, detail, price, unit]) => ({ id: rowId(), level, detail, price, unit })),
  }))
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const W = 1080, H = s.story ? 1920 : 1350
  useEffect(() => {
    const c = cv.current; if (!c) return
    c.width = W; c.height = H
    const ctx = c.getContext('2d')!; const th = THEMES[s.theme] ?? THEMES[0]
    const F = (px: number, w = 600) => `${w} ${px}px Geist, system-ui, sans-serif`
    ctx.fillStyle = th.bg; ctx.fillRect(0, 0, W, H)
    const pad = 72
    let y = pad + (s.story ? 80 : 0)
    if (photo) {
      const r = 92; ctx.save(); ctx.beginPath(); ctx.arc(pad + r, y + r, r, 0, Math.PI * 2); ctx.clip()
      const k = Math.max((2 * r) / photo.width, (2 * r) / photo.height); ctx.drawImage(photo, pad + r - (photo.width * k) / 2, y + r - (photo.height * k) / 2, photo.width * k, photo.height * k); ctx.restore()
      ctx.strokeStyle = th.acc; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(pad + r, y + r, r + 3, 0, Math.PI * 2); ctx.stroke()
    }
    const tx = photo ? pad + 220 : pad, tw = W - tx - pad
    ctx.fillStyle = th.acc; ctx.font = F(26, 700); ctx.textBaseline = 'top'; ctx.fillText(t('DAFTAR HARGA LES PRIVAT', 'PRIVATE TUTORING RATES'), tx, y + 6)
    const nm = fitText(ctx, s.name, (px) => F(px, 800), tw, 130, 72, 36, 1.05)
    ctx.fillStyle = th.fg; ctx.font = F(nm.px, 800); nm.lines.forEach((l, i) => ctx.fillText(l, tx, y + 46 + i * nm.px * 1.05))
    let ty = y + 46 + nm.lines.length * nm.px * 1.05 + 10
    ctx.fillStyle = th.sub; ctx.font = F(30, 400); wrapText(ctx, s.tagline, tw).slice(0, 2).forEach((l) => { ctx.fillText(l, tx, ty); ty += 40 })
    y = Math.max(y + (photo ? 200 : 0), ty) + 40
    const rows = s.rows.filter((r) => r.level || r.price)
    const footH = 250 + (s.story ? 120 : 0)
    const rowH = Math.min(150, Math.max(96, (H - y - footH) / Math.max(1, rows.length) - 16))
    rows.forEach((r) => {
      ctx.fillStyle = th.card; rr(ctx, pad, y, W - 2 * pad, rowH, 28); ctx.fill()
      ctx.fillStyle = th.fg; ctx.font = F(Math.min(40, rowH * 0.32), 700); ctx.textBaseline = 'middle'
      const mid = y + rowH / 2
      ctx.fillText(r.level, pad + 36, r.detail ? mid - rowH * 0.16 : mid)
      if (r.detail) { ctx.fillStyle = th.sub; ctx.font = F(Math.min(28, rowH * 0.22), 400); ctx.fillText(r.detail, pad + 36, mid + rowH * 0.2) }
      ctx.textAlign = 'right'
      ctx.fillStyle = th.acc; ctx.font = F(Math.min(46, rowH * 0.36), 800)
      ctx.fillText(`Rp${r.price}`, W - pad - 36, r.unit ? mid - rowH * 0.12 : mid)
      if (r.unit) { ctx.fillStyle = th.sub; ctx.font = F(Math.min(26, rowH * 0.2), 500); ctx.fillText(r.unit, W - pad - 36, mid + rowH * 0.24) }
      ctx.textAlign = 'left'
      y += rowH + 16
    })
    ctx.textBaseline = 'top'
    const fy = Math.max(y + 20, H - footH)
    ctx.fillStyle = th.sub; ctx.font = F(28, 400)
    let py = fy
    if (s.perks) { wrapText(ctx, `✓ ${s.perks}`, W - 2 * pad).slice(0, 3).forEach((l) => { ctx.fillText(l, pad, py); py += 38 }) }
    py += 18
    ctx.fillStyle = th.acc; rr(ctx, pad, py, W - 2 * pad, 96, 48); ctx.fill()
    ctx.fillStyle = th.accInk; ctx.font = F(36, 700); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText([s.wa && `WA ${s.wa}`, s.ig].filter(Boolean).join('   ·   '), W / 2, py + 48)
    if (s.area) { ctx.fillStyle = th.sub; ctx.font = F(26, 500); ctx.fillText(`📍 ${s.area}`, W / 2, py + 96 + 40) }
    ctx.textAlign = 'left'
  }, [s, photo, W, H, t])
  const upd = (id: string, p: Partial<Row>) => setS({ ...s, rows: s.rows.map((r) => (r.id === id ? { ...r, ...p } : r)) })
  const save = () => cv.current?.toBlob((b) => b && downloadBlob(b, `rate-card-${s.story ? 'story' : 'feed'}.png`), 'image/png')
  const load = (f: File) => { const img = new Image(); img.onload = () => setPhoto(img); img.src = URL.createObjectURL(f) }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('Nama', 'Name')} numeric={false} value={s.name} onChange={(v) => setS({ ...s, name: v })} />
          <Field label={t('Tagline', 'Tagline')} numeric={false} value={s.tagline} onChange={(v) => setS({ ...s, tagline: v })} />
        </div>
        <div className="space-y-2">{s.rows.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center gap-2">
            <input className={`${inputCls} min-w-0 flex-1 basis-32 font-medium`} value={r.level} placeholder={t('Jenjang', 'Level')} onChange={(e) => upd(r.id, { level: e.target.value })} aria-label={t('Jenjang', 'Level')} />
            <input className={`${inputCls} min-w-0 flex-1 basis-40`} value={r.detail} placeholder={t('Mapel / isi', 'Subjects')} onChange={(e) => upd(r.id, { detail: e.target.value })} aria-label={t('Mapel', 'Subjects')} />
            <input className={`${inputCls} w-28 max-w-28 text-right`} value={r.price} placeholder="75.000" onChange={(e) => upd(r.id, { price: e.target.value })} aria-label={t('Harga', 'Price')} />
            <input className={`${inputCls} w-24 max-w-24`} value={r.unit} placeholder="/ sesi" onChange={(e) => upd(r.id, { unit: e.target.value })} aria-label={t('Satuan', 'Unit')} />
            <button type="button" onClick={() => setS({ ...s, rows: s.rows.filter((x) => x.id !== r.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-4" /></button>
          </div>))}
          <button type="button" onClick={() => setS({ ...s, rows: [...s.rows, { id: rowId(), level: '', detail: '', price: '', unit: t('/ sesi', '/ session') }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Baris harga', 'Price row')}</button>
        </div>
        <Field label={t('Keunggulan', 'Perks')} numeric={false} value={s.perks} onChange={(v) => setS({ ...s, perks: v })} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="WhatsApp" numeric={false} value={s.wa} onChange={(v) => setS({ ...s, wa: v })} />
          <Field label="Instagram" numeric={false} value={s.ig} onChange={(v) => setS({ ...s, ig: v })} />
          <Field label={t('Area', 'Area')} numeric={false} value={s.area} onChange={(v) => setS({ ...s, area: v })} />
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <Segmented label={t('Ukuran', 'Size')} value={s.story ? 'story' : 'feed'} options={[{ value: 'feed', label: t('Feed 4:5', 'Feed 4:5') }, { value: 'story', label: t('Story / status 9:16', 'Story / status 9:16') }]} onChange={(v) => setS({ ...s, story: v === 'story' })} />
          <div className="space-y-1 text-sm"><div>{t('Tema', 'Theme')}</div><div className="flex gap-2">{THEMES.map((th, i) => <button key={i} type="button" onClick={() => setS({ ...s, theme: i })} aria-label={`${t('Tema', 'Theme')} ${i + 1}`} aria-pressed={s.theme === i} className={`size-10 rounded-lg border-2 ${s.theme === i ? 'border-brand-2' : 'border-transparent'}`} style={{ background: `linear-gradient(135deg, ${th.bg} 50%, ${th.acc} 50%)` }} />)}</div></div>
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm"><ImagePlus className="size-4" />{t('Foto', 'Photo')}<input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) load(f); e.target.value = '' }} /></label>
          {photo && <button type="button" onClick={() => setPhoto(null)} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><X className="size-4" />{t('Hapus foto', 'Remove photo')}</button>}
        </div>
      </div>
      <div className="space-y-3">
        <canvas ref={cv} className="w-full rounded-xl border" />
        <button type="button" onClick={save} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-brand-fill text-sm font-medium text-brand-ink"><Download className="size-4" />{t('Unduh PNG', 'Download PNG')} {W}×{H}</button>
        <Note>{t('Gambar dibuat di peramban; foto tidak diunggah. Ukuran feed pas untuk Instagram, story untuk Instagram Story dan status WhatsApp.', 'Drawn in the browser; the photo is not uploaded. Feed fits Instagram posts, story fits Instagram Stories and WhatsApp status.')}</Note>
      </div>
    </div>
  )
}
