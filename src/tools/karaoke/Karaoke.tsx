import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Circle, Download, FileText, Hand, Loader2, Mic2, Pause, Play, Square, Wand2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { ProgressCard } from '@/components/tool/SizeResult'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { MicTake, canRecord, micError, openMic } from '@/lib/mic'
import { NoEncoderError, formatTime } from '@/lib/media'
import { encodeStereo, reverbImpulse, type AudioFormat } from '@/lib/audio-tap'
import { shiftAll } from '@/tools/ubah-nada/shift'
import { RATE } from '@/tools/vocal-remover/separate'
import type { Reply, Request } from '@/tools/vocal-remover/worker'
import { lineAt, parseLrc, toLrc, type Line } from './lrc'

interface Song {
  name: string
  original: AudioBuffer
  /** Vocals removed (AI), when done. */
  instrumental: AudioBuffer | null
}

function isSmallDevice() {
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
  return window.matchMedia('(pointer: coarse)').matches || (mem !== undefined && mem < 4)
}

const planesOf = (b: AudioBuffer) => [b.getChannelData(0), b.getChannelData(Math.min(1, b.numberOfChannels - 1))]
function bufferOf(planes: Float32Array[], rate: number) {
  const out = new AudioBuffer({ length: planes[0].length, numberOfChannels: 2, sampleRate: rate })
  out.copyToChannel(planes[0] as Float32Array<ArrayBuffer>, 0)
  out.copyToChannel((planes[1] ?? planes[0]) as Float32Array<ArrayBuffer>, 1)
  return out
}

export default function Karaoke() {
  const t = useT()
  const stage = useStage({ landscape: false })
  const [song, setSong] = useState<Song | null>(null)
  const [opening, setOpening] = useState(false)
  const [useInstrumental, setUseInstrumental] = useState(true)
  const [semitones, setSemitones] = useState(0)
  const [backing, setBacking] = useState<AudioBuffer | null>(null)
  const [shifting, setShifting] = useState(false)
  const [job, setJob] = useState<{ progress: number; startedAt: number; label: string } | null>(null)
  const [lyrics, setLyrics] = useState<Line[]>([])
  const [lyricText, setLyricText] = useState('')
  const [tapping, setTapping] = useState(false)
  const [tapIndex, setTapIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [pos, setPos] = useState(0)
  const [recording, setRecording] = useState(false)
  const [latency, setLatency] = useState(150)
  const [take, setTake] = useState<{ vocal: AudioBuffer; from: number } | null>(null)
  const [mix, setMix] = useState({ music: 0.8, voice: 1, reverb: 0.25 })
  const [mixUrl, setMixUrl] = useState('')
  const [mixing, setMixing] = useState(false)
  const [error, setError] = useState('')

  const ctxRef = useRef<AudioContext | null>(null)
  const srcRef = useRef<AudioBufferSourceNode | null>(null)
  const clock = useRef({ startAt: 0, from: 0 })
  const workerRef = useRef<Worker | null>(null)
  const micRef = useRef<{ take: MicTake; stream: MediaStream } | null>(null)
  const lrcFile = useRef<HTMLInputElement>(null)

  const ctx = useCallback(() => (ctxRef.current ??= new AudioContext({ sampleRate: RATE, latencyHint: 'interactive' })), [])
  useEffect(
    () => () => {
      srcRef.current?.stop()
      workerRef.current?.terminate()
      void ctxRef.current?.close().catch(() => {})
    },
    [],
  )
  useEffect(() => () => void (mixUrl && URL.revokeObjectURL(mixUrl)), [mixUrl])

  // Estimate the round trip once the context exists: output latency plus a typical input delay.
  useEffect(() => {
    if (!song) return
    const c = ctx()
    const out = (c.outputLatency || 0) + (c.baseLatency || 0)
    setLatency(Math.round(Math.min(400, Math.max(40, out * 1000 + 40))))
  }, [song, ctx])

  async function open(file: File) {
    setError('')
    setOpening(true)
    stopPlay()
    try {
      const buf = await new OfflineAudioContext(2, 1, RATE).decodeAudioData(await file.arrayBuffer())
      setSong({ name: file.name.replace(/\.[^.]+$/, ''), original: buf, instrumental: null })
      setSemitones(0)
      setTake(null)
      setMixUrl('')
      setPos(0)
    } catch {
      setError(t('Lagu ini tidak bisa dibuka browser.', "The browser can't open this song."))
    } finally {
      setOpening(false)
    }
  }

  // The backing track: original or instrumental, pitch-shifted when asked (in steps, so moving the slider is cheap).
  const base = song ? (useInstrumental && song.instrumental) || song.original : null
  useEffect(() => {
    if (!base) return setBacking(null)
    if (semitones === 0) return setBacking(base)
    let cancelled = false
    setShifting(true)
    const id = window.setTimeout(() => {
      const out = shiftAll(planesOf(base), base.sampleRate, semitones)
      if (!cancelled) {
        setBacking(bufferOf(out, base.sampleRate))
        setShifting(false)
      }
    }, 50)
    return () => {
      cancelled = true
      clearTimeout(id)
    }
  }, [base, semitones])

  function removeVocals() {
    if (!song) return
    setError('')
    const limit = isSmallDevice() ? 120 : 600
    const buf = song.original
    const n = Math.min(buf.length, limit * RATE)
    const left = buf.getChannelData(0).slice(0, n)
    const right = buf.getChannelData(Math.min(1, buf.numberOfChannels - 1)).slice(0, n)
    const worker = (workerRef.current ??= new Worker(new URL('../vocal-remover/worker.ts', import.meta.url), { type: 'module' }))
    const startedAt = Date.now()
    setJob({ progress: 0, startedAt, label: t('Menyiapkan model AI…', 'Preparing the AI model…') })
    worker.onmessage = (e: MessageEvent<Reply>) => {
      const msg = e.data
      if (msg.type === 'loading') {
        const mb = msg.total ? ` ${Math.round(msg.loaded / 1e6)}/${Math.round(msg.total / 1e6)} MB` : ''
        setJob({ progress: 0, startedAt, label: t('Mengunduh model AI (sekali saja)…', 'Downloading the AI model (once)…') + mb })
      } else if (msg.type === 'progress') {
        setJob({ progress: msg.done / msg.total, startedAt, label: msg.backend === 'webgpu' ? t('Menghapus vokal dengan GPU…', 'Removing vocals on the GPU…') : t('Menghapus vokal dengan CPU (lambat)…', 'Removing vocals on the CPU (slow)…') })
      } else if (msg.type === 'done') {
        const pair = msg.stems.instrumental
        if (pair) {
          setSong((s) => (s ? { ...s, instrumental: bufferOf(pair, RATE) } : s))
          setUseInstrumental(true)
        }
        setJob(null)
      } else {
        setJob(null)
        workerRef.current?.terminate()
        workerRef.current = null
        setError(t('Gagal menghapus vokal. Coba lagu yang lebih pendek atau muat ulang halaman.', "Couldn't remove the vocals. Try a shorter song or reload the page."))
      }
    }
    worker.onerror = () => {
      setJob(null)
      workerRef.current?.terminate()
      workerRef.current = null
      setError(t('Model AI tidak bisa dimuat. Periksa koneksi, lalu coba lagi.', "The AI model couldn't load. Check your connection and try again."))
    }
    const msg: Request = { type: 'run', left, right, overlap: 2, sources: ['vocals'] }
    worker.postMessage(msg, [left.buffer, right.buffer])
  }

  /* ---- Playback with its own clock for the lyrics ---- */
  const position = useCallback(() => {
    if (!srcRef.current || !ctxRef.current) return pos
    return clock.current.from + ctxRef.current.currentTime - clock.current.startAt
  }, [pos])

  useEffect(() => {
    if (!playing) return
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      setPos(position())
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [playing, position])

  function play(from: number) {
    if (!backing) return
    const c = ctx()
    void c.resume()
    srcRef.current?.stop()
    const src = c.createBufferSource()
    src.buffer = backing
    src.connect(c.destination)
    src.onended = () => {
      if (srcRef.current !== src) return
      srcRef.current = null
      setPlaying(false)
      if (micRef.current) void finishTake()
    }
    const at = c.currentTime + 0.05
    src.start(at, from)
    srcRef.current = src
    clock.current = { startAt: at, from }
    setPlaying(true)
  }

  function stopPlay() {
    const src = srcRef.current
    if (src) {
      setPos(position())
      srcRef.current = null
      src.onended = null
      src.stop()
    }
    setPlaying(false)
  }

  async function startRecording() {
    setError('')
    setTake(null)
    setMixUrl('')
    try {
      const stream = await openMic()
      const tk = await MicTake.start(stream)
      micRef.current = { take: tk, stream }
      setRecording(true)
      play(pos >= (backing?.duration ?? 0) - 1 ? 0 : pos)
      // The take began when the music did (the 50 ms lead is inside the latency figure).
      clock.current.from = pos >= (backing?.duration ?? 0) - 1 ? 0 : pos
    } catch (e) {
      setError(micError(e))
    }
  }

  async function finishTake() {
    const m = micRef.current
    if (!m) return
    micRef.current = null
    const from = clock.current.from
    stopPlay()
    setRecording(false)
    const blob = await m.take.stop()
    try {
      const vocal = await ctx().decodeAudioData(await blob.arrayBuffer())
      setTake({ vocal, from })
    } catch {
      setError(t('Rekaman suara tidak bisa dibaca.', "The voice recording couldn't be read."))
    }
  }

  /** Music + voice (moved earlier by the latency) + a little reverb on the voice, rendered offline. */
  async function renderMix() {
    if (!take || !backing) return null
    const rate = RATE
    const lat = latency / 1000
    const len = Math.max(1, Math.ceil(Math.min(backing.duration - take.from, take.vocal.duration) * rate))
    const off = new OfflineAudioContext(2, len, rate)
    const music = off.createBufferSource()
    music.buffer = backing
    const mg = off.createGain()
    mg.gain.value = mix.music
    music.connect(mg).connect(off.destination)
    music.start(0, take.from)
    const voice = off.createBufferSource()
    voice.buffer = take.vocal
    const vg = off.createGain()
    vg.gain.value = mix.voice
    voice.connect(vg).connect(off.destination)
    const verb = off.createConvolver()
    verb.buffer = reverbImpulse(off, 2, 3)
    const wet = off.createGain()
    wet.gain.value = mix.reverb
    vg.connect(verb).connect(wet).connect(off.destination)
    voice.start(0, Math.min(lat, take.vocal.duration - 0.01))
    const out = await off.startRendering()
    return out
  }

  async function preview() {
    setMixing(true)
    try {
      const out = await renderMix()
      if (!out) return
      const blob = await encodeStereo([out.getChannelData(0), out.getChannelData(1)], out.sampleRate, 'wav')
      setMixUrl(URL.createObjectURL(blob))
    } finally {
      setMixing(false)
    }
  }

  async function save(format: AudioFormat) {
    setMixing(true)
    setError('')
    try {
      const out = await renderMix()
      if (!out) return
      const blob = await encodeStereo([out.getChannelData(0), out.getChannelData(1)], out.sampleRate, format)
      downloadBlob(blob, `${song?.name ?? 'karaoke'}-karaoke.${format}`)
    } catch (e) {
      setError(e instanceof NoEncoderError ? t('Browser ini tidak bisa membuat MP3. Simpan sebagai WAV.', "This browser can't make MP3. Save as WAV.") : t('Gagal menyimpan.', "Couldn't save."))
    } finally {
      setMixing(false)
    }
  }

  async function saveBacking(format: AudioFormat) {
    if (!backing) return
    setMixing(true)
    try {
      downloadBlob(await encodeStereo([backing.getChannelData(0), backing.getChannelData(1)], backing.sampleRate, format), `${song?.name ?? 'lagu'}-minus-one.${format}`)
    } catch {
      setError(t('Gagal menyimpan.', "Couldn't save."))
    } finally {
      setMixing(false)
    }
  }

  /* ---- Lyrics ---- */
  const current = useMemo(() => lineAt(lyrics, pos), [lyrics, pos])
  const untimed = lyrics.some((l) => l.t === null)

  function applyLyrics(text: string) {
    setLyricText(text)
    setLyrics(parseLrc(text))
    setTapIndex(0)
  }
  function startTapping() {
    const lines = lyricText
      .split(/\r?\n/)
      .map((l) => l.replace(/\[[^\]]*\]/g, '').trim())
      .filter(Boolean)
      .map((text) => ({ t: null, text }))
    setLyrics(lines)
    setTapIndex(0)
    setTapping(true)
    play(0)
  }
  const tap = useCallback(() => {
    setLyrics((ls) => {
      if (tapIndex >= ls.length) return ls
      const next = ls.map((l, i) => (i === tapIndex ? { ...l, t: Math.max(0, position() - 0.15) } : l))
      if (tapIndex + 1 >= ls.length) {
        setTapping(false)
        setLyricText(toLrc(next))
      }
      return next
    })
    setTapIndex((i) => i + 1)
  }, [tapIndex, position])

  useEffect(() => {
    if (!tapping) return
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault()
        tap()
      }
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [tapping, tap])

  if (!song)
    return (
      <div className="space-y-4">
        <FileDrop accept="audio/*,video/*" label={t('Tarik lagu (MP3, M4A, WAV, video) ke sini', 'Drop a song (MP3, M4A, WAV, video) here')} busyLabel={opening ? t('Membuka…', 'Opening…') : undefined} onFiles={(f) => void open(f[0])} />
        {error && <ErrorNote message={error} />}
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t(
            'Lagu dari perangkatmu, diproses di browser. Hapus vokal dengan AI (opsional), ubah nada supaya pas dengan suaramu, tampilkan lirik .lrc yang berjalan (atau tandai sendiri waktunya), lalu rekam suaramu di atas musik dan unduh hasilnya. Tidak ada lagu atau lirik bawaan karena berhak cipta.',
            'Songs from your device, processed in the browser. Remove the vocals with AI (optional), shift the key to suit your voice, show running .lrc lyrics (or time them yourself), then record your voice over the music and download the result. No songs or lyrics are built in, as they are copyrighted.',
          )}
        </p>
      </div>
    )

  const duration = backing?.duration ?? song.original.duration

  return (
    <div className="space-y-6">
      <Stage stage={stage} title={song.name} className="rounded-3xl border bg-card p-4 shadow-xs sm:p-6">
        <div className={cn('flex flex-col items-center justify-center gap-3 rounded-2xl bg-zinc-950 p-4 text-center text-white', stage.full ? 'min-h-0 flex-1' : 'min-h-56')}>
          {lyrics.length ? (
            <>
              <p className="text-sm text-zinc-400">{lyrics[current - 1]?.text ?? ''}</p>
              <p className="text-2xl leading-snug font-bold text-brand-2 sm:text-4xl">{tapping ? (lyrics[tapIndex]?.text ?? '') : (lyrics[current]?.text ?? '♪')}</p>
              <p className="text-base text-zinc-300 sm:text-xl">{tapping ? (lyrics[tapIndex + 1]?.text ?? '') : (lyrics[current + 1]?.text ?? '')}</p>
            </>
          ) : (
            <p className="text-zinc-400">{t('Belum ada lirik. Tempel atau buka file .lrc di bawah.', 'No lyrics yet. Paste or open an .lrc file below.')}</p>
          )}
          {tapping && (
            <Button size="lg" onClick={tap} className="mt-2">
              <Hand /> {t('Ketuk saat baris ini mulai (Spasi)', 'Tap when this line starts (Space)')}
            </Button>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button onClick={() => (playing ? (recording ? void finishTake() : stopPlay()) : play(pos >= duration - 0.5 ? 0 : pos))} disabled={!backing || shifting}>
            {playing ? <Pause /> : <Play />} {playing ? t('Jeda', 'Pause') : t('Putar', 'Play')}
          </Button>
          {canRecord() && (
            <Button variant={recording ? 'destructive' : 'outline'} onClick={() => (recording ? void finishTake() : void startRecording())} disabled={!backing || shifting}>
              {recording ? <Square /> : <Circle className="fill-red-500 text-red-500" />} {recording ? t('Selesai rekam', 'Stop recording') : t('Rekam suaraku', 'Record my voice')}
            </Button>
          )}
          <input
            type="range"
            min={0}
            max={duration}
            step={0.1}
            value={pos}
            onChange={(e) => {
              const v = Number(e.target.value)
              setPos(v)
              if (playing && !recording) play(v)
            }}
            className="min-w-32 flex-1 accent-[var(--brand-2)]"
          />
          <span className="text-xs text-muted-foreground tabular-nums">
            {formatTime(pos).replace(/\.\d+$/, '')} / {formatTime(duration).replace(/\.\d+$/, '')}
          </span>
          {!stage.full && <StageButton onClick={stage.enter} />}
        </div>
        {recording && <p className="mt-2 text-sm text-muted-foreground">{t('Pakai headphone supaya musiknya tidak ikut terekam mikrofon.', 'Use headphones so the mic does not pick up the music.')}</p>}
      </Stage>

      {error && <ErrorNote message={error} />}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-3xl border bg-card p-4 shadow-xs sm:p-6">
          <p className="font-medium">{t('Musik', 'Music')}</p>
          {job ? (
            <ProgressCard
              label={job.label}
              progress={job.progress}
              startedAt={job.startedAt}
              action={
                <Button
                  variant="ghost"
                  onClick={() => {
                    workerRef.current?.terminate()
                    workerRef.current = null
                    setJob(null)
                  }}
                >
                  {t('Batal', 'Cancel')}
                </Button>
              }
            />
          ) : song.instrumental ? (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={useInstrumental} onChange={(e) => setUseInstrumental(e.target.checked)} />
              {t('Pakai versi tanpa vokal', 'Use the version without vocals')}
            </label>
          ) : (
            <Button variant="outline" onClick={removeVocals} disabled={playing}>
              <Wand2 /> {t('Hapus vokal dengan AI', 'Remove vocals with AI')}
            </Button>
          )}
          {!song.instrumental && !job && (
            <p className="text-xs text-muted-foreground">
              {t(
                `Memakai model SCNet dari Penghapus Vokal (±100 MB, diunduh sekali). Paling cepat dengan GPU (WebGPU); maksimal ${isSmallDevice() ? 2 : 10} menit pertama lagu.`,
                `Uses the SCNet model from Vocal Remover (~100 MB, downloaded once). Fastest with a GPU (WebGPU); up to the first ${isSmallDevice() ? 2 : 10} minutes of the song.`,
              )}
            </p>
          )}
          <label className="block space-y-1">
            <span className="flex items-center justify-between text-sm">
              {t('Ubah nada', 'Key')} <span className="tabular-nums">{semitones > 0 ? `+${semitones}` : semitones}</span>
            </span>
            <input type="range" min={-6} max={6} step={1} value={semitones} onChange={(e) => (stopPlay(), setSemitones(Number(e.target.value)))} className="w-full accent-[var(--brand-2)]" />
          </label>
          {shifting && (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="size-3 animate-spin" /> {t('Mengubah nada…', 'Shifting the key…')}
            </p>
          )}
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => void saveBacking('mp3')} disabled={!backing || mixing}>
              <Download /> {t('Minus one MP3', 'Backing MP3')}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => void saveBacking('wav')} disabled={!backing || mixing}>
              WAV
            </Button>
            <Button size="sm" variant="ghost" onClick={() => (stopPlay(), setSong(null))}>
              {t('Ganti lagu', 'Change song')}
            </Button>
          </div>
        </div>

        <div className="space-y-3 rounded-3xl border bg-card p-4 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <p className="mr-auto font-medium">{t('Lirik', 'Lyrics')}</p>
            <Button size="sm" variant="outline" onClick={() => lrcFile.current?.click()}>
              <FileText /> {t('Buka .lrc / .txt', 'Open .lrc / .txt')}
            </Button>
            <input
              ref={lrcFile}
              type="file"
              accept=".lrc,.txt,text/plain"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (f) applyLyrics(await f.text())
                e.target.value = ''
              }}
            />
          </div>
          <textarea
            value={lyricText}
            onChange={(e) => applyLyrics(e.target.value)}
            rows={6}
            placeholder={t('[00:12.30]Baris pertama lirik\n…atau tempel lirik biasa, lalu "Tandai waktu"', '[00:12.30]First lyric line\n…or paste plain lyrics, then "Time it"')}
            className="w-full rounded-xl border bg-background p-3 font-mono text-sm"
          />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={startTapping} disabled={!lyricText.trim() || !backing}>
              <Hand /> {t('Tandai waktu dengan ketukan', 'Time it by tapping')}
            </Button>
            {lyrics.length > 0 && !untimed && (
              <Button size="sm" variant="ghost" onClick={() => downloadBlob(new Blob([toLrc(lyrics)], { type: 'text/plain' }), `${song.name}.lrc`)}>
                <Download /> .lrc
              </Button>
            )}
          </div>
        </div>
      </div>

      {take && (
        <div className="space-y-3 rounded-3xl border bg-card p-4 shadow-xs sm:p-6">
          <p className="flex items-center gap-2 font-medium">
            <Mic2 className="size-4" /> {t('Hasil rekaman', 'Your take')}
          </p>
          <div className="grid gap-3 sm:grid-cols-4">
            {(
              [
                ['music', t('Musik', 'Music'), 0, 1.5],
                ['voice', t('Suara', 'Voice'), 0, 2],
                ['reverb', 'Reverb', 0, 1],
              ] as const
            ).map(([k, label, min, max]) => (
              <label key={k} className="space-y-1 text-sm">
                <span>{label}</span>
                <input type="range" min={min} max={max} step={0.05} value={mix[k]} onChange={(e) => setMix((m) => ({ ...m, [k]: Number(e.target.value) }))} className="w-full accent-[var(--brand-2)]" />
              </label>
            ))}
            <label className="space-y-1 text-sm">
              <span>
                {t('Geser suara', 'Voice offset')} {latency} ms
              </span>
              <input type="range" min={0} max={500} step={5} value={latency} onChange={(e) => setLatency(Number(e.target.value))} className="w-full accent-[var(--brand-2)]" />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => void preview()} disabled={mixing}>
              {mixing ? <Loader2 className="animate-spin" /> : <Play />} {t('Dengarkan campuran', 'Preview the mix')}
            </Button>
            {mixUrl && <audio src={mixUrl} controls className="h-10" />}
            <Button onClick={() => void save('mp3')} disabled={mixing}>
              <Download /> MP3
            </Button>
            <Button variant="outline" onClick={() => void save('wav')} disabled={mixing}>
              <Download /> WAV
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {t(
              'Kalau suaramu terdengar telat dari musik, naikkan "Geser suara"; kalau mendahului, turunkan. Nilai awal diperkirakan dari latensi perangkat.',
              'If your voice sounds late against the music, raise "Voice offset"; if it is early, lower it. The starting value is estimated from your device’s latency.',
            )}
          </p>
        </div>
      )}
    </div>
  )
}
