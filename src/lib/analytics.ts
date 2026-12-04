// Visitor counts for lab.covatom.com with Cloudflare Web Analytics: no cookies,
// no stored IP, no ID that follows a visitor. The beacon sends the page
// address, referrer, browser/device type and load timing — never a file or
// anything typed into a tool. `spa: true` counts in-app navigations
// (pushState) as page views.
//
// It runs only on the real site: not in dev, not inside an embed on someone
// else's page, and not in the iOS build (Capacitor serves the bundle from
// capacitor://localhost). The Android app (TWA) is the site itself, so it
// counts. public/privacy/index.html describes this — keep the two in step.

/** The site token from Cloudflare → Web Analytics → lab.covatom.com. Public by design. */
const TOKEN = '2a959764a47d447daf155523146800b9'
const HOST = 'lab.covatom.com'

export function startAnalytics(embed: boolean) {
  if (!TOKEN || !import.meta.env.PROD || embed || location.hostname !== HOST) return
  const s = document.createElement('script')
  s.defer = true
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js'
  s.dataset.cfBeacon = JSON.stringify({ token: TOKEN, spa: true })
  document.head.appendChild(s)
}
