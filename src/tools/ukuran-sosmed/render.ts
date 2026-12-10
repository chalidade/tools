// Puts a picture into a W × H frame: cropped around a focus point, or whole
// over a blurred copy of itself or a plain color. Shared with video-vertikal,
// which calls it once per frame.

export type FitMode = 'crop' | 'blur' | 'color'

export interface FitOpts {
  mode: FitMode
  /** Focus point for 'crop', 0–1 per axis. */
  fx: number
  fy: number
  /** Background for 'color'. */
  color: string
  /** Extra zoom for 'crop' (1 = just covers the frame). */
  zoom?: number
}

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

/** Source rectangle of ratio W/H that covers the frame, shifted by the focus point. */
export function coverSource(iw: number, ih: number, W: number, H: number, fx: number, fy: number, zoom = 1) {
  const aspect = W / H
  let sw = iw
  let sh = iw / aspect
  if (sh > ih) {
    sh = ih
    sw = ih * aspect
  }
  sw /= zoom
  sh /= zoom
  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  return { sx: (iw - sw) * clamp(fx), sy: (ih - sh) * clamp(fy), sw, sh }
}

/** Where the whole picture sits inside the frame (contain). */
export function containRect(iw: number, ih: number, W: number, H: number) {
  const s = Math.min(W / iw, H / ih)
  const w = iw * s
  const h = ih * s
  return { x: (W - w) / 2, y: (H - h) / 2, w, h }
}

let blurCanvas: OffscreenCanvas | HTMLCanvasElement | null = null
function smallCanvas(w: number, h: number) {
  if (!blurCanvas) blurCanvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas')
  blurCanvas.width = w
  blurCanvas.height = h
  return blurCanvas
}

/**
 * Draws the blurred backdrop. Canvas `filter` is missing in Safari, so the
 * blur is a downscale to a few dozen pixels and a smooth upscale, which looks
 * the same at this strength and runs everywhere.
 */
function drawBlur(ctx: Ctx, img: CanvasImageSource, iw: number, ih: number, W: number, H: number) {
  const small = 32
  const sw = Math.max(4, Math.round((small * W) / Math.max(W, H)))
  const sh = Math.max(4, Math.round((small * H) / Math.max(W, H)))
  const c = smallCanvas(sw, sh)
  const sctx = c.getContext('2d') as Ctx
  const src = coverSource(iw, ih, W, H, 0.5, 0.5)
  sctx.imageSmoothingQuality = 'high'
  sctx.drawImage(img, src.sx, src.sy, src.sw, src.sh, 0, 0, sw, sh)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(c, 0, 0, W, H)
  ctx.fillStyle = 'rgba(0,0,0,0.18)'
  ctx.fillRect(0, 0, W, H)
}

export function drawFitted(ctx: Ctx, img: CanvasImageSource, iw: number, ih: number, W: number, H: number, o: FitOpts) {
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  if (o.mode === 'crop') {
    const s = coverSource(iw, ih, W, H, o.fx, o.fy, o.zoom ?? 1)
    ctx.drawImage(img, s.sx, s.sy, s.sw, s.sh, 0, 0, W, H)
    return
  }
  if (o.mode === 'blur') drawBlur(ctx, img, iw, ih, W, H)
  else {
    ctx.fillStyle = o.color
    ctx.fillRect(0, 0, W, H)
  }
  const r = containRect(iw, ih, W, H)
  ctx.drawImage(img, r.x, r.y, r.w, r.h)
}
