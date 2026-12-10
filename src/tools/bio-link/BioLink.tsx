import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Download, ImagePlus, Plus, QrCode, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { decodeImage } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { compact, decodeBio, EMPTY_BIO, encodeBio, photoDataUrl, SOCIALS, standaloneHtml, THEMES, type Bio, type Social, type Theme } from './bio'

const KEY = 'bio-link:draft'
/** Longest link a QR code (level L) can still hold comfortably. */
const QR_MAX = 2000

const SOCIAL_NAME: Record<Social, [string, string]> = {
  instagram: ['Instagram', 'Instagram'],
  tiktok: ['TikTok', 'TikTok'],
  x: ['X', 'X'],
  youtube: ['YouTube', 'YouTube'],
  facebook: ['Facebook', 'Facebook'],
  linkedin: ['LinkedIn', 'LinkedIn'],
  whatsapp: ['WhatsApp (nomor)', 'WhatsApp (number)'],
  email: ['Email', 'Email'],
  web: ['Situs web', 'Website'],
}
const THEME_NAME: Record<Theme, [string, string]> = {
  dark: ['Gelap', 'Dark'],
  light: ['Terang', 'Light'],
  lime: ['Lime', 'Lime'],
  sunset: ['Senja', 'Sunset'],
  ocean: ['Laut', 'Ocean'],
  paper: ['Kertas', 'Paper'],
}
const THEME_SWATCH: Record<Theme, string> = {
  dark: '#0b0b0c',
  light: '#f6f6f4',
  lime: '#c8f04a',
  sunset: 'linear-gradient(160deg,#ff7a59,#c2367a,#4b1d6b)',
  ocean: 'linear-gradient(170deg,#0f2f4f,#0b6e8a,#26b3a3)',
  paper: '#f3ead8',
}

const viewerBase = () => new URL(`${import.meta.env.BASE_URL}l/`, location.origin).href

function loadDraft(): Bio {
  try {
    return { ...EMPTY_BIO, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return EMPTY_BIO
  }
}

export default function BioLink() {
  const t = useT()
  const [bio, setBio] = useState<Bio>(loadDraft)
  const [withPhoto, setWithPhoto] = useState(true)
  const [hash, setHash] = useState('')
  const [qr, setQr] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Opening /bio-link/#<data> (the "Edit" link) loads that page into the editor.
  useEffect(() => {
    const h = location.hash.slice(1)
    if (h.length > 20 && !h.startsWith('/'))
      decodeBio(h)
        .then((b) => {
          setBio(b)
          history.replaceState(null, '', location.pathname + location.search)
        })
        .catch(() => {})
  }, [])

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(bio))
    let live = true
    encodeBio(compact(bio, withPhoto)).then((h) => live && setHash(h))
    return () => {
      live = false
    }
  }, [bio, withPhoto])

  const url = `${viewerBase()}#${hash}`
  const editUrl = `${location.origin}${location.pathname}#${hash}`
  const previewSrc = `${import.meta.env.BASE_URL}l/index.html#${hash}`
  const tooLongForQr = url.length > QR_MAX

  useEffect(() => setQr(null), [hash])

  const set = <K extends keyof Bio>(k: K, v: Bio[K]) => setBio((b) => ({ ...b, [k]: v }))
  const setLink = (i: number, j: 0 | 1, v: string) =>
    set('links', bio.links.map((l, n) => (n === i ? ((j === 0 ? [v, l[1]] : [l[0], v]) as [string, string]) : l)))
  const moveLink = (i: number, d: -1 | 1) => {
    const links = [...bio.links]
    const j = i + d
    if (j < 0 || j >= links.length) return
    ;[links[i], links[j]] = [links[j], links[i]]
    set('links', links)
  }
  const socialValue = (k: Social) => bio.socials.find(([s]) => s === k)?.[1] ?? ''
  const setSocial = (k: Social, v: string) =>
    set('socials', [...bio.socials.filter(([s]) => s !== k), [k, v] as [Social, string]].sort((a, b) => SOCIALS.indexOf(a[0]) - SOCIALS.indexOf(b[0])))

  async function pickPhoto(file: File | undefined) {
    if (!file) return
    setError(null)
    try {
      const img = await decodeImage(file)
      set('photo', photoDataUrl(img.source, img.width, img.height))
      img.close()
    } catch {
      setError(t('Foto ini tidak bisa dibaca.', 'This photo could not be read.'))
    }
  }

  async function makeQr() {
    const { qrMatrix, toCanvas } = await import('../qr/render')
    const m = await qrMatrix(url, 'L')
    const c = await toCanvas(m, { fg: '#000000', bg: '#ffffff', margin: 4, style: 'square', logo: null }, 720)
    setQr(c.toDataURL('image/png'))
  }

  async function saveHtml() {
    setError(null)
    try {
      const html = await standaloneHtml(`${import.meta.env.BASE_URL}l/index.html`, compact(bio, true))
      const name = (bio.name.trim() || 'bio-link').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'bio-link'
      downloadBlob(new Blob([html], { type: 'text/html' }), `${name}.html`)
    } catch {
      setError(t('Gagal menyiapkan file. Periksa koneksi lalu coba lagi.', 'Could not prepare the file. Check your connection and try again.'))
    }
  }

  const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm'
  const linksCount = useMemo(() => bio.links.filter(([l, u]) => l.trim() && u.trim()).length, [bio.links])

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-5">
        <section className="flex items-start gap-4">
          <label className="relative grid size-20 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full border bg-muted text-muted-foreground hover:border-brand-2">
            {bio.photo ? <img src={bio.photo} alt="" className="size-full object-cover" /> : <ImagePlus className="size-6" />}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => pickPhoto(e.target.files?.[0])} />
          </label>
          <div className="min-w-0 flex-1 space-y-2">
            <input className={field} placeholder={t('Nama', 'Name')} value={bio.name} maxLength={60} onChange={(e) => set('name', e.target.value)} />
            <textarea
              className={field}
              rows={2}
              maxLength={240}
              placeholder={t('Bio singkat', 'Short bio')}
              value={bio.bio}
              onChange={(e) => set('bio', e.target.value)}
            />
            {bio.photo && (
              <button className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground" onClick={() => set('photo', '')}>
                <X className="size-3" /> {t('Hapus foto', 'Remove photo')}
              </button>
            )}
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">{t('Tautan', 'Links')}</h3>
          {bio.links.map(([label, href], i) => (
            <div key={i} className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-2 sm:flex-nowrap">
              <input className={`${field} sm:w-2/5`} placeholder={t('Judul, mis. Katalog', 'Title, e.g. Shop')} value={label} onChange={(e) => setLink(i, 0, e.target.value)} />
              <input className={`${field} min-w-0 flex-1`} placeholder="https://…" inputMode="url" value={href} onChange={(e) => setLink(i, 1, e.target.value)} />
              <div className="flex">
                <Button size="icon" variant="ghost" aria-label={t('Naikkan', 'Move up')} disabled={i === 0} onClick={() => moveLink(i, -1)}>
                  <ArrowUp className="size-4" />
                </Button>
                <Button size="icon" variant="ghost" aria-label={t('Turunkan', 'Move down')} disabled={i === bio.links.length - 1} onClick={() => moveLink(i, 1)}>
                  <ArrowDown className="size-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={t('Hapus', 'Delete')}
                  onClick={() => set('links', bio.links.length > 1 ? bio.links.filter((_, n) => n !== i) : [['', '']])}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => set('links', [...bio.links, ['', '']])} disabled={bio.links.length >= 20}>
            <Plus className="size-4" /> {t('Tambah tautan', 'Add link')}
          </Button>
        </section>

        <section className="space-y-2">
          <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">{t('Media sosial', 'Social media')}</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {SOCIALS.map((k) => (
              <label key={k} className="block space-y-1 text-xs font-medium text-muted-foreground">
                {t(...SOCIAL_NAME[k])}
                <input
                  className={field}
                  value={socialValue(k)}
                  placeholder={k === 'whatsapp' ? '0812…' : k === 'email' ? 'nama@email.com' : k === 'web' ? 'situsku.com' : '@username'}
                  onChange={(e) => setSocial(k, e.target.value)}
                />
              </label>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <h3 className="font-mono text-xs uppercase tracking-wide text-muted-foreground">{t('Tema', 'Theme')}</h3>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((th) => (
              <button
                key={th}
                onClick={() => set('theme', th)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${bio.theme === th ? 'border-brand-2 text-foreground' : 'text-muted-foreground'}`}
              >
                <span className="size-4 rounded-full border" style={{ background: THEME_SWATCH[th] }} />
                {t(...THEME_NAME[th])}
              </button>
            ))}
          </div>
        </section>
      </div>

      <aside className="h-fit space-y-4 lg:sticky lg:top-20">
        <div className="overflow-hidden rounded-[28px] border-4 border-muted bg-muted">
          <iframe title={t('Pratinjau', 'Preview')} src={previewSrc} className="block h-[560px] w-full" sandbox="allow-scripts allow-popups" />
        </div>

        <div className="space-y-2 rounded-2xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">
            {t(
              'Isi halaman tersimpan di dalam link itu sendiri, tidak di server mana pun. Ubah isinya = link baru.',
              'The page lives inside the link itself, not on any server. Change it and you get a new link.',
            )}
          </p>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={withPhoto} onChange={(e) => setWithPhoto(e.target.checked)} disabled={!bio.photo} />
            {t('Sertakan foto di link', 'Include the photo in the link')}
          </label>
          <p className="font-mono text-xs text-muted-foreground">
            {url.length.toLocaleString()} {t('karakter', 'characters')} · {linksCount} {t('tautan', 'links')}
          </p>
          <div className="flex flex-wrap gap-2">
            <CopyButton text={url} label={t('Salin link', 'Copy link')} disabled={!bio.name.trim()} />
            <a
              href={url}
              target="_blank"
              rel="noopener external"
              className="inline-flex h-8 items-center rounded-md border px-3 text-sm font-medium hover:bg-muted"
            >
              {t('Buka', 'Open')}
            </a>
            <Button variant="outline" onClick={saveHtml} disabled={!bio.name.trim()}>
              <Download className="size-4" /> HTML
            </Button>
            <Button variant="outline" onClick={makeQr} disabled={!bio.name.trim() || tooLongForQr}>
              <QrCode className="size-4" /> QR
            </Button>
          </div>
          {tooLongForQr && (
            <p className="text-xs text-muted-foreground">
              {t('Link terlalu panjang untuk QR. Matikan foto di link agar muat.', 'The link is too long for a QR code. Leave the photo out to fit.')}
            </p>
          )}
          {qr && (
            <div className="space-y-2 pt-2">
              <img src={qr} alt="QR" className="mx-auto w-48 rounded-lg bg-white p-1" />
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={async () => downloadBlob(await (await fetch(qr)).blob(), 'bio-link-qr.png')}
              >
                <Download className="size-4" /> {t('Simpan QR', 'Save QR')}
              </Button>
            </div>
          )}
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>{t('Simpan link edit ini untuk mengubah halaman nanti:', 'Keep this edit link to change the page later:')}</p>
            <CopyButton text={editUrl} variant="outline" label={t('Salin link edit', 'Copy edit link')} disabled={!hash} />
          </div>
          <p className="text-xs text-muted-foreground">
            {t(
              'File HTML bisa diunggah ke hosting gratis (GitHub Pages, Netlify) bila mau alamat sendiri.',
              'Upload the HTML file to free hosting (GitHub Pages, Netlify) for an address of your own.',
            )}
          </p>
        </div>
        {error && <ErrorNote message={error} />}
      </aside>
    </div>
  )
}
