import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { Field, Note, num } from '@/components/tool/Form'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { fmtDuration, playTone, unlockAudio, useNow, useWakeLock } from '@/lib/alarm'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'

// Speaker timer: green while there is time, yellow and red at the minutes you
// choose before the end, and a flashing count of overtime. Full screen for
// the speaker's view, an optional chime at each change, space to start or
// pause. Counts from the clock, not from ticks; the page must stay open.

type Phase = 'idle' | 'green' | 'yellow' | 'red' | 'over'
const PRESETS = [3, 5, 7, 10, 15, 20, 30, 45, 60]

export default function TimerPembicara() {
  const t = useT()
  const stage = useStage({ landscape: true })
  const [minutes, setMinutes] = useState('10')
  const [yellow, setYellow] = useState('2')
  const [red, setRed] = useState('1')
  const [sound, setSound] = useState(true)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [before, setBefore] = useState(0)
  const running = startedAt !== null
  const now = useNow(200, running)
  useWakeLock(running)
  const total = num(minutes) * 60_000
  const elapsed = before + (running ? now - startedAt : 0)
  const left = total - elapsed
  const phase: Phase = !running && elapsed === 0 ? 'idle' : left <= 0 ? 'over' : left <= num(red) * 60_000 ? 'red' : left <= num(yellow) * 60_000 ? 'yellow' : 'green'

  const last = useRef<Phase>('idle')
  useEffect(() => {
    if (phase === last.current) return
    if (sound && running) {
      if (phase === 'yellow') playTone('chime', 0.6)
      if (phase === 'red') playTone('bell', 0.7)
      if (phase === 'over') playTone('beep', 0.8)
    }
    last.current = phase
  }, [phase, sound, running])

  const toggle = () => {
    unlockAudio()
    if (running) {
      setBefore(elapsed)
      setStartedAt(null)
    } else setStartedAt(Date.now())
  }
  const reset = () => {
    setStartedAt(null)
    setBefore(0)
    last.current = 'idle'
  }
  const toggleRef = useRef(toggle)
  toggleRef.current = toggle
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.code === 'Space') {
        e.preventDefault()
        toggleRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const bg: Record<Phase, string> = {
    idle: 'bg-muted/50 text-foreground',
    green: 'bg-emerald-600 text-white',
    yellow: 'bg-amber-400 text-black',
    red: 'bg-red-600 text-white',
    over: 'bg-red-700 text-white',
  }
  const label: Record<Phase, string> = {
    idle: t('Siap', 'Ready'),
    green: t('Waktu masih cukup', 'Plenty of time'),
    yellow: t(`Sisa ${fmt(yellow)} menit`, `${fmt(yellow)} minutes left`),
    red: t('Segera tutup', 'Wrap up now'),
    over: t('Waktu habis', 'Time is up'),
  }
  function fmt(s: string) {
    return String(num(s)).replace('.', ',')
  }
  const shown = left > 0 ? fmtDuration(Math.ceil(left / 1000) * 1000) : `+${fmtDuration(-left)}`

  return (
    <div className="space-y-5">
      <Stage stage={stage} title={t('Timer pembicara', 'Speaker timer')}>
        <div
          className={cn(
            'flex select-none flex-col items-center justify-center rounded-2xl transition-colors duration-500',
            bg[phase],
            stage.full ? 'flex-1' : 'h-72',
            phase === 'over' && running && Math.floor(now / 500) % 2 === 0 && 'opacity-80',
          )}
          onClick={stage.full ? toggle : undefined}
        >
          <p className={cn('font-mono font-semibold tabular-nums leading-none', stage.full ? 'text-[min(28vw,40vh)]' : 'text-7xl sm:text-8xl')}>{shown}</p>
          <p className={cn('mt-3 font-medium', stage.full ? 'text-3xl' : 'text-lg')}>{label[phase]}</p>
        </div>
      </Stage>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={toggle} className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-fill px-5 font-medium text-brand-ink">
          {running ? <Pause className="size-5" /> : <Play className="size-5" />}
          {running ? t('Jeda', 'Pause') : elapsed ? t('Lanjut', 'Resume') : t('Mulai', 'Start')}
        </button>
        <button type="button" onClick={reset} className="inline-flex h-11 items-center gap-2 rounded-lg border px-4"><RotateCcw className="size-4" />{t('Ulang', 'Reset')}</button>
        <StageButton onClick={stage.enter} />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((m) => (
          <button key={m} type="button" disabled={running} onClick={() => { setMinutes(String(m)); setYellow(String(m >= 10 ? 2 : 1)); setRed(String(m >= 10 ? 1 : 0.5)); reset() }} className={`rounded-full border px-3 py-1 text-sm disabled:opacity-50 ${num(minutes) === m ? 'border-brand-2 text-brand-2' : ''}`}>{m} {t('mnt', 'min')}</button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label={t('Durasi (menit)', 'Duration (minutes)')} value={minutes} onChange={(v) => { setMinutes(v); if (!running) reset() }} />
        <Field label={t('Kuning saat sisa (menit)', 'Yellow at (min left)')} value={yellow} onChange={setYellow} />
        <Field label={t('Merah saat sisa (menit)', 'Red at (min left)')} value={red} onChange={setRed} />
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />{t('Bunyi saat berganti warna', 'Sound when the colour changes')}</label>
      <Note>{t('Tekan spasi untuk mulai/jeda; di layar penuh, ketuk layar. Hitungan memakai jam perangkat, jadi tetap tepat walau layar sempat redup, tetapi halaman harus tetap terbuka. Layar dijaga tetap menyala selama timer berjalan bila browser mendukung.', 'Press space to start or pause; in full screen, tap the screen. It counts from the device clock, so it stays accurate even if the screen dims, but the page must stay open. The screen is kept awake while running where the browser allows.')}</Note>
    </div>
  )
}
