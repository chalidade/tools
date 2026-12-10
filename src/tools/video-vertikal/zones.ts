// Parts of a 9:16 screen the apps cover with their own buttons and captions,
// as fractions of the frame. Measured from each app's own layout at 1080×1920.
// Checked 2026-12-11; apps move these now and then, so treat them as a guide.

export interface SafeZone {
  id: 'reels' | 'tiktok' | 'shorts'
  label: string
  /** Covered bands: top, bottom, right (fractions of height/height/width). */
  top: number
  bottom: number
  right: number
}

export const ZONES_CHECKED = '2026-12-11'

export const ZONES: SafeZone[] = [
  { id: 'reels', label: 'Instagram Reels', top: 0.14, bottom: 0.35, right: 0.12 },
  { id: 'tiktok', label: 'TikTok', top: 0.13, bottom: 0.25, right: 0.14 },
  { id: 'shorts', label: 'YouTube Shorts', top: 0.1, bottom: 0.3, right: 0.14 },
]

export function drawZone(ctx: CanvasRenderingContext2D, W: number, H: number, z: SafeZone) {
  ctx.save()
  ctx.fillStyle = 'rgba(255,40,40,0.28)'
  ctx.fillRect(0, 0, W, H * z.top)
  ctx.fillRect(0, H * (1 - z.bottom), W, H * z.bottom)
  ctx.fillRect(W * (1 - z.right), H * z.top, W * z.right, H * (1 - z.top - z.bottom))
  ctx.setLineDash([8, 6])
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'
  ctx.lineWidth = 2
  ctx.strokeRect(1, H * z.top, W * (1 - z.right) - 1, H * (1 - z.top - z.bottom))
  ctx.restore()
}
