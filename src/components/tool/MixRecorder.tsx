import { useEffect, useRef, useState } from 'react'
import { Circle, Download, Loader2, Square, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { timestampName, safeFileName } from '@/lib/local-store'
import { NoEncoderError, formatDuration } from '@/lib/media'
import { Tap, encodeStereo, type AudioFormat } from '@/lib/audio-tap'
import { wavBlob } from '@/tools/vocal-remover/encode'

/*
 * "Record what I'm playing": taps an instrument's output node, then offers the
 * take as a WAV or MP3 download with a preview player. Used by the
 * instruments and mixers that do not have a recorder of their own.
 */
export function MixRecorder({
  source,
  name,
  className,
}: {
  /** Called on the first press: the context and the node to record. */
  source: () => { ctx: AudioContext; node: AudioNode }
  /** File name prefix, e.g. "Kalimba". */
  name: string
  className?: string
}) {
  const t = useT()
  const tap = useRef<Tap | null>(null)
  const [on, setOn] = useState(false)
  const [secs, setSecs] = useState(0)
  const [take, setTake] = useState<{ planes: [Float32Array, Float32Array]; rate: number; url: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!on) return
    const id = window.setInterval(() => setSecs(tap.current?.seconds ?? 0), 250)
    return () => clearInterval(id)
  }, [on])

  useEffect(
    () => () => {
      tap.current?.dispose()
      tap.current = null
    },
    [],
  )
  useEffect(() => () => void (take && URL.revokeObjectURL(take.url)), [take])

  function start() {
    setError('')
    const { ctx, node } = source()
    void ctx.resume()
    if (!tap.current || tap.current.ctx !== ctx) {
      tap.current?.dispose()
      tap.current = new Tap(ctx, node)
    }
    setTake(null)
    tap.current.start()
    setSecs(0)
    setOn(true)
  }

  function stop() {
    const tp = tap.current
    if (!tp) return
    const planes = tp.stop()
    setOn(false)
    if (!planes[0].length) return
    const rate = tp.ctx.sampleRate
    setTake({ planes, rate, url: URL.createObjectURL(wavBlob(planes, rate)) })
  }

  async function save(format: AudioFormat) {
    if (!take) return
    setBusy(true)
    setError('')
    try {
      const blob = await encodeStereo(take.planes, take.rate, format)
      downloadBlob(blob, `${safeFileName(timestampName(name))}.${format}`)
    } catch (e) {
      setError(
        e instanceof NoEncoderError
          ? t('Browser ini tidak bisa membuat MP3. Simpan sebagai WAV.', "This browser can't make MP3. Save as WAV instead.")
          : t('Gagal menyimpan rekaman.', "Couldn't save the recording."),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-2">
        {on ? (
          <Button variant="destructive" onClick={stop}>
            <Square /> {t('Stop rekam', 'Stop recording')} · {formatDuration(secs)}
          </Button>
        ) : (
          <Button variant="outline" onClick={start}>
            <Circle className="fill-red-500 text-red-500" /> {t('Rekam permainan', 'Record what you play')}
          </Button>
        )}
        {take && !on && (
          <>
            <audio src={take.url} controls className="h-10 max-w-full" />
            <Button size="sm" onClick={() => save('mp3')} disabled={busy}>
              {busy ? <Loader2 className="animate-spin" /> : <Download />} MP3
            </Button>
            <Button size="sm" variant="outline" onClick={() => save('wav')} disabled={busy}>
              <Download /> WAV
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setTake(null)} aria-label={t('Buang rekaman', 'Discard recording')}>
              <Trash2 />
            </Button>
          </>
        )}
      </div>
      {error && <div className="mt-2"><ErrorNote message={error} /></div>}
    </div>
  )
}
