import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { Field, Note, num } from '@/components/tool/Form'
import { unlockAudio, useWakeLock } from '@/lib/alarm'
import { useT } from '@/lib/i18n'

// Exercise timer: sets × reps, each rep = hold seconds (+ relax), rest
// between sets; spoken-free beeps (Web Audio) for each rep and a longer tone
// for rests. Time from performance.now(), not interval ticks.

type Phase = { kind: 'ready' | 'hold' | 'relax' | 'rest' | 'done'; set: number; rep: number; len: number }

function plan(sets: number, reps: number, hold: number, relax: number, rest: number): Phase[] {
  const out: Phase[] = [{ kind: 'ready', set: 1, rep: 0, len: 5 }]
  for (let s = 1; s <= sets; s++) {
    for (let r = 1; r <= reps; r++) {
      out.push({ kind: 'hold', set: s, rep: r, len: hold })
      if (relax > 0 && r < reps) out.push({ kind: 'relax', set: s, rep: r, len: relax })
    }
    if (s < sets && rest > 0) out.push({ kind: 'rest', set: s, rep: reps, len: rest })
  }
  out.push({ kind: 'done', set: sets, rep: reps, len: 0 })
  return out
}

let ctx: AudioContext | null = null
function beep(freq: number, ms: number) {
  try {
    ctx ??= new AudioContext()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.value = freq
    g.gain.setValueAtTime(0.25, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + ms / 1000)
    o.connect(g).connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + ms / 1000)
  } catch {
    /* no audio */
  }
}

export default function TimerRepetisi() {
  const t = useT()
  const [cfg, setCfg] = useState({ sets: '3', reps: '10', hold: '5', relax: '3', rest: '60' })
  const phases = plan(Math.max(1, num(cfg.sets)), Math.max(1, num(cfg.reps)), Math.max(1, num(cfg.hold)), num(cfg.relax), num(cfg.rest))
  const [idx, setIdx] = useState(0)
  const [running, setRunning] = useState(false)
  const [left, setLeft] = useState(phases[0].len)
  const end = useRef(0)
  const pausedLeft = useRef(phases[0].len)
  useWakeLock(running)

  useEffect(() => {
    if (!running) return
    end.current = performance.now() + pausedLeft.current * 1000
    let raf = 0
    let lastSec = Math.ceil(pausedLeft.current)
    const loop = () => {
      const rem = (end.current - performance.now()) / 1000
      const sec = Math.ceil(rem)
      if (sec !== lastSec && sec > 0 && sec <= 3 && phases[idx].kind !== 'hold') beep(660, 80)
      lastSec = sec
      if (rem <= 0) {
        const nx = idx + 1
        const p = phases[nx]
        if (!p || p.kind === 'done') {
          beep(880, 600)
          setIdx(phases.length - 1)
          setRunning(false)
          setLeft(0)
          return
        }
        beep(p.kind === 'hold' ? 1040 : p.kind === 'rest' ? 440 : 700, p.kind === 'rest' ? 500 : 180)
        pausedLeft.current = p.len
        setIdx(nx)
        return
      }
      setLeft(rem)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [running, idx]) // eslint-disable-line react-hooks/exhaustive-deps

  const p = phases[Math.min(idx, phases.length - 1)]
  const reset = () => {
    setRunning(false)
    setIdx(0)
    pausedLeft.current = phases[0].len
    setLeft(phases[0].len)
  }
  const toggle = () => {
    unlockAudio()
    if (running) {
      pausedLeft.current = Math.max(0, (end.current - performance.now()) / 1000)
      setRunning(false)
    } else {
      if (p.kind === 'done') reset()
      setRunning(true)
    }
  }
  const LABEL: Record<Phase['kind'], [string, string]> = { ready: ['Bersiap', 'Get ready'], hold: ['Gerak / tahan', 'Work / hold'], relax: ['Lemaskan', 'Relax'], rest: ['Istirahat', 'Rest'], done: ['Selesai', 'Done'] }
  const COLOR: Record<Phase['kind'], string> = { ready: 'bg-muted', hold: 'bg-brand-fill text-brand-ink', relax: 'bg-sky-500/20', rest: 'bg-amber-500/20', done: 'bg-muted' }
  const total = phases.reduce((a, x) => a + x.len, 0)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-5 gap-2">
        <Field label="Set" value={cfg.sets} onChange={(v) => { setCfg({ ...cfg, sets: v }); reset() }} />
        <Field label={t('Repetisi', 'Reps')} value={cfg.reps} onChange={(v) => { setCfg({ ...cfg, reps: v }); reset() }} />
        <Field label={t('Tahan (dtk)', 'Hold (s)')} value={cfg.hold} onChange={(v) => { setCfg({ ...cfg, hold: v }); reset() }} />
        <Field label={t('Jeda rep (dtk)', 'Between reps (s)')} value={cfg.relax} onChange={(v) => { setCfg({ ...cfg, relax: v }); reset() }} />
        <Field label={t('Istirahat set (dtk)', 'Rest between sets (s)')} value={cfg.rest} onChange={(v) => { setCfg({ ...cfg, rest: v }); reset() }} />
      </div>
      <div className={`flex h-72 flex-col items-center justify-center rounded-3xl text-center transition-colors ${COLOR[p.kind]}`}>
        <p className="text-xl font-semibold">{t(...LABEL[p.kind])}</p>
        <p className="font-mono text-7xl font-bold tabular-nums">{p.kind === 'done' ? '✓' : Math.ceil(left)}</p>
        <p className="text-sm">{p.kind !== 'ready' && p.kind !== 'done' ? `Set ${p.set}/${cfg.sets} · ${t('Rep', 'Rep')} ${p.rep}/${cfg.reps}` : `${Math.round(total / 60)} ${t('menit total', 'min total')}`}</p>
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={toggle} className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-fill text-base font-semibold text-brand-ink">{running ? <><Pause className="size-5" /> {t('Jeda', 'Pause')}</> : <><Play className="size-5" /> {t('Mulai', 'Start')}</>}</button>
        <button type="button" onClick={reset} className="inline-flex h-12 items-center gap-2 rounded-xl border px-4 hover:bg-muted"><RotateCcw className="size-5" /></button>
      </div>
      <Note>{t('Bunyi tinggi = mulai gerak/tahan, bunyi rendah panjang = istirahat antarset, tiga bip pendek = hitung mundur. Layar dibiarkan menyala selama berjalan; halaman harus tetap terbuka.', 'High tone = start working/holding, long low tone = rest between sets, three short beeps = countdown. The screen stays on while running; keep the page open.')}</Note>
    </div>
  )
}
