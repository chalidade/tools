// Builds the site that keeps answering at the old address, toowl.my.id, after
// the move to lab.covatom.com (Dec 2026). It is published from its own repo
// (chalidade/toowl-legacy) because one GitHub Pages site serves one domain.
//
//   node scripts/legacy.mjs [--out=dist-legacy]     (after `npm run build`)
//
// Every page the old site had gets a small page that forwards to the same
// page here: Indonesian pages (/<slug>/) to /id/<slug>/, English ones
// (/en/<slug>/) to /<slug>/. Each carries a canonical link to its new address
// and a JavaScript redirect (Google follows both), plus a meta refresh for
// browsers without JavaScript. Any other path goes through 404.html, which
// runs the same forwarding.
//
// Forwarding first copies the visitor's localStorage from the old site into
// the new address's fragment, so notes, ledgers, settings and license keys
// come along (src/lib/migrate.ts reads it). A vault (IndexedDB) is too big
// for an address: migrate/index.html sends it when the new site asks.
// sw.js replaces the old app's service worker with one that removes itself,
// so an installed app stops serving the old pages from its cache.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const OUT = process.argv.find((a) => a.startsWith('--out='))?.slice(6) ?? 'dist-legacy'
const NEW = 'https://lab.covatom.com'
const OLD = 'toowl.my.id'

const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
const newUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])

/** The old path of a page that now lives at `url`. */
function oldPath(url) {
  const p = new URL(url).pathname
  if (p.startsWith('/wordpress/')) return p
  if (p === '/id/' || p.startsWith('/id/')) return p.slice(3) || '/'
  return `/en${p}`
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function page(to) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>toowl has moved to lab.covatom.com</title>
<link rel="canonical" href="${esc(to)}">
<script src="/go.js"></script>
<noscript><meta http-equiv="refresh" content="0; url=${esc(to)}"></noscript>
<style>body{font:16px system-ui,sans-serif;background:#09090a;color:#eee;display:grid;place-items:center;min-height:90vh;margin:0}a{color:#c8f169}</style>
</head>
<body><p>toowl has moved to <a href="${esc(to)}">${esc(to.replace('https://', ''))}</a></p></body>
</html>
`
}

// The forwarding itself, shared by every page and 404.html.
const GO = `// toowl moved to ${NEW}. Forwards this page there, bringing this browser's
// saved data along on the first visit (see src/lib/migrate.ts in chalidade/tools).
(function () {
  var NEW = '${NEW}'
  var KEEP = /^\\/(wordpress|privacy|kit-preview|templates)(\\/|$)/
  var p = location.pathname
  var h = location.hash
  if (/^\\/en(\\/|$)/.test(p)) p = p.slice(3) || '/'
  else if (p === '/' && h.indexOf('#/') === 0) {
    // An old #/<slug> link or an embed: the app picks the page and language.
  } else if (!KEEP.test(p) && !/\\.[a-z0-9]+$/i.test(p)) p = '/id' + p
  var to = NEW + p + location.search + h

  function go(data) {
    location.replace(data ? NEW + p + location.search + '#toowl-migrate=' + data : to)
  }
  function b64url(s) {
    return btoa(unescape(encodeURIComponent(s))).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '')
  }

  // Embeds and hash links carry their own fragment; an iframe sees no saved data anyway.
  if (h || window.top !== window) return go()
  var ls = {}
  var n = 0
  try {
    if (localStorage.getItem('toowl:migrated')) return go()
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i)
      ls[k] = localStorage.getItem(k)
      n++
    }
  } catch (e) {
    return go()
  }
  var vault = new Promise(function (resolve) {
    if (!window.indexedDB || !indexedDB.databases) return resolve(false)
    setTimeout(function () { resolve(false) }, 600)
    indexedDB.databases().then(
      function (list) { resolve(list.some(function (d) { return d.name === 'toowl-brankas' })) },
      function () { resolve(false) }
    )
  })
  vault.then(function (hasVault) {
    if (!n && !hasVault) return go()
    var data = { v: 1 }
    if (hasVault) data.more = true
    if (n) data.ls = ls
    var s = b64url(JSON.stringify(data))
    if (s.length > 1500000) {
      // Too big for an address: the new site fetches it through migrate/.
      s = b64url(JSON.stringify({ v: 1, more: true }))
    }
    try { localStorage.setItem('toowl:migrated', String(Date.now())) } catch (e) {}
    go(s)
  })
})()
`

// Opened by the new site (a small window) to hand over what did not fit in
// an address: all of localStorage and the vault. Posted to the new origin only.
const MIGRATE = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Moving your toowl data</title>
<style>body{font:16px system-ui,sans-serif;background:#09090a;color:#eee;display:grid;place-items:center;min-height:90vh;margin:0;text-align:center;padding:0 1rem}</style>
</head>
<body>
<p id="msg">Moving your data to lab.covatom.com…</p>
<script>
(function () {
  var NEW = '${NEW}'
  var msg = document.getElementById('msg')
  if (!window.opener) { msg.textContent = 'toowl has moved to lab.covatom.com.'; return }
  var ls = {}
  try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); ls[k] = localStorage.getItem(k) } } catch (e) {}
  function send(meta, files) {
    window.opener.postMessage({ type: 'toowl-migrate', ls: ls, meta: meta, files: files }, NEW)
  }
  function readVault() {
    return new Promise(function (resolve) {
      var dbs = indexedDB.databases ? indexedDB.databases() : Promise.resolve([{ name: 'toowl-brankas' }])
      dbs.then(function (list) {
        if (!list.some(function (d) { return d.name === 'toowl-brankas' })) return resolve({})
        var r = indexedDB.open('toowl-brankas', 1)
        r.onupgradeneeded = function () { r.result.createObjectStore('meta'); r.result.createObjectStore('files', { keyPath: 'id' }) }
        r.onerror = function () { resolve({}) }
        r.onsuccess = function () {
          var db = r.result
          var tx = db.transaction(['meta', 'files'], 'readonly')
          var meta = tx.objectStore('meta').get('meta')
          var files = tx.objectStore('files').getAll()
          tx.oncomplete = function () { db.close(); resolve({ meta: meta.result, files: files.result || [] }) }
          tx.onerror = function () { db.close(); resolve({}) }
        }
      }, function () { resolve({}) })
    })
  }
  addEventListener('message', function (e) {
    if (e.origin !== NEW || !e.data || e.data.type !== 'toowl-migrate-done') return
    msg.textContent = 'Done. You can close this window.'
    setTimeout(function () { window.close() }, 1200)
  })
  readVault().then(function (v) { send(v.meta, v.files) })
})()
</script>
</body>
</html>
`

// Takes over from the old app's service worker: clears its caches, removes
// itself and reloads open pages, which then reach the forwarding pages.
const SW = `self.addEventListener('install', function () { self.skipWaiting() })
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) { return Promise.all(keys.map(function (k) { return caches.delete(k) })) })
      .then(function () { return self.registration.unregister() })
      .then(function () { return self.clients.matchAll({ type: 'window' }) })
      .then(function (clients) { clients.forEach(function (c) { c.navigate(c.url) }) })
  )
})
`

rmSync(OUT, { recursive: true, force: true })
const write = (path, text) => {
  mkdirSync(dirname(join(OUT, path)), { recursive: true })
  writeFileSync(join(OUT, path), text)
}

let pages = 0
for (const url of newUrls) {
  write(join(oldPath(url), 'index.html'), page(url))
  pages++
}
// Old pages that were never in the sitemap: the /en/ and Indonesian /all/ and the privacy page.
for (const [from, to] of [['/all/', '/id/all/'], ['/en/all/', '/all/'], ['/privacy/', '/privacy/']]) {
  if (!existsSync(join(OUT, from, 'index.html'))) {
    write(join(from, 'index.html'), page(NEW + to))
    pages++
  }
}
write('404.html', page(`${NEW}/`))
write('go.js', GO)
write('migrate/index.html', MIGRATE)
write('sw.js', SW)
write('CNAME', `${OLD}\n`)
write('.nojekyll', '')
write('robots.txt', 'User-agent: *\nAllow: /\n')
// Keeps the Play Store app (TWA) verified for the old address until it is updated,
// and the old Search Console / IndexNow ownership proofs.
cpSync('public/.well-known', join(OUT, '.well-known'), { recursive: true })
for (const f of readdirSync('public')) {
  if (/^google[0-9a-f]+\.html$/.test(f) || /^[0-9a-f]{32}\.txt$/.test(f)) cpSync(join('public', f), join(OUT, f))
}
write(
  'README.md',
  `# toowl.my.id → lab.covatom.com\n\ntoowl moved to ${NEW}/. This repo only serves forwarding pages at the old address.\nGenerated by \`scripts/legacy.mjs\` in [chalidade/tools](https://github.com/chalidade/tools); do not edit by hand.\n`,
)
console.log(`legacy: ${pages} forwarding pages, 404.html, go.js, migrate/, sw.js → ${OUT}/`)
