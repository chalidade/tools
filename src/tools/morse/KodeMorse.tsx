import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeftRight, Play, Square, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { useT } from '@/lib/i18n'
import { codeToSteps, morseToText, textToMorse, unitMs } from '@/lib/morse'
import { openTorch, type Torch } from '@/lib/torch'
import { useWakeLock } from '@/lib/alarm'

type Dir = 'encode' | 'decode'
const TONE_HZ = 650
const box = 'w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'

/** Text ⇄ Morse, played as sound, screen flashes and the phone torch. */
export default function KodeMorse() {
  const t = useT()
  const [dir, setDir] = useState<Dir>('encode')
  const [input, setInput] = useState('')
  const [wpm, setWpm] = useState(12)
  const [useSound, setUseSound] = useState(true)
  const [useScreen, setUseScreen] = useState(true)
  const [useTorch, setUseTorch] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [lit, setLit] = useState(false)
  const [torchMissing, setTorchMissing] = useState(false)
  const run = useRef({ id: 0, stop: () => {} })
  useWakeLock(playing)

  const { code, text, skipped } = useMemo(() => {
    if (dir === 'encode') {
      const r = textToMorse(input)
      return { code: r.code, text: input, skipped: r.skipped }
    }
    return { code: input, text: morseToText(input), skipped: [] as string[] }
  }, [dir, input])

  // What gets played: the Morse side, whichever way we are converting.
  const steps = useMemo(() => codeToSteps(dir === 'encode' ? code : input.replace(/[·•]/g, '.').replace(/[–—_−]/g, '-').replace(/\|/g, '/')), [dir, code, input])

  const stop = useCallback(() => {
    run.current.id++
    run.current.stop()
    run.current.stop = () => {}
    setPlaying(false)
    setLit(false)
  }, [])
  useEffect(() => stop, [stop])

  async function play() {
    if (!steps.length) return
    stop()
    const my = ++run.current.id
    setPlaying(true)
    setTorchMissing(false)
    let torch: Torch | null = null
    if (useTorch) {
      torch = await openTorch()
      if (!torch) setTorchMissing(true)
    }
    let ctx: AudioContext | null = null
    let gain: GainNode | null = null
    if (useSound) {
      ctx = new AudioContext()
      const osc = ctx.createOscillator()
      gain = ctx.createGain()
      osc.frequency.value = TONE_HZ
      gain.gain.value = 0
      osc.connect(gain).connect(ctx.destination)
      osc.start()
    }
    let timer = 0
    const cleanup = () => {
      clearTimeout(timer)
      torch?.stop()
      void ctx?.close()
    }
    if (run.current.id !== my) return cleanup() // stopped while the torch was opening
    run.current.stop = cleanup
    const ms = unitMs(wpm)
    let i = 0
    const tick = () => {
      if (run.current.id !== my) return
      if (i >= steps.length) {
        stop()
        return
      }
      const s = steps[i++]
      setLit(s.on)
      void torch?.set(s.on)
      if (gain && ctx) gain.gain.setTargetAtTime(s.on ? 0.6 : 0, ctx.currentTime, 0.004)
      timer = window.setTimeout(tick, s.units * ms)
    }
    tick()
  }

  const swap = () => {
    stop()
    setInput(dir === 'encode' ? code : text)
    setDir(dir === 'encode' ? 'decode' : 'encode')
  }

  const out = dir === 'encode' ? code : text
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Segmented
          label={t('Arah', 'Direction')}
          value={dir}
          onChange={(d) => {
            stop()
            setDir(d)
            setInput('')
          }}
          options={[
            { value: 'encode', label: t('Teks → Morse', 'Text → Morse') },
            { value: 'decode', label: t('Morse → Teks', 'Morse → Text') },
          ]}
        />
        <Button variant="outline" size="sm" onClick={swap} disabled={!out}>
          <ArrowLeftRight /> {t('Tukar', 'Swap')}
        </Button>
      </div>

      <div className="space-y-1">
        <label htmlFor="morse-in" className="text-xs font-medium text-muted-foreground">
          {dir === 'encode' ? t('Teks', 'Text') : t('Kode Morse', 'Morse code')}
        </label>
        <textarea
          id="morse-in"
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={dir === 'encode' ? t('Ketik pesan, mis. SOS', 'Type a message, e.g. SOS') : '... --- ...'}
          className={box + (dir === 'decode' ? ' font-mono' : '')}
          spellCheck={false}
        />
        {dir === 'decode' && (
          <p className="text-xs text-muted-foreground">
            {t('Pisahkan huruf dengan spasi dan kata dengan “/”. Titik boleh “.” atau “·”, garis boleh “-” atau “—”.', 'Separate letters with a space and words with “/”. Dots can be “.” or “·”, dashes “-” or “—”.')}
          </p>
        )}
        {skipped.length > 0 && (
          <p className="text-xs text-amber-600 dark:text-amber-400">
            {t('Tidak ada kode Morse untuk: ', 'No Morse code for: ')}
            {skipped.join(' ')}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground">{dir === 'encode' ? t('Kode Morse', 'Morse code') : t('Teks', 'Text')}</p>
        <div className={'min-h-16 break-words rounded-lg border bg-muted/40 p-3 text-lg ' + (dir === 'encode' ? 'font-mono tracking-wider' : '')} aria-live="polite">
          {out || <span className="text-sm text-muted-foreground">{t('Hasil muncul di sini.', 'The result appears here.')}</span>}
        </div>
        <CopyButton text={out} />
      </div>

      <div className="space-y-3 rounded-xl border p-3">
        <p className="text-sm font-medium">{t('Kirim sebagai sinyal', 'Send as a signal')}</p>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={useSound} onChange={(e) => setUseSound(e.target.checked)} /> {t('Bunyi', 'Sound')}</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={useScreen} onChange={(e) => setUseScreen(e.target.checked)} /> {t('Kedip layar', 'Screen flash')}</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={useTorch} onChange={(e) => setUseTorch(e.target.checked)} /> {t('Senter HP', 'Phone torch')}</label>
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="morse-wpm" className="text-sm">{t('Kecepatan', 'Speed')}: <b>{wpm}</b> WPM</label>
          <input id="morse-wpm" type="range" min={5} max={30} value={wpm} onChange={(e) => setWpm(+e.target.value)} className="max-w-48 flex-1" />
        </div>
        <div className="flex items-center gap-3">
          {playing ? (
            <Button variant="destructive" onClick={stop}><Square /> {t('Berhenti', 'Stop')}</Button>
          ) : (
            <Button onClick={() => void play()} disabled={!steps.length || (!useSound && !useScreen && !useTorch)}><Play /> {t('Mainkan', 'Play')}</Button>
          )}
          <span aria-hidden className={'size-5 rounded-full border ' + (lit ? 'bg-yellow-300 shadow-[0_0_12px_#fde047]' : 'bg-muted')} />
        </div>
        {torchMissing && <p className="text-xs text-amber-600 dark:text-amber-400">{t('Senter tidak tersedia di perangkat ini (Chrome Android saja); memakai bunyi/layar.', 'No torch on this device (Chrome for Android only); using sound/screen.')}</p>}
        <p className="text-xs text-muted-foreground">
          {t('Halaman ini harus tetap terbuka selama sinyal dimainkan. Morse bukan pengganti layanan darurat — hubungi 112 bila bisa.', 'This page must stay open while the signal plays. Morse is not a substitute for emergency services — call 112 if you can.')}
        </p>
      </div>

      {playing && useScreen && (
        <div className="fixed inset-0 z-50 grid place-items-center select-none" style={{ background: lit ? '#fff' : '#000' }} onClick={stop}>
          <button type="button" onClick={stop} className="flex items-center gap-2 rounded-full bg-red-600 px-8 py-5 text-2xl font-bold text-white shadow-lg">
            <X className="size-7" /> {t('Berhenti', 'Stop')}
          </button>
        </div>
      )}
    </div>
  )
}
