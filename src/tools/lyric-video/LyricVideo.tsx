import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Clapperboard, FileText, Hand } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Field, inputCls } from '@/components/tool/Form'
import { MediaRange, Waveform } from '@/components/tool/MediaRange'
import { PicturePicker } from '@/components/tool/PicturePicker'
import { clock, PlayerBar, useTransport } from '@/components/tool/PlayerBar'
import { Segmented } from '@/components/tool/Segmented'
import { ProgressCard } from '@/components/tool/SizeResult'
import { Slider } from '@/components/tool/Slider'
import { SongPicker, SongShell, useSong, type OpenSong } from '@/components/tool/SongPanel'
import { TextFileButton } from '@/components/tool/TextFileButton'
import { renderCanvasVideo } from '@/lib/canvas-video'
import { downloadBlob } from '@/lib/download'
import { useLang, useT } from '@/lib/i18n'
import type { DecodedImage } from '@/lib/image'
import { hasWebCodecs, NoEncoderError } from '@/lib/media'
import { cn } from '@/lib/utils'
import { parseLrc, toLrc, type Line } from '@/tools/karaoke/lrc'
import { peaksOf, StemMixer } from '@/tools/vocal-remover/mixer'
import { LyricScene, type FontId, type Style } from './scene'

const SIZES = { '9:16': [1080, 1920], '1:1': [1080, 1080], '16:9': [1920, 1080] } as const
type Ratio = keyof typeof SIZES
const FPS = 30

/** Colour sets for the video itself, not the page: background, text, current line. */
const LOOKS: { name: [string, string]; background: string; text: string; accent: string }[] = [
  { name: ['Malam', 'Night'], background: '#0b0b0f', text: '#f4f4f5', accent: '#c6ff3a' },
  { name: ['Kertas', 'Paper'], background: '#f3efe6', text: '#1f1c18', accent: '#b3381f' },
  { name: ['Laut', 'Sea'], background: '#0a2a3c', text: '#e6f4f8', accent: '#ffd166' },
  { name: ['Senja', 'Dusk'], background: '#3a1230', text: '#ffe9e0', accent: '#ff9f6b' },
  { name: ['Hutan', 'Forest'], background: '#10261b', text: '#eaf5ec', accent: '#a7e08a' },
]
/** People tap a little after they hear the line start. */
const TAP_LAG = 0.15

export default function LyricVideo() {
  const t = useT()
  const songs = useSong()
  const { song } = songs
  return (
    <>
      {song ? (
        <Studio key={song.id} song={song} songs={songs} />
      ) : (
        <SongShell side={<SongPicker {...songs} />}>
          <p className="mx-auto max-w-sm py-8 text-center text-sm text-muted-foreground">
            {t(
              'Buka lagumu, tempel liriknya, ketuk tiap baris sambil lagu diputar, lalu simpan sebagai video MP4. Punya file .lrc? Langsung masukkan. Pakai lagu dan lirik yang boleh kamu pakai.',
              'Open your song, paste the lyrics, tap each line while it plays, then save an MP4 video. Got an .lrc file? Drop it straight in. Use songs and lyrics you have the rights to.',
            )}
          </p>
          {songs.error && <ErrorNote message={songs.error} />}
        </SongShell>
      )}
    </>
  )
}

function Studio({ song, songs }: { song: OpenSong; songs: ReturnType<typeof useSong> }) {
  const t = useT()
  const lang = useLang()
  const { error, setError } = songs
  const [mixer] = useState(() => new StemMixer([{ id: 'song', buffer: song.buffer }]))
  const { playing, time, toggle, seek } = useTransport(mixer)
  const duration = mixer.duration
  const [text, setText] = useState('')
  const [tap, setTap] = useState<{ lines: Line[]; next: number } | null>(null)
  const [ratio, setRatio] = useState<Ratio>('9:16')
  const [picture, setPicture] = useState<DecodedImage | null>(null)
  const [range, setRange] = useState<[number, number]>([0, duration])
  const [style, setStyle] = useState<Style>({
    layout: 'scroll',
    font: 'sans',
    size: 1,
    align: 'left',
    background: LOOKS[0].background,
    text: LOOKS[0].text,
    accent: LOOKS[0].accent,
    blur: true,
    shade: 0.45,
    title: song.name,
    artist: '',
  })
  const [job, setJob] = useState<{ startedAt: number; progress: number } | null>(null)
  const cancelled = useRef(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const set = (part: Partial<Style>) => setStyle((s) => ({ ...s, ...part }))

  useEffect(() => () => void (cancelled.current = true), [])
  const peaks = useMemo(() => peaksOf(song.buffer, 160), [song])

  const parsed = useMemo(() => parseLrc(text), [text])
  const timed = parsed.length > 0 && parsed.every((l) => l.t !== null)
  // While tapping, the lines not reached yet wait beyond the end of the song.
  const lines = useMemo<Line[]>(() => {
    if (tap) return tap.lines.map((l) => ({ ...l, t: l.t ?? duration + 1 }))
    return timed ? parsed : parsed.map((l) => ({ ...l, t: l.t ?? duration + 1 }))
  }, [tap, timed, parsed, duration])

  const [W, H] = SIZES[ratio]
  const k = 640 / Math.max(W, H)
  const scene = useMemo(() => new LyricScene(Math.round(W * k), Math.round(H * k), lines, style, picture), [W, H, k, lines, style, picture])
  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (ctx) scene.draw(ctx, time)
  }, [scene, time])

  /* ---- Tapping the lines in ---- */
  function startTap() {
    const plain = parsed.filter((l) => l.text).map((l) => ({ t: null, text: l.text }))
    if (!plain.length) return
    setTap({ lines: plain, next: 0 })
    seek(0)
    if (!playing) toggle()
  }
  const mark = useCallback(() => {
    if (!tap) return
    const at = Math.max(0, mixer.time - TAP_LAG)
    const next = tap.lines.map((l, i) => (i === tap.next ? { ...l, t: at } : l))
    if (tap.next + 1 < next.length) return setTap({ lines: next, next: tap.next + 1 })
    setTap(null)
    setText(toLrc(next))
  }, [tap, mixer])
  function back() {
    if (!tap) return
    const i = Math.max(0, tap.next - 1)
    const at = tap.lines[i].t
    setTap({ lines: tap.lines.map((l, n) => (n >= i ? { ...l, t: null } : l)), next: i })
    if (at !== null) seek(Math.max(0, at - 3))
  }
  function endTap() {
    if (tap && tap.next > 0) setText(toLrc(tap.lines.filter((l) => l.t !== null)))
    setTap(null)
  }
  useEffect(() => {
    if (!tap) return
    const down = (e: globalThis.KeyboardEvent) => {
      if (e.code !== 'Space' && e.code !== 'Enter') return
      e.preventDefault()
      if (!e.repeat) mark()
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [tap, mark])

  /* ---- Saving ---- */
  async function save() {
    if (playing) toggle()
    setError('')
    cancelled.current = false
    setJob({ startedAt: Date.now(), progress: 0 })
    try {
      await document.fonts.ready
      const full = new LyricScene(W, H, lines, style, picture)
      const [from, to] = range
      const blob = await renderCanvasVideo(
        { width: W, height: H, fps: FPS, seconds: to - from, draw: (ctx, at) => full.draw(ctx, from + at), audio: { buffer: song.buffer, from } },
        (progress) => setJob((j) => j && { ...j, progress }),
        () => cancelled.current,
      )
      downloadBlob(blob, `${song.name}-${t('lirik', 'lyrics')}.mp4`)
    } catch (e) {
      if (!cancelled.current)
        setError(
          e instanceof NoEncoderError
            ? t('Browser ini tidak bisa membuat video. Coba Chrome atau Edge terbaru.', "This browser can't make videos. Try a recent Chrome or Edge.")
            : t('Gagal membuat video. Coba potong lagunya lebih pendek.', "Couldn't make the video. Try a shorter part of the song."),
        )
    } finally {
      setJob(null)
    }
  }

  const look = LOOKS.findIndex((l) => l.background === style.background && l.text === style.text && l.accent === style.accent)
  const locked = job !== null || tap !== null

  return (
    <SongShell
      side={
        <>
          <SongPicker {...songs} disabled={locked} />
          <div className="space-y-2">
            <div className="flex items-end justify-between gap-2">
              <label htmlFor="lyric-text" className="text-xs font-medium text-muted-foreground">
                {t('Lirik, satu baris per kalimat', 'Lyrics, one line each')}
              </label>
              <TextFileButton accept=".lrc,.txt,text/plain" onText={setText} />
            </div>
            <textarea
              id="lyric-text"
              value={tap ? toLrc(tap.lines) : text}
              readOnly={locked}
              onChange={(e) => setText(e.target.value)}
              rows={7}
              placeholder={t('Tempel lirik atau isi file .lrc', 'Paste lyrics or an .lrc file')}
              className={cn(inputCls, 'resize-y text-sm leading-relaxed')}
            />
            <div className="flex flex-wrap gap-2">
              <Button variant={timed ? 'outline' : 'default'} size="sm" disabled={locked || !parsed.some((l) => l.text)} onClick={startTap}>
                <Hand />
                {timed ? t('Ulang penanda waktu', 'Time it again') : t('Tandai waktunya', 'Time the lines')}
              </Button>
              {timed && (
                <Button variant="ghost" size="sm" disabled={locked} onClick={() => downloadBlob(new Blob([`${toLrc(parsed)}\n`], { type: 'text/plain' }), `${song.name}.lrc`)}>
                  <FileText />
                  {t('Simpan .lrc', 'Save .lrc')}
                </Button>
              )}
            </div>
          </div>
          <Segmented label={t('Bentuk video', 'Video shape')} value={ratio} disabled={locked} options={(Object.keys(SIZES) as Ratio[]).map((r) => ({ value: r, label: r }))} onChange={setRatio} />
          <Segmented
            label={t('Tampilan lirik', 'Lyric layout')}
            value={style.layout}
            options={[
              { value: 'scroll', label: t('Bergulir', 'Scrolling') },
              { value: 'single', label: t('Satu baris', 'One line') },
            ]}
            onChange={(layout) => set({ layout, align: layout === 'single' ? 'center' : 'left' })}
          />
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">{t('Warna', 'Colours')}</p>
            <div className="flex flex-wrap gap-2">
              {LOOKS.map(({ name, ...colors }, i) => (
                <button
                  key={name[0]}
                  type="button"
                  aria-pressed={look === i}
                  aria-label={name[lang === 'en' ? 1 : 0]}
                  title={name[lang === 'en' ? 1 : 0]}
                  onClick={() => set(colors)}
                  className={cn('grid size-9 place-items-center rounded-full border-2 text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring', look === i ? 'border-brand-2' : 'border-border')}
                  style={{ background: colors.background, color: colors.accent }}
                >
                  A
                </button>
              ))}
              {(['background', 'text', 'accent'] as const).map((id) => (
                <input
                  key={id}
                  type="color"
                  value={style[id]}
                  aria-label={{ background: t('Warna latar', 'Background colour'), text: t('Warna teks', 'Text colour'), accent: t('Warna baris aktif', 'Current line colour') }[id]}
                  title={{ background: t('Latar', 'Background'), text: t('Teks', 'Text'), accent: t('Baris aktif', 'Current line') }[id]}
                  onChange={(e) => set({ [id]: e.target.value })}
                  className="h-9 w-8 cursor-pointer rounded-lg border bg-background p-1"
                />
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <PicturePicker onPick={setPicture} onError={setError} />
            {picture && (
              <>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={style.blur} onChange={(e) => set({ blur: e.target.checked })} className="size-4 accent-[var(--brand-2)]" />
                  {t('Buramkan gambar', 'Blur the picture')}
                </label>
                <Slider label={t('Lapisan warna latar', 'Background tint')} text={`${Math.round(style.shade * 100)}%`} min={0} max={0.9} step={0.05} value={style.shade} onChange={(shade) => set({ shade })} />
              </>
            )}
          </div>
          <Segmented<FontId>
            label={t('Huruf', 'Font')}
            value={style.font}
            options={[
              { value: 'sans', label: 'Sans' },
              { value: 'serif', label: 'Serif' },
              { value: 'mono', label: 'Mono' },
            ]}
            onChange={(font) => set({ font })}
          />
          <Slider label={t('Ukuran teks', 'Text size')} text={`${Math.round(style.size * 100)}%`} min={0.6} max={1.5} step={0.05} value={style.size} onChange={(size) => set({ size })} />
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('Judul', 'Title')} value={style.title} numeric={false} onChange={(title) => set({ title })} />
            <Field label={t('Penyanyi', 'Artist')} value={style.artist} numeric={false} onChange={(artist) => set({ artist })} />
          </div>
        </>
      }
    >
      <canvas
        ref={canvas}
        width={Math.round(W * k)}
        height={Math.round(H * k)}
        role="img"
        aria-label={t('Pratinjau video', 'Video preview')}
        className="mx-auto max-h-[min(60vh,34rem)] max-w-full rounded-2xl border"
      />
      {tap && (
        <div className="space-y-3 rounded-2xl border bg-background p-4 text-center">
          <p className="text-xs text-muted-foreground">
            {t('Baris', 'Line')} {tap.next + 1} / {tap.lines.length}
          </p>
          <p className="text-lg font-medium">{tap.lines[tap.next].text}</p>
          <Button className="h-14 w-full touch-manipulation bg-gradient-brand text-base font-semibold text-brand-ink" onPointerDown={mark}>
            {t('Ketuk saat baris ini mulai', 'Tap when this line starts')}
          </Button>
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <Button variant="ghost" size="sm" disabled={!tap.next} onClick={back}>
              {t('Mundur satu', 'Back one')}
            </Button>
            <span className="max-sm:hidden">{t('atau tekan Spasi', 'or press Space')}</span>
            <Button variant="ghost" size="sm" onClick={endTap}>
              {t('Berhenti', 'Stop')}
            </Button>
          </div>
        </div>
      )}
      <PlayerBar title={song.file.name} playing={playing} time={time} duration={duration} onToggle={toggle} onSeek={seek} />
      {job ? (
        <ProgressCard
          label={t('Membuat video…', 'Making the video…')}
          progress={job.progress}
          startedAt={job.startedAt}
          action={
            <Button variant="outline" size="sm" onClick={() => (cancelled.current = true)}>
              {t('Batal', 'Cancel')}
            </Button>
          }
        />
      ) : (
        !tap && (
          <>
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                {t('Bagian lagu yang dijadikan video', 'Part of the song in the video')}: {clock(range[0])} – {clock(range[1])}
              </p>
              <MediaRange duration={duration} start={range[0]} end={range[1]} minLength={1} time={time} onSeek={seek} onChange={(a, b) => setRange([a, b])}>
                <Waveform peaks={peaks} />
              </MediaRange>
            </div>
            <Button className="h-12 w-full rounded-[0.875rem] bg-gradient-brand text-[15px] font-semibold text-brand-ink" disabled={!timed || !hasWebCodecs()} onClick={() => void save()}>
              <Clapperboard />
              {t('Buat video MP4', 'Make the MP4 video')}
            </Button>
            <p className="text-xs text-muted-foreground">
              {!hasWebCodecs()
                ? t('Browser ini tidak bisa membuat video. Coba Chrome atau Edge terbaru.', "This browser can't make videos. Try a recent Chrome or Edge.")
                : timed
                  ? `${W} × ${H}, ${FPS} fps. ${t('Biarkan halaman ini terbuka sampai selesai.', 'Keep this page open until it is done.')}`
                  : t('Setiap baris perlu waktu mulai dulu: masukkan .lrc, atau tekan "Tandai waktunya".', 'Every line needs a start time first: paste an .lrc, or press "Time the lines".')}
            </p>
          </>
        )
      )}
      {error && <ErrorNote message={error} />}
    </SongShell>
  )
}
