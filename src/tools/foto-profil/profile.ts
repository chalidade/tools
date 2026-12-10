// Profile picture: the person (background removed or not) over a colour,
// gradient or pattern, with an optional ring and shadow. Square output; the
// networks crop it to a circle.

import { patternTile, type PatternId } from '../mesh-gradient/mesh'

export type BgKind = 'none' | 'color' | 'gradient' | 'pattern'
export type RingKind = 'none' | 'solid' | 'gradient'

export interface ProfileOpts {
  bg: BgKind
  c1: string
  c2: string
  pattern: PatternId
  ring: RingKind
  ringColor: string
  ringColor2: string
  /** Ring width, % of the size. */
  ringWidth: number
  shadow: boolean
  zoom: number
  /** Offset of the photo, fractions of the size. */
  dx: number
  dy: number
}

const patternCache = new Map<string, HTMLImageElement>()
/** The pattern tile as an image, decoded once per look. */
export async function loadPattern(kind: PatternId, fg: string, bg: string, size: number) {
  const key = `${kind}|${fg}|${bg}|${size}`
  let img = patternCache.get(key)
  if (!img) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="100%" height="100%" fill="${bg}"/>${patternTile({ kind, fg, bg, size, weight: Math.max(2, size / 10) })}</svg>`
    img = new Image()
    img.src = `data:image/svg+xml,${encodeURIComponent(svg)}`
    await img.decode()
    patternCache.set(key, img)
  }
  return img
}

export function drawProfile(ctx: CanvasRenderingContext2D, S: number, photo: CanvasImageSource & { width: number; height: number }, o: ProfileOpts, pattern: HTMLImageElement | null) {
  ctx.clearRect(0, 0, S, S)
  if (o.bg === 'color') {
    ctx.fillStyle = o.c1
    ctx.fillRect(0, 0, S, S)
  } else if (o.bg === 'gradient') {
    const g = ctx.createLinearGradient(0, 0, S, S)
    g.addColorStop(0, o.c1)
    g.addColorStop(1, o.c2)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, S, S)
  } else if (o.bg === 'pattern' && pattern) {
    ctx.fillStyle = ctx.createPattern(pattern, 'repeat')!
    ctx.fillRect(0, 0, S, S)
  }
  const ring = o.ring === 'none' ? 0 : (S * o.ringWidth) / 100
  const inner = S / 2 - ring
  ctx.save()
  // Inside the ring only, so a cut-out doesn't poke through it.
  ctx.beginPath()
  ctx.arc(S / 2, S / 2, inner, 0, Math.PI * 2)
  if (o.ring !== 'none') ctx.clip()
  const k = (Math.max(S / photo.width, S / photo.height) * o.zoom)
  const w = photo.width * k
  const h = photo.height * k
  if (o.shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.35)'
    ctx.shadowBlur = S * 0.04
    ctx.shadowOffsetY = S * 0.015
  }
  ctx.drawImage(photo, (S - w) / 2 + o.dx * S, (S - h) / 2 + o.dy * S, w, h)
  ctx.restore()
  if (o.ring !== 'none') {
    ctx.save()
    ctx.lineWidth = ring
    if (o.ring === 'gradient') {
      const g = ctx.createLinearGradient(0, S, S, 0)
      g.addColorStop(0, o.ringColor)
      g.addColorStop(1, o.ringColor2)
      ctx.strokeStyle = g
    } else ctx.strokeStyle = o.ringColor
    ctx.beginPath()
    ctx.arc(S / 2, S / 2, S / 2 - ring / 2, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }
}
