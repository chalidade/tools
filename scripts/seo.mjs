// scripts/seo.mjs — runs after `vite build`. Writes one real page per tool and
// language, so search engines can list each tool on its own and a visitor who
// clicks a result lands straight in that tool:
//
//   dist/index.html, dist/en/index.html               home (id, en)
//   dist/all/index.html, dist/en/all/index.html       all tools (id, en)
//   dist/embed/index.html, dist/en/embed/index.html   for website owners (id, en)
//   dist/api/index.html, dist/en/api/index.html       paid APIs on Apify (id, en)
//   dist/<slug>/index.html, dist/en/<slug>/index.html each tool (id, en)
//   dist/<slug>/manifest.webmanifest (+ en), app-icon-192/512.png   the tool as an app of its own
//   dist/404.html                                     unknown paths load the app
//   dist/sitemap.xml                                  every page, with hreflang
//
// Each page is the built index.html with its own title, description,
// canonical, hreflang, Open Graph and JSON-LD, plus the page's text as static
// HTML inside #root (React replaces it on load; index.html keeps it hidden
// from visitors whose browser runs the app, so it never flashes). The text comes from
// src/lib/seo.ts — the same module the app renders — loaded through Vite so
// the TypeScript registry is read as-is.
//
//   node scripts/seo.mjs [--base=/tools/]   (base must match `vite build --base`)

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import sharp from 'sharp'
import { createServer } from 'vite'

const base = process.argv.find((a) => a.startsWith('--base='))?.slice(7) ?? '/'
const DIST = 'dist'

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true, include: [] },
})
const seo = await vite.ssrLoadModule('/src/lib/seo.ts')
const { TOOLS, TOOL_PAGES, CATEGORIES, toolText, categoryText } = await vite.ssrLoadModule('/src/tools/registry.ts')
const license = await vite.ssrLoadModule('/src/lib/license.ts')
const apify = await vite.ssrLoadModule('/src/lib/apify.ts')
await vite.close()

const template = readFileSync(join(DIST, 'index.html'), 'utf8')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const href = (slug, lang) => `${base}${lang === 'en' ? 'en/' : ''}${slug ? `${slug}/` : ''}`

/** Replaces one attribute of the single tag that matches `tag`; fails loudly if the template changed. */
function setAttr(html, tag, attr, value) {
  const re = new RegExp(`(<${tag}[^>]*?\\s${attr}=")[^"]*(")`)
  if (!re.test(html)) throw new Error(`seo.mjs: no <${tag} …${attr}> in dist/index.html`)
  return html.replace(re, `$1${esc(value)}$2`)
}

function page(meta, body, { noindex = false } = {}) {
  const url = seo.absoluteUrl(meta.slug, meta.lang)
  let html = template.replace(/<html lang="[^"]*"/, `<html lang="${meta.lang}"`)
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`)
  html = setAttr(html, 'meta name="description"', 'content', meta.description)
  html = setAttr(html, 'meta property="og:url"', 'content', url)
  html = setAttr(html, 'meta property="og:title"', 'content', meta.title)
  html = setAttr(html, 'meta property="og:description"', 'content', meta.description)
  html = setAttr(html, 'meta property="og:locale"', 'content', meta.lang === 'en' ? 'en_US' : 'id_ID')
  html = setAttr(html, 'meta name="twitter:title"', 'content', meta.title)
  html = setAttr(html, 'meta name="twitter:description"', 'content', meta.description)
  html = setAttr(html, 'link rel="canonical"', 'href', url)
  html = setAttr(html, 'link rel="alternate" hreflang="id"', 'href', seo.absoluteUrl(meta.slug, 'id'))
  html = setAttr(html, 'link rel="alternate" hreflang="en"', 'href', seo.absoluteUrl(meta.slug, 'en'))
  html = setAttr(html, 'link rel="alternate" hreflang="x-default"', 'href', seo.absoluteUrl(meta.slug, 'id'))
  const ld = JSON.stringify(seo.structuredData(meta)).replace(/</g, '\\u003c')
  html = html.replace(/<script type="application\/ld\+json">[^<]*<\/script>/, `<script type="application/ld+json">${ld}</script>`)
  if (noindex) html = html.replace('</title>', '</title>\n    <meta name="robots" content="noindex" />')
  if (!html.includes('<div id="root"></div>')) throw new Error('seo.mjs: no empty #root in dist/index.html')
  return html.replace('<div id="root"></div>', `<div id="root"><div data-prerender>${body}</div></div>`)
}

function write(path, html) {
  mkdirSync(dirname(join(DIST, path)), { recursive: true })
  writeFileSync(join(DIST, path), html)
}

const MAIN = 'mx-auto max-w-5xl px-5 py-10 sm:px-6 sm:py-14'
const LINK = 'text-muted-foreground hover:text-foreground'

function homeBody(lang) {
  const meta = seo.homeMeta(lang)
  const sections = CATEGORIES.map((c) => {
    const items = TOOLS.filter((t) => t.category === c.id)
      .map((t) => {
        const text = toolText(t, lang)
        return `<li><a class="${LINK}" href="${href(t.slug, lang)}">${esc(text.title)}</a> — ${esc(text.description)}</li>`
      })
      .join('')
    return `<h2 class="mt-8 text-lg font-semibold">${esc(categoryText(c.id, lang).title)}</h2><ul class="mt-3 space-y-1.5 text-sm">${items}</ul>`
  }).join('')
  return `<main class="${MAIN}"><h1 class="text-3xl font-semibold tracking-tight">${esc(meta.title)}</h1><p class="mt-3 text-muted-foreground">${esc(meta.description)}</p>${sections}</main>`
}

function toolBody(tool, lang) {
  const text = toolText(tool, lang)
  const en = lang === 'en'
  const points = seo.aboutPoints(tool, lang).map((p) => `<li>${esc(p)}</li>`).join('')
  const faq = seo
    .toolFaq(tool, lang)
    .map((f) => `<dt class="font-medium">${esc(f.q)}</dt><dd class="mt-1 mb-4 text-muted-foreground">${esc(f.a)}</dd>`)
    .join('')
  const related = seo
    .relatedTools(tool)
    .map((t) => `<li><a class="${LINK}" href="${href(t.slug, lang)}">${esc(toolText(t, lang).title)}</a></li>`)
    .join('')
  const popular = seo
    .popularTools(tool)
    .map((t) => `<li><a class="${LINK}" href="${href(t.slug, lang)}">${esc(toolText(t, lang).title)}</a></li>`)
    .join('')
  return `<main class="${MAIN}">
<a class="text-sm ${LINK}" href="${href('all', lang)}">← ${en ? 'All tools' : 'Semua tools'}</a>
<h1 class="mt-8 text-3xl font-semibold tracking-tight sm:text-4xl">${esc(text.title)}</h1>
<p class="mt-1 text-muted-foreground">${esc(text.description)}</p>
<p class="mt-3 font-mono text-xs text-muted-foreground">${esc(text.formats)}</p>
<h2 class="mt-10 text-lg font-semibold">${en ? 'Why it is safe to use' : 'Kenapa aman dipakai'}</h2>
<ul class="mt-3 space-y-1.5 text-sm text-muted-foreground">${points}</ul>
${faq ? `<h2 class="mt-8 text-lg font-semibold">${esc(seo.faqHeading(lang))}</h2><dl class="mt-3 text-sm">${faq}</dl>` : ''}
${related ? `<h2 class="mt-8 text-lg font-semibold">${esc(seo.relatedHeading(tool, lang))}</h2><ul class="mt-3 space-y-1.5 text-sm">${related}</ul>` : ''}
${popular ? `<h2 class="mt-8 text-lg font-semibold">${esc(seo.popularHeading(lang))}</h2><ul class="mt-3 space-y-1.5 text-sm">${popular}</ul>` : ''}
</main>`
}

function embedBody(lang) {
  const meta = seo.embedMeta(lang)
  const en = lang === 'en'
  const offers = license
    .licenseProducts()
    .map((p) => {
      const n = license.productCount(p, TOOLS)
      const what = p.scope === 'one' ? (en ? 'one tool of your choice' : 'satu tool pilihanmu') : `${n} ${en ? 'tools' : 'tool'}`
      return `<li><a class="${LINK}" href="${esc(p.url)}">${esc(p.name[en ? 1 : 0])}</a> — ${esc(p.price)}, ${what}</li>`
    })
    .join('')
  const faq = seo
    .embedFaq(lang)
    .map((f) => `<dt class="font-medium">${esc(f.q)}</dt><dd class="mt-1 mb-4 text-muted-foreground">${esc(f.a)}</dd>`)
    .join('')
  return `<main class="${MAIN}">
<h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">${esc(meta.title)}</h1>
<p class="mt-3 text-muted-foreground">${esc(meta.description)}</p>
<h2 class="mt-10 text-lg font-semibold">${en ? 'License prices' : 'Harga lisensi'}</h2>
<ul class="mt-3 space-y-1.5 text-sm">${offers}</ul>
<h2 class="mt-8 text-lg font-semibold">${en ? 'Questions' : 'Pertanyaan umum'}</h2><dl class="mt-3 text-sm">${faq}</dl>
</main>`
}

function apiBody(lang) {
  const meta = seo.apiMeta(lang)
  const en = lang === 'en'
  const i = en ? 1 : 0
  const live = apify
    .publishedActors()
    .map((a) => `<li><a class="${LINK}" href="${esc(apify.actorPageUrl(a))}" rel="sponsored noopener">${esc(a.title[i])}</a> — ${esc(a.blurb[i])} ${esc(apify.perThousand(a, lang))}</li>`)
    .join('')
  const soon = apify.APIFY_CATALOG.filter((a) => !a.published)
    .map((a) => `<li>${esc(a.title[i])} — ${esc(a.blurb[i])}</li>`)
    .join('')
  const faq = seo
    .apiFaq(lang)
    .map((f) => `<dt class="font-medium">${esc(f.q)}</dt><dd class="mt-1 mb-4 text-muted-foreground">${esc(f.a)}</dd>`)
    .join('')
  return `<main class="${MAIN}">
<h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">${esc(meta.title)}</h1>
<p class="mt-3 text-muted-foreground">${esc(meta.description)}</p>
<h2 class="mt-10 text-lg font-semibold">${en ? 'Available APIs' : 'API yang tersedia'}</h2>
<ul class="mt-3 space-y-1.5 text-sm">${live}</ul>
${soon ? `<h2 class="mt-8 text-lg font-semibold">${en ? 'Coming soon' : 'Segera hadir'}</h2><ul class="mt-3 space-y-1.5 text-sm text-muted-foreground">${soon}</ul>` : ''}
<h2 class="mt-8 text-lg font-semibold">${en ? 'Questions' : 'Pertanyaan umum'}</h2><dl class="mt-3 text-sm">${faq}</dl>
</main>`
}

// One tool installed as its own app (src/lib/install.ts): a manifest beside
// each tool page, with the tool's name, its own `id` (so it installs next to
// the whole of toowl, in either language) and an icon drawn from the tool's
// registry icon in the site's colours. Scope stays the whole site, so links
// to other tools open inside the app.
const INK = '#09090a'
const LIME = '#c6ff3a'
async function appIcons(tool) {
  const glyph = renderToStaticMarkup(createElement(tool.icon, { size: 24, color: LIME, strokeWidth: 2 }))
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="${INK}"/><g transform="translate(136 136) scale(10)">${glyph}</g></svg>`
  for (const size of [192, 512]) {
    const png = await sharp(Buffer.from(svg), { density: 144 }).resize(size, size).png({ compressionLevel: 9, palette: true }).toBuffer()
    mkdirSync(join(DIST, tool.slug), { recursive: true })
    writeFileSync(join(DIST, tool.slug, `app-icon-${size}.png`), png)
  }
}
function appManifest(tool, lang) {
  const text = toolText(tool, lang)
  const icon = (size, purpose) => ({ src: `${base}${tool.slug}/app-icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose })
  return JSON.stringify({
    id: `${base}${tool.slug}/`,
    name: text.title,
    short_name: text.title,
    description: text.description,
    start_url: `${href(tool.slug, lang)}?app=1`,
    scope: base,
    display: 'standalone',
    orientation: 'any',
    background_color: INK,
    theme_color: INK,
    lang,
    dir: 'ltr',
    categories: ['utilities', 'productivity'],
    icons: [icon(192, 'any'), icon(512, 'any'), icon(512, 'maskable')],
  })
}
for (const tool of TOOL_PAGES) {
  await appIcons(tool)
  for (const lang of ['id', 'en']) write(`${lang === 'en' ? 'en/' : ''}${tool.slug}/manifest.webmanifest`, appManifest(tool, lang))
}

const urls = []
for (const lang of ['id', 'en']) {
  write(lang === 'en' ? 'en/index.html' : 'index.html', page(seo.homeMeta(lang), homeBody(lang)))
  // /all/ is the full catalogue in the app; for crawlers it is the home page (canonical points there).
  write(`${lang === 'en' ? 'en/' : ''}all/index.html`, page(seo.homeMeta(lang), homeBody(lang)))
  write(`${lang === 'en' ? 'en/' : ''}${seo.EMBED_SLUG}/index.html`, page(seo.embedMeta(lang), embedBody(lang)))
  write(`${lang === 'en' ? 'en/' : ''}${seo.API_SLUG}/index.html`, page(seo.apiMeta(lang), apiBody(lang)))
  for (const tool of TOOL_PAGES) write(`${lang === 'en' ? 'en/' : ''}${tool.slug}/index.html`, page(seo.toolMeta(tool, lang), toolBody(tool, lang)))
}
write('404.html', page(seo.homeMeta('id'), homeBody('id'), { noindex: true }))

for (const slug of ['', seo.EMBED_SLUG, seo.API_SLUG, ...TOOL_PAGES.map((t) => t.slug)]) {
  const alt = ['id', 'en']
    .map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${seo.absoluteUrl(slug, l)}"/>`)
    .concat(`<xhtml:link rel="alternate" hreflang="x-default" href="${seo.absoluteUrl(slug, 'id')}"/>`)
    .join('')
  for (const lang of ['id', 'en']) urls.push(`<url><loc>${seo.absoluteUrl(slug, lang)}</loc>${alt}</url>`)
}
// Static page for WordPress site owners (public/wordpress/index.html).
urls.push(`<url><loc>${seo.absoluteUrl('', 'id')}wordpress/</loc></url>`)
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
)
console.log(`seo: ${urls.length} pages (${TOOLS.length} tools + ${TOOL_PAGES.length - TOOLS.length} landing pages × 2 languages + homes + embed + api), sitemap.xml, 404.html — base ${base}`)
