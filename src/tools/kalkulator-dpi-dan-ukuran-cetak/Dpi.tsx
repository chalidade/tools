import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { FileDrop } from '@/components/tool/FileDrop'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { locale, useLang, useT } from '@/lib/i18n'
import { PAPERS, cmFor, dpiFor, embeddedDpi, grade, pxFor } from './dpi'

// Print size from pixels and DPI, the pixels a print needs, or a photo
// checked against common paper and photo sizes (4R, A4, pasfoto…): the DPI
// each would print at and whether that is sharp enough. Reads the DPI stored
// in a JPEG or PNG too. The photo never leaves the device.

interface Img {
  name: string
  w: number
  h: number
  dpi: number | null
}

export default function Dpi() {
  const t = useT()
  const en = useLang() === 'en'
  const [mode, setMode] = useState<'size' | 'px' | 'photo'>('photo')
  const [px, setPx] = useState({ w: '3000', h: '2000' })
  const [cm, setCm] = useState({ w: '21', h: '29,7' })
  const [dpi, setDpi] = useState('300')
  const [img, setImg] = useState<Img | null>(null)
  const [err, setErr] = useState('')
  const d = num(dpi) || 300

  const open = async (files: File[]) => {
    const f = files[0]
    setErr('')
    try {
      const head = new Uint8Array(await f.slice(0, 256 * 1024).arrayBuffer())
      const bmp = await createImageBitmap(f)
      setImg({ name: f.name, w: bmp.width, h: bmp.height, dpi: embeddedDpi(head) })
      bmp.close()
    } catch {
      setErr(t('Gambar tidak bisa dibaca.', 'The image could not be read.'))
    }
  }
  const tone: Record<ReturnType<typeof grade>, [string, string, string]> = {
    great: [t('Tajam', 'Sharp'), 'text-emerald-600 dark:text-emerald-400', '≥ 300'],
    good: [t('Bagus', 'Good'), 'text-emerald-600 dark:text-emerald-400', '200–300'],
    poster: [t('Cukup untuk dilihat dari jauh', 'Fine from a distance'), 'text-amber-600 dark:text-amber-400', '120–200'],
    low: [t('Pecah', 'Pixelated'), 'text-red-600 dark:text-red-400', '< 120'],
  }
  const cmText = (v: number) => `${fmt(v, 1)} cm`

  return (
    <div className="space-y-5">
      <Segmented label={t('Hitung', 'Calculate')} value={mode} onChange={setMode} options={[{ value: 'photo', label: t('Cek foto untuk dicetak', 'Check a photo for print') }, { value: 'size', label: t('Piksel → ukuran cetak', 'Pixels → print size') }, { value: 'px', label: t('Ukuran cetak → piksel', 'Print size → pixels') }]} />
      {mode !== 'photo' && <div className="max-w-40"><Field label="DPI / PPI" value={dpi} onChange={setDpi} /></div>}

      {mode === 'size' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('Lebar (px)', 'Width (px)')} value={px.w} onChange={(v) => setPx({ ...px, w: v })} />
            <Field label={t('Tinggi (px)', 'Height (px)')} value={px.h} onChange={(v) => setPx({ ...px, h: v })} />
          </div>
          <Stats cols={3}>
            <Stat label={t('Ukuran cetak', 'Print size')} value={`${fmt(cmFor(num(px.w), d), 1)} × ${fmt(cmFor(num(px.h), d), 1)} cm`} />
            <Stat label={t('Dalam inci', 'In inches')} value={`${fmt(num(px.w) / d)} × ${fmt(num(px.h) / d)} in`} />
            <Stat label={t('Megapiksel', 'Megapixels')} value={fmt((num(px.w) * num(px.h)) / 1e6, 1)} />
          </Stats>
        </>
      )}

      {mode === 'px' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('Lebar (cm)', 'Width (cm)')} value={cm.w} onChange={(v) => setCm({ ...cm, w: v })} />
            <Field label={t('Tinggi (cm)', 'Height (cm)')} value={cm.h} onChange={(v) => setCm({ ...cm, h: v })} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PAPERS.map((p) => (
              <button key={p.name[0]} type="button" onClick={() => setCm({ w: String(p.w).replace('.', ','), h: String(p.h).replace('.', ',') })} className="rounded-full border px-2.5 py-1 text-xs">{en ? p.name[1] : p.name[0]}</button>
            ))}
          </div>
          <Stats cols={2}>
            <Stat label={t('Piksel yang dibutuhkan', 'Pixels needed')} value={`${pxFor(num(cm.w), d).toLocaleString(locale())} × ${pxFor(num(cm.h), d).toLocaleString(locale())} px`} />
            <Stat label={t('Megapiksel', 'Megapixels')} value={fmt((pxFor(num(cm.w), d) * pxFor(num(cm.h), d)) / 1e6, 1)} />
          </Stats>
        </>
      )}

      {mode === 'photo' && (
        <>
          <FileDrop accept="image/*" label={t('Pilih foto untuk dicek', 'Choose a photo to check')} onFiles={open} />
          {err && <ErrorNote message={err} />}
          {img && (
            <>
              <Stats cols={3}>
                <Stat label={img.name} value={`${img.w.toLocaleString(locale())} × ${img.h.toLocaleString(locale())} px`} sub={`${fmt((img.w * img.h) / 1e6, 1)} MP`} />
                <Stat label={t('DPI di berkas', 'DPI in the file')} value={img.dpi ?? '—'} sub={img.dpi ? `${cmText(cmFor(img.w, img.dpi))} × ${cmText(cmFor(img.h, img.dpi))}` : t('tidak tercatat', 'not stored')} />
                <Stat label={t('Maks. tajam di 300 DPI', 'Max sharp size at 300 DPI')} value={`${fmt(cmFor(img.w, 300), 1)} × ${fmt(cmFor(img.h, 300), 1)} cm`} />
              </Stats>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[420px] text-sm">
                  <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Ukuran', 'Size')}</th><th>cm</th><th className="text-right">DPI</th><th className="pl-3">{t('Hasil', 'Result')}</th></tr></thead>
                  <tbody className="divide-y">
                    {PAPERS.map((p) => {
                      // Turn the paper to match the photo: landscape photo, landscape print.
                      const land = img.w > img.h
                      const [pw, ph] = land ? [p.h, p.w] : [p.w, p.h]
                      // Fill the paper (crop the overflow): the tighter side decides.
                      const v = Math.min(dpiFor(img.w, pw), dpiFor(img.h, ph))
                      const g = tone[grade(v)]
                      return (
                        <tr key={p.name[0]}>
                          <td className="py-1">{en ? p.name[1] : p.name[0]}</td>
                          <td className="text-muted-foreground">{fmt(pw, 1)} × {fmt(ph, 1)}</td>
                          <td className="text-right tabular-nums">{Math.round(v)}</td>
                          <td className={`pl-3 ${g[1]}`}>{g[0]}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
      <Note>{t('Patokan: 300 DPI untuk foto dan cetakan yang dilihat dekat, 200 DPI masih bagus, 120–150 DPI cukup untuk poster dan banner yang dilihat dari jauh. Angka DPI di berkas hanya catatan; yang menentukan ketajaman adalah jumlah piksel dibagi ukuran cetak.', 'Rule of thumb: 300 DPI for photos and prints seen up close, 200 still looks good, 120–150 is enough for posters and banners seen from afar. The DPI stored in a file is only a note; sharpness comes from pixels divided by print size.')}</Note>
    </div>
  )
}
