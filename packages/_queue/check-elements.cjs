// Loads each package's element on a page with clashing site CSS (to check the
// Shadow DOM isolation) and screenshots it. Files are served through
// page.route from the repo, no web server needed.
const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')
// node packages/_queue/check-elements.cjs '[["<tag>","<package>"],…]' → /tmp/package-batch/<package>.png
fs.mkdirSync('/tmp/package-batch', { recursive: true })
const list = JSON.parse(process.argv[2])
const html = fs.readFileSync(path.join(__dirname, 'test-page.html'), 'utf8')
const types = { '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm' }
;(async () => {
  const b = await chromium.launch()
  for (const [tag, pkg] of list) {
    const p = await b.newPage({ viewport: { width: 900, height: 700 } })
    await p.route('http://test.local/**', (r) => {
      const u = new URL(r.request().url())
      if (u.pathname === '/') return r.fulfill({ body: html, contentType: 'text/html' })
      const file = path.join(path.join(__dirname, '../..'), u.pathname)
      if (!fs.existsSync(file)) return r.fulfill({ status: 404 })
      r.fulfill({ body: fs.readFileSync(file), contentType: types[path.extname(file)] || 'application/octet-stream' })
    })
    const errs = []
    p.on('pageerror', (e) => errs.push(e.message))
    p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
    await p.goto(`http://test.local/#${tag}|${pkg}`)
    await p.waitForTimeout(2000)
    const h = await p.evaluate((t) => document.querySelector(t)?.shadowRoot?.innerHTML.length || 0, tag)
    await p.screenshot({ path: `/tmp/package-batch/${pkg}.png` })
    console.log(pkg, 'shadow', h, errs.slice(0, 2).join(' | '))
    await p.close()
  }
  await b.close()
})()
