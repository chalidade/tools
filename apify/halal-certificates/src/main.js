import { Actor, log } from 'apify'
import { ProxyAgent } from 'undici'
import { SKALA, foldName, fetchPage, provinsiName, tidy } from './bpjph.js'

await Actor.init()

const input = (await Actor.getInput()) ?? {}
const mode = input.output === 'businesses' ? 'businesses' : 'products'
const EVENT = mode === 'businesses' ? 'business-found' : 'product-found'

const by = ['produk', 'produsen', 'sertifikat'].includes(input.searchBy) ? input.searchBy : 'produk'
const terms = [...new Set((Array.isArray(input.searches) ? input.searches : String(input.searches ?? '').split('\n')).map((t) => String(t ?? '').trim()).filter(Boolean))]
// An empty search returns the whole catalogue (13 million products), never what anyone wants.
if (!terms.length) await Actor.fail('Add at least one search term to "searches".')
const maxItems = Math.max(1, Number(input.maxItems ?? 100))
const perSearch = input.maxItemsPerSearch ? Math.max(1, Number(input.maxItemsPerSearch)) : Infinity
// Filters run on our side (the site only searches by text), so cap the pages a
// filtered search may walk through.
const maxPages = Math.max(1, Number(input.maxPagesPerSearch ?? 100))
const skalaWanted = new Set((Array.isArray(input.skalaUsaha) ? input.skalaUsaha : []).map((x) => String(x).toLowerCase()).filter((x) => Object.values(SKALA).includes(x)))
const provWanted = (Array.isArray(input.provinces) ? input.provinces : []).map(foldName).filter(Boolean)
const keep = (row) => {
  if (skalaWanted.size && !skalaWanted.has(row.skalaUsaha)) return false
  if (provWanted.length) {
    const provs = row.pabrik.map((p) => foldName(p.provinsi ?? provinsiName(p.kodeProvinsi))).filter(Boolean)
    if (!provs.some((p) => provWanted.some((w) => p === w || p.includes(w)))) return false
  }
  return true
}

let proxy = null
if (input.proxyConfiguration?.useApifyProxy || input.proxyConfiguration?.proxyUrls?.length) {
  proxy = await Actor.createProxyConfiguration(input.proxyConfiguration)
}
let dispatcher
const newAgent = async () => {
  const url = proxy ? await proxy.newUrl() : undefined
  dispatcher = url ? new ProxyAgent(url) : undefined
}
await newAgent()

const charging = Actor.getChargingManager()
const budgetLeft = () => {
  try {
    return charging.calculateMaxEventChargeCountWithinLimit(EVENT) > 0
  } catch {
    return true
  }
}

let saved = 0
let stop = false
const failed = []
const searches = []
// businesses mode: one record per pelaku usaha, built up across all searches.
const businesses = new Map()

const businessKey = (row) => foldName(row.nib || row.pelakuUsaha || row.noSertifikat || row.id)

function addBusiness(row, term) {
  const key = businessKey(row)
  let b = businesses.get(key)
  if (!b) {
    b = { pelakuUsaha: row.pelakuUsaha, nib: row.nib, skalaUsaha: row.skalaUsaha, kodeSkalaUsaha: row.kodeSkalaUsaha, provinsi: row.provinsi, searches: new Set(), merek: new Set(), produk: new Set(), sertifikat: new Map(), lokasi: new Map() }
    businesses.set(key, b)
  }
  b.searches.add(term)
  if (row.merek) b.merek.add(row.merek)
  if (row.namaProduk) b.produk.add(row.namaProduk)
  if (row.noSertifikat && !b.sertifikat.has(row.noSertifikat)) b.sertifikat.set(row.noSertifikat, row.tanggalTerbitIso ?? row.tanggalTerbit)
  for (const p of row.pabrik) {
    const k = foldName(`${p.alamat} ${p.kodePos} ${p.jenisFasilitas}`)
    if (!b.lokasi.has(k)) b.lokasi.set(k, p)
  }
  return true
}

for (const term of terms) {
  if (stop) {
    searches.push({ search: term, skipped: 'Max items reached before this search ran.' })
    continue
  }
  let page = 1
  let got = 0
  let scanned = 0
  let total = null
  const seen = new Set()
  while (!stop && got < perSearch && page <= maxPages) {
    let res
    try {
      res = await fetchPage({ by, term, page, dispatcher })
    } catch (e) {
      try {
        await newAgent()
        res = await fetchPage({ by, term, page, dispatcher })
      } catch {
        log.warning(`✗ "${term}" page ${page}: ${e.message}`)
        failed.push({ search: term, page, error: e.message })
        break
      }
    }
    total ??= res.totalItems
    if (!res.items.length) break
    for (const raw of res.items) {
      const row = tidy(raw)
      if (row.id && seen.has(row.id)) continue
      if (row.id) seen.add(row.id)
      scanned++
      if (!keep(row)) continue
      if (mode === 'businesses') {
        const before = businesses.size
        addBusiness(row, term)
        if (businesses.size > before) got++
        // Enough businesses: stop scanning (their other products may be missed).
        if (businesses.size >= maxItems) {
          stop = true
          break
        }
        continue
      }
      if (!budgetLeft()) {
        log.warning('Max charge for this run reached — stopping. Raise "Max cost per run" to get more products.')
        stop = true
        break
      }
      const r = await Actor.pushData({ search: term, searchBy: by, ...row, scrapedAt: new Date().toISOString() }, EVENT)
      saved++
      got++
      if (r?.eventChargeLimitReached || saved >= maxItems) stop = true
      if (stop || got >= perSearch) break
    }
    if (res.totalPages != null && page >= res.totalPages) break
    page++
  }
  if (page > maxPages && total != null && scanned < total) log.info(`"${term}": stopped after ${maxPages} pages (raise "Max pages per search" to look further).`)
  searches.push({ search: term, [mode === 'businesses' ? 'newBusinesses' : 'saved']: got, scanned, totalOnSite: total })
  if (!got && scanned && (skalaWanted.size || provWanted.length)) log.info(`"${term}": none of the ${scanned} products read matched the scale/province filters. Raise "Max pages per search" or use a narrower search word.`)
  log.info(`✓ "${term}": ${got} ${mode === 'businesses' ? 'new businesses' : 'products'} from ${scanned} scanned${total != null ? ` (${total} on the site)` : ''}`)
}

if (mode === 'businesses') {
  for (const b of businesses.values()) {
    if (!budgetLeft()) {
      log.warning('Max charge for this run reached — stopping. Raise "Max cost per run" to get more businesses.')
      break
    }
    const lokasi = [...b.lokasi.values()]
    const r = await Actor.pushData(
      {
        pelakuUsaha: b.pelakuUsaha,
        nib: b.nib,
        skalaUsaha: b.skalaUsaha,
        kodeSkalaUsaha: b.kodeSkalaUsaha,
        provinsi: [...new Set(lokasi.map((p) => p.provinsi).filter(Boolean))],
        kodeKabKota: [...new Set(lokasi.map((p) => p.kodeKabKota).filter(Boolean))],
        kabKota: [...new Set(lokasi.map((p) => p.kabKota).filter(Boolean))],
        merek: [...b.merek],
        jumlahProduk: b.produk.size,
        produk: [...b.produk].slice(0, 50),
        sertifikat: [...b.sertifikat].map(([noSertifikat, tanggalTerbit]) => ({ noSertifikat, tanggalTerbit })),
        lokasi,
        ditemukanLewat: [...b.searches],
        scrapedAt: new Date().toISOString(),
      },
      EVENT,
    )
    saved++
    if (r?.eventChargeLimitReached) break
  }
}

await Actor.setValue('SUMMARY', { [mode]: saved, searchBy: by, filters: { skalaUsaha: [...skalaWanted], provinces: input.provinces ?? [] }, searches, failed })
const skipped = searches.filter((x) => x.skipped).map((x) => x.search)
if (skipped.length) log.info(`Not searched (limit reached first): ${skipped.join(', ')}. Raise "Max products" or set "Max products per search".`)
log.info(`Done: ${saved} ${mode} saved.`)
if (!saved && failed.length) await Actor.fail(`Nothing scraped. First error: ${failed[0].error}`)
await Actor.exit()
