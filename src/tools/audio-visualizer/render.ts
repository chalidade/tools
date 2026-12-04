import type { DecodedImage } from '@/lib/image'
import { ensureAudioEncoder, NoEncoderError } from '@/lib/media'

/*
 * Draws one frame of the visualiser from raw samples, so the same code drives
 * the live preview (fed by an AnalyserNode) and the export (fed by the
 * decoded song, frame by frame, encoded with Mediabunny like Foto ke Video).
 */

export type Style = 'bars' | 'wave' | 'circle'
export type RatioId = '9:16' | '1:1' | '16:9'
export const SIZES: Record<RatioId, [number, number]> = { '9:16': [720, 1280], '1:1': [1080, 1080], '16:9': [1280, 720] }

export interface Look {
  style: Style
  color: string
  title: string
  artist: string
  cover: DecodedImage | null
  /** Blurred cover behind everything. */
  blurBg: boolean
}

const N = 2048

/* ---- A small real FFT (radix-2), enough for 64 bars ---- */
const rev = new Uint32Array(N)
for (let i = 0; i < N; i++) {
  let r = 0
  for (let b = 0; b < 11; b++) r |= ((i >> b) & 1) << (10 - b)
  rev[i] = r
}
const hann = new Float32Array(N).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N))

/** Magnitudes in dB-ish 0–1 for log-spaced bands. */
export function spectrumBands(samples: Float32Array, bands: number, rate: number) {
  const re = new Float32Array(N)
  const im = new Float32Array(N)
  for (let i = 0; i < N; i++) re[rev[i]] = (samples[i] ?? 0) * hann[i]
  for (let size = 2; size <= N; size *= 2) {
    const half = size / 2
    const step = (-2 * Math.PI) / size
    for (let i = 0; i < N; i += size) {
      for (let j = 0; j < half; j++) {
        const c = Math.cos(step * j)
        const s = Math.sin(step * j)
        const a = i + j
        const b = a + half
        const tr = re[b] * c - im[b] * s
        const ti = re[b] * s + im[b] * c
        re[b] = re[a] - tr
        im[b] = im[a] - ti
        re[a] += tr
        im[a] += ti
      }
    }
  }
  const out = new Float32Array(bands)
  const lo = 40
  const hi = Math.min(16000, rate / 2)
  for (let b = 0; b < bands; b++) {
    const f0 = lo * (hi / lo) ** (b / bands)
    const f1 = lo * (hi / lo) ** ((b + 1) / bands)
    const k0 = Math.max(1, Math.floor((f0 / rate) * N))
    const k1 = Math.max(k0 + 1, Math.floor((f1 / rate) * N))
    let m = 0
    for (let k = k0; k < k1; k++) m = Math.max(m, Math.hypot(re[k], im[k]))
    const db = 20 * Math.log10(m / (N / 4) + 1e-9)
    out[b] = Math.max(0, Math.min(1, (db + 60) / 60))
  }
  return out
}

function cover(ctx: CanvasRenderingContext2D, img: DecodedImage, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / img.width, h / img.height)
  const sw = w / s
  const sh = h / s
  ctx.drawImage(img.source, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h)
}

/** Smoothed band levels carried between frames (bars fall slower than they rise). */
export class Smoother {
  private v = new Float32Array(64)
  next(bands: Float32Array) {
    for (let i = 0; i < bands.length; i++) this.v[i] = bands[i] > this.v[i] ? bands[i] : this.v[i] * 0.85 + bands[i] * 0.15
    return this.v.subarray(0, bands.length)
  }
}

export function drawFrame(ctx: CanvasRenderingContext2D, w: number, h: number, look: Look, wave: Float32Array, bands: Float32Array, t: number) {
  ctx.save()
  ctx.fillStyle = '#0b0b0f'
  ctx.fillRect(0, 0, w, h)
  const unit = Math.min(w, h)
  if (look.cover && look.blurBg) {
    ctx.filter = `blur(${Math.round(unit / 25)}px) brightness(0.45)`
    cover(ctx, look.cover, -unit * 0.05, -unit * 0.05, w + unit * 0.1, h + unit * 0.1)
    ctx.filter = 'none'
  }
  const level = bands.reduce((a, b) => a + b, 0) / Math.max(1, bands.length)
  const portrait = h > w
  const art = unit * (look.style === 'circle' ? 0.42 : 0.5)
  const cx = w / 2
  const cy = portrait ? h * 0.38 : look.style === 'circle' ? h * 0.45 : h * 0.4

  if (look.style === 'circle') {
    const r = art / 2 + unit * 0.02
    ctx.strokeStyle = look.color
    ctx.lineCap = 'round'
    ctx.lineWidth = unit * 0.008
    const n = bands.length
    for (let i = 0; i < n * 2; i++) {
      const v = bands[i < n ? i : 2 * n - 1 - i]
      const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2
      const len = unit * 0.02 + v * unit * 0.14
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
      ctx.lineTo(cx + Math.cos(a) * (r + len), cy + Math.sin(a) * (r + len))
      ctx.stroke()
    }
  }
  // Cover art (round for the circle style, a slow pulse with the music).
  if (look.cover) {
    const s = art * (1 + level * 0.06)
    ctx.save()
    ctx.beginPath()
    if (look.style === 'circle') ctx.arc(cx, cy, s / 2, 0, Math.PI * 2)
    else ctx.roundRect(cx - s / 2, cy - s / 2, s, s, unit * 0.02)
    ctx.clip()
    if (look.style === 'circle') {
      ctx.translate(cx, cy)
      ctx.rotate(t * 0.15)
      ctx.translate(-cx, -cy)
    }
    cover(ctx, look.cover, cx - s / 2, cy - s / 2, s, s)
    ctx.restore()
  }

  const baseY = portrait ? h * 0.72 : look.style === 'circle' ? h * 0.86 : h * 0.8
  if (look.style === 'bars') {
    const n = bands.length
    const bw = (w * 0.84) / n
    const x0 = w * 0.08
    ctx.fillStyle = look.color
    for (let i = 0; i < n; i++) {
      const bh = Math.max(unit * 0.006, bands[i] * unit * 0.22)
      ctx.beginPath()
      ctx.roundRect(x0 + i * bw + bw * 0.15, baseY - bh, bw * 0.7, bh, bw * 0.3)
      ctx.fill()
    }
  } else if (look.style === 'wave') {
    ctx.strokeStyle = look.color
    ctx.lineWidth = unit * 0.006
    ctx.lineJoin = 'round'
    ctx.beginPath()
    const x0 = w * 0.06
    const span = w * 0.88
    const step = Math.max(1, Math.floor(wave.length / 400))
    for (let i = 0; i < wave.length; i += step) {
      const x = x0 + (i / wave.length) * span
      const y = baseY - unit * 0.08 + wave[i] * unit * 0.12
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  // Title and artist.
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  const ty = look.style === 'circle' ? baseY : baseY + unit * 0.09
  if (look.title) {
    ctx.font = `700 ${Math.round(unit * 0.05)}px system-ui, sans-serif`
    ctx.fillText(look.title, cx, ty, w * 0.9)
  }
  if (look.artist) {
    ctx.fillStyle = 'rgba(255,255,255,.7)'
    ctx.font = `400 ${Math.round(unit * 0.034)}px system-ui, sans-serif`
    ctx.fillText(look.artist, cx, ty + unit * 0.055, w * 0.9)
  }
  ctx.restore()
}

export interface VideoJob {
  song: AudioBuffer
  from: number
  to: number
  ratio: RatioId
  fps: number
  look: Look
}

export async function renderVideo(job: VideoJob, onProgress: (p: number) => void, cancelled: () => boolean): Promise<Blob> {
  const mb = await import('mediabunny')
  const [w, h] = SIZES[job.ratio]
  const codec = await mb.getFirstEncodableVideoCodec(['avc', 'vp9', 'av1'], { width: w, height: h })
  if (!codec) throw new NoEncoderError('video')
  if (!(await ensureAudioEncoder('aac'))) throw new NoEncoderError('audio')
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new mb.BufferTarget() })
  const video = new mb.CanvasSource(canvas, { codec, bitrate: mb.QUALITY_HIGH, keyFrameInterval: 2 })
  output.addVideoTrack(video, { frameRate: job.fps })
  const audio = new mb.AudioBufferSource({ codec: 'aac', bitrate: 192_000 })
  output.addAudioTrack(audio)
  await output.start()

  const rate = job.song.sampleRate
  const a = Math.floor(job.from * rate)
  const b = Math.floor(job.to * rate)
  const L = job.song.getChannelData(0)
  const R = job.song.getChannelData(Math.min(1, job.song.numberOfChannels - 1))
  const mono = new Float32Array(N)
  const smooth = new Smoother()
  const frames = Math.round(((b - a) / rate) * job.fps)
  for (let i = 0; i < frames; i++) {
    if (cancelled()) {
      await output.cancel()
      throw new Error('canceled')
    }
    const at = a + Math.round((i / job.fps) * rate)
    for (let k = 0; k < N; k++) {
      const j = at + k - N / 2
      mono[k] = j >= 0 && j < L.length ? (L[j] + R[j]) / 2 : 0
    }
    const bands = smooth.next(spectrumBands(mono, 48, rate))
    drawFrame(ctx, w, h, job.look, mono, bands, i / job.fps)
    await video.add(i / job.fps, 1 / job.fps)
    onProgress(((i + 1) / frames) * 0.92)
  }
  video.close()
  for (let at = a; at < b; at += rate) {
    const n = Math.min(rate, b - at)
    const part = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: rate })
    part.copyToChannel(L.subarray(at, at + n) as Float32Array<ArrayBuffer>, 0)
    part.copyToChannel(R.subarray(at, at + n) as Float32Array<ArrayBuffer>, 1)
    await audio.add(part)
  }
  audio.close()
  await output.finalize()
  onProgress(1)
  return new Blob([output.target.buffer!], { type: 'video/mp4' })
}
