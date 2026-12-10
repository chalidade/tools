// A bio-link page lives entirely in its address: the data is JSON, deflated
// and base64url-encoded after the # of /l/ (the fragment never reaches a
// server). public/l/index.html is the viewer; a saved copy is that same page
// with the data set as window.BIO.

export const SOCIALS = ['instagram', 'tiktok', 'x', 'youtube', 'facebook', 'linkedin', 'whatsapp', 'email', 'web'] as const
export type Social = (typeof SOCIALS)[number]

export const THEMES = ['dark', 'light', 'lime', 'sunset', 'ocean', 'paper'] as const
export type Theme = (typeof THEMES)[number]

export interface Bio {
  name: string
  bio: string
  /** Small JPEG data URL, or '' for an initial. */
  photo: string
  theme: Theme
  /** [label, url] */
  links: [string, string][]
  /** [network, handle or url] */
  socials: [Social, string][]
}

export const EMPTY_BIO: Bio = { name: '', bio: '', photo: '', theme: 'dark', links: [['', '']], socials: [] }

/** Leaves out empty rows so the link stays short. */
export function compact(b: Bio, withPhoto: boolean): Partial<Bio> {
  const out: Partial<Bio> = { name: b.name.trim(), theme: b.theme }
  if (b.bio.trim()) out.bio = b.bio.trim()
  if (withPhoto && b.photo) out.photo = b.photo
  const links = b.links.filter(([l, u]) => l.trim() && u.trim()).map(([l, u]) => [l.trim(), u.trim()] as [string, string])
  if (links.length) out.links = links
  const socials = b.socials.filter(([, v]) => v.trim()).map(([k, v]) => [k, v.trim()] as [Social, string])
  if (socials.length) out.socials = socials
  return out
}

function toB64Url(bytes: Uint8Array) {
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromB64Url(s: string) {
  const b = s.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b + '='.repeat((4 - (b.length % 4)) % 4))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

export async function encodeBio(data: Partial<Bio>) {
  const stream = new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream('deflate-raw'))
  return toB64Url(new Uint8Array(await new Response(stream).arrayBuffer()))
}

export async function decodeBio(hash: string): Promise<Bio> {
  const stream = new Blob([fromB64Url(hash)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  const d = JSON.parse(await new Response(stream).text()) as Partial<Bio>
  return {
    ...EMPTY_BIO,
    ...d,
    links: d.links?.length ? d.links : EMPTY_BIO.links,
    socials: d.socials ?? [],
  }
}

/** Shrinks a photo to a 160 px square JPEG, a few KB once base64-encoded. */
export function photoDataUrl(source: CanvasImageSource, w: number, h: number, px = 160) {
  const c = document.createElement('canvas')
  c.width = c.height = px
  const s = Math.min(w, h)
  c.getContext('2d')!.drawImage(source, (w - s) / 2, (h - s) / 2, s, s, 0, 0, px, px)
  return c.toDataURL('image/jpeg', 0.72)
}

/** The viewer with the data baked in: one HTML file that works offline or on any host. */
export async function standaloneHtml(viewerUrl: string, data: Partial<Bio>) {
  const html = await (await fetch(viewerUrl)).text()
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return html
    .replace('<meta name="robots" content="noindex">\n', '')
    .replace('<main id="app"></main>', `<main id="app"></main>\n<script>window.BIO=${json}</script>`)
}
