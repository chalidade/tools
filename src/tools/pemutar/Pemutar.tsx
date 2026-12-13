import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Captions, FolderOpen, Music, PictureInPicture2, Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Trash2, Video } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FileDrop } from '@/components/tool/FileDrop'
import { pageUrl } from '@/lib/route'
import { useLang, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { parseSubtitle, writeSubtitle } from '../subtitle/subtitle'

interface Item {
  id: string
  file: File
  url: string
  video: boolean
  sub?: string
}
type RepeatMode = 'off' | 'all' | 'one'

const MEDIA = /\.(mp3|m4a|aac|wav|flac|ogg|oga|opus|weba|mp4|m4v|mov|webm|mkv|3gp)$/i
const isMedia = (f: File) => f.type.startsWith('audio/') || f.type.startsWith('video/') || MEDIA.test(f.name)
const isVideoFile = (f: File) => f.type.startsWith('video/') || /\.(mp4|m4v|mov|webm|mkv|3gp)$/i.test(f.name)
const isSub = (f: File) => /\.(srt|vtt)$/i.test(f.name)
const base = (n: string) => n.replace(/\.[^.]+$/, '')
const clock = (s: number) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '–:––')

export default function Pemutar() {
  const t = useT()
  const lang = useLang()
  const [items, setItems] = useState<Item[]>([])
  const [cur, setCur] = useState(-1)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState<RepeatMode>('all')
  const [speed, setSpeed] = useState(1)
  const [ab, setAb] = useState<{ a: number | null; b: number | null }>({ a: null, b: null })
  const [err, setErr] = useState('')
  const [time, setTime] = useState(0)
  const media = useRef<HTMLVideoElement>(null)
  const folder = useRef<HTMLInputElement>(null)
  const subInput = useRef<HTMLInputElement>(null)
  const itemsRef = useRef(items)
  itemsRef.current = items
  useEffect(() => () => itemsRef.current.forEach((i) => { URL.revokeObjectURL(i.url); if (i.sub) URL.revokeObjectURL(i.sub) }), [])

  const item = items[cur]

  async function add(files: File[]) {
    const subs = files.filter(isSub)
    const subUrls = new Map<string, string>()
    for (const s of subs) {
      const vtt = writeSubtitle(parseSubtitle(await s.text()), 'vtt')
      subUrls.set(base(s.name).toLowerCase(), URL.createObjectURL(new Blob([vtt], { type: 'text/vtt' })))
    }
    const list = files
      .filter(isMedia)
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
      .map((f) => ({ id: Math.random().toString(36).slice(2), file: f, url: URL.createObjectURL(f), video: isVideoFile(f), sub: subUrls.get(base(f.name).toLowerCase()) }))
    // A lone subtitle file goes to what is playing.
    if (!list.length && subs.length && item) {
      setItems((all) => all.map((x, i) => (i === cur ? { ...x, sub: [...subUrls.values()][0] } : x)))
      return
    }
    setItems((all) => [...all, ...list])
    if (cur < 0 && list.length) setCur(items.length)
  }

  function next(dir: 1 | -1, auto = false) {
    if (!items.length) return
    if (auto && repeat === 'one') {
      media.current!.currentTime = 0
      void media.current!.play()
      return
    }
    let i: number
    if (shuffle && items.length > 1) {
      do i = Math.floor(Math.random() * items.length)
      while (i === cur)
    } else i = cur + dir
    if (i >= items.length) {
      if (auto && repeat === 'off') return
      i = 0
    }
    if (i < 0) i = items.length - 1
    setCur(i)
  }

  // Load and play the current item.
  useEffect(() => {
    const m = media.current
    if (!m || !item) return
    setErr('')
    setAb({ a: null, b: null })
    m.src = item.url
    m.playbackRate = speed
    void m.play().catch(() => {})
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: base(item.file.name), artist: 'toowl' })
      navigator.mediaSession.setActionHandler('previoustrack', () => next(-1))
      navigator.mediaSession.setActionHandler('nexttrack', () => next(1))
      navigator.mediaSession.setActionHandler('play', () => void m.play())
      navigator.mediaSession.setActionHandler('pause', () => m.pause())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.id])

  useEffect(() => {
    const m = media.current
    if (!m) return
    m.playbackRate = speed
    ;(m as HTMLMediaElement & { preservesPitch?: boolean }).preservesPitch = true
  }, [speed])

  // Keyboard: space play/pause, ←/→ 5 s, N/P next/previous.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const m = media.current
      if (!m || !item || /input|select|textarea/i.test((e.target as HTMLElement).tagName)) return
      if (e.key === ' ') {
        e.preventDefault()
        if (m.paused) void m.play()
        else m.pause()
      }
      if (e.key === 'ArrowRight') m.currentTime += 5
      if (e.key === 'ArrowLeft') m.currentTime -= 5
      if (e.key === 'n') next(1)
      if (e.key === 'p') next(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function onTime() {
    const m = media.current!
    setTime(m.currentTime)
    if (ab.a !== null && ab.b !== null && m.currentTime >= ab.b) m.currentTime = ab.a
  }

  const move = (i: number, d: number) =>
    setItems((all) => {
      const j = i + d
      if (j < 0 || j >= all.length) return all
      const c = [...all]
      ;[c[i], c[j]] = [c[j], c[i]]
      if (cur === i) setCur(j)
      else if (cur === j) setCur(i)
      return c
    })

  const remove = (i: number) => {
    URL.revokeObjectURL(items[i].url)
    setItems((all) => all.filter((_, j) => j !== i))
    if (i < cur) setCur(cur - 1)
    else if (i === cur) setCur(items.length > 1 ? Math.min(cur, items.length - 2) : -1)
  }

  const setPoint = (k: 'a' | 'b') => {
    const now = media.current?.currentTime ?? 0
    setAb((x) => (x[k] !== null ? { ...x, [k]: null } : k === 'b' && x.a !== null && now <= x.a ? x : { ...x, [k]: now }))
  }

  return (
    <div className="space-y-4">
      <FileDrop accept="audio/*,video/*,.srt,.vtt,.mkv" multiple label={items.length ? t('Tambah file ke playlist', 'Add files to the playlist') : t('Tarik lagu, video, atau subtitle ke sini', 'Drop songs, videos or subtitles here')} onFiles={(f) => void add(f)} />
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => folder.current?.click()}>
          <FolderOpen /> {t('Buka folder', 'Open a folder')}
        </Button>
        <input ref={folder} type="file" multiple className="hidden" {...{ webkitdirectory: '' }} onChange={(e) => void add([...(e.target.files ?? [])]).finally(() => (e.target.value = ''))} />
      </div>

      <div className={cn('space-y-3', !item && 'hidden')}>
        <video
          ref={media}
          controls
          playsInline
          className={cn('w-full rounded-2xl bg-black', item?.video ? 'max-h-[70vh]' : 'h-14 bg-transparent')}
          onEnded={() => next(1, true)}
          onTimeUpdate={onTime}
          onError={() =>
            setErr(
              item?.video
                ? t('Browser ini tidak bisa memutar format video ini. Ubah dulu ke MP4 dengan Ubah Format Video.', "This browser can't play this video format. Convert it to MP4 with Convert Video first.")
                : t('Browser ini tidak bisa memutar format audio ini. Ubah dulu ke MP3 atau M4A.', "This browser can't play this audio format. Convert it to MP3 or M4A first."),
            )
          }
        >
          {item?.sub && <track key={item.sub} kind="subtitles" src={item.sub} srcLang={lang} label={t('Subtitle', 'Subtitles')} default />}
        </video>
        {err && (
          <p className="rounded-lg border border-destructive/40 bg-destructive/10 p-2 text-sm">
            {err}{' '}
            <a className="underline" href={pageUrl('convert-video', lang)}>
              {t('Ubah Format Video', 'Convert Video')}
            </a>
          </p>
        )}
        <p className="truncate font-medium">{item && base(item.file.name)}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="icon" variant="outline" aria-label={t('Sebelumnya', 'Previous')} onClick={() => next(-1)}>
            <SkipBack />
          </Button>
          <Button size="icon" variant="outline" aria-label={t('Berikutnya', 'Next')} onClick={() => next(1)}>
            <SkipForward />
          </Button>
          <Button size="icon" variant={shuffle ? 'default' : 'outline'} aria-label={t('Acak', 'Shuffle')} onClick={() => setShuffle((s) => !s)}>
            <Shuffle />
          </Button>
          <Button size="icon" variant={repeat !== 'off' ? 'default' : 'outline'} aria-label={t('Ulangi', 'Repeat')} onClick={() => setRepeat((r) => (r === 'off' ? 'all' : r === 'all' ? 'one' : 'off'))}>
            {repeat === 'one' ? <Repeat1 /> : <Repeat />}
          </Button>
          <label className="flex items-center gap-1.5 text-sm">
            {t('Kecepatan', 'Speed')}
            <select className="rounded-lg border bg-background px-2 py-1" value={speed} onChange={(e) => setSpeed(+e.target.value)}>
              {[0.5, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2].map((s) => (
                <option key={s} value={s}>
                  {s}×
                </option>
              ))}
            </select>
          </label>
          <Button size="sm" variant={ab.a !== null ? 'default' : 'outline'} onClick={() => setPoint('a')}>
            A {ab.a !== null && clock(ab.a)}
          </Button>
          <Button size="sm" variant={ab.b !== null ? 'default' : 'outline'} disabled={ab.a === null} onClick={() => setPoint('b')}>
            B {ab.b !== null && clock(ab.b)}
          </Button>
          <Button size="sm" variant="outline" onClick={() => subInput.current?.click()} disabled={!item?.video}>
            <Captions /> {t('Subtitle', 'Subtitles')}
          </Button>
          <input ref={subInput} type="file" accept=".srt,.vtt" className="hidden" onChange={(e) => void add([...(e.target.files ?? [])]).finally(() => (e.target.value = ''))} />
          {item?.video && 'pictureInPictureEnabled' in document && (
            <Button size="sm" variant="outline" onClick={() => void media.current?.requestPictureInPicture().catch(() => {})}>
              <PictureInPicture2 /> PiP
            </Button>
          )}
          <span className="ml-auto font-mono text-xs text-muted-foreground">{clock(time)}</span>
        </div>
        {ab.a !== null && <p className="text-xs text-muted-foreground">{ab.b === null ? t('Tandai titik B untuk mengulang bagian A–B.', 'Set point B to loop the A–B part.') : t('Mengulang A–B. Ketuk A untuk berhenti.', 'Looping A–B. Tap A to stop.')}</p>}
      </div>

      {items.length > 0 && (
        <ol className="divide-y rounded-xl border">
          {items.map((x, i) => (
            <li key={x.id} className={cn('flex items-center gap-2 px-3 py-2 text-sm', i === cur && 'bg-brand-2/10')}>
              {x.video ? <Video className="size-4 shrink-0 text-muted-foreground" /> : <Music className="size-4 shrink-0 text-muted-foreground" />}
              <button className={cn('min-w-0 flex-1 truncate text-left', i === cur && 'font-semibold')} onClick={() => setCur(i)}>
                {base(x.file.name)}
                {x.sub && <span className="ml-1 text-xs text-muted-foreground">CC</span>}
              </button>
              <Button size="icon" variant="ghost" aria-label={t('Naikkan', 'Move up')} onClick={() => move(i, -1)} disabled={i === 0}>
                <ArrowUp />
              </Button>
              <Button size="icon" variant="ghost" aria-label={t('Turunkan', 'Move down')} onClick={() => move(i, 1)} disabled={i === items.length - 1}>
                <ArrowDown />
              </Button>
              <Button size="icon" variant="ghost" aria-label={t('Hapus', 'Remove')} onClick={() => remove(i)}>
                <Trash2 />
              </Button>
            </li>
          ))}
        </ol>
      )}
      <p className="text-xs text-muted-foreground">
        {t('Spasi: putar/jeda · ←/→: 5 detik · N/P: lagu berikut/sebelumnya. Kontrol juga muncul di layar kunci HP.', 'Space: play/pause · ←/→: 5 seconds · N/P: next/previous. Controls also show on the phone lock screen.')}
      </p>
    </div>
  )
}
