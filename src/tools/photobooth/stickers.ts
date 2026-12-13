// Stickers drawn with canvas paths (no images, no emoji fonts).

export type Sticker = 'heart' | 'star' | 'sparkle' | 'smile'
export const STICKERS: { id: Sticker; name: readonly [string, string] }[] = [
  { id: 'heart', name: ['Hati', 'Heart'] },
  { id: 'star', name: ['Bintang', 'Star'] },
  { id: 'sparkle', name: ['Kilau', 'Sparkle'] },
  { id: 'smile', name: ['Senyum', 'Smile'] },
]

/** Draws `id` centred at (cx, cy), `size` px across, rotated by `angle` radians. */
export function drawSticker(ctx: CanvasRenderingContext2D, id: Sticker, cx: number, cy: number, size: number, angle: number) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(angle)
  const r = size / 2
  ctx.lineJoin = 'round'
  ctx.lineWidth = size * 0.07
  ctx.strokeStyle = '#ffffff'
  if (id === 'heart') {
    ctx.beginPath()
    ctx.moveTo(0, r * 0.85)
    ctx.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.7, -r * 1.05, 0, -r * 0.35)
    ctx.bezierCurveTo(r * 0.7, -r * 1.05, r * 1.5, -r * 0.1, 0, r * 0.85)
    ctx.closePath()
    ctx.fillStyle = '#ef476f'
  } else if (id === 'star') {
    ctx.beginPath()
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const rad = i % 2 ? r * 0.42 : r
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad)
    }
    ctx.closePath()
    ctx.fillStyle = '#ffd166'
  } else if (id === 'sparkle') {
    ctx.beginPath()
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 4
      const rad = i % 2 ? r * 0.2 : r
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad)
    }
    ctx.closePath()
    ctx.fillStyle = '#7ae7ff'
  } else {
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2)
    ctx.fillStyle = '#ffd166'
    ctx.stroke()
    ctx.fill()
    ctx.fillStyle = '#3d2c1e'
    for (const x of [-0.32, 0.32]) {
      ctx.beginPath()
      ctx.arc(x * r, -r * 0.2, r * 0.1, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.beginPath()
    ctx.arc(0, r * 0.05, r * 0.5, 0.2 * Math.PI, 0.8 * Math.PI)
    ctx.strokeStyle = '#3d2c1e'
    ctx.lineWidth = size * 0.06
    ctx.lineCap = 'round'
    ctx.stroke()
    ctx.restore()
    return
  }
  ctx.stroke()
  ctx.fill()
  ctx.restore()
}
