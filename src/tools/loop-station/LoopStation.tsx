import { useEffect, useReducer, useRef, useState } from 'react'
import { Circle, Download, Layers, Mic, Trash2, Undo2, Volume2, VolumeX } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { micError, openMic } from '@/lib/mic'
import { encodeStereo, type AudioFormat } from '@/lib/audio-tap'
import { NoEncoderError, formatDuration } from '@/lib/media'
import { Looper } from './engine'

type LenMode = 'free' | 'bars'
const COLORS = ['#a3e635', '#38bdf8', '#f472b6', '#facc15']

export default function LoopStation() {
  const t = useT()
  const stage = useStage()
  const [, redraw] = useReducer((x: number) => x + 1, 0)
  const [looper, setLooper] = useState<Looper | null>(null)
  const [lenMode, setLenMode] = useState<LenMode>('bars')
  const [bars, setBars] = useState(2)
  const [bpm, setBpm] = useState(90)
  const [beats, setBeats] = useState(4)
  const [error, setError] = useState('')
  const [repeats, setRepeats] = useState(4)
  const [saving, setSaving] = useState(false)
  const ring = useRef<HTMLDivElement>(null)
  const meter = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const l = new Looper()
    l.onChange = redraw
    setLooper(l)
    return () => l.close()
  }, [])

  useEffect(() => {
    if (!looper) return
    looper.metronome.bpm = bpm
    looper.metronome.beats = beats
  }, [looper, bpm, beats])

  useEffect(() => {
    if (!looper) return
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (ring.current) ring.current.style.setProperty('--p', `${looper.phase() * 360}deg`)
      if (meter.current) meter.current.style.width = `${Math.min(100, looper.level() * 140)}%`
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [looper])

  if (!looper) return null

  async function enableMic() {
    setError('')
    try {
      await looper!.openMic(await openMic())
      redraw()
    } catch (e) {
      setError(micError(e))
    }
  }

  const fixed = lenMode === 'bars' ? (60 / bpm) * beats * bars : null
  const p = looper.pending

  function press(i: number) {
    const l = looper!
    if (!l.micOpen) return void enableMic()
    if (p) {
      if (p.track === i && p.end === Infinity) l.stopFree()
      else if (p.track === i) l.cancel()
      return
    }
    void l.ctx.resume()
    l.record(i, l.loop ? null : fixed)
  }

  async function save(format: AudioFormat) {
    const mix = looper!.mixdown(repeats)
    if (!mix) return
    setSaving(true)
    setError('')
    try {
      downloadBlob(await encodeStereo(mix, looper!.ctx.sampleRate, format), `loop-${Date.now()}.${format}`)
    } catch (e) {
      setError(e instanceof NoEncoderError ? t('Browser ini tidak bisa membuat MP3. Simpan sebagai WAV.', "This browser can't make MP3. Save as WAV.") : t('Gagal menyimpan.', "Couldn't save."))
    } finally {
      setSaving(false)
    }
  }

  const hasAny = looper.tracks.some((tr) => tr.buffer)

  return (
    <div className="space-y-6">
      {!looper.loop && !p && (
        <div className="flex flex-wrap items-end gap-4">
          <Segmented
            label={t('Panjang loop', 'Loop length')}
            value={lenMode}
            onChange={setLenMode}
            options={[
              { value: 'bars', label: t('Birama + metronom', 'Bars + metronome') },
              { value: 'free', label: t('Bebas (dari rekaman pertama)', 'Free (from the first take)') },
            ]}
          />
          {lenMode === 'bars' && (
            <>
              <label className="space-y-1">
                <span className="block text-xs font-medium text-muted-foreground">BPM</span>
                <input type="number" min={40} max={200} value={bpm} onChange={(e) => setBpm(Math.min(200, Math.max(40, Number(e.target.value) || 90)))} className="h-9 w-20 rounded-xl border bg-background px-2 text-sm" />
              </label>
              <label className="space-y-1">
                <span className="block text-xs font-medium text-muted-foreground">{t('Ketukan/birama', 'Beats/bar')}</span>
                <input type="number" min={2} max={12} value={beats} onChange={(e) => setBeats(Math.min(12, Math.max(2, Number(e.target.value) || 4)))} className="h-9 w-20 rounded-xl border bg-background px-2 text-sm" />
              </label>
              <label className="space-y-1">
                <span className="block text-xs font-medium text-muted-foreground">{t('Birama', 'Bars')}</span>
                <select value={bars} onChange={(e) => setBars(Number(e.target.value))} className="h-9 rounded-xl border bg-background px-2 text-sm">
                  {[1, 2, 4, 8].map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
        </div>
      )}

      <Stage stage={stage} title="Loop Station" className="rounded-3xl border bg-card p-4 shadow-xs sm:p-6">
        <div className={cn('flex flex-col items-center gap-4', stage.full && 'min-h-0 flex-1 justify-center')}>
          <div className="flex items-center gap-4">
            <div
              ref={ring}
              className="grid size-20 place-items-center rounded-full"
              style={{ background: looper.loop ? 'conic-gradient(var(--brand-2) var(--p), color-mix(in oklab, var(--muted-foreground) 20%, transparent) 0)' : 'var(--muted)' }}
            >
              <div className="grid size-16 place-items-center rounded-full bg-card text-xs tabular-nums">{looper.loop ? formatDuration(looper.loop.len) : '–'}</div>
            </div>
            <div className="space-y-1">
              {!looper.micOpen ? (
                <Button onClick={() => void enableMic()}>
                  <Mic /> {t('Nyalakan mikrofon', 'Turn on the mic')}
                </Button>
              ) : (
                <div className="h-2 w-40 overflow-hidden rounded-full bg-muted">
                  <div ref={meter} className="h-full bg-green-500" />
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                {p
                  ? p.end === Infinity
                    ? t('Merekam… tekan lagi untuk menutup loop.', 'Recording… press again to close the loop.')
                    : looper.ctx.currentTime < p.start
                      ? t('Bersiap, mulai di awal putaran…', 'Get ready, starts at the top of the loop…')
                      : t('Merekam satu putaran…', 'Recording one pass…')
                  : looper.micOpen
                    ? t('Tekan tombol rekam di salah satu track.', 'Press record on a track.')
                    : t('Pakai headphone supaya loop tidak terekam ulang.', 'Use headphones so the loop is not re-recorded.')}
              </p>
            </div>
          </div>

          <div className={cn('grid w-full gap-3 sm:grid-cols-4', stage.full && 'min-h-0 flex-1')}>
            {looper.tracks.map((tr, i) => {
              const recHere = p?.track === i
              return (
                <div key={i} className="flex flex-col gap-2 rounded-2xl border p-3" style={{ borderColor: tr.buffer ? COLORS[i] : undefined }}>
                  <p className="text-sm font-semibold">
                    Track {i + 1}
                    {tr.buffer && tr.undo.length > 0 && <span className="ml-1 text-xs font-normal text-muted-foreground">+{tr.undo.length} {t('lapis', 'layers')}</span>}
                  </p>
                  <button
                    type="button"
                    onClick={() => press(i)}
                    disabled={!!p && !recHere}
                    className={cn(
                      'flex flex-1 flex-col items-center justify-center gap-1 rounded-xl border-2 py-6 text-sm font-medium transition-colors disabled:opacity-40',
                      recHere ? 'animate-pulse border-red-500 bg-red-500 text-white' : tr.buffer ? 'border-transparent text-black' : 'border-dashed',
                    )}
                    style={!recHere && tr.buffer ? { background: COLORS[i] } : undefined}
                  >
                    {tr.buffer ? <Layers className="size-6" /> : <Circle className="size-6 fill-red-500 text-red-500" />}
                    {recHere ? (p.end === Infinity ? t('Tutup loop', 'Close loop') : t('Batal', 'Cancel')) : tr.buffer ? t('Overdub', 'Overdub') : t('Rekam', 'Record')}
                  </button>
                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="ghost" onClick={() => looper.setMuted(i, !tr.muted)} disabled={!tr.buffer} aria-label={tr.muted ? t('Bunyikan', 'Unmute') : t('Bisukan', 'Mute')}>
                      {tr.muted ? <VolumeX /> : <Volume2 />}
                    </Button>
                    <input type="range" min={0} max={1.5} step={0.05} value={tr.volume} onChange={(e) => looper.setVolume(i, Number(e.target.value))} className="min-w-0 flex-1 accent-[var(--brand-2)]" />
                    <Button size="icon" variant="ghost" onClick={() => looper.undo(i)} disabled={!tr.buffer || !!p} aria-label={t('Batalkan lapisan terakhir', 'Undo last layer')}>
                      <Undo2 />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => looper.clear(i)} disabled={!tr.buffer || !!p} aria-label={t('Hapus track', 'Clear track')}>
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <div className={cn('flex-wrap items-center gap-3', stage.full ? 'hidden' : 'mt-4 flex')}>
          <StageButton onClick={stage.enter} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={looper.metronome.on} onChange={(e) => looper.setMetronome(e.target.checked)} disabled={lenMode === 'free' && !looper.loop} />
            {t('Metronom', 'Metronome')}
          </label>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            {t('Kompensasi latensi', 'Latency compensation')} {Math.round(looper.latency * 1000)} ms
            <input
              type="range"
              min={0}
              max={400}
              step={5}
              value={Math.round(looper.latency * 1000)}
              onChange={(e) => {
                looper.latency = Number(e.target.value) / 1000
                redraw()
              }}
              className="w-28 accent-[var(--brand-2)]"
            />
          </label>
          <Button variant="ghost" onClick={() => looper.clearAll()} disabled={!hasAny && !p}>
            <Trash2 /> {t('Hapus semua', 'Clear all')}
          </Button>
        </div>
      </Stage>

      {hasAny && (
        <div className="flex flex-wrap items-center gap-3 rounded-3xl border bg-card p-4 shadow-xs">
          <label className="flex items-center gap-2 text-sm">
            {t('Simpan', 'Save')}
            <select value={repeats} onChange={(e) => setRepeats(Number(e.target.value))} className="h-9 rounded-xl border bg-background px-2 text-sm">
              {[1, 2, 4, 8, 16].map((r) => (
                <option key={r} value={r}>
                  {r}×
                </option>
              ))}
            </select>
            {t('putaran', 'passes')}
          </label>
          <Button onClick={() => void save('mp3')} disabled={saving}>
            <Download /> MP3
          </Button>
          <Button variant="outline" onClick={() => void save('wav')} disabled={saving}>
            <Download /> WAV
          </Button>
        </div>
      )}
      {error && <ErrorNote message={error} />}

      <p className="text-sm leading-relaxed text-muted-foreground">
        {t(
          'Rekaman pertama menentukan panjang loop (atau pilih jumlah birama dengan hitungan masuk satu birama). Track berikutnya, dan overdub di atas track yang sudah ada, merekam tepat satu putaran mulai dari awal putaran berikutnya, jadi semuanya selalu pas. Undo membuang lapisan terakhir. Kalau rekaman terdengar telat dari loop, naikkan kompensasi latensi. Semua diproses di perangkat; pakai headphone.',
          'The first take sets the loop length (or choose a number of bars with a one-bar count-in). Later tracks, and overdubs on a track, record exactly one pass starting at the top of the next pass, so everything always lines up. Undo drops the last layer. If takes sound late against the loop, raise the latency compensation. Everything is processed on your device; use headphones.',
        )}
      </p>
    </div>
  )
}
