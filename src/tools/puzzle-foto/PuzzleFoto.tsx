import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { Segmented } from '@/components/tool/Segmented'
import { FileDrop } from '@/components/tool/FileDrop'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { decodeImage, newCanvas } from '@/lib/image'
import { tr, useT } from '@/lib/i18n'
import { makeEdges, piecePath, slideNeighbours, slideSolved, slideStart, type Edges } from './puzzle'

const BOARD = 560

type Mode = 'jigsaw' | 'slide'

/** Pictures drawn for this tool, so it works without a photo. */
const SAMPLES: { name: [string, string]; draw: (g: CanvasRenderingContext2D, w: number, h: number) => void }[] = [
  {
    name: ['Matahari terbenam', 'Sunset'],
    draw: (g, w, h) => {
      const sky = g.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#283593')
      sky.addColorStop(0.55, '#ef6c00')
      sky.addColorStop(1, '#ffd54f')
      g.fillStyle = sky
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#fff59d'
      g.beginPath()
      g.arc(w * 0.62, h * 0.58, h * 0.14, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#1b5e20'
      g.beginPath()
      g.moveTo(0, h)
      g.lineTo(0, h * 0.75)
      g.quadraticCurveTo(w * 0.25, h * 0.55, w * 0.5, h * 0.78)
      g.quadraticCurveTo(w * 0.78, h * 0.62, w, h * 0.8)
      g.lineTo(w, h)
      g.fill()
    },
  },
  {
    name: ['Balon', 'Balloons'],
    draw: (g, w, h) => {
      g.fillStyle = '#b3e5fc'
      g.fillRect(0, 0, w, h)
      const cols = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#fb8c00']
      cols.forEach((c, i) => {
        const x = w * (0.12 + i * 0.15)
        const y = h * (0.3 + ((i * 37) % 30) / 100)
        g.strokeStyle = '#555'
        g.lineWidth = 2
        g.beginPath()
        g.moveTo(x, y + h * 0.12)
        g.quadraticCurveTo(x + 10, h * 0.8, w * 0.5, h)
        g.stroke()
        g.fillStyle = c
        g.beginPath()
        g.ellipse(x, y, w * 0.08, h * 0.12, 0, 0, Math.PI * 2)
        g.fill()
      })
    },
  },
  {
    name: ['Pelangi', 'Rainbow'],
    draw: (g, w, h) => {
      g.fillStyle = '#e1f5fe'
      g.fillRect(0, 0, w, h)
      const cols = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa']
      cols.forEach((c, i) => {
        g.strokeStyle = c
        g.lineWidth = w * 0.06
        g.beginPath()
        g.arc(w / 2, h * 0.9, w * (0.42 - i * 0.055), Math.PI, 0)
        g.stroke()
      })
      g.fillStyle = '#fff'
      for (const x of [0.12, 0.88]) {
        g.beginPath()
        g.arc(w * x, h * 0.88, h * 0.09, 0, Math.PI * 2)
        g.arc(w * (x + 0.07), h * 0.9, h * 0.07, 0, Math.PI * 2)
        g.arc(w * (x - 0.07), h * 0.9, h * 0.07, 0, Math.PI * 2)
        g.fill()
      }
    },
  },
]

function sampleCanvas(i: number) {
  const c = newCanvas(BOARD, BOARD * 0.75)
  SAMPLES[i].draw(c.getContext('2d')!, c.width, c.height)
  return c
}

interface Piece {
  r: number
  c: number
  x: number
  y: number
  locked: boolean
  img: HTMLCanvasElement
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export default function PuzzleFoto() {
  const t = useT()
  const [mode, setMode] = useState<Mode>('jigsaw')
  const [n, setN] = useState(4)
  const [src, setSrc] = useState<HTMLCanvasElement>(() => sampleCanvas(0))
  const [sampleId, setSampleId] = useState<number | null>(0)
  const [error, setError] = useState('')
  const [round, setRound] = useState(0)

  const fromFile = async (files: File[]) => {
    setError('')
    try {
      const img = await decodeImage(files[0])
      const k = Math.min(1, BOARD / Math.max(img.width, img.height))
      const c = newCanvas(img.width * k, img.height * k)
      c.getContext('2d')!.drawImage(img.source, 0, 0, c.width, c.height)
      img.close()
      setSrc(c)
      setSampleId(null)
      setRound((x) => x + 1)
    } catch {
      setError(tr('Foto ini tidak bisa dibaca.', 'This photo could not be read.'))
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Jenis', 'Type')} value={mode} onChange={(m) => { setMode(m); setRound((x) => x + 1) }} options={[{ value: 'jigsaw', label: 'Jigsaw' }, { value: 'slide', label: t('Geser', 'Sliding') }]} />
        <Segmented
          label={mode === 'jigsaw' ? t('Potongan', 'Pieces') : t('Ukuran', 'Size')}
          value={n}
          onChange={(v) => { setN(v); setRound((x) => x + 1) }}
          options={(mode === 'jigsaw' ? [3, 4, 5, 6, 7, 8] : [3, 4, 5]).map((v) => ({ value: v, label: `${v}×${v}` }))}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {SAMPLES.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={() => { setSrc(sampleCanvas(i)); setSampleId(i); setRound((x) => x + 1) }}
            className={`rounded-xl border px-3 py-1.5 text-sm ${sampleId === i ? 'border-primary bg-primary/10 font-medium' : 'bg-muted/40'}`}
          >
            {t(s.name[0], s.name[1])}
          </button>
        ))}
      </div>
      {mode === 'jigsaw' ? <Jigsaw key={`j${round}${n}`} src={src} n={n} onAgain={() => setRound((x) => x + 1)} /> : <Slide key={`s${round}${n}`} src={src} n={n} onAgain={() => setRound((x) => x + 1)} />}
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Pakai fotomu sendiri', 'Use your own photo')}</p>
        <FileDrop accept="image/*" label={t('Tarik foto ke sini', 'Drop a photo here')} onFiles={(f) => void fromFile(f)} />
        {error && <ErrorNote message={error} />}
      </div>
      <p className="text-xs text-muted-foreground">{t('Foto tidak keluar dari perangkatmu.', 'Your photo never leaves your device.')}</p>
    </div>
  )
}

function useClock(running: boolean) {
  const [s, setS] = useState(0)
  const start = useRef(0)
  useEffect(() => {
    if (!running) return
    if (!start.current) start.current = Date.now()
    const id = setInterval(() => setS(Math.floor((Date.now() - start.current) / 1000)), 500)
    return () => clearInterval(id)
  }, [running])
  return s
}

function Jigsaw({ src, n, onAgain }: { src: HTMLCanvasElement; n: number; onAgain: () => void }) {
  const t = useT()
  const sw = src.width / n
  const sh = src.height / n
  const pad = Math.min(sw, sh) * 0.3
  const W = src.width + pad * 2
  const H = src.height + pad * 2
  const canvas = useRef<HTMLCanvasElement>(null)
  const [moves, setMoves] = useState(0)
  const [started, setStarted] = useState(false)
  const [done, setDone] = useState(false)
  const secs = useClock(started && !done)
  const drag = useRef<{ i: number; dx: number; dy: number } | null>(null)

  const { pieces, edges } = useMemo(() => {
    const edges: Edges = makeEdges(n)
    const list: Piece[] = []
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const img = newCanvas(sw + pad * 2, sh + pad * 2)
        const g = img.getContext('2d')!
        const path = new Path2D(piecePath(r, c, n, sw, sh, edges))
        g.translate(pad, pad)
        g.save()
        g.clip(path)
        g.drawImage(src, -c * sw, -r * sh)
        g.restore()
        g.lineWidth = 1.5
        g.strokeStyle = 'rgba(0,0,0,.45)'
        g.stroke(path)
        list.push({ r, c, x: 0, y: 0, locked: false, img })
      }
    }
    // Scatter below / around the board frame.
    for (const p of list) {
      p.x = Math.random() * (W - sw - pad * 2)
      p.y = Math.random() * (H - sh - pad * 2)
    }
    return { pieces: list, edges }
  }, [src, n, sw, sh, pad, W, H])
  void edges

  const draw = () => {
    const cv = canvas.current
    if (!cv) return
    const g = cv.getContext('2d')!
    g.clearRect(0, 0, W, H)
    g.globalAlpha = 0.22
    g.drawImage(src, pad, pad)
    g.globalAlpha = 1
    g.strokeStyle = 'rgba(128,128,128,.6)'
    g.strokeRect(pad, pad, src.width, src.height)
    for (const p of pieces) if (p.locked) g.drawImage(p.img, p.x, p.y)
    for (const p of pieces) if (!p.locked) g.drawImage(p.img, p.x, p.y)
  }
  useEffect(draw)

  const pos = (e: PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }
  }
  const hit = (x: number, y: number) => {
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i]
      if (p.locked) continue
      const lx = Math.floor(x - p.x)
      const ly = Math.floor(y - p.y)
      if (lx < 0 || ly < 0 || lx >= p.img.width || ly >= p.img.height) continue
      if (p.img.getContext('2d')!.getImageData(lx, ly, 1, 1).data[3] > 40) return i
    }
    return -1
  }
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = pos(e)
    const i = hit(x, y)
    if (i < 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    // Bring to the top of the pile.
    const [p] = pieces.splice(i, 1)
    pieces.push(p)
    drag.current = { i: pieces.length - 1, dx: x - p.x, dy: y - p.y }
    setStarted(true)
    draw()
  }
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current) return
    const { x, y } = pos(e)
    const p = pieces[drag.current.i]
    p.x = x - drag.current.dx
    p.y = y - drag.current.dy
    draw()
  }
  const up = () => {
    if (!drag.current) return
    const p = pieces[drag.current.i]
    drag.current = null
    const tx = pad + p.c * sw - pad
    const ty = pad + p.r * sh - pad
    if (Math.hypot(p.x - tx, p.y - ty) < Math.min(sw, sh) * 0.3) {
      p.x = tx
      p.y = ty
      p.locked = true
      if (pieces.every((q) => q.locked)) setDone(true)
    }
    setMoves((m) => m + 1)
    draw()
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <span>{t('Waktu', 'Time')}: <b className="tabular-nums">{fmt(secs)}</b></span>
        <span>{t('Langkah', 'Moves')}: <b className="tabular-nums">{moves}</b></span>
        <span>{pieces.filter((p) => p.locked).length}/{pieces.length}</span>
        <button type="button" onClick={onAgain} className="rounded-xl border px-3 py-1.5">{t('Acak ulang', 'Reshuffle')}</button>
      </div>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        aria-label={t('Papan jigsaw: seret potongan ke tempatnya', 'Jigsaw board: drag pieces into place')}
        className="w-full max-w-2xl touch-none rounded-2xl border bg-muted/30"
      />
      {done && <p role="status" className="rounded-xl border border-primary/40 bg-primary/10 p-3 text-sm font-medium">{t(`Selesai dalam ${fmt(secs)} dengan ${moves} langkah!`, `Done in ${fmt(secs)} with ${moves} moves!`)}</p>}
    </div>
  )
}

function Slide({ src, n, onAgain }: { src: HTMLCanvasElement; n: number; onAgain: () => void }) {
  const t = useT()
  const [tiles, setTiles] = useState(() => slideStart(n))
  const [moves, setMoves] = useState(0)
  const done = slideSolved(tiles)
  const secs = useClock(moves > 0 && !done)
  const url = useMemo(() => src.toDataURL('image/jpeg', 0.85), [src])
  const gap = tiles.indexOf(n * n - 1)

  const tap = (pos: number) => {
    if (done || !slideNeighbours(gap, n).includes(pos)) return
    const next = tiles.slice()
    ;[next[gap], next[pos]] = [next[pos], next[gap]]
    setTiles(next)
    setMoves((m) => m + 1)
  }
  const ratio = src.height / src.width

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <span>{t('Waktu', 'Time')}: <b className="tabular-nums">{fmt(secs)}</b></span>
        <span>{t('Langkah', 'Moves')}: <b className="tabular-nums">{moves}</b></span>
        <button type="button" onClick={onAgain} className="rounded-xl border px-3 py-1.5">{t('Acak ulang', 'Reshuffle')}</button>
      </div>
      <div className="grid w-full max-w-xl gap-1 rounded-2xl border bg-muted/40 p-1" style={{ gridTemplateColumns: `repeat(${n}, 1fr)`, aspectRatio: `${1 / ratio}` }}>
        {tiles.map((tile, pos) => {
          const r = Math.floor(tile / n)
          const c = tile % n
          const blank = tile === n * n - 1 && !done
          return (
            <button
              key={tile}
              type="button"
              disabled={blank}
              onClick={() => tap(pos)}
              aria-label={blank ? t('Kosong', 'Empty') : String(tile + 1)}
              className="rounded-md"
              style={blank ? { visibility: 'hidden' } : { backgroundImage: `url(${url})`, backgroundSize: `${n * 100}% ${n * 100}%`, backgroundPosition: `${(c / (n - 1)) * 100}% ${(r / (n - 1)) * 100}%` }}
            />
          )
        })}
      </div>
      {done && <p role="status" className="rounded-xl border border-primary/40 bg-primary/10 p-3 text-sm font-medium">{t(`Selesai dalam ${fmt(secs)} dengan ${moves} langkah!`, `Done in ${fmt(secs)} with ${moves} moves!`)}</p>}
    </div>
  )
}
