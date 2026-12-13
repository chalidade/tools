import { useCallback, useEffect, useRef, useState } from 'react'
import { Download, Loader2, Mic, Play, Square } from 'lucide-react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob, withExtension } from '@/lib/download'
import { tr, useT } from '@/lib/i18n'
import { AUDIO_OUTPUTS, convertMedia, ensureAudioEncoder, formatDuration, hasWebCodecs, isCanceled, probeMedia, type AudioOut } from '@/lib/media'
import { canRecord, extensionOf, pickMimeType } from '../audio-recorder/recorder'
import { applyEffect, EFFECTS, encodeWav, normalizePeak, resampleLinear, type Effect } from './effects'

interface Source {
  name: string
  file: File
  planes: Float32Array[]
  rate: number
  isVideo: boolean
}

const btn = 'inline-flex items-center gap-1.5 rounded-xl border bg-background px-3 py-2 text-sm hover:bg-muted disabled:opacity-50'
const primary = 'inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50'
const MAX_MINUTES = 15

async function decode(file: File): Promise<{ planes: Float32Array[]; rate: number }> {
  const ctx = new AudioContext({ sampleRate: 48000 })
  try {
    const buf = await ctx.decodeAudioData(await file.arrayBuffer())
    const planes = Array.from({ length: Math.min(2, buf.numberOfChannels) }, (_, c) => buf.getChannelData(c).slice())
    return { planes, rate: buf.sampleRate }
  } finally {
    void ctx.close()
  }
}

export default function PengubahSuara() {
  const t = useT()
  const [src, setSrc] = useState<Source | null>(null)
  const [effect, setEffect] = useState<Effect>('robot')
  const [result, setResult] = useState<{ planes: Float32Array[]; rate: number; effect: Effect } | null>(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [playing, setPlaying] = useState(false)
  const [format, setFormat] = useState<AudioOut>('wav')
  const [progress, setProgress] = useState(0)
  const [recording, setRecording] = useState(false)
  const [secs, setSecs] = useState(0)
  const ctxRef = useRef<AudioContext | null>(null)
  const nodeRef = useRef<AudioBufferSourceNode | null>(null)
  const recRef = useRef<{ rec: MediaRecorder; stream: MediaStream; timer: ReturnType<typeof setInterval> } | null>(null)
  const cancelRef = useRef<(() => void) | null>(null)

  const stop = useCallback(() => {
    try { nodeRef.current?.stop() } catch { /* already stopped */ }
    nodeRef.current = null
    setPlaying(false)
  }, [])
  useEffect(
    () => () => {
      stop()
      void ctxRef.current?.close()
      const r = recRef.current
      if (r) { clearInterval(r.timer); r.stream.getTracks().forEach((x) => x.stop()) }
    },
    [stop],
  )

  async function load(file: File, name = file.name) {
    stop()
    setError('')
    setResult(null)
    setBusy(t('Membaca suara…', 'Reading audio…'))
    try {
      const info = await probeMedia(file).catch(() => null)
      if (info && info.duration > MAX_MINUTES * 60) throw new Error('long')
      if (info && !info.audio) throw new Error('silent')
      const d = await decode(file)
      if (!d.planes[0].length) throw new Error('empty')
      setSrc({ name, file, planes: d.planes, rate: d.rate, isVideo: !!info?.video })
      await process({ name, file, planes: d.planes, rate: d.rate, isVideo: !!info?.video }, effect)
    } catch (e) {
      const m = (e as Error).message
      setSrc(null)
      setError(
        m === 'long' ? t(`Maksimal ${MAX_MINUTES} menit supaya tidak memenuhi memori.`, `At most ${MAX_MINUTES} minutes, to keep memory in check.`)
        : m === 'silent' ? t('File ini tidak punya suara.', 'This file has no sound.')
        : t('Suara tidak bisa dibaca. Coba MP3, WAV, M4A, MP4 atau WebM.', "The audio couldn't be read. Try MP3, WAV, M4A, MP4 or WebM."),
      )
    } finally {
      setBusy('')
    }
  }

  async function process(s: Source, fx: Effect) {
    stop()
    setBusy(t('Mengubah suara…', 'Changing the voice…'))
    // Let the spinner paint before the heavy loop runs.
    await new Promise((r) => setTimeout(r, 30))
    try {
      const out = normalizePeak(applyEffect(fx, s.planes, s.rate))
      setResult({ planes: out, rate: s.rate, effect: fx })
    } catch {
      setError(t('Efek gagal dijalankan.', 'The effect failed.'))
    } finally {
      setBusy('')
    }
  }

  function pick(fx: Effect) {
    setEffect(fx)
    if (src) void process(src, fx)
  }

  function play() {
    if (!result) return
    stop()
    const ctx = (ctxRef.current ??= new AudioContext())
    void ctx.resume()
    const buf = ctx.createBuffer(result.planes.length, result.planes[0].length, result.rate)
    result.planes.forEach((p, c) => buf.copyToChannel(p as Float32Array<ArrayBuffer>, c))
    const node = ctx.createBufferSource()
    node.buffer = buf
    node.connect(ctx.destination)
    node.onended = () => { if (nodeRef.current === node) { nodeRef.current = null; setPlaying(false) } }
    node.start()
    nodeRef.current = node
    setPlaying(true)
  }

  async function startRec() {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true } })
      const mime = pickMimeType()
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
      const chunks: Blob[] = []
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
      rec.onstop = () => {
        stream.getTracks().forEach((x) => x.stop())
        const type = rec.mimeType || mime || 'audio/webm'
        const file = new File(chunks, `rekaman.${extensionOf(type)}`, { type })
        void load(file, tr('Rekaman', 'Recording'))
      }
      rec.start()
      setSecs(0)
      const timer = setInterval(() => setSecs((s) => s + 1), 1000)
      recRef.current = { rec, stream, timer }
      setRecording(true)
    } catch (e) {
      const n = (e as DOMException)?.name
      setError(n === 'NotAllowedError' ? t('Izin mikrofon ditolak. Izinkan Mikrofon di pengaturan situs, lalu coba lagi.', 'Microphone access was denied. Allow Microphone in the site settings and try again.') : t('Mikrofon tidak bisa dibuka di perangkat ini.', "The microphone can't be opened on this device."))
    }
  }
  function stopRec() {
    const r = recRef.current
    if (!r) return
    clearInterval(r.timer)
    recRef.current = null
    setRecording(false)
    r.rec.stop()
  }

  async function save() {
    if (!result || !src) return
    setError('')
    setBusy(t('Menyimpan…', 'Saving…'))
    setProgress(0)
    try {
      const wav = encodeWav(result.planes, result.rate)
      const base = src.name.replace(/\.[^.]+$/, '') + '-' + result.effect
      if (format === 'wav') return downloadBlob(wav, withExtension(base, 'wav'))
      const choice = AUDIO_OUTPUTS[format]
      if (choice.codec && !(await ensureAudioEncoder(choice.codec))) throw new Error('encoder')
      const blob = await convertMedia({
        file: new File([wav], 'in.wav', { type: 'audio/wav' }),
        format: choice.format,
        mimeType: choice.mimeType,
        audio: { codec: choice.codec!, bitrate: 160_000 },
        onProgress: setProgress,
        onStart: (c) => (cancelRef.current = c),
      })
      downloadBlob(blob, withExtension(base, choice.ext))
    } catch (e) {
      if (!isCanceled(e)) setError(t('Gagal menyimpan. Coba format WAV.', 'Saving failed. Try WAV.'))
    } finally {
      setBusy('')
    }
  }

  async function saveVideo() {
    if (!result || !src) return
    setError('')
    setBusy(t('Mengganti suara video…', 'Replacing the video sound…'))
    setProgress(0)
    try {
      const { replaceAudio } = await import('./video')
      const planes = resampleLinear(result.planes.length === 1 ? [result.planes[0], result.planes[0]] : result.planes, result.rate, 48000)
      const blob = await replaceAudio(src.file, planes, setProgress, (c) => (cancelRef.current = c))
      downloadBlob(blob, withExtension(src.name.replace(/\.[^.]+$/, '') + '-' + result.effect, 'mp4'))
    } catch (e) {
      if (!isCanceled(e)) setError(t('Video tidak bisa diproses di browser ini.', "The video can't be processed in this browser."))
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="space-y-5">
      {!src && (
        <div className="space-y-3">
          <FileDrop accept="audio/*,video/*" label={t('Tarik audio atau video ke sini', 'Drop an audio or video file here')} busyLabel={busy} onFiles={(f) => void load(f[0])} />
          {canRecord() && !busy && (
            <div className="flex flex-wrap items-center gap-3">
              {recording ? (
                <button type="button" className={primary} onClick={stopRec}><Square className="size-4" />{t('Selesai merekam', 'Stop recording')}</button>
              ) : (
                <button type="button" className={btn} onClick={() => void startRec()}><Mic className="size-4" />{t('Atau rekam suaramu', 'Or record your voice')}</button>
              )}
              {recording && <span className="text-sm tabular-nums text-muted-foreground" aria-live="off">● {formatDuration(secs)}</span>}
            </div>
          )}
        </div>
      )}
      {error && <ErrorNote message={error} />}
      {src && (
        <div className="space-y-5">
          <p className="text-sm text-muted-foreground">
            {src.name} · {formatDuration(src.planes[0].length / src.rate)}{' '}
            <button type="button" className="underline" onClick={() => { stop(); setSrc(null); setResult(null) }}>{t('Ganti', 'Change')}</button>
          </p>
          <div role="radiogroup" aria-label={t('Efek suara', 'Voice effect')} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {EFFECTS.map((e) => (
              <button key={e.id} type="button" role="radio" aria-checked={effect === e.id} onClick={() => pick(e.id)} disabled={!!busy}
                className={`rounded-xl border p-3 text-left transition-colors disabled:opacity-60 ${effect === e.id ? 'border-primary bg-primary/10' : 'hover:bg-muted'}`}>
                <span className="text-2xl" aria-hidden>{e.emoji}</span>
                <span className="mt-1 block text-sm font-medium">{t(...e.name)}</span>
                <span className="block text-xs text-muted-foreground">{t(...e.hint)}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {playing ? (
              <button type="button" className={primary} onClick={stop}><Square className="size-4" />{t('Berhenti', 'Stop')}</button>
            ) : (
              <button type="button" className={primary} onClick={play} disabled={!result || !!busy}><Play className="size-4" />{t('Dengarkan', 'Listen')}</button>
            )}
            {busy && <span className="inline-flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" />{busy}{progress > 0 && progress < 1 ? ` ${Math.round(progress * 100)}%` : ''}</span>}
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <Segmented label={t('Simpan sebagai', 'Save as')} value={format} onChange={setFormat} options={[{ value: 'wav', label: 'WAV' }, ...(hasWebCodecs() ? [{ value: 'mp3' as const, label: 'MP3' }, { value: 'm4a' as const, label: 'M4A' }] : [])]} />
            <button type="button" className={btn} onClick={() => void save()} disabled={!result || !!busy}><Download className="size-4" />{t('Simpan audio', 'Save audio')}</button>
            {src.isVideo && hasWebCodecs() && (
              <button type="button" className={btn} onClick={() => void saveVideo()} disabled={!result || !!busy}><Download className="size-4" />{t('Simpan video dengan suara ini', 'Save video with this sound')}</button>
            )}
            {busy && progress > 0 && <button type="button" className={btn} onClick={() => cancelRef.current?.()}>{t('Batal', 'Cancel')}</button>}
          </div>
          {src.isVideo && result && TAILS.has(result.effect) && (
            <p className="text-xs text-muted-foreground">{t('Pada video, gema dan ruang gua dipotong di akhir video.', 'On a video, echo and cave tails are cut at the end of the video.')}</p>
          )}
        </div>
      )}
      <p className="text-xs text-muted-foreground">{t('Semua diproses di browsermu; suara tidak diunggah ke mana pun.', 'Everything is processed in your browser; the sound is never uploaded.')}</p>
    </div>
  )
}

const TAILS = new Set<Effect>(['echo', 'cave'])
