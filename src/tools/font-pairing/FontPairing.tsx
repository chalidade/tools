import { useEffect, useState } from 'react'
import { Shuffle, Upload } from 'lucide-react'
import { Note } from '@/components/tool/Form'
import { CopyButton } from '@/components/tool/CopyButton'
import { useLang, useT } from '@/lib/i18n'
import { PAIRS, STACKS, cssFamily, cssSnippet, googleQuery, installed, type Font } from './pairs'

// Font pairing: tried-and-tested heading/body combinations from Google Fonts,
// previewed on your own text. Fonts are never fetched from Google: a pair
// shows in the real font when it is installed on this device, in a similar
// system font otherwise (and says so), or in a font file you drop in. Copy
// the CSS, with fallbacks, for your site.

type Slot = 'heading' | 'body'

export default function FontPairing() {
  const t = useT()
  const en = useLang() === 'en'
  const [i, setI] = useState(0)
  const [have, setHave] = useState<Record<string, boolean>>({})
  const [own, setOwn] = useState<Partial<Record<Slot, { family: string; name: string }>>>({})
  const [title, setTitle] = useState(t('Kopi Pagi di Kota Tua', 'Morning Coffee in the Old Town'))
  const [body, setBody] = useState(t('Biji kopi pilihan dari petani lokal, disangrai setiap minggu dan diseduh dengan sabar. Mampir sebentar, pesan secangkir, dan nikmati pagi tanpa terburu-buru.', 'Beans from local farmers, roasted every week and brewed with patience. Stop by, order a cup, and enjoy a morning without rushing.'))
  const [size, setSize] = useState(44)
  const p = PAIRS[i]

  useEffect(() => {
    let live = true
    const names = [...new Set(PAIRS.flatMap((x) => [x.heading.family, x.body.family]))]
    void Promise.all(names.map(async (n) => [n, await installed(n)] as const)).then((r) => live && setHave(Object.fromEntries(r)))
    return () => {
      live = false
    }
  }, [])

  const family = (f: Font, slot?: Slot) => (slot && own[slot] ? `'${own[slot]!.family}', ${STACKS[f.kind]}` : have[f.family] ? cssFamily(f) : STACKS[f.kind])
  const loadOwn = async (slot: Slot, file: File) => {
    const fam = `toowl-own-${slot}-${Date.now()}`
    const face = new FontFace(fam, await file.arrayBuffer())
    await face.load()
    document.fonts.add(face)
    setOwn({ ...own, [slot]: { family: fam, name: file.name } })
  }
  const badge = (f: Font, slot: Slot) =>
    own[slot] ? (
      <span className="text-brand-2">{t('berkasmu', 'your file')}: {own[slot]!.name}</span>
    ) : have[f.family] ? (
      <span className="text-emerald-600 dark:text-emerald-400">{t('terpasang di perangkat', 'installed here')}</span>
    ) : (
      <span className="text-amber-700 dark:text-amber-400">{t('belum terpasang, pratinjau pakai font serupa', 'not installed, previewed with a similar font')}</span>
    )

  return (
    <div className="space-y-5">
      <div className="space-y-4 rounded-xl border p-5">
        <h2 contentEditable suppressContentEditableWarning onBlur={(e) => setTitle(e.currentTarget.textContent || '')} style={{ fontFamily: family(p.heading, 'heading'), fontSize: size, lineHeight: 1.1, fontWeight: 700 }} className="outline-none">{title}</h2>
        <p contentEditable suppressContentEditableWarning onBlur={(e) => setBody(e.currentTarget.textContent || '')} style={{ fontFamily: family(p.body, 'body'), fontSize: 17, lineHeight: 1.65 }} className="text-muted-foreground outline-none">{body}</p>
      </div>
      <div className="grid gap-3 text-xs sm:grid-cols-2">
        {(['heading', 'body'] as Slot[]).map((slot) => (
          <div key={slot} className="space-y-1 rounded-xl border p-3">
            <p className="text-muted-foreground">{slot === 'heading' ? t('Judul', 'Heading') : t('Isi', 'Body')}</p>
            <p className="text-base font-medium">{p[slot].family}</p>
            <p>{badge(p[slot], slot)}</p>
            <label className="inline-flex cursor-pointer items-center gap-1 text-brand-2">
              <Upload className="size-3.5" />{t('Coba font dari berkas (.ttf/.otf/.woff)', 'Try a font file (.ttf/.otf/.woff)')}
              <input type="file" accept=".ttf,.otf,.woff,.woff2,font/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void loadOwn(slot, f).catch(() => undefined); e.target.value = '' }} />
            </label>
            {own[slot] && <button type="button" onClick={() => setOwn({ ...own, [slot]: undefined })} className="ml-3 text-muted-foreground underline">{t('lepas', 'remove')}</button>}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-muted-foreground">{t('Ukuran judul', 'Heading size')}<input type="range" min={24} max={80} value={size} onChange={(e) => setSize(Number(e.target.value))} /></label>
        <button type="button" onClick={() => setI((i + 1 + Math.floor(Math.random() * (PAIRS.length - 1))) % PAIRS.length)} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><Shuffle className="size-4" />{t('Acak', 'Shuffle')}</button>
        <CopyButton text={cssSnippet(p)} label={t('Salin CSS', 'Copy CSS')} variant="outline" />
        <CopyButton text={`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${googleQuery(p)}&display=swap">`} label={t('Salin tag <link>', 'Copy <link> tag')} variant="outline" />
      </div>
      <p className="text-xs text-muted-foreground">{en ? p.why[1] : p.why[0]}</p>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {PAIRS.map((x, k) => (
          <button key={k} type="button" onClick={() => setI(k)} className={`rounded-xl border p-3 text-left ${k === i ? 'border-brand-2' : ''}`}>
            <span className="block truncate text-xl font-bold" style={{ fontFamily: family(x.heading) }}>{x.heading.family}</span>
            <span className="block truncate text-sm" style={{ fontFamily: family(x.body) }}>{x.body.family}</span>
            <span className="mt-1 block text-[11px] text-muted-foreground">{en ? x.mood[1] : x.mood[0]}</span>
          </button>
        ))}
      </div>
      <Note>{t('Semua font dari Google Fonts berlisensi Open Font License, bebas dipakai komersial. Situs ini tidak mengunduh font dari Google: pratinjau memakai font yang terpasang di perangkatmu, font sistem yang mirip, atau berkas font yang kamu pilih. Tag <link> untuk dipasang di situsmu sendiri.', 'Every font here is from Google Fonts under the Open Font License, free for commercial use. This site does not download fonts from Google: the preview uses fonts installed on your device, a similar system font, or a font file you pick. The <link> tag is for your own site.')}</Note>
    </div>
  )
}
