// Composes the WordPress.org screenshots of the free plugin: the real tool (the
// site's embed, light theme) in a browser frame on a WordPress-looking page,
// with a heading and its shortcode above. Needs a built site (npm run build)
// and the sample photos from sample-photo.py:
//
//   python3 packages/_wordpress/wporg/sample-photo.py
//   node packages/_wordpress/wporg/screenshots.cjs [n]
//
// Writes wporg/toowl/screenshot-N.png and .txt (the caption in readme.txt);
// then node packages/_wordpress/wporg/render.mjs copies them with the banners.
const { chromium } = require('playwright')
const fs = require('fs'), path = require('path')
const ROOT = path.join(__dirname, '..', '..', '..')
const DIST = path.join(ROOT, 'dist')
const OUT = path.join(__dirname, 'toowl')
const FONT = path.join(ROOT, 'src/assets/fonts') + '/'
const types = { '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.html': 'text/html', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml' }

const W = 1600, H = 1000
const shell = (title, sub, slug, short) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Geist;src:url(/__font/geist-latin.woff2) format("woff2");font-weight:100 900}
@font-face{font-family:"Geist Mono";src:url(/__font/geist-mono-latin.woff2) format("woff2");font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;background:#09090a;font-family:Geist,sans-serif;color:#ededee;position:relative}
.dots{position:absolute;inset:0;background-image:radial-gradient(#ffffff1a 1.5px,transparent 1.5px);background-size:28px 28px;mask-image:radial-gradient(1000px 500px at 50% 0%,#000,transparent 80%)}
.cap{position:relative;padding:52px 72px 0;display:flex;align-items:flex-end;justify-content:space-between;gap:40px}
h1{font-size:46px;font-weight:620;letter-spacing:-.035em;line-height:1.1}
h1 span{color:#c6ff3a}
p{margin-top:12px;font-size:21px;color:#9a9aa0;max-width:860px;line-height:1.4}
code{font:500 18px "Geist Mono",monospace;color:#c6ff3a;border:1px solid #c6ff3a55;background:#c6ff3a12;padding:10px 16px;border-radius:12px;white-space:nowrap}
.win{position:absolute;left:72px;right:72px;top:236px;bottom:-24px;background:#fff;border-radius:18px 18px 0 0;overflow:hidden;box-shadow:0 40px 100px #000c;border:1px solid #ffffff22}
.bar{height:46px;background:#f2f2f4;border-bottom:1px solid #e4e4e7;display:flex;align-items:center;gap:8px;padding:0 18px}
.bar i{width:12px;height:12px;border-radius:50%;background:#d4d4d8}
.url{margin-left:14px;width:420px;height:28px;border-radius:8px;background:#fff;border:1px solid #e4e4e7;font:14px "Geist Mono",monospace;color:#71717a;display:flex;align-items:center;padding:0 12px}
.site{height:64px;display:flex;align-items:center;gap:36px;padding:0 48px;border-bottom:1px solid #eee;color:#18181b;font-size:17px}
.site b{font-size:21px;font-weight:700;letter-spacing:-.02em;margin-right:auto}
.site span{color:#52525b}
.page{padding:28px 48px 0;color:#18181b}
.page h2{font-size:30px;font-weight:650;letter-spacing:-.02em;margin-bottom:6px}
.page .lead{font-size:17px;color:#52525b;margin-bottom:18px}
iframe{width:100%;height:560px;border:0;display:block}
</style></head><body><div class="dots"></div>
<div class="cap"><div><h1>${title}</h1><p>${sub}</p></div><code>${short}</code></div>
<div class="win"><div class="bar"><i></i><i></i><i></i><div class="url">yoursite.com/${slug}</div></div>
<div class="site"><b>Your Site</b><span>Home</span><span>Blog</span><span>Tools</span><span>Contact</span></div>
<div class="page"><iframe src="/#/${slug}?embed&theme=light&lang=en"></iframe></div></div>
</body></html>`

const fill = (sel, text, wait = 1500) => async (f) => { await f.locator(sel).first().fill(text); await f.page().waitForTimeout(wait) }
const wait = (ms) => async (f) => { await f.page().waitForTimeout(ms) }
const SHOTS = [
  {
    slug: 'compress-image', title: 'Compress images <span>on the visitor’s device</span>',
    sub: 'JPG, PNG, WebP and HEIC, smaller in seconds. The photo is never uploaded, not to your server and not to anyone else.',
    caption: "Compress Image: a 2.2 MB photo shrunk in the visitor's browser, nothing uploaded.",
    act: async (f) => { await f.locator('input[type=file]').first().setInputFiles('/tmp/toowl-wporg/photo.jpg'); await f.page().waitForTimeout(6000) },
  },
  {
    slug: 'image-to-pdf', title: 'Photos to PDF, <span>in one click</span>',
    sub: 'Visitors drop their photos, reorder them and download one PDF. Handy for forms, receipts and school work.',
    caption: 'Image to PDF: several photos become one PDF, with page size and margins.',
    act: async (f) => { await f.locator('input[type=file]').first().setInputFiles(['/tmp/toowl-wporg/photo2.jpg', '/tmp/toowl-wporg/photo.jpg']); await f.page().waitForTimeout(4000) },
  },
  {
    slug: 'crop-resize-image', title: 'Crop and resize <span>for any platform</span>',
    sub: 'Presets for Instagram, YouTube, passport and more, or exact pixels. Works with HEIC from iPhones.',
    caption: 'Crop & Resize Image: presets for social media and documents, or exact pixels.',
    act: async (f) => { await f.locator('input[type=file]').first().setInputFiles('/tmp/toowl-wporg/photo2.jpg'); await f.page().waitForTimeout(3000) },
  },
  {
    slug: 'qr-generator', title: 'QR codes with <span>your logo and colors</span>',
    sub: 'Links, text, Wi-Fi, WhatsApp and contacts. Download as PNG or SVG, ready to print.',
    caption: 'QR Code Generator: links, Wi-Fi, WhatsApp and contacts, PNG or SVG download.',
    act: fill('input', 'https://yoursite.com/menu'),
  },
  {
    slug: 'link-wa', title: 'WhatsApp links <span>with a ready message</span>',
    sub: 'Visitors type a number and a message and get a wa.me link and a QR code to share. Great for shops and services.',
    caption: 'WhatsApp Link: a wa.me link and QR code with a pre-filled message.',
    act: async (f) => { await f.locator('input[inputmode=tel]').first().fill('0812-3456-7890'); await f.locator('textarea').first().fill('Hi, I would like to order the large size. Is it still available?'); await f.page().waitForTimeout(1500) },
  },
  {
    slug: 'jadwal-sholat', title: 'Prayer times <span>for any city</span>',
    sub: 'Computed on the device for the visitor’s location or a city you pick. No API and no account.',
    caption: 'Prayer Times: today’s times and the next prayer, for any city or the visitor’s location.',
    act: wait(2500),
  },
  {
    slug: 'hijriah', title: 'Hijri dates, <span>both ways</span>',
    sub: 'Convert between the Gregorian and Hijri calendars and see the month at a glance, with Islamic holidays.',
    caption: 'Hijri Calendar: convert Gregorian and Hijri dates, with the month view.',
    act: wait(2000),
  },
  {
    slug: 'arah-kiblat', title: 'Qibla direction <span>from anywhere</span>',
    sub: 'A compass to the Kaaba for the visitor’s location or any city, with the bearing and the distance.',
    caption: 'Qibla Direction: bearing and distance to the Kaaba for any city.',
    act: wait(2500),
  },
  {
    slug: 'password-generator', title: 'Strong passwords, <span>made on the device</span>',
    sub: 'Random passwords and passphrases with the browser’s secure random generator, plus a strength checker.',
    caption: 'Password Generator: random passwords and passphrases, with a strength check.',
    act: wait(1500),
  },
  {
    slug: 'word-counter', title: 'Count words <span>as you type</span>',
    sub: 'Words, characters, sentences and reading time, plus limits for X, Instagram, TikTok and SEO titles.',
    caption: 'Word Counter: words, characters, reading time and social media limits.',
    act: fill('textarea', 'Our bakery opens at 7 every morning. Fresh bread, pastries and coffee, made with local flour and butter.\n\nOrder before noon and pick it up on your way home. We also deliver within 5 km, free for orders above $20.', 1500),
  },
  {
    slug: 'unit-converter', title: 'Convert any unit, <span>instantly</span>',
    sub: 'Length, weight, temperature, area, volume, speed, data and more, with every unit at once.',
    caption: 'Unit Converter: length, weight, temperature, area, volume, speed and data.',
    act: fill('input', '180', 1200),
  },
  {
    slug: 'color-picker', title: 'Pick and convert <span>colors</span>',
    sub: 'HEX, RGB, HSL and more, palettes and shades, and a contrast check for readable text.',
    caption: 'Color Picker: HEX, RGB and HSL, palettes, shades and contrast.',
    act: wait(1500),
  },
  {
    slug: 'persen', title: 'Percentages <span>without a calculator</span>',
    sub: 'What is X% of Y, percent change, discounts and more, answered as the visitor types.',
    caption: 'Percent Calculator: X% of Y, percent change and discounts.',
    act: async (f) => { const i = f.locator('input'); await i.nth(0).fill('15'); await i.nth(1).fill('250000'); await f.page().waitForTimeout(1200) },
  },
  {
    slug: 'terbilang', title: 'Numbers <span>in words</span>',
    sub: 'Write any amount in words in Indonesian or English, ready for receipts, invoices and cheques.',
    caption: 'Number to Words: amounts in words in Indonesian or English, for receipts and invoices.',
    act: fill('input', '1250000', 1200),
  },
].map((s, i) => ({ n: i + 1, ...s }))

;(async () => {
  fs.mkdirSync(OUT, { recursive: true })
  const b = await chromium.launch()
  for (const s of SHOTS.filter((x) => !process.argv[2] || String(x.n) === process.argv[2])) {
    const p = await b.newPage({ viewport: { width: W, height: H } })
    p.on('pageerror', (e) => console.log('pageerror', s.slug, e.message))
    await p.route('http://site.local/**', (r) => {
      const u = new URL(r.request().url())
      if (u.pathname === '/__shell') return r.fulfill({ body: shell(s.title, s.sub, s.slug, `[toowl tool="${s.slug}"]`), contentType: 'text/html' })
      if (u.pathname.startsWith('/__font/')) return r.fulfill({ body: fs.readFileSync(FONT + path.basename(u.pathname)), contentType: 'font/woff2' })
      let f = path.join(DIST, u.pathname)
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html')
      if (!fs.existsSync(f)) return r.fulfill({ status: 404 })
      r.fulfill({ body: fs.readFileSync(f), contentType: types[path.extname(f)] || 'application/octet-stream' })
    })
    await p.goto('http://site.local/__shell')
    await p.waitForTimeout(2500)
    const frame = p.frameLocator('iframe')
    frame.page = () => p
    await s.act(frame)
    await p.screenshot({ path: path.join(OUT, `screenshot-${s.n}.png`) })
    fs.writeFileSync(path.join(OUT, `screenshot-${s.n}.txt`), s.caption + '\n')
    console.log('done', s.n, s.slug)
    await p.close()
  }
  await b.close()
})()
