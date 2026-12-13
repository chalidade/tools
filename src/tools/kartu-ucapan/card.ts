// Greeting cards and invitations drawn with our own shapes and type: no
// stock art, no copyrighted assets. Pure canvas, shared by preview and export.

import { drawLines, fitText } from '@/lib/canvas-text'

export type Occasion = 'ulangtahun' | 'nikah' | 'lebaran' | 'natal' | 'tahunbaru' | 'undangan'
export type Ratio = 'story' | 'feed'
export const SIZES: Record<Ratio, [number, number]> = { story: [1080, 1920], feed: [1080, 1350] }

export interface CardOpts {
  occasion: Occasion
  /** Small line above the name, e.g. "Selamat Ulang Tahun". */
  title: string
  name: string
  message: string
  date: string
  time: string
  place: string
  /** Map as text or link, printed under the place. */
  map: string
  c1: string
  c2: string
  ink: string
  accent: string
}

export const OCCASIONS: Record<Occasion, { label: [string, string]; title: [string, string]; message: [string, string]; c1: string; c2: string; ink: string; accent: string }> = {
  ulangtahun: { label: ['Ulang tahun', 'Birthday'], title: ['Selamat Ulang Tahun', 'Happy Birthday'], message: ['Semoga sehat, bahagia, dan semua doamu terkabul.', 'Wishing you health, happiness and every wish come true.'], c1: '#ff7a59', c2: '#ffb347', ink: '#2b1a12', accent: '#fff4d6' },
  nikah: { label: ['Pernikahan', 'Wedding'], title: ['Undangan Pernikahan', 'Wedding Invitation'], message: ['Dengan memohon rahmat Tuhan, kami mengundang Anda untuk hadir di hari bahagia kami.', 'With joy in our hearts, we invite you to celebrate our wedding day.'], c1: '#f6efe4', c2: '#e8d8bd', ink: '#3b2f22', accent: '#a97c3d' },
  lebaran: { label: ['Lebaran', 'Eid'], title: ['Selamat Idulfitri', 'Eid Mubarak'], message: ['Taqabbalallahu minna wa minkum. Mohon maaf lahir dan batin.', 'Taqabbalallahu minna wa minkum. Wishing you and your family a blessed Eid.'], c1: '#0f5c4a', c2: '#1d8a6d', ink: '#ffffff', accent: '#f2d27a' },
  natal: { label: ['Natal', 'Christmas'], title: ['Selamat Natal', 'Merry Christmas'], message: ['Damai Natal menyertai kita semua.', 'Peace and joy to you and yours this Christmas.'], c1: '#8f1d2c', c2: '#c0392b', ink: '#ffffff', accent: '#f4e2a1' },
  tahunbaru: { label: ['Tahun baru', 'New Year'], title: ['Selamat Tahun Baru', 'Happy New Year'], message: ['Semoga tahun ini lebih baik dari yang lalu.', 'May this year be better than the last.'], c1: '#101938', c2: '#2b3a7a', ink: '#ffffff', accent: '#ffd166' },
  undangan: { label: ['Undangan acara', 'Event invitation'], title: ['Kamu Diundang', 'You Are Invited'], message: ['Kami tunggu kehadiranmu.', 'We would love to see you there.'], c1: '#1f2937', c2: '#374151', ink: '#ffffff', accent: '#c8f560' },
}

type Img = CanvasImageSource & { width: number; height: number }

const SERIF = (w: number) => (px: number) => `${w} ${px}px Georgia, "Times New Roman", serif`
const SANS = (w: number) => (px: number) => `${w} ${px}px Geist, system-ui, "Segoe UI", Helvetica, Arial, sans-serif`

function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, points = 5) {
  ctx.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const a = (Math.PI * i) / points - Math.PI / 2
    const rr = i % 2 ? r * 0.45 : r
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
  }
  ctx.closePath()
  ctx.fill()
}

/** A small deterministic scatter so the preview does not flicker. */
function scatter(ctx: CanvasRenderingContext2D, W: number, H: number, o: CardOpts) {
  let s = 7
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  ctx.fillStyle = o.accent
  ctx.globalAlpha = 0.22
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W
    const y = rnd() * H
    const r = 8 + rnd() * 26
    if (o.occasion === 'natal' || o.occasion === 'tahunbaru' || o.occasion === 'lebaran') star(ctx, x, y, r, o.occasion === 'natal' ? 6 : 5)
    else {
      ctx.beginPath()
      ctx.arc(x, y, r * 0.8, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
}

function frame(ctx: CanvasRenderingContext2D, W: number, H: number, o: CardOpts) {
  ctx.strokeStyle = o.accent
  ctx.lineWidth = 4
  ctx.globalAlpha = 0.8
  const m = W * 0.05
  ctx.strokeRect(m, m, W - m * 2, H - m * 2)
  ctx.lineWidth = 1.5
  ctx.strokeRect(m + 14, m + 14, W - (m + 14) * 2, H - (m + 14) * 2)
  ctx.globalAlpha = 1
}

export function dateLabel(date: string, time: string, loc: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!m) return ''
  const d = new Date(+m[1], +m[2] - 1, +m[3])
  const day = d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  return time ? `${day} · ${time}` : day
}

export function drawCard(ctx: CanvasRenderingContext2D, W: number, H: number, o: CardOpts, photo: Img | null, loc: string) {
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H)
  g.addColorStop(0, o.c1)
  g.addColorStop(1, o.c2)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  scatter(ctx, W, H, o)
  frame(ctx, W, H, o)

  const m = W * 0.12
  const boxW = W - m * 2
  const tall = H > W * 1.5
  let y = H * (tall ? 0.15 : 0.1)
  ctx.textBaseline = 'top'
  ctx.fillStyle = o.accent
  ctx.font = SANS(700)(W * 0.032)
  const title = o.title.trim() || OCCASIONS[o.occasion].title[0]
  y = drawLines(ctx, [title.toUpperCase()], m, y, boxW, W * 0.032, 'center', 1.4) + W * 0.03

  if (photo) {
    const r = W * (tall ? 0.2 : 0.16)
    const cx = W / 2
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, y + r, r, 0, Math.PI * 2)
    ctx.clip()
    const s = Math.max((r * 2) / photo.width, (r * 2) / photo.height)
    ctx.drawImage(photo, cx - (photo.width * s) / 2, y + r - (photo.height * s) / 2, photo.width * s, photo.height * s)
    ctx.restore()
    ctx.strokeStyle = o.accent
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.arc(cx, y + r, r, 0, Math.PI * 2)
    ctx.stroke()
    y += r * 2 + W * 0.05
  }

  ctx.fillStyle = o.ink
  const nameText = o.name.trim() || '…'
  const nm = fitText(ctx, nameText, SERIF(700), boxW, H * (photo ? 0.18 : 0.26), 140, 36, 1.12)
  ctx.font = SERIF(700)(nm.px)
  y = drawLines(ctx, nm.lines, m, y, boxW, nm.px, 'center', 1.12) + W * 0.04

  const msg = o.message.trim()
  if (msg) {
    const mm = fitText(ctx, msg, SERIF(400), boxW, H * 0.18, 48, 22, 1.4)
    ctx.font = SERIF(400)(mm.px)
    ctx.globalAlpha = 0.92
    y = drawLines(ctx, mm.lines, m, y, boxW, mm.px, 'center', 1.4) + W * 0.05
    ctx.globalAlpha = 1
  }

  const when = dateLabel(o.date, o.time, loc)
  const details = [when, o.place.trim(), o.map.trim()].filter(Boolean)
  if (details.length) {
    ctx.fillStyle = o.accent
    ctx.fillRect(W / 2 - W * 0.06, y, W * 0.12, 4)
    y += W * 0.04
    ctx.fillStyle = o.ink
    for (let i = 0; i < details.length; i++) {
      const px = i === 0 ? W * 0.04 : W * 0.034
      ctx.font = SANS(i === 0 ? 700 : 500)(px)
      ctx.globalAlpha = i === 2 ? 0.75 : 1
      y = drawLines(ctx, [details[i]], m, y, boxW, px, 'center', 1.4) + W * 0.012
    }
    ctx.globalAlpha = 1
  }
}

/** Text ready to paste into a chat. */
export function chatText(o: CardOpts, loc: string, t: (id: string, en: string) => string): string {
  const lines = [o.title.trim() || OCCASIONS[o.occasion].title[0], o.name.trim() ? `*${o.name.trim()}*` : '', o.message.trim()]
  const when = dateLabel(o.date, o.time, loc)
  if (when) lines.push('', `🗓 ${when}`)
  if (o.place.trim()) lines.push(`📍 ${o.place.trim()}`)
  if (o.map.trim()) lines.push(`🗺 ${o.map.trim()}`)
  if (o.occasion === 'undangan' || o.occasion === 'nikah') lines.push('', t('Mohon konfirmasi kehadiran. Terima kasih!', 'Please let us know if you can come. Thank you!'))
  return lines.join('\n').replace(/\n{3,}/g, '\n\n')
}
