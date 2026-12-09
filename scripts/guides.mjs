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

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { marked } from "marked";
import sharp from "sharp";

const DIST = "dist";
const SRC = "content/guides";
const SITE = "https://lab.covatom.com/";

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function parse(file) {
  const text = readFileSync(file, "utf8");
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`guides: no front matter in ${file}`);
  const meta = Object.fromEntries(
    m[1]
      .split("\n")
      .filter((l) => l.includes(":"))
      .map((l) => [
        l.slice(0, l.indexOf(":")).trim(),
        l.slice(l.indexOf(":") + 1).trim(),
      ]),
  );
  for (const k of ["title", "description", "date", "tool"])
    if (!meta[k]) throw new Error(`guides: ${file} has no ${k}`);
  return { meta, body: m[2] };
}

// The look is the site's own: the same tokens as src/theme.css, the Geist
// files the app build already emitted, the monogram from Logo.tsx, and the
// theme the visitor chose in the app (localStorage `theme`, dark by default).
const STYLE = `
  @font-face { font-family: Geist; font-style: normal; font-weight: 100 900; font-display: swap; src: url("__SANS__") format("woff2"); }
  @font-face { font-family: "Geist Mono"; font-style: normal; font-weight: 100 900; font-display: swap; src: url("__MONO__") format("woff2"); }
  :root { color-scheme: light; --bg: #fafafa; --fg: #0b0b0c; --card: #fff; --muted: #f1f1f2; --muted-fg: #66666b; --accent: #ececee; --line: #e3e3e6; --brand: #3f7d00; --fill: #c6ff3a; --ink: #0b0b0c; --dot: #0b0b0c14; --btn: #0b0b0c; --btn-fg: #fafafa;
    --sans: Geist, ui-sans-serif, system-ui, sans-serif; --mono: "Geist Mono", ui-monospace, monospace; }
  :root.dark { color-scheme: dark; --bg: #09090a; --fg: #ededee; --card: #121213; --muted: #19191b; --muted-fg: #8e8e93; --accent: #1d1d1f; --line: #ffffff17; --brand: #c6ff3a; --dot: #ffffff12; --btn: #c6ff3a; --btn-fg: #0b0b0c; }
  *, *::before, *::after { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; -webkit-tap-highlight-color: transparent; scroll-padding-top: 5rem; }
  body { margin: 0; background: var(--bg); color: var(--fg); font: 16px/1.75 var(--sans); font-feature-settings: "ss01", "cv11"; -webkit-font-smoothing: antialiased; }
  ::selection { background: color-mix(in oklch, var(--brand) 28%, transparent); }
  a { color: inherit; }
  svg { width: 1rem; height: 1rem; flex: none; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }

  .top { position: sticky; top: 0; z-index: 40; border-bottom: 1px solid var(--line); background: color-mix(in srgb, var(--bg) 85%, transparent); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); }
  .top > div { max-width: 72rem; height: 3.5rem; margin: 0 auto; padding: 0 1rem; display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
  .logo { display: flex; border-radius: 6px; }
  .logo svg { height: 2rem; width: auto; fill: currentColor; stroke: none; }
  .top nav { display: flex; align-items: center; gap: 0.25rem; }
  .item { display: flex; align-items: center; gap: 0.5rem; height: 2.25rem; padding: 0 0.75rem; border: 0; border-radius: 0.625rem; background: none; color: var(--muted-fg); font: 500 0.875rem var(--sans); text-decoration: none; cursor: pointer; transition: background-color 0.15s, color 0.15s; }
  .item:hover, .item[aria-current] { background: var(--accent); color: var(--fg); }
  .item.sq { width: 2.25rem; padding: 0; justify-content: center; }
  .item svg { width: 1.125rem; height: 1.125rem; }
  .dark .i-moon, :root:not(.dark) .i-sun { display: none; }

  .wrap { position: relative; }
  .dots { position: absolute; inset: 0 0 auto; height: 26rem; z-index: -1; pointer-events: none; background-image: radial-gradient(var(--dot) 1px, transparent 1px); background-size: 22px 22px; -webkit-mask-image: linear-gradient(#000, transparent); mask-image: linear-gradient(#000, transparent); }
  main { max-width: 44rem; margin: 0 auto; padding: 2.5rem 1rem 4rem; animation: page-in 0.28s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; }
  main.wide { max-width: 72rem; }
  @keyframes page-in { from { opacity: 0; transform: translateY(8px); } }
  @media (prefers-reduced-motion: reduce) { main { animation: none; } }

  .crumb { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin: 0 0 1.25rem; font: 0.75rem var(--mono); color: var(--muted-fg); }
  .crumb a { text-decoration: none; }
  .crumb a:hover { color: var(--fg); }
  .crumb i { font-style: normal; opacity: 0.4; }
  h1 { margin: 0; font-size: clamp(1.9rem, 5.2vw, 2.75rem); font-weight: 650; line-height: 1.12; letter-spacing: -0.035em; text-wrap: balance; }
  h1::after { content: ""; display: inline-block; width: 0.5em; height: 0.82em; margin-left: 0.18em; border-radius: 2px; background: var(--fill); vertical-align: -0.06em; }
  .lede { margin: 1rem 0 0; font-size: 1.125rem; line-height: 1.6; color: var(--muted-fg); text-wrap: pretty; }
  .meta { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 0.875rem; margin: 1.25rem 0 0; font: 0.75rem var(--mono); color: var(--muted-fg); }
  .chip { display: inline-flex; align-items: center; gap: 0.375rem; height: 1.625rem; padding: 0 0.625rem; border: 1px solid var(--line); border-radius: 999px; background: var(--card); color: var(--fg); text-decoration: none; }
  .chip svg { width: 0.8rem; height: 0.8rem; color: var(--brand); }
  .cover { margin: 2rem 0 0; }

  .prose { margin-top: 2.25rem; }
  .prose > p, .prose li { color: color-mix(in srgb, var(--fg) 86%, var(--bg)); }
  .prose p { margin: 1.1rem 0; }
  .prose a { color: var(--brand); text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--brand) 40%, transparent); text-underline-offset: 3px; }
  .prose a:hover { text-decoration-color: currentColor; }
  .prose strong { color: var(--fg); font-weight: 600; }
  .prose h2 { margin: 3rem 0 0.75rem; padding-top: 2rem; border-top: 1px solid var(--line); font-size: 1.5rem; font-weight: 650; line-height: 1.25; letter-spacing: -0.025em; text-wrap: balance; }
  .prose h3 { margin: 2rem 0 0.5rem; font-size: 1.125rem; font-weight: 600; letter-spacing: -0.015em; }
  .prose ul, .prose ol { margin: 1.1rem 0; padding-left: 1.25rem; }
  .prose li { margin: 0.4rem 0; padding-left: 0.25rem; }
  .prose ul > li::marker { color: var(--brand); }
  .prose > ol { list-style: none; padding: 0; counter-reset: step; }
  .prose > ol > li { position: relative; margin: 0; padding: 0.875rem 0 0.875rem 3rem; border-bottom: 1px solid var(--line); counter-increment: step; }
  .prose > ol > li:first-child { border-top: 1px solid var(--line); }
  .prose > ol > li::before { content: counter(step, decimal-leading-zero); position: absolute; left: 0; top: 0.95rem; display: grid; place-items: center; width: 2rem; height: 1.625rem; border-radius: 0.5rem; background: var(--muted); border: 1px solid var(--line); color: var(--fg); font: 500 0.75rem var(--mono); }
  .prose > ol > li > ul { margin: 0.4rem 0 0; }
  .prose img { display: block; max-width: 100%; height: auto; border: 1px solid var(--line); border-radius: 1rem; background: var(--card); }
  .prose figure { margin: 2rem 0; }
  figcaption { margin-top: 0.625rem; text-align: center; font: 0.75rem/1.5 var(--mono); color: var(--muted-fg); }
  .prose code { padding: 0.15em 0.4em; border: 1px solid var(--line); border-radius: 0.4rem; background: var(--muted); font: 0.85em var(--mono); }
  .prose blockquote { margin: 1.5rem 0; padding: 0.25rem 1.1rem; border-left: 2px solid var(--brand); color: var(--muted-fg); }
  .table { margin: 1.5rem 0; overflow-x: auto; border: 1px solid var(--line); border-radius: 1rem; background: var(--card); }
  table { width: 100%; border-collapse: collapse; font-size: 0.9rem; line-height: 1.5; }
  th, td { padding: 0.7rem 1rem; text-align: left; vertical-align: top; border-bottom: 1px solid var(--line); }
  th { font: 500 0.7rem var(--mono); letter-spacing: 0.04em; text-transform: uppercase; color: var(--muted-fg); background: var(--muted); }
  tr:last-child td { border-bottom: 0; }

  .cta { display: flex; align-items: center; gap: 1rem; margin: 2rem 0; padding: 1rem 1.125rem; border: 1px solid var(--line); border-radius: 1rem; background: var(--card); }
  .cta .tile { display: grid; place-items: center; width: 2.75rem; height: 2.75rem; flex: none; border-radius: 0.75rem; background: var(--fill); color: var(--ink); }
  .cta .tile svg { width: 1.25rem; height: 1.25rem; }
  .cta div { flex: 1; min-width: 0; }
  .cta b { display: block; font-weight: 600; letter-spacing: -0.01em; line-height: 1.3; }
  .cta span { display: block; margin-top: 0.2rem; font: 0.72rem/1.4 var(--mono); color: var(--muted-fg); }
  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; height: 2.5rem; padding: 0 1rem; flex: none; border-radius: 0.75rem; background: var(--btn); color: var(--btn-fg) !important; font-size: 0.875rem; font-weight: 600; text-decoration: none !important; white-space: nowrap; transition: transform 0.15s, opacity 0.15s; }
  .btn:hover { opacity: 0.9; }
  .btn:active { transform: scale(0.98); }
  @media (max-width: 34rem) { .cta { flex-wrap: wrap; } .cta .btn { width: 100%; } }

  .more { margin-top: 3.5rem; padding-top: 2rem; border-top: 1px solid var(--line); }
  .label { margin: 0 0 1rem; font: 500 0.7rem var(--mono); letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted-fg); }
  .grid { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr)); margin: 0; padding: 0; list-style: none; }
  .card { display: flex; flex-direction: column; height: 100%; overflow: hidden; border: 1px solid var(--line); border-radius: 1rem; background: var(--card); text-decoration: none; transition: border-color 0.15s, transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1); }
  .card:hover { border-color: var(--brand); transform: translateY(-2px); }
  .card img { display: block; width: 100%; height: auto; aspect-ratio: 1200 / 630; object-fit: cover; border-bottom: 1px solid var(--line); background: var(--muted); }
  .card div { display: flex; flex: 1; flex-direction: column; gap: 0.5rem; padding: 1rem 1.125rem 1.125rem; }
  .card small { font: 0.7rem var(--mono); color: var(--muted-fg); }
  .card b { font-size: 1.0625rem; font-weight: 600; line-height: 1.3; letter-spacing: -0.02em; text-wrap: balance; }
  .card p { margin: 0; font-size: 0.875rem; line-height: 1.55; color: var(--muted-fg); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .card em { margin-top: auto; padding-top: 0.5rem; display: inline-flex; align-items: center; gap: 0.375rem; font-style: normal; font-size: 0.8125rem; font-weight: 500; color: var(--brand); }
  .hero { max-width: 40rem; margin-bottom: 2.5rem; }

  footer > div { max-width: 72rem; margin: 0 auto; padding: 1.5rem 1rem 2rem; border-top: 1px solid var(--line); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; }
  footer .l { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1rem; }
  footer .logo svg { height: 1.5rem; }
  footer .l span { font: 0.75rem var(--mono); color: var(--muted-fg); }
  footer nav { display: flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; }
  footer nav a { font-size: 0.875rem; color: var(--muted-fg); text-decoration: none; transition: color 0.15s; }
  footer nav a:hover { color: var(--fg); }
  @media (min-width: 40rem) { .top > div, footer > div { padding-left: 1.5rem; padding-right: 1.5rem; } main { padding: 3.5rem 1.5rem 5rem; } }
`.replace(/\n\s+/g, " ");

const asset = (prefix, fallback) => {
  const hit =
    existsSync(join(DIST, "assets")) &&
    readdirSync(join(DIST, "assets")).find(
      (f) => f.startsWith(prefix) && f.endsWith(".woff2"),
    );
  if (hit) return `/assets/${hit}`;
  mkdirSync(join(DIST, "guides"), { recursive: true });
  copyFileSync(`src/assets/fonts/${fallback}`, join(DIST, "guides", fallback));
  return `/guides/${fallback}`;
};
const FONT_SANS = asset("geist-latin-", "geist-latin.woff2");
const CSS = STYLE.replace("__SANS__", FONT_SANS).replace(
  "__MONO__",
  asset("geist-mono-latin-", "geist-mono-latin.woff2"),
);

const MARK = readFileSync("src/components/Logo.tsx", "utf8").match(
  /const MARK =\s*'([^']+)'/,
)[1];
const LOGO = `<svg viewBox="0 0 1026 912" role="img" aria-label="toowl"><path fill-rule="evenodd" d="${MARK}"/></svg>`;
const icon = (d, cls = "") =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ""}>${d}</svg>`;
const I = {
  arrow: icon('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),
  grid: icon(
    '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  ),
  book: icon(
    '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  ),
  shield: icon(
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  ),
  sun: icon(
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    "i-sun",
  ),
  moon: icon('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>', "i-moon"),
};

// Same storage key and colours as the app (index.html, use-theme.ts).
const THEME_BOOT = `try{if(localStorage.getItem('theme')==='light'){document.documentElement.classList.remove('dark');document.querySelector('meta[name="theme-color"]').content='#fafafa'}}catch(e){}`;
const THEME_TOGGLE = `document.getElementById('theme').onclick=function(){var d=document.documentElement.classList.toggle('dark');document.querySelector('meta[name="theme-color"]').content=d?'#09090a':'#fafafa';try{localStorage.setItem('theme',d?'dark':'light')}catch(e){}}`;

function shell({
  title,
  description,
  url,
  image,
  ld,
  body,
  type = "article",
  wide = false,
}) {
  return `<!doctype html>
<html lang="en" class="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png">
<meta name="theme-color" content="#09090a">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="toowl">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${FONT_SANS}" as="font" type="font/woff2" crossorigin>
<script>${THEME_BOOT}</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<style>${CSS}</style>
</head>
<body>
<header class="top"><div>
<a class="logo" href="/" aria-label="toowl — home">${LOGO}</a>
<nav>
<a class="item" href="/guides/"${wide ? ' aria-current="page"' : ""}>${I.book}<span>Guides</span></a>
<a class="item" href="/all/">${I.grid}<span>All tools</span></a>
<button class="item sq" id="theme" type="button" aria-label="Switch theme">${I.sun}${I.moon}</button>
</nav>
</div></header>
<div class="wrap"><div class="dots"></div>
<main${wide ? ' class="wide"' : ""}>
${body}
</main>
</div>
<footer><div>
<div class="l"><a class="logo" href="/" aria-label="toowl — home">${LOGO}</a><span>Everything runs in your browser · nothing is uploaded</span></div>
<nav><a href="/all/">All tools</a><a href="/guides/">Guides</a><a href="/privacy/">Privacy</a><a href="https://github.com/chalidade/tools" target="_blank" rel="noreferrer">GitHub</a></nav>
</div></footer>
<script>${THEME_TOGGLE}</script>
</body>
</html>
`;
}

const DATE = new Intl.DateTimeFormat("en", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const day = (d) => DATE.format(new Date(`${d}T00:00:00Z`));
const minutes = (md) => Math.max(1, Math.round(md.split(/\s+/).length / 220));

/** `<img>` with its real size (no layout shift); every picture but the cover loads lazily. */
async function picture(dir, file, alt, lazy = true) {
  const { width, height } = await sharp(join(dir, file)).metadata();
  return `<img src="${esc(file)}" alt="${esc(alt)}" width="${width}" height="${height}"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>`;
}

/** Markdown's `![alt](file)` + `*caption*` paragraph becomes a figure; tables get a scrolling frame. */
async function dress(html, dir) {
  const figs = [
    ...html.matchAll(
      /<p><img src="([^"]+)" alt="([^"]*)">\s*(?:<em>([\s\S]*?)<\/em>)?<\/p>/g,
    ),
  ];
  for (const [all, file, alt, cap] of figs) {
    const img = /^[a-z]+:|^\//.test(file)
      ? `<img src="${file}" alt="${alt}" loading="lazy">`
      : await picture(
          dir,
          file,
          alt.replace(/&quot;/g, '"').replace(/&amp;/g, "&"),
        );
    html = html.replace(
      all,
      `<figure>${img}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`,
    );
  }
  return html
    .replace(/<table>/g, '<div class="table"><table>')
    .replace(/<\/table>/g, "</table></div>");
}

const card = (g) =>
  `<li><a class="card" href="/guides/${g.slug}/">${g.meta.image ? `<img src="/guides/${g.slug}/${esc(g.meta.image)}" alt="" loading="lazy" width="1200" height="630">` : ""}<div><small>${day(g.meta.date)} · ${minutes(g.body)} min read</small><b>${esc(g.meta.title)}</b><p>${esc(g.meta.description)}</p><em>Read the guide ${I.arrow}</em></div></a></li>`;

const toolName = (() => {
  // Titles from the English registry, read as text so this script needs no TypeScript.
  const src = readFileSync("src/tools/registry-en.ts", "utf8");
  return (slug) => {
    // Entries are written both on one line and spread over several.
    const m = src.match(
      new RegExp(
        `\\n  '?${slug.replace(/[-]/g, "\\-")}'?: \\{\\s*title: '([^']+)'`,
      ),
    );
    return m ? m[1] : slug;
  };
})();

const guides = existsSync(SRC)
  ? readdirSync(SRC, { withFileTypes: true })
      .filter(
        (d) => d.isDirectory() && existsSync(join(SRC, d.name, "index.md")),
      )
      .map((d) => ({ slug: d.name, ...parse(join(SRC, d.name, "index.md")) }))
      .filter((g) => !g.meta.draft)
      .sort((a, b) => b.meta.date.localeCompare(a.meta.date))
  : [];

const urls = [];
for (const g of guides) {
  const { slug, meta, body } = g;
  const url = `${SITE}guides/${slug}/`;
  const out = join(DIST, "guides", slug);
  mkdirSync(out, { recursive: true });
  for (const f of readdirSync(join(SRC, slug)))
    if (/\.(png|jpe?g|webp|gif|svg)$/i.test(f))
      copyFileSync(join(SRC, slug, f), join(out, f));
  const image = meta.image ? `${url}${meta.image}` : `${SITE}og.png`;
  const toolUrl = `/${meta.tool}/`;
  const name = toolName(meta.tool);
  const cta = `<div class="cta"><span class="tile">${I.shield}</span><div><b>${esc(name)}</b><span>Free · runs in your browser · nothing is uploaded</span></div><a class="btn" href="${toolUrl}">Open the tool ${I.arrow}</a></div>`;
  // The first paragraph is the lede, set apart under the title.
  const [, lede = "", rest = body] =
    body.match(/^\s*([^\n#!{][^\n]*)\n([\s\S]*)$/) ?? [];
  const html = await dress(
    marked.parse(rest.replace(/\{\{cta\}\}/g, cta), { async: false }),
    join(SRC, slug),
  );
  const cover =
    meta.image && !body.includes(`](${meta.image})`)
      ? `<figure class="cover prose">${await picture(join(SRC, slug), meta.image, meta.title, false)}</figure>`
      : "";
  const others = guides.filter((o) => o !== g).slice(0, 3);
  const updated =
    meta.updated && meta.updated !== meta.date
      ? `<span>Updated ${day(meta.updated)}</span>`
      : "";
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: meta.title,
      description: meta.description,
      image,
      datePublished: meta.date,
      dateModified: meta.updated ?? meta.date,
      inLanguage: "en",
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: "toowl", url: SITE },
      publisher: {
        "@type": "Organization",
        name: "toowl",
        url: SITE,
        logo: { "@type": "ImageObject", url: `${SITE}icon-512.png` },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "toowl", item: SITE },
        {
          "@type": "ListItem",
          position: 2,
          name: "Guides",
          item: `${SITE}guides/`,
        },
        { "@type": "ListItem", position: 3, name: meta.title, item: url },
      ],
    },
  ];
  writeFileSync(
    join(out, "index.html"),
    shell({
      title: `${meta.title} | toowl`,
      description: meta.description,
      url,
      image,
      ld,
      body: `<article>
<nav class="crumb" aria-label="Breadcrumb"><a href="/">toowl</a><i>/</i><a href="/guides/">guides</a><i>/</i><span>${esc(slug)}</span></nav>
<h1>${esc(meta.title)}</h1>
${lede ? `<p class="lede">${marked.parseInline(lede)}</p>` : ""}
<div class="meta"><a class="chip" href="${toolUrl}">${I.shield}${esc(name)}</a><time datetime="${meta.date}">${day(meta.date)}</time>${updated}<span>${minutes(body)} min read</span></div>
${cover}
<div class="prose">${html}${body.includes("{{cta}}") ? "" : cta}</div>
</article>
${others.length ? `<section class="more"><p class="label">More guides</p><ul class="grid">${others.map(card).join("")}</ul></section>` : ""}`,
    }),
  );
  urls.push(
    `<url><loc>${url}</loc><lastmod>${meta.updated ?? meta.date}</lastmod></url>`,
  );
}

if (guides.length) {
  mkdirSync(join(DIST, "guides"), { recursive: true });
  writeFileSync(
    join(DIST, "guides", "index.html"),
    shell({
      title: "Guides: get things done with free browser tools | toowl",
      description:
        "Step-by-step guides for PDFs, audio, images and video with toowl: free tools that run in your browser, so your files are never uploaded.",
      url: `${SITE}guides/`,
      image: `${SITE}og.png`,
      ld: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "toowl guides",
        url: `${SITE}guides/`,
      },
      type: "website",
      wide: true,
      body: `<div class="hero"><nav class="crumb" aria-label="Breadcrumb"><a href="/">toowl</a><i>/</i><span>guides</span></nav><h1>Guides</h1><p class="lede">How to do everyday file jobs for free: PDFs, audio, images and video, step by step, without uploading anything.</p></div><ul class="grid">${guides.map(card).join("")}</ul>`,
    }),
  );
  urls.unshift(
    `<url><loc>${SITE}guides/</loc><lastmod>${guides[0].meta.updated ?? guides[0].meta.date}</lastmod></url>`,
  );
  const sitemap = join(DIST, "sitemap.xml");
  writeFileSync(
    sitemap,
    readFileSync(sitemap, "utf8").replace(
      "</urlset>",
      `${urls.join("\n")}\n</urlset>`,
    ),
  );
}
console.log(`guides: ${guides.length} guide(s) → dist/guides/`);
