// A picture that moves and ends exactly where it began. Everything is a
// function of the phase p (0–1 through the loop) that repeats at whole turns,
// so the last frame flows into the first with no cut.

import { blurredCover, drawCover } from '@/lib/backdrop'
import type { DecodedImage } from '@/lib/image'

export type Motion = 'zoom' | 'drift' | 'vinyl' | 'still'
export type Overlay = 'none' | 'dust' | 'snow' | 'bokeh'

export interface LoopOptions {
  motion: Motion
  overlay: Overlay
  /** 0–1. */
  strength: number
  /** A soft light that swells once per loop. */
  glow: boolean
  /** Turns per loop, for the record. */
  turns: number
}

const TAU = 2 * Math.PI
interface Speck {
  x: number
  y: number
  r: number
  a: number
  /** Whole screens travelled per loop: anything else would jump at the seam. */
  rise: number
  sway: number
  phase: number
}

/** The same sequence every time, so the preview and the saved video match. */
function random(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 2 ** 32
  }
}

function specks(kind: Overlay): Speck[] {
  if (kind === 'none') return []
  const next = random(7)
  const n = { dust: 60, snow: 90, bokeh: 16 }[kind]
  return Array.from({ length: n }, () => {
    const near = next()
    return {
      x: next(),
      y: next(),
      r: kind === 'bokeh' ? 0.03 + 0.06 * near : kind === 'snow' ? 0.002 + 0.005 * near : 0.001 + 0.0025 * near,
      a: kind === 'bokeh' ? 0.05 + 0.1 * next() : 0.25 + 0.6 * near,
      rise: kind === 'snow' ? (near > 0.6 ? 2 : 1) : kind === 'dust' ? -1 : 0,
      sway: kind === 'bokeh' ? 0.05 : 0.015,
      phase: next(),
    }
  })
}

export class LoopScene {
  private w: number
  private h: number
  private img: DecodedImage
  private o: LoopOptions
  private specks: Speck[]
  private back: HTMLCanvasElement | null = null

  constructor(w: number, h: number, img: DecodedImage, o: LoopOptions) {
    this.w = w
    this.h = h
    this.img = img
    this.o = o
    this.specks = specks(o.overlay)
    if (o.motion === 'vinyl') this.back = blurredCover(img, w, h)
  }

  draw(ctx: CanvasRenderingContext2D, phase: number) {
    const { w, h, img, o } = this
    const p = phase % 1
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    ctx.imageSmoothingQuality = 'high'
    if (o.motion === 'vinyl') this.vinyl(ctx, p)
    else if (o.motion === 'zoom') drawCover(ctx, img, w, h, 1 + 0.22 * o.strength * (0.5 - 0.5 * Math.cos(TAU * p)))
    else if (o.motion === 'drift') drawCover(ctx, img, w, h, 1 + 0.18 * o.strength, 0.9 * Math.cos(TAU * p), 0.9 * Math.sin(TAU * p))
    else drawCover(ctx, img, w, h)

    if (o.glow) {
      const swell = 0.5 - 0.5 * Math.cos(TAU * p)
      const light = ctx.createRadialGradient(w * 0.5, h * 0.35, 0, w * 0.5, h * 0.35, Math.max(w, h) * 0.7)
      light.addColorStop(0, `rgba(255, 240, 214, ${0.1 + 0.28 * swell})`)
      light.addColorStop(1, 'rgba(255, 240, 214, 0)')
      ctx.globalCompositeOperation = 'soft-light'
      ctx.fillStyle = light
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'source-over'
    }

    const size = Math.max(w, h)
    ctx.fillStyle = '#fff'
    for (const s of this.specks) {
      const r = Math.max(0.8, s.r * size)
      // One screen plus the speck itself, so it leaves fully before it returns.
      const span = h + 2 * r
      const y = ((((s.y + s.rise * p) % 1) + 1) % 1) * span - r
      const x = (s.x + s.sway * Math.sin(TAU * (p + s.phase))) * w
      ctx.globalAlpha = s.a * (this.o.overlay === 'snow' ? 1 : 0.6 + 0.4 * Math.sin(TAU * (p + s.phase)))
      ctx.beginPath()
      ctx.arc(x, y, r, 0, TAU)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  private vinyl(ctx: CanvasRenderingContext2D, p: number) {
    const { w, h, img, o } = this
    ctx.drawImage(this.back!, 0, 0)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'
    ctx.fillRect(0, 0, w, h)
    const r = Math.min(w, h) * 0.42
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)'
    ctx.shadowBlur = r * 0.15
    ctx.fillStyle = '#0c0c0d'
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, TAU)
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.shadowColor = 'transparent'
    ctx.lineWidth = Math.max(0.6, r / 400)
    for (let k = 0; k < 26; k++) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${k % 5 ? 0.05 : 0.11})`
      ctx.beginPath()
      ctx.arc(0, 0, r * (0.6 + 0.015 * k), 0, TAU)
      ctx.stroke()
    }
    // The light on the grooves stays put while the record turns under it.
    const shine = ctx.createConicGradient(0.6, 0, 0)
    for (const [at, a] of [[0, 0], [0.08, 0.2], [0.16, 0], [0.5, 0], [0.58, 0.2], [0.66, 0], [1, 0]]) shine.addColorStop(at, `rgba(255, 255, 255, ${a})`)
    ctx.fillStyle = shine
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, TAU)
    ctx.fill()

    ctx.rotate(TAU * p * o.turns)
    const label = r * 0.56
    ctx.beginPath()
    ctx.arc(0, 0, label, 0, TAU)
    ctx.clip()
    ctx.translate(-label, -label)
    drawCover(ctx, img, label * 2, label * 2)
    ctx.restore()
    ctx.fillStyle = '#0c0c0d'
    ctx.beginPath()
    ctx.arc(w / 2, h / 2, r * 0.03, 0, TAU)
    ctx.fill()
  }
}
