export interface Meta {
  title: string
  description: string
  url: string
  image: string
  siteName: string
  twitter: string
  lang: string
  type: 'website' | 'article'
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function metaHtml(m: Meta): string {
  const l: string[] = []
  if (m.title) l.push(`<title>${esc(m.title)}</title>`)
  if (m.description) l.push(`<meta name="description" content="${esc(m.description)}">`)
  if (m.url) l.push(`<link rel="canonical" href="${esc(m.url)}">`)
  l.push('')
  l.push(`<meta property="og:type" content="${m.type}">`)
  if (m.title) l.push(`<meta property="og:title" content="${esc(m.title)}">`)
  if (m.description) l.push(`<meta property="og:description" content="${esc(m.description)}">`)
  if (m.url) l.push(`<meta property="og:url" content="${esc(m.url)}">`)
  if (m.image) l.push(`<meta property="og:image" content="${esc(m.image)}">`)
  if (m.siteName) l.push(`<meta property="og:site_name" content="${esc(m.siteName)}">`)
  if (m.lang) l.push(`<meta property="og:locale" content="${esc(m.lang.replace('-', '_'))}">`)
  l.push('')
  l.push(`<meta name="twitter:card" content="${m.image ? 'summary_large_image' : 'summary'}">`)
  if (m.title) l.push(`<meta name="twitter:title" content="${esc(m.title)}">`)
  if (m.description) l.push(`<meta name="twitter:description" content="${esc(m.description)}">`)
  if (m.image) l.push(`<meta name="twitter:image" content="${esc(m.image)}">`)
  if (m.twitter) l.push(`<meta name="twitter:site" content="${esc(m.twitter.startsWith('@') ? m.twitter : '@' + m.twitter)}">`)
  return l.join('\n')
}

export interface Warning {
  id: string
  en: string
  ok: boolean
}

/** Length checks against what search engines and apps usually show. */
export function checks(m: Meta): Warning[] {
  const out: Warning[] = []
  const t = m.title.trim().length
  const d = m.description.trim().length
  out.push({ ok: t >= 15 && t <= 60, id: `Judul ${t} karakter (ideal 15–60; Google memotong sekitar 60).`, en: `Title is ${t} characters (ideal 15–60; Google cuts around 60).` })
  out.push({ ok: d >= 70 && d <= 160, id: `Deskripsi ${d} karakter (ideal 70–160; dipotong sekitar 160).`, en: `Description is ${d} characters (ideal 70–160; cut around 160).` })
  out.push({ ok: /^https?:\/\//i.test(m.url), id: 'URL harus lengkap dengan https://.', en: 'The URL must be absolute, with https://.' })
  out.push({ ok: !m.image || /^https:\/\//i.test(m.image), id: 'Alamat gambar sebaiknya https:// dan lengkap (bukan path relatif).', en: 'The image address should be a full https:// URL, not a relative path.' })
  out.push({ ok: !!m.image, id: 'Tanpa gambar, pratinjau di WhatsApp, Facebook dan X tampil kecil. Pakai 1200×630 px.', en: 'Without an image the previews on WhatsApp, Facebook and X are small. Use 1200×630 px.' })
  return out
}

export const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url.replace(/^https?:\/\//, '').split('/')[0] || 'contoh.com'
  }
}

export function crumbs(url: string): string {
  try {
    const u = new URL(url)
    return [u.hostname, ...u.pathname.split('/').filter(Boolean)].join(' › ')
  } catch {
    return url
  }
}

export const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s)

function xml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

export function robotsTxt(opts: { allowAll: boolean; disallow: string[]; sitemap: string }): string {
  const l = ['User-agent: *']
  if (!opts.allowAll) l.push('Disallow: /')
  else if (opts.disallow.length) for (const p of opts.disallow) l.push(`Disallow: ${p.startsWith('/') ? p : '/' + p}`)
  else l.push('Disallow:')
  if (opts.sitemap) l.push('', `Sitemap: ${opts.sitemap}`)
  return l.join('\n') + '\n'
}

export function sitemapXml(urls: string[], lastmod: string, changefreq: string): string {
  const rows = urls
    .map((u) => u.trim())
    .filter(Boolean)
    .map((u) => `  <url>\n    <loc>${xml(u)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}${changefreq ? `\n    <changefreq>${changefreq}</changefreq>` : ''}\n  </url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`
}
