import { useEffect, useRef, useState } from 'react'
import { Download, Gauge, RotateCcw, Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { ProgressCard } from '@/components/tool/SizeResult'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob, withExtension } from '@/lib/download'
import { hasWebCodecs, isCanceled, NoEncoderError, probeMedia, type AudioOut } from '@/lib/media'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { BANDS, buildChain, FLAT, loudness, renderOffline, type Chain, type Params } from './dsp'
import { saveProcessed } from './save'

const PRESETS: { id: string; name: [string, string]; p: Partial<Params> }[] = [
  { id: 'flat', name: ['Datar', 'Flat'], p: { bassDb: 0, eq: BANDS.map(() => 0) } },
  { id: 'voice', name: ['Suara jelas', 'Clear voice'], p: { bassDb: -2, eq: [-6, -4, -2, 0, 1, 3, 4, 3, 1, 0] } },
  { id: 'bass', name: ['Bass', 'Bass boost'], p: { bassDb: 6, eq: [5, 4, 2, 0, 0, 0, 0, 0, 0, 0] } },
  { id: 'treble', name: ['Treble', 'Treble'], p: { bassDb: 0, eq: [0, 0, 0, 0, 0, 0, 2, 4, 5, 5] } },
  { id: 'phone', name: ['Speaker HP', 'Phone speaker'], p: { bassDb: -6, eq: [-8, -6, -3, 0, 2, 3, 3, 2, 0, -2] } },
]
const fmtHz = (f: number) => (f >= 1000 ? `${f / 1000}k` : String(f))

export default function VolumeBooster() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState('')
  const [isVideo, setIsVideo] = useState(false)
  const [p, setP] = useState<Params>({ ...FLAT, gainDb: 6 })
  const [target, setTarget] = useState<number | null>(null)
  const [meter, setMeter] = useState<{ lufs: number; peakDb: number } | null>(null)
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null)
  const [busy, setBusy] = useState('')
  const [job, setJob] = useState<{ progress: number; startedAt: number; cancel?: () => void } | null>(null)
  const [error, setError] = useState('')
  const [out, setOut] = useState<AudioOut>('mp3')
  const media = useRef<HTMLMediaElement | null>(null)
  const graph = useRef<{ ctx: AudioContext; chain: Chain } | null>(null)

  useEffect(() => () => void graph.current?.ctx.close(), [])
  useEffect(() => graph.current?.chain.set(p), [p])
  useEffect(() => () => URL.revokeObjectURL(url), [url])

  async function open(files: File[]) {
    const f = files[0]
    if (!f) return
    setError('')
    setMeter(null)
    setBuffer(null)
    setTarget(null)
    void graph.current?.ctx.close()
    graph.current = null
    setFile(f)
    setUrl(URL.createObjectURL(f))
    setBusy(t('Membaca dan mengukur loudness…', 'Reading and measuring loudness…'))
    try {
      const info = await probeMedia(f).catch(() => null)
      setIsVideo(!!info?.video || f.type.startsWith('video/'))
      const ctx = new AudioContext()
      const buf = await ctx.decodeAudioData(await f.arrayBuffer())
      void ctx.close()
      setBuffer(buf)
      setMeter(loudness(buf))
    } catch {
      setError(t('Suara file ini tidak bisa dibaca browser. Ubah dulu formatnya dengan Ubah Format Audio/Video.', "The browser can't read this file's audio. Convert it first with Convert Audio/Video."))
    } finally {
      setBusy('')
    }
  }

  // Live preview: the media element runs through the same chain.
  function attach(el: HTMLMediaElement | null) {
    media.current = el
    if (!el || graph.current) return
    const ctx = new AudioContext()
    const src = ctx.createMediaElementSource(el)
    const chain = buildChain(ctx)
    chain.set(p)
    src.connect(chain.input)
    chain.output.connect(ctx.destination)
    graph.current = { ctx, chain }
    el.addEventListener('play', () => void ctx.resume())
  }

  function normalize(lufs: number) {
    if (!meter || !isFinite(meter.lufs)) return
    setTarget(lufs)
    setP((x) => ({ ...x, gainDb: Math.round((lufs - meter.lufs) * 10) / 10, limiter: true }))
  }

  async function save() {
    if (!file || !buffer) return
    setError('')
    setJob({ progress: 0, startedAt: Date.now() })
    try {
      const rendered = await renderOffline(buffer, p)
      const res = await saveProcessed(file, rendered, isVideo, out, (progress) => setJob((j) => (j ? { ...j, progress } : j)), (cancel) => setJob((j) => (j ? { ...j, cancel } : j)))
      downloadBlob(res.blob, withExtension(file.name.replace(/(\.[^.]+)$/, '-volume$1'), `.${res.ext}`))
      setMeter((m) => m && { ...m })
    } catch (e) {
      if (!isCanceled(e)) setError(e instanceof NoEncoderError ? t('Browser ini tidak punya encoder untuk format itu. Coba WAV atau Chrome terbaru.', 'This browser has no encoder for that format. Try WAV or a recent Chrome.') : t('Gagal menyimpan. Coba file yang lebih pendek atau format lain.', 'Saving failed. Try a shorter file or another format.'))
    } finally {
      setJob(null)
    }
  }

  const after = meter && isFinite(meter.lufs) ? meter.lufs + p.gainDb : null
  const clip = meter ? meter.peakDb + p.gainDb + Math.max(p.bassDb, ...p.eq, 0) : 0

  if (!hasWebCodecs())
    return <ErrorNote message={t('Browser ini belum mendukung WebCodecs. Pakai Chrome, Edge, atau Safari terbaru.', 'This browser lacks WebCodecs. Use a recent Chrome, Edge or Safari.')} />

  return (
    <div className="space-y-5">
      <FileDrop accept="audio/*,video/*" label={file ? t('Ganti file', 'Change file') : t('Tarik lagu, rekaman, atau video ke sini', 'Drop a song, recording or video here')} busyLabel={busy || undefined} onFiles={(f) => void open(f)} />
      {error && <ErrorNote message={error} />}

      {file && url && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            {isVideo ? (
              <video key={url} ref={attach} src={url} controls playsInline className="max-h-80 w-full rounded-xl bg-black" />
            ) : (
              <audio key={url} ref={attach} src={url} controls className="w-full" />
            )}

            <div className="space-y-3 rounded-2xl border bg-card p-4">
              <label className="block space-y-1 text-sm">
                <span className="flex justify-between">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Volume2 className="size-4" /> {t('Volume', 'Volume')}
                  </span>
                  <span className="font-mono">{p.gainDb > 0 ? '+' : ''}{p.gainDb.toFixed(1)} dB</span>
                </span>
                <input type="range" min={-20} max={24} step={0.5} value={p.gainDb} onChange={(e) => { setTarget(null); setP({ ...p, gainDb: +e.target.value }) }} className="w-full" />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="flex justify-between">
                  <span className="font-medium">{t('Bass boost', 'Bass boost')}</span>
                  <span className="font-mono">{p.bassDb > 0 ? '+' : ''}{p.bassDb} dB</span>
                </span>
                <input type="range" min={-12} max={12} step={1} value={p.bassDb} onChange={(e) => setP({ ...p, bassDb: +e.target.value })} className="w-full" />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={p.limiter} onChange={(e) => setP({ ...p, limiter: e.target.checked })} />
                {t('Limiter (cegah suara pecah)', 'Limiter (prevents distortion)')}
              </label>
            </div>

            <div className="space-y-3 rounded-2xl border bg-card p-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="mr-auto text-sm font-medium">{t('Equalizer 10 band', '10-band equalizer')}</p>
                {PRESETS.map((x) => (
                  <Button key={x.id} size="sm" variant="outline" onClick={() => setP({ ...p, ...x.p })}>
                    {t(...x.name)}
                  </Button>
                ))}
              </div>
              <div className="grid grid-cols-10 gap-1">
                {BANDS.map((f, i) => (
                  <label key={f} className="flex flex-col items-center gap-1">
                    <span className="font-mono text-[10px] text-muted-foreground">{p.eq[i] > 0 ? '+' : ''}{p.eq[i]}</span>
                    <input
                      type="range"
                      min={-12}
                      max={12}
                      step={1}
                      value={p.eq[i]}
                      aria-label={`${fmtHz(f)} Hz`}
                      onChange={(e) => setP({ ...p, eq: p.eq.map((v, j) => (j === i ? +e.target.value : v)) })}
                      className="h-28 w-6 [writing-mode:vertical-lr] [direction:rtl]"
                    />
                    <span className="font-mono text-[10px] text-muted-foreground">{fmtHz(f)}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <aside className="h-fit space-y-4">
            <div className="space-y-3 rounded-2xl border bg-card p-4">
              <p className="inline-flex items-center gap-1.5 text-sm font-medium">
                <Gauge className="size-4" /> {t('Loudness', 'Loudness')}
              </p>
              {meter && (
                <dl className="grid grid-cols-2 gap-2 font-mono text-sm">
                  <dt className="text-muted-foreground">{t('Asli', 'Original')}</dt>
                  <dd>{isFinite(meter.lufs) ? `${meter.lufs.toFixed(1)} LUFS` : '—'}</dd>
                  <dt className="text-muted-foreground">{t('Puncak asli', 'Original peak')}</dt>
                  <dd>{meter.peakDb.toFixed(1)} dBFS</dd>
                  <dt className="text-muted-foreground">{t('Perkiraan hasil', 'Estimated result')}</dt>
                  <dd>{after !== null ? `${after.toFixed(1)} LUFS` : '—'}</dd>
                </dl>
              )}
              <div className="flex flex-wrap gap-2">
                {[-14, -16, -23].map((l) => (
                  <Button key={l} size="sm" variant={target === l ? 'default' : 'outline'} disabled={!meter} onClick={() => normalize(l)}>
                    {l} LUFS
                  </Button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                {t('−14 untuk YouTube/Spotify, −16 untuk podcast dan Instagram, −23 untuk siaran TV.', '−14 for YouTube/Spotify, −16 for podcasts and Instagram, −23 for broadcast TV.')}
              </p>
              {clip > 0 && (
                <p className={cn('text-xs', p.limiter ? 'text-muted-foreground' : 'text-destructive')}>
                  {p.limiter
                    ? t('Bagian keras ditahan limiter supaya tidak pecah.', 'The limiter holds back the loud parts so they do not distort.')
                    : t('Puncak akan melewati 0 dB dan pecah. Nyalakan limiter.', 'Peaks will go over 0 dB and distort. Turn the limiter on.')}
                </p>
              )}
            </div>

            <div className="space-y-3 rounded-2xl border bg-card p-4">
              {!isVideo && <Segmented label={t('Simpan sebagai', 'Save as')} value={out} onChange={setOut} options={[{ value: 'mp3', label: 'MP3' }, { value: 'm4a', label: 'M4A' }, { value: 'wav', label: 'WAV' }]} />}
              {isVideo && <p className="text-xs text-muted-foreground">{t('Video disimpan sebagai MP4: gambar disalin apa adanya, hanya suara yang diproses ulang.', 'The video is saved as MP4: the picture is copied as is, only the sound is re-encoded.')}</p>}
              {job ? (
                <ProgressCard label={t('Memproses suara…', 'Processing audio…')} progress={job.progress} startedAt={job.startedAt} action={job.cancel && <Button size="sm" variant="ghost" onClick={job.cancel}>{t('Batal', 'Cancel')}</Button>} />
              ) : (
                <Button className="w-full" disabled={!buffer} onClick={() => void save()}>
                  <Download /> {t('Simpan hasil', 'Save result')}
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => { setTarget(null); setP({ ...FLAT }) }}>
                <RotateCcw /> {t('Kembalikan semua', 'Reset all')}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              {t(
                'Ini mengubah suara di dalam file. Volume HP atau laptop sendiri tidak bisa diatur dari browser.',
                "This changes the sound inside the file. A browser can't change your phone's or laptop's own volume.",
              )}
            </p>
          </aside>
        </div>
      )}
    </div>
  )
}
