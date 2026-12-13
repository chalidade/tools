import { useEffect, useRef, useState } from 'react'
import { ImagePlus, RotateCcw, Trash2 } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { decodeImage } from '@/lib/image'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'
import { buildDeck, isBetter, pairsOf, SIZES, type Best } from './memory'

const EMOJI = ['🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🦉', '🦋', '🐢', '🐙', '🐬', '🐳', '🦄', '🐝', '🍎', '🍌', '🍇', '🍓', '🍉', '🍕', '🚗', '⚽', '🎈', '🌻', '⭐', '🌈']
const KEY = 'toowl:kartu-memori:best'

function loadBest(): Record<string, Best> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')
  } catch {
    return {}
  }
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** Squares a photo to a small data URL so the whole deck stays light. */
async function thumb(file: File): Promise<string> {
  const img = await decodeImage(file)
  try {
    const side = Math.min(img.width, img.height)
    const c = document.createElement('canvas')
    c.width = c.height = 160
    c.getContext('2d')!.drawImage(img.source, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 160, 160)
    return c.toDataURL('image/jpeg', 0.8)
  } finally {
    img.close()
  }
}

export default function KartuMemori() {
  const t = useT()
  const [sizeIdx, setSizeIdx] = useState(1)
  const [players, setPlayers] = useState<1 | 2>(1)
  const [photos, setPhotos] = useState<string[]>([])
  const [useIcons, setUseIcons] = useState(true)
  const size = SIZES[sizeIdx]
  const pairs = pairsOf(size)
  const faces = useIcons || photos.length === 0 ? EMOJI.length : photos.length
  const [deck, setDeck] = useState<number[]>(() => buildDeck(EMOJI.length, pairsOf(SIZES[1])))
  const [open, setOpen] = useState<number[]>([])
  const [done, setDone] = useState<boolean[]>([])
  const [moves, setMoves] = useState(0)
  const [turn, setTurn] = useState(0)
  const [score, setScore] = useState([0, 0])
  const [seconds, setSeconds] = useState(0)
  const [started, setStarted] = useState(false)
  const [best, setBest] = useState<Record<string, Best>>(loadBest)
  const [record, setRecord] = useState(false)
  const lock = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const fileRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')

  const mode = useIcons || photos.length === 0 ? 'emoji' : 'photo'
  const key = `${size.cols}x${size.rows}-${mode}`
  const finished = done.length > 0 && done.every(Boolean)

  function newGame() {
    clearTimeout(timer.current)
    lock.current = false
    setDeck(buildDeck(faces, pairs))
    setOpen([])
    setDone(Array(pairs * 2).fill(false))
    setMoves(0)
    setTurn(0)
    setScore([0, 0])
    setSeconds(0)
    setStarted(false)
    setRecord(false)
  }
  // A new deck whenever size, players or the picture set changes.
  useEffect(newGame, [sizeIdx, players, useIcons, photos.length]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    if (!started || finished) return
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [started, finished])

  useEffect(() => {
    if (!finished || players !== 1) return
    const result = { moves, seconds }
    if (isBetter(result, best[key])) {
      const next = { ...best, [key]: result }
      setBest(next)
      setRecord(true)
      try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* ignore */ }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

  function flip(i: number) {
    if (lock.current || done[i] || open.includes(i)) return
    setStarted(true)
    const now = [...open, i]
    setOpen(now)
    if (now.length < 2) return
    setMoves((m) => m + 1)
    if (deck[now[0]] === deck[now[1]]) {
      setDone((d) => d.map((v, k) => v || now.includes(k)))
      setScore((s) => s.map((v, p) => (p === turn ? v + 1 : v)))
      setOpen([])
    } else {
      lock.current = true
      timer.current = setTimeout(() => {
        setOpen([])
        if (players === 2) setTurn((p) => 1 - p)
        lock.current = false
      }, 900)
    }
  }

  async function addPhotos(files: FileList | null) {
    if (!files) return
    setError('')
    try {
      const list = await Promise.all(Array.from(files).slice(0, 36).map(thumb))
      setPhotos((p) => [...p, ...list].slice(0, 36))
      setUseIcons(false)
    } catch {
      setError(t('Foto tidak bisa dibuka.', 'A photo could not be opened.'))
    }
  }

  const face = (n: number) =>
    mode === 'emoji' ? <span className="text-[min(8vw,2.4rem)] leading-none">{EMOJI[n]}</span> : <img src={photos[n % photos.length]} alt="" className="size-full rounded-md object-cover" />
  const bestHere = best[key]
  const need = pairs
  const photoShort = !useIcons && photos.length > 0 && photos.length < need

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Ukuran', 'Size')} value={sizeIdx} onChange={setSizeIdx} options={SIZES.map((s, i) => ({ value: i, label: `${s.cols}×${s.rows}` }))} />
        <Segmented label={t('Pemain', 'Players')} value={players} onChange={setPlayers} options={[{ value: 1, label: '1' }, { value: 2, label: '2' }]} />
        <Segmented label={t('Gambar', 'Pictures')} value={useIcons ? 'icons' : 'photos'} onChange={(v) => setUseIcons(v === 'icons')} options={[{ value: 'icons', label: t('Ikon bawaan', 'Built-in icons') }, { value: 'photos', label: t('Fotoku', 'My photos') }]} />
      </div>
      {!useIcons && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm hover:bg-muted" onClick={() => fileRef.current?.click()}><ImagePlus className="size-4" />{t('Tambah foto', 'Add photos')}</button>
            {photos.length > 0 && <button type="button" className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm hover:bg-muted" onClick={() => setPhotos([])}><Trash2 className="size-4" />{t('Hapus semua', 'Clear')}</button>}
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { void addPhotos(e.target.files); e.target.value = '' }} />
            <span className="text-xs text-muted-foreground">{t(`${photos.length} foto · butuh ${need} untuk ukuran ini`, `${photos.length} photos · ${need} needed for this size`)}</span>
          </div>
          {photos.length > 0 && <div className="flex flex-wrap gap-1">{photos.map((p, i) => <img key={i} src={p} alt="" className="size-9 rounded object-cover" />)}</div>}
          {photoShort && <p className="text-xs text-muted-foreground">{t('Foto kurang dari jumlah pasangan: sebagian foto dipakai dua kali.', 'Fewer photos than pairs: some photos are used twice.')}</p>}
          {photos.length === 0 && <p className="text-xs text-muted-foreground">{t('Belum ada foto, jadi sementara dipakai ikon bawaan.', 'No photos yet, so the built-in icons are used for now.')}</p>}
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm" aria-live="polite">
        {players === 1 ? (
          <>
            <span>{t('Langkah', 'Moves')}: <b>{moves}</b></span>
            <span>{t('Waktu', 'Time')}: <b>{fmt(seconds)}</b></span>
            {bestHere && <span className="text-muted-foreground">{t('Rekor', 'Best')}: {bestHere.moves} {t('langkah', 'moves')} · {fmt(bestHere.seconds)}</span>}
          </>
        ) : (
          <>
            {[0, 1].map((p) => (
              <span key={p} className={cn('rounded-lg border px-2.5 py-1', turn === p && !finished && 'border-primary bg-primary/10 font-semibold')}>{t(`Pemain ${p + 1}`, `Player ${p + 1}`)}: {score[p]}</span>
            ))}
            <span>{t('Langkah', 'Moves')}: <b>{moves}</b></span>
            <span>{t('Waktu', 'Time')}: <b>{fmt(seconds)}</b></span>
          </>
        )}
      </div>
      <div className="mx-auto grid max-w-lg gap-2" style={{ gridTemplateColumns: `repeat(${size.cols}, minmax(0, 1fr))` }} role="grid" aria-label={t('Kartu memori', 'Memory cards')}>
        {deck.map((n, i) => {
          const shown = open.includes(i) || done[i]
          return (
            <button key={i} type="button" role="gridcell" onClick={() => flip(i)} aria-label={shown ? `${t('Kartu', 'Card')} ${i + 1}` : `${t('Kartu tertutup', 'Face-down card')} ${i + 1}`}
              className={cn('grid aspect-square place-items-center overflow-hidden rounded-lg border p-1 transition-colors', shown ? (done[i] ? 'border-primary/40 bg-primary/10' : 'bg-background') : 'bg-muted hover:bg-muted/70')}>
              {shown ? face(n) : <span className="text-lg text-muted-foreground">?</span>}
            </button>
          )
        })}
      </div>
      {finished && (
        <p className="rounded-xl border border-primary/40 bg-primary/10 p-3 text-sm font-medium" role="status">
          {players === 1
            ? t(`Selesai! ${moves} langkah dalam ${fmt(seconds)}.`, `Done! ${moves} moves in ${fmt(seconds)}.`) + (record ? t(' Rekor baru di perangkat ini.', ' New record on this device.') : '')
            : score[0] === score[1] ? t('Seri!', 'A draw!') : t(`Pemain ${score[0] > score[1] ? 1 : 2} menang (${Math.max(...score)}–${Math.min(...score)})!`, `Player ${score[0] > score[1] ? 1 : 2} wins (${Math.max(...score)}–${Math.min(...score)})!`)}
        </p>
      )}
      <button type="button" className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm hover:bg-muted" onClick={newGame}><RotateCcw className="size-4" />{t('Acak ulang', 'Reshuffle')}</button>
    </div>
  )
}
