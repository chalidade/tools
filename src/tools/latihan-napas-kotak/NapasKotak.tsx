import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { Field, Note, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { unlockAudio, useWakeLock } from '@/lib/alarm'
import { useT } from '@/lib/i18n'

// Paced breathing: a dot travels around a square (one side per phase) while
// the square grows on the in-breath and shrinks on the out-breath. Time is
// read from Date.now(), so a slow frame never stretches a phase.

type Pattern = 'box' | '478' | 'coherent' | 'custom'
const PRESETS: Record<Exclude<Pattern, 'custom'>, [number, number, number, number]> = {
  box: [4, 4, 4, 4],
  '478': [4, 7, 8, 0],
  coherent: [5, 0, 5, 0],
}

let audio: AudioContext | null = null
function soft(freq: number) {
  try {
    audio ??= new AudioContext()
    const o = audio.createOscillator()
    const g = audio.createGain()
    const t = audio.currentTime
    o.frequency.value = freq
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.12, t + 0.05)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8)
    o.connect(g).connect(audio.destination)
    o.start(t)
    o.stop(t + 0.85)
  } catch {
    /* no audio */
  }
}

export default function NapasKotak() {
  const t = useT()
  const [pattern, setPattern] = useState<Pattern>('box')
  const [custom, setCustom] = useState(['4', '4', '4', '4'])
  const [minutes, setMinutes] = useState('3')
  const [sound, setSound] = useState(true)
  const [run, setRun] = useState<{ start: number; pausedAt?: number } | null>(null)
  const [, force] = useState(0)
  const lastPhase = useRef(-1)

  const secs = pattern === 'custom' ? (custom.map((v) => Math.min(20, num(v))) as [number, number, number, number]) : PRESETS[pattern]
  const cycle = secs.reduce((a, b) => a + b, 0)
  const total = Math.max(0.5, num(minutes)) * 60
  const active = !!run && !run.pausedAt
  useWakeLock(active)

  useEffect(() => {
    if (!active) return
    let id = 0
    const loop = () => {
      force((n) => n + 1)
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [active])

  const elapsed = run ? ((run.pausedAt ?? Date.now()) - run.start) / 1000 : 0
  const done = elapsed >= total
  const inCycle = cycle ? elapsed % cycle : 0
  let phase = 0
  let acc = 0
  while (phase < 3 && (secs[phase] === 0 || inCycle >= acc + secs[phase])) {
    acc += secs[phase]
    phase++
  }
  const into = inCycle - acc
  const frac = secs[phase] ? Math.min(1, into / secs[phase]) : 1
  const left = Math.max(1, Math.ceil(secs[phase] - into))

  useEffect(() => {
    if (!active) return
    if (done) {
      setRun((r) => (r ? { ...r, pausedAt: r.start + total * 1000 } : r))
      if (sound) soft(392)
      navigator.vibrate?.([200, 100, 200])
      return
    }
    if (phase !== lastPhase.current) {
      lastPhase.current = phase
      if (sound) soft([523, 659, 440, 659][phase])
      navigator.vibrate?.(60)
    }
  })

  const labels = [t('Tarik napas', 'Breathe in'), t('Tahan', 'Hold'), t('Hembuskan', 'Breathe out'), t('Tahan', 'Hold')]
  // Size: grows during in-breath, stays while holding full, shrinks out.
  const scale = !run ? 0.75 : phase === 0 ? 0.6 + 0.4 * frac : phase === 1 ? 1 : phase === 2 ? 1 - 0.4 * frac : 0.6
  // Dot along the square: side `phase`, position `frac`.
  const S = 220
  const pos = [
    [frac * S, 0],
    [S, frac * S],
    [S - frac * S, S],
    [0, S - frac * S],
  ][phase]

  const start = () => {
    unlockAudio()
    lastPhase.current = -1
    setRun({ start: Date.now() })
  }
  const toggle = () => {
    if (!run || done) return start()
    if (run.pausedAt) setRun({ start: run.start + (Date.now() - run.pausedAt) })
    else setRun({ ...run, pausedAt: Date.now() })
  }

  return (
    <div className="space-y-5">
      <Segmented
        label={t('Pola', 'Pattern')}
        value={pattern}
        onChange={(v) => {
          setPattern(v)
          setRun(null)
        }}
        options={[
          { value: 'box', label: t('Kotak 4-4-4-4', 'Box 4-4-4-4') },
          { value: '478', label: '4-7-8' },
          { value: 'coherent', label: t('Seimbang 5-5', 'Coherent 5-5') },
          { value: 'custom', label: t('Atur sendiri', 'Custom') },
        ]}
      />
      {pattern === 'custom' && (
        <div className="grid grid-cols-4 gap-2">
          {labels.map((l, i) => <Field key={i} label={`${l} (${t('dtk', 's')})`} value={custom[i]} onChange={(v) => setCustom(custom.map((c, j) => (j === i ? v : c)))} />)}
        </div>
      )}

      <div className="flex flex-col items-center gap-4 rounded-2xl border bg-muted/30 py-8">
        <div className="relative" style={{ width: S, height: S }}>
          <div className="absolute inset-0 rounded-3xl border-2 border-dashed border-muted-foreground/30" />
          <div className="absolute inset-0 rounded-3xl bg-brand-fill/25 transition-none" style={{ transform: `scale(${scale})` }} />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="text-xl font-semibold">{run ? (done ? t('Selesai', 'Done') : labels[phase]) : t('Siap', 'Ready')}</p>
            {run && !done && <p className="text-5xl font-bold tabular-nums">{left}</p>}
          </div>
          {run && !done && <div className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-fill shadow" style={{ left: pos[0], top: pos[1] }} />}
        </div>
        <p className="text-sm tabular-nums text-muted-foreground">
          {Math.floor(Math.min(elapsed, total) / 60)}:{String(Math.floor(Math.min(elapsed, total) % 60)).padStart(2, '0')} / {Math.floor(total / 60)}:{String(Math.round(total % 60)).padStart(2, '0')} · {secs.join('-')}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={toggle} className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-fill px-6 font-medium text-brand-ink">
            {active ? <Pause className="size-4" /> : <Play className="size-4" />}
            {active ? t('Jeda', 'Pause') : run && !done ? t('Lanjut', 'Resume') : t('Mulai', 'Start')}
          </button>
          {run && <button type="button" onClick={() => setRun(null)} aria-label={t('Ulang', 'Reset')} className="inline-flex size-11 items-center justify-center rounded-xl border"><RotateCcw className="size-4" /></button>}
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <Field label={t('Lama latihan (menit)', 'Session length (min)')} value={minutes} onChange={setMinutes} className="w-40" />
        <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />{t('Bunyi lembut tiap ganti fase', 'Soft sound at each phase')}</label>
      </div>
      <Note>
        {t(
          'Napas kotak: tarik, tahan, hembuskan, tahan, masing-masing 4 detik. Duduk nyaman, bernapas lewat hidung, hembuskan pelan. Bila pusing, kembali bernapas biasa. Latihan relaksasi, bukan pengganti bantuan profesional; bila sedang dalam krisis, hubungi layanan kesehatan jiwa atau 119 ext 8.',
          'Box breathing: in, hold, out, hold, 4 seconds each. Sit comfortably, breathe through the nose, exhale slowly. If you feel dizzy, return to normal breathing. A relaxation exercise, not a substitute for professional help; in a crisis, contact a mental-health service.',
        )}
      </Note>
    </div>
  )
}
