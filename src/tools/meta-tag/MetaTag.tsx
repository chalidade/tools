import { useState, type ReactNode } from 'react'
import { AlertTriangle, Check, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { checks, clip, crumbs, host, metaHtml, robotsTxt, sitemapXml, type Meta } from './meta'

const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'

function Img({ src, className }: { src: string; className: string }) {
  const [bad, setBad] = useState('')
  if (!src || bad === src) return <div className={`${className} grid place-items-center bg-muted text-xs text-muted-foreground`}>1200×630</div>
  return <img src={src} alt="" className={`${className} object-cover`} onError={() => setBad(src)} referrerPolicy="no-referrer" />
}

function Card({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-muted-foreground">{name}</p>
      {children}
    </div>
  )
}

function Previews({ m }: { m: Meta }) {
  const t = useT()
  const title = m.title || t('Judul halaman', 'Page title')
  const desc = m.description || t('Deskripsi singkat halaman muncul di sini.', 'A short description of the page shows up here.')
  const h = host(m.url)
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card name="Google">
        <div className="rounded-xl border bg-card p-4">
          <p className="truncate text-xs text-muted-foreground">{crumbs(m.url || 'https://contoh.com')}</p>
          <p className="mt-1 text-lg leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">{clip(title, 60)}</p>
          <p className="mt-1 text-sm text-muted-foreground">{clip(desc, 160)}</p>
        </div>
      </Card>
      <Card name="WhatsApp">
        <div className="max-w-sm overflow-hidden rounded-xl bg-[#d9fdd3] text-[#111b21]">
          <div className="m-1 overflow-hidden rounded-lg bg-black/5">
            <Img src={m.image} className="h-40 w-full" />
            <div className="space-y-0.5 p-2">
              <p className="line-clamp-2 text-sm font-medium">{title}</p>
              <p className="line-clamp-2 text-xs opacity-70">{desc}</p>
              <p className="text-xs opacity-60">{h}</p>
            </div>
          </div>
          <p className="truncate px-3 pb-2 text-sm text-[#027eb5]">{m.url || 'https://contoh.com'}</p>
        </div>
      </Card>
      <Card name="X (Twitter)">
        <div className="max-w-md overflow-hidden rounded-2xl border bg-card">
          <Img src={m.image} className="aspect-[1.91/1] w-full" />
          <div className="space-y-0.5 p-3 text-sm">
            <p className="text-xs text-muted-foreground">{h}</p>
            <p className="line-clamp-1 font-medium">{title}</p>
            <p className="line-clamp-2 text-muted-foreground">{desc}</p>
          </div>
        </div>
      </Card>
      <Card name="Facebook">
        <div className="max-w-md overflow-hidden border bg-card">
          <Img src={m.image} className="aspect-[1.91/1] w-full" />
          <div className="space-y-0.5 bg-muted/60 p-3">
            <p className="text-xs uppercase text-muted-foreground">{h}</p>
            <p className="line-clamp-2 font-semibold">{title}</p>
            <p className="line-clamp-1 text-sm text-muted-foreground">{desc}</p>
          </div>
        </div>
      </Card>
      <Card name="LinkedIn">
        <div className="max-w-md overflow-hidden rounded-lg border bg-card">
          <Img src={m.image} className="aspect-[1.91/1] w-full" />
          <div className="space-y-0.5 p-3">
            <p className="line-clamp-2 text-sm font-semibold">{title}</p>
            <p className="text-xs text-muted-foreground">{h}</p>
          </div>
        </div>
      </Card>
      <Card name="Telegram">
        <div className="max-w-sm rounded-xl bg-muted p-3">
          <div className="border-l-2 border-[var(--brand-2)] pl-3">
            <p className="text-sm font-semibold text-[var(--brand-2)]">{m.siteName || h}</p>
            <p className="line-clamp-1 text-sm font-medium">{title}</p>
            <p className="line-clamp-3 text-sm text-muted-foreground">{desc}</p>
            <Img src={m.image} className="mt-2 aspect-[1.91/1] w-full rounded-lg" />
          </div>
        </div>
      </Card>
    </div>
  )
}

function Files() {
  const t = useT()
  const [allow, setAllow] = useState(true)
  const [disallow, setDisallow] = useState('/admin\n/private')
  const [urls, setUrls] = useState('https://contoh.com/\nhttps://contoh.com/tentang\nhttps://contoh.com/kontak')
  const [freq, setFreq] = useState('')
  const [lastmod, setLastmod] = useState(true)
  const list = urls.split('\n').map((u) => u.trim()).filter(Boolean)
  let origin = ''
  try {
    origin = new URL(list[0]).origin
  } catch {
    /* no valid first URL */
  }
  const robots = robotsTxt({ allowAll: allow, disallow: disallow.split('\n').map((s) => s.trim()).filter(Boolean), sitemap: origin ? `${origin}/sitemap.xml` : '' })
  const sitemap = sitemapXml(list, lastmod ? new Date().toISOString().slice(0, 10) : '', freq)
  const save = (text: string, name: string, type: string) => downloadBlob(new Blob([text], { type }), name)
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-3">
        <h3 className="font-medium">robots.txt</h3>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={allow} onChange={(e) => setAllow(e.target.checked)} /> {t('Izinkan mesin pencari merayapi situs', 'Allow search engines to crawl the site')}
        </label>
        {allow && (
          <label className="block space-y-1 text-xs text-muted-foreground">
            {t('Path yang dilarang (satu per baris)', 'Disallowed paths (one per line)')}
            <textarea className={`${field} h-24 font-mono`} value={disallow} onChange={(e) => setDisallow(e.target.value)} />
          </label>
        )}
        <pre className="rounded-xl border bg-card p-3 font-mono text-xs whitespace-pre-wrap">{robots}</pre>
        <div className="flex gap-2">
          <CopyButton variant="outline" text={robots} label={t('Salin', 'Copy')} />
          <Button variant="outline" onClick={() => save(robots, 'robots.txt', 'text/plain')}>
            <Download className="size-4" /> robots.txt
          </Button>
        </div>
      </div>
      <div className="space-y-3">
        <h3 className="font-medium">sitemap.xml</h3>
        <label className="block space-y-1 text-xs text-muted-foreground">
          {t('Daftar URL (satu per baris)', 'URL list (one per line)')}
          <textarea className={`${field} h-24 font-mono`} value={urls} onChange={(e) => setUrls(e.target.value)} />
        </label>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={lastmod} onChange={(e) => setLastmod(e.target.checked)} /> lastmod
          </label>
          <label className="flex items-center gap-2">
            changefreq
            <select className={field + ' !w-auto'} value={freq} onChange={(e) => setFreq(e.target.value)}>
              {['', 'daily', 'weekly', 'monthly', 'yearly'].map((f) => (
                <option key={f} value={f}>
                  {f || '—'}
                </option>
              ))}
            </select>
          </label>
        </div>
        <pre className="max-h-56 overflow-auto rounded-xl border bg-card p-3 font-mono text-xs whitespace-pre">{sitemap}</pre>
        <div className="flex gap-2">
          <CopyButton variant="outline" text={sitemap} label={t('Salin', 'Copy')} />
          <Button variant="outline" onClick={() => save(sitemap, 'sitemap.xml', 'application/xml')}>
            <Download className="size-4" /> sitemap.xml
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function MetaTag() {
  const t = useT()
  const [tab, setTab] = useState<'tags' | 'files'>('tags')
  const [m, setM] = useState<Meta>({
    title: 'Toko Kopi Senja — Kopi segar dari petani lokal',
    description: 'Pesan biji kopi sangrai segar langsung dari petani lokal. Gratis ongkir untuk pembelian di atas Rp150.000 ke seluruh Indonesia.',
    url: 'https://contoh.com/kopi',
    image: '',
    siteName: 'Toko Kopi Senja',
    twitter: '',
    lang: 'id_ID',
    type: 'website',
  })
  const set = (patch: Partial<Meta>) => setM({ ...m, ...patch })
  const issues = checks(m)
  const html = metaHtml(m)
  return (
    <div className="space-y-5">
      <Segmented
        label={t('Bagian', 'Section')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'tags', label: t('Meta tag & pratinjau', 'Meta tags & previews') },
          { value: 'files', label: 'robots.txt & sitemap.xml' },
        ]}
      />
      {tab === 'files' ? (
        <Files />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs text-muted-foreground sm:col-span-2">
              {t('Judul', 'Title')}
              <input className={field} value={m.title} onChange={(e) => set({ title: e.target.value })} />
            </label>
            <label className="space-y-1 text-xs text-muted-foreground sm:col-span-2">
              {t('Deskripsi', 'Description')}
              <textarea className={`${field} h-20`} value={m.description} onChange={(e) => set({ description: e.target.value })} />
            </label>
            <label className="space-y-1 text-xs text-muted-foreground">
              URL
              <input className={field} value={m.url} onChange={(e) => set({ url: e.target.value })} />
            </label>
            <label className="space-y-1 text-xs text-muted-foreground">
              {t('Alamat gambar (1200×630)', 'Image address (1200×630)')}
              <input className={field} value={m.image} placeholder="https://contoh.com/og.png" onChange={(e) => set({ image: e.target.value })} />
            </label>
            <label className="space-y-1 text-xs text-muted-foreground">
              {t('Nama situs', 'Site name')}
              <input className={field} value={m.siteName} onChange={(e) => set({ siteName: e.target.value })} />
            </label>
            <label className="space-y-1 text-xs text-muted-foreground">
              {t('Akun X (opsional)', 'X handle (optional)')}
              <input className={field} value={m.twitter} placeholder="@akun" onChange={(e) => set({ twitter: e.target.value })} />
            </label>
          </div>
          <ul className="space-y-1 text-sm">
            {issues.map((w, i) => (
              <li key={i} className={`flex items-start gap-2 ${w.ok ? 'text-muted-foreground' : ''}`}>
                {w.ok ? <Check className="mt-0.5 size-4 shrink-0 text-[var(--brand-2)]" /> : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-500" />}
                {t(w.id, w.en)}
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            {t('Gambar hanya dimuat dari alamat yang kamu isi, untuk pratinjau; tidak ada yang dikirim ke tempat lain.', 'The image is loaded only from the address you typed, for the preview; nothing else is sent anywhere.')}
          </p>
          <Previews m={m} />
          <div className="rounded-xl border bg-card">
            <div className="flex items-center justify-between border-b px-3 py-1.5">
              <span className="font-mono text-xs text-muted-foreground">HTML &lt;head&gt;</span>
              <CopyButton text={html} label={t('Salin tag', 'Copy tags')} />
            </div>
            <pre className="overflow-x-auto p-3 font-mono text-xs whitespace-pre">{html}</pre>
          </div>
        </>
      )}
    </div>
  )
}
