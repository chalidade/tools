// Writes the guides: long-form how-to articles at /guides/<slug>/, each
// leading to one tool, plus the /guides/ index, and adds them to sitemap.xml.
// Run after scripts/seo.mjs (`npm run build` and CI do).
//
//   content/guides/<slug>/index.md   the article: front matter, then Markdown
//   content/guides/<slug>/*.jpg|png  its pictures (real screenshots of the tool),
//                                     copied next to the page
//
// Front matter (one `key: value` per line between --- lines):
//   title        the <title> and <h1>, in the words people search with
//   description  meta description, 140–160 characters
//   date         first published, YYYY-MM-DD (`updated` when revised)
//   tool         the slug of the tool the guide leads to
//   image        the cover picture's file name (also the Open Graph image)
//
// Guides are plain static pages, like /privacy/: they load without the app,
// so they are fast and read the same for a crawler. Links into the app are
// normal page loads (the app's link handler never sees these pages).

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { marked } from 'marked'

const DIST = 'dist'
const SRC = 'content/guides'
const SITE = 'https://lab.covatom.com/'

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function parse(file) {
  const text = readFileSync(file, 'utf8')
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!m) throw new Error(`guides: no front matter in ${file}`)
  const meta = Object.fromEntries(
    m[1]
      .split('\n')
      .filter((l) => l.includes(':'))
      .map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]),
  )
  for (const k of ['title', 'description', 'date', 'tool']) if (!meta[k]) throw new Error(`guides: ${file} has no ${k}`)
  return { meta, body: m[2] }
}

const STYLE = `
  :root { color-scheme: dark; --bg: #09090a; --fg: #ededed; --muted: #a1a1aa; --line: #27272a; --card: #131316; --accent: #c6f432; }
  @media (prefers-color-scheme: light) {
    :root { color-scheme: light; --bg: #fafafa; --fg: #18181b; --muted: #52525b; --line: #e4e4e7; --card: #fff; --accent: #3f6212; }
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 17px/1.7 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
  header { border-bottom: 1px solid var(--line); }
  header div { max-width: 46rem; margin: 0 auto; padding: 0.9rem 1rem; display: flex; justify-content: space-between; gap: 1rem; font-size: 0.95rem; }
  header a { color: var(--fg); text-decoration: none; }
  header strong { font-weight: 650; }
  main { max-width: 46rem; margin: 0 auto; padding: 2rem 1rem 4rem; }
  a { color: var(--accent); }
  h1 { font-size: 2rem; line-height: 1.2; margin: 0 0 0.5rem; letter-spacing: -0.01em; }
  h2 { font-size: 1.35rem; line-height: 1.3; margin: 2.25rem 0 0.5rem; }
  h3 { font-size: 1.1rem; margin: 1.75rem 0 0.4rem; }
  .meta { color: var(--muted); font-size: 0.9rem; margin: 0 0 1.5rem; }
  img { max-width: 100%; height: auto; border-radius: 12px; border: 1px solid var(--line); display: block; margin: 1.25rem 0 0.4rem; }
  figure { margin: 0; }
  em.caption, figcaption { display: block; color: var(--muted); font-size: 0.85rem; font-style: normal; margin-bottom: 1rem; }
  table { border-collapse: collapse; width: 100%; font-size: 0.95rem; margin: 1rem 0; }
  th, td { border-bottom: 1px solid var(--line); padding: 0.45rem 0.5rem; text-align: left; vertical-align: top; }
  code { font: 0.9em ui-monospace, SFMono-Regular, Menlo, monospace; }
  blockquote { margin: 1rem 0; padding: 0.25rem 1rem; border-left: 3px solid var(--accent); color: var(--muted); }
  .cta { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 1rem 1.25rem; margin: 1.5rem 0; }
  .cta a.btn { display: inline-block; background: var(--accent); color: #09090a; font-weight: 600; text-decoration: none; padding: 0.5rem 1rem; border-radius: 10px; margin-top: 0.4rem; }
  .list { list-style: none; padding: 0; }
  .list li { border-bottom: 1px solid var(--line); padding: 1rem 0; }
  .list a { font-size: 1.15rem; font-weight: 600; text-decoration: none; }
  .list p { margin: 0.25rem 0 0; color: var(--muted); }
  footer { max-width: 46rem; margin: 0 auto; padding: 1.5rem 1rem 3rem; color: var(--muted); font-size: 0.9rem; border-top: 1px solid var(--line); }
`

function shell({ title, description, url, image, ld, body }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<link rel="icon" type="image/png" href="/favicon.png">
<meta name="theme-color" content="#09090a">
<meta property="og:type" content="article">
<meta property="og:site_name" content="toowl">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<style>${STYLE}</style>
</head>
<body>
<header><div><a href="/"><strong>toowl</strong></a><span><a href="/guides/">Guides</a> · <a href="/all/">All tools</a></span></div></header>
<main>
${body}
</main>
<footer>toowl: free tools that run in your browser. Your files never leave your device. <a href="/">Open toowl</a> · <a href="/privacy/">Privacy</a> · <a href="https://github.com/chalidade/tools">Source code</a></footer>
</body>
</html>
`
}

const toolName = (() => {
  // Titles from the English registry, read as text so this script needs no TypeScript.
  const src = readFileSync('src/tools/registry-en.ts', 'utf8')
  return (slug) => {
    const m = src.match(new RegExp(`\\n  '?${slug.replace(/[-]/g, '\\-')}'?: \\{\\n    title: '([^']+)'`))
    return m ? m[1] : slug
  }
})()

const guides = existsSync(SRC)
  ? readdirSync(SRC, { withFileTypes: true })
      .filter((d) => d.isDirectory() && existsSync(join(SRC, d.name, 'index.md')))
      .map((d) => ({ slug: d.name, ...parse(join(SRC, d.name, 'index.md')) }))
      .filter((g) => !g.meta.draft)
      .sort((a, b) => b.meta.date.localeCompare(a.meta.date))
  : []

const urls = []
for (const g of guides) {
  const { slug, meta, body } = g
  const url = `${SITE}guides/${slug}/`
  const out = join(DIST, 'guides', slug)
  mkdirSync(out, { recursive: true })
  for (const f of readdirSync(join(SRC, slug))) if (/\.(png|jpe?g|webp|gif|svg)$/i.test(f)) copyFileSync(join(SRC, slug, f), join(out, f))
  const image = meta.image ? `${url}${meta.image}` : `${SITE}og.png`
  const toolUrl = `/${meta.tool}/`
  const name = toolName(meta.tool)
  const cta = `<div class="cta"><strong>${esc(name)}</strong>: free, runs in your browser, nothing uploaded.<br><a class="btn" href="${toolUrl}">Open ${esc(name)}</a></div>`
  const html = marked.parse(body.replace(/\{\{cta\}\}/g, cta), { async: false })
  const updated = meta.updated && meta.updated !== meta.date ? ` · Updated ${meta.updated}` : ''
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: meta.title,
      description: meta.description,
      image,
      datePublished: meta.date,
      dateModified: meta.updated ?? meta.date,
      inLanguage: 'en',
      mainEntityOfPage: url,
      author: { '@type': 'Organization', name: 'toowl', url: SITE },
      publisher: { '@type': 'Organization', name: 'toowl', url: SITE, logo: { '@type': 'ImageObject', url: `${SITE}icon-512.png` } },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'toowl', item: SITE },
        { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE}guides/` },
        { '@type': 'ListItem', position: 3, name: meta.title, item: url },
      ],
    },
  ]
  writeFileSync(
    join(out, 'index.html'),
    shell({
      title: `${meta.title} | toowl`,
      description: meta.description,
      url,
      image,
      ld,
      body: `<article><h1>${esc(meta.title)}</h1><p class="meta">${meta.date}${updated} · ${esc(name)}</p>${html}${body.includes('{{cta}}') ? '' : cta}</article>`,
    }),
  )
  urls.push(`<url><loc>${url}</loc><lastmod>${meta.updated ?? meta.date}</lastmod></url>`)
}

if (guides.length) {
  const list = guides
    .map((g) => `<li><a href="/guides/${g.slug}/">${esc(g.meta.title)}</a><p>${esc(g.meta.description)}</p></li>`)
    .join('')
  mkdirSync(join(DIST, 'guides'), { recursive: true })
  writeFileSync(
    join(DIST, 'guides', 'index.html'),
    shell({
      title: 'Guides: get things done with free browser tools | toowl',
      description: 'Step-by-step guides for PDFs, audio, images and video with toowl: free tools that run in your browser, so your files are never uploaded.',
      url: `${SITE}guides/`,
      image: `${SITE}og.png`,
      ld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'toowl guides', url: `${SITE}guides/` },
      body: `<h1>Guides</h1><p class="meta">How to do everyday file jobs for free, without uploading anything.</p><ul class="list">${list}</ul>`,
    }),
  )
  urls.unshift(`<url><loc>${SITE}guides/</loc><lastmod>${guides[0].meta.updated ?? guides[0].meta.date}</lastmod></url>`)
  const sitemap = join(DIST, 'sitemap.xml')
  writeFileSync(sitemap, readFileSync(sitemap, 'utf8').replace('</urlset>', `${urls.join('\n')}\n</urlset>`))
}
console.log(`guides: ${guides.length} guide(s) → dist/guides/`)
