import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { backgroundNote, fmtDuration, playTone, unlockAudio, useNow, useWakeLock } from '@/lib/alarm'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Visual class timer: a shrinking pie, an hourglass whose sand runs down,
// or a draining bar, big enough for the back row and full screen on the
// projector; green, then yellow for the last fifth, red for the last ten
// seconds; a chime at the end. Counted from Date.now(), never from ticks.

type Look = 'pie' | 'sand' | 'bar'
interface S { minutes: string; label: string; look: Look; color: string }
const PRESETS = [1, 2, 3, 5, 10, 15, 20, 30]

function Hourglass({ f, color, size }: { f: number; color: string; size: number | string }) {
  // f = share of time left; top bulb holds f of the sand, bottom 1 − f.
  const topY = 20 + (1 - f) * 75
  const botY = 180 - (1 - f) * 75
  return (
    <svg viewBox="0 0 120 200" style={{ width: size, height: 'auto' }} aria-hidden="true">
      <defs>
        <clipPath id="hg-top"><path d="M15 15 H105 Q105 60 64 98 H56 Q15 60 15 15Z" /></clipPath>
        <clipPath id="hg-bot"><path d="M56 102 H64 Q105 140 105 185 H15 Q15 140 56 102Z" /></clipPath>
      </defs>
      <rect clipPath="url(#hg-top)" x="0" y={topY} width="120" height={100 - topY} fill={color} />
      <rect clipPath="url(#hg-bot)" x="0" y={botY} width="120" height={200 - botY} fill={color} />
      {f > 0 && f < 1 && <rect x="58.5" y="98" width="3" height={Math.max(0, botY - 98)} fill={color} />}
      <path d="M15 15 H105 Q105 60 64 98 H56 Q15 60 15 15Z M56 102 H64 Q105 140 105 185 H15 Q15 140 56 102Z" fill="none" stroke="currentColor" strokeWidth="3" />
      <rect x="8" y="6" width="104" height="9" rx="3" fill="currentColor" /><rect x="8" y="185" width="104" height="9" rx="3" fill="currentColor" />
    </svg>
  )
}

export default function TimerKelas() {
  const t = useT()
  const [s, setS] = useSaved<S>('timer-kelas-visual', () => ({ minutes: '5', label: 'Diskusi kelompok', look: 'pie', color: '#22c55e' }))
  const [endAt, setEndAt] = useState<number | null>(null)
  const [left, setLeft] = useState<number | null>(null)
  const total = Math.max(1, parseFloat(s.minutes.replace(',', '.')) || 1) * 60_000
  const running = endAt !== null
  const now = useNow(100, running)
  const rem = running ? Math.max(0, endAt - now) : left ?? total
  const f = rem / total
  const done = useRef(false)
  const stage = useStage()
  useWakeLock(running)
  useEffect(() => {
    if (running && rem <= 0 && !done.current) {
      done.current = true
      setEndAt(null); setLeft(0)
      playTone('bell', 0.6); window.setTimeout(() => playTone('bell', 0.6), 900); window.setTimeout(() => playTone('bell', 0.6), 1800)
    }
  }, [running, rem])
  const start = () => { unlockAudio(); done.current = false; setEndAt(Date.now() + (left && left > 0 ? left : total)) }
  const pause = () => { setLeft(rem); setEndAt(null) }
  const reset = () => { setEndAt(null); setLeft(null); done.current = false }
  const pick = (m: number) => { setS({ ...s, minutes: String(m) }); reset() }
  const color = rem <= 0 ? '#ef4444' : rem <= 10_000 ? '#ef4444' : f <= 0.2 ? '#facc15' : s.color
  const big = stage.full
  const size = big ? 'min(62vh,70vw)' : 260
  const shown = fmtDuration(Math.ceil(rem / 1000) * 1000)
  // Pie wedge for the share left, starting at 12 o'clock and running clockwise.
  const a = f * 2 * Math.PI
  const x = 50 + 46 * Math.sin(a), y = 50 - 46 * Math.cos(a)
  const wedge = f >= 0.9999 ? '' : `M50 50 L50 4 A46 46 0 ${f > 0.5 ? 1 : 0} 1 ${x} ${y} Z`

  return (
    <div className="space-y-5">
      <Stage stage={stage} title={s.label || t('Timer kelas', 'Class timer')} className="rounded-xl border">
        <div className={`flex flex-col items-center justify-center gap-4 bg-neutral-950 p-6 text-white ${big ? 'flex-1' : 'rounded-xl'}`}>
          {s.label && <p className={`text-center font-bold ${big ? 'text-[min(5vw,7vh)]' : 'text-2xl'}`}>{s.label}</p>}
          {s.look === 'pie' && (
            <svg viewBox="0 0 100 100" style={{ width: size, height: size }} aria-hidden="true">
              <circle cx="50" cy="50" r="48" fill="#262626" />
              {f >= 0.9999 ? <circle cx="50" cy="50" r="46" fill={color} /> : f > 0 && <path d={wedge} fill={color} />}
            </svg>
          )}
          {s.look === 'sand' && <div className="text-neutral-300"><Hourglass f={f} color={color} size={big ? 'min(40vh,40vw)' : 160} /></div>}
          {s.look === 'bar' && <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-neutral-800" style={{ height: big ? '18vh' : 80 }}><div className="h-full transition-[width] duration-100" style={{ width: `${f * 100}%`, background: color }} /></div>}
          <p className={`font-mono font-bold tabular-nums ${big ? 'text-[min(12vw,16vh)]' : 'text-6xl'}`} style={{ color: rem <= 0 ? '#ef4444' : undefined }}>{rem <= 0 ? t('Waktu habis!', 'Time\u2019s up!') : shown}</p>
        </div>
      </Stage>
      <div className="flex flex-wrap gap-2">
        {running ? <button type="button" onClick={pause} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm"><Pause className="size-4" />{t('Jeda', 'Pause')}</button>
          : <button type="button" onClick={start} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Play className="size-4" />{left && left > 0 ? t('Lanjut', 'Resume') : t('Mulai', 'Start')}</button>}
        <button type="button" onClick={reset} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><RotateCcw className="size-4" />{t('Ulang', 'Reset')}</button>
        <StageButton onClick={stage.enter} />
      </div>
      <div className="flex flex-wrap gap-1.5">{PRESETS.map((m) => <button key={m} type="button" onClick={() => pick(m)} className={`h-9 rounded-lg border px-3 text-sm ${s.minutes === String(m) ? 'border-brand-2 text-brand-2' : ''}`}>{m} {t('mnt', 'min')}</button>)}</div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-sm"><span>{t('Menit', 'Minutes')}</span><input className={inputCls} inputMode="decimal" value={s.minutes} onChange={(e) => { setS({ ...s, minutes: e.target.value }); reset() }} /></label>
        <label className="space-y-1 text-sm sm:col-span-2"><span>{t('Nama kegiatan (tampil di layar)', 'Activity name (shown on screen)')}</span><input className={inputCls} value={s.label} onChange={(e) => setS({ ...s, label: e.target.value })} /></label>
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Bentuk', 'Look')} value={s.look} options={[{ value: 'pie', label: t('lingkaran', 'pie') }, { value: 'sand', label: t('jam pasir', 'hourglass') }, { value: 'bar', label: t('batang', 'bar') }]} onChange={(v) => setS({ ...s, look: v as Look })} />
        <div className="flex gap-1.5">{['#22c55e', '#3b82f6', '#a855f7', '#f97316', '#ec4899'].map((c) => <button key={c} type="button" onClick={() => setS({ ...s, color: c })} aria-label={c} className={`size-8 rounded-full ${s.color === c ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background' : ''}`} style={{ background: c }} />)}</div>
      </div>
      <Note>{t('Warna berubah kuning di seperlima waktu terakhir dan merah di 10 detik terakhir, lalu lonceng berbunyi tiga kali. ', 'The colour turns yellow for the last fifth and red for the last 10 seconds, then a bell rings three times. ')}{backgroundNote()}</Note>
    </div>
  )
}
