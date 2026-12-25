import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react'
import { Field, Note, num } from '@/components/tool/Form'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { fmtDuration, playTone, unlockAudio, useNow, useWakeLock } from '@/lib/alarm'
import { cn } from '@/lib/utils'
import { useT } from '@/lib/i18n'

// Interval timer for HIIT, Tabata, EMOM and boxing rounds: get ready, then
// work/rest × rounds, repeated in sets with a longer rest between them.
// Beeps on the last three seconds and a tone at each change, full screen in
// big colours. Counts from the clock, so the page must stay open.

type Kind = 'prep' | 'work' | 'rest' | 'setRest' | 'done'
interface Phase {
  kind: Kind
  len: number
  round: number
  set: number
}
const PRESETS: { name: [string, string]; work: number; rest: number; rounds: number; sets: number; setRest: number }[] = [
  { name: ['Tabata 20/10 × 8', 'Tabata 20/10 × 8'], work: 20, rest: 10, rounds: 8, sets: 1, setRest: 60 },
  { name: ['HIIT 40/20 × 10', 'HIIT 40/20 × 10'], work: 40, rest: 20, rounds: 10, sets: 1, setRest: 60 },
  { name: ['30/30 × 10', '30/30 × 10'], work: 30, rest: 30, rounds: 10, sets: 1, setRest: 60 },
  { name: ['EMOM 10 menit', 'EMOM 10 min'], work: 60, rest: 0, rounds: 10, sets: 1, setRest: 0 },
  { name: ['Tinju 3 mnt × 12', 'Boxing 3 min × 12'], work: 180, rest: 60, rounds: 12, sets: 1, setRest: 0 },
  { name: ['Tabata 4 set', 'Tabata 4 sets'], work: 20, rest: 10, rounds: 8, sets: 4, setRest: 60 },
]

function plan(prep: number, work: number, rest: number, rounds: number, sets: number, setRest: number): Phase[] {
  const out: Phase[] = []
  if (prep > 0) out.push({ kind: 'prep', len: prep, round: 1, set: 1 })
  for (let s = 1; s <= sets; s++) {
    for (let r = 1; r <= rounds; r++) {
      out.push({ kind: 'work', len: work, round: r, set: s })
      if (rest > 0 && r < rounds) out.push({ kind: 'rest', len: rest, round: r, set: s })
    }
    if (s < sets && setRest > 0) out.push({ kind: 'setRest', len: setRest, round: rounds, set: s })
  }
  return out
}

const COLORS: Record<Kind, string> = { prep: 'bg-amber-500 text-black', work: 'bg-red-600 text-white', rest: 'bg-sky-600 text-white', setRest: 'bg-indigo-700 text-white', done: 'bg-emerald-600 text-white' }

export default function Hiit() {
  const t = useT()
  const stage = useStage({ landscape: true })
  const [cfg, setCfg] = useState({ prep: '10', work: '20', rest: '10', rounds: '8', sets: '1', setRest: '60' })
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [before, setBefore] = useState(0)
  const [sound, setSound] = useState(true)
  const running = startedAt !== null
  const now = useNow(100, running)
  useWakeLock(running)
  const phases = plan(num(cfg.prep), Math.max(1, num(cfg.work)), num(cfg.rest), Math.max(1, Math.round(num(cfg.rounds))), Math.max(1, Math.round(num(cfg.sets))), num(cfg.setRest))
  const total = phases.reduce((a, p) => a + p.len, 0) * 1000
  const elapsed = Math.min(total, before + (running ? now - startedAt : 0))
  let acc = 0
  let idx = phases.length
  for (let i = 0; i < phases.length; i++) {
    if (elapsed < (acc + phases[i].len) * 1000) {
      idx = i
      break
    }
    acc += phases[i].len
  }
  const ph: Phase = idx < phases.length ? phases[idx] : { kind: 'done', len: 0, round: 0, set: 0 }
  const left = idx < phases.length ? (acc + ph.len) * 1000 - elapsed : 0
  const started = before > 0 || running

  // Tones: a beep on each of the last 3 seconds, a tone at each change.
  const lastIdx = useRef(-1)
  const lastSec = useRef(-1)
  useEffect(() => {
    if (!running || !sound) return
    const sec = Math.ceil(left / 1000)
    if (idx !== lastIdx.current) {
      if (lastIdx.current !== -1) playTone(ph.kind === 'work' ? 'bell' : ph.kind === 'done' ? 'chime' : 'digital', 0.7)
      lastIdx.current = idx
    } else if (sec !== lastSec.current && sec <= 3 && sec >= 1) playTone('beep', 0.5)
    lastSec.current = sec
  }, [running, sound, idx, left, ph.kind])
  useEffect(() => {
    if (running && ph.kind === 'done') {
      setBefore(total)
      setStartedAt(null)
    }
  }, [running, ph.kind, total])

  const toggle = () => {
    unlockAudio()
    if (running) {
      setBefore(elapsed)
      setStartedAt(null)
    } else {
      if (ph.kind === 'done') setBefore(0)
      lastIdx.current = -1
      setStartedAt(Date.now())
    }
  }
  const reset = () => {
    setStartedAt(null)
    setBefore(0)
    lastIdx.current = -1
  }
  const skip = () => {
    const end = (acc + ph.len) * 1000
    if (running) setStartedAt(startedAt! - (end - elapsed))
    else setBefore(end)
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || (e.target as HTMLElement)?.closest('input,textarea,select,button')) return
      e.preventDefault()
      toggle()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  const label: Record<Kind, string> = { prep: t('Bersiap', 'Get ready'), work: t('KERJA', 'WORK'), rest: t('Istirahat', 'Rest'), setRest: t('Istirahat antarset', 'Set rest'), done: t('Selesai!', 'Done!') }
  const sets = Math.max(1, Math.round(num(cfg.sets)))
  const set = (k: keyof typeof cfg) => (v: string) => { reset(); setCfg({ ...cfg, [k]: v }) }

  return (
    <div className="space-y-5">
      <Stage stage={stage} title={t('Timer Interval', 'Interval Timer')} className="overflow-hidden rounded-2xl">
        <div className={cn('flex flex-col items-center justify-center rounded-2xl text-center transition-colors', started ? COLORS[ph.kind] : 'bg-muted', stage.full ? 'flex-1' : 'py-10')}>
          <p className={cn('font-semibold uppercase tracking-wide', stage.full ? 'text-[5vw]' : 'text-2xl')}>{started ? label[ph.kind] : t('Siap mulai', 'Ready')}</p>
          <p className={cn('font-mono font-bold tabular-nums leading-none', stage.full ? 'text-[24vw]' : 'text-8xl sm:text-9xl')}>{started ? (ph.kind === 'done' ? '0' : Math.ceil(left / 1000)) : num(cfg.work)}</p>
          <p className={cn('mt-2 opacity-90', stage.full ? 'text-[2.6vw]' : 'text-base')}>
            {ph.kind !== 'done' && started && ph.kind !== 'prep' ? t(`Ronde ${ph.round}/${cfg.rounds}`, `Round ${ph.round}/${cfg.rounds}`) + (sets > 1 ? t(` · Set ${ph.set}/${sets}`, ` · Set ${ph.set}/${sets}`) : '') : ''}
          </p>
          <p className={cn('opacity-75 tabular-nums', stage.full ? 'text-[2vw]' : 'text-sm')}>{t('Sisa total', 'Total left')} {fmtDuration(total - elapsed)}</p>
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={toggle} aria-label={running ? t('Jeda', 'Pause') : t('Mulai', 'Start')} className="inline-flex size-14 items-center justify-center rounded-full bg-black/80 text-white">{running ? <Pause className="size-6" /> : <Play className="size-6" />}</button>
            <button type="button" onClick={skip} disabled={ph.kind === 'done'} aria-label={t('Lewati fase', 'Skip phase')} className="inline-flex size-14 items-center justify-center rounded-full bg-black/40 text-white disabled:opacity-40"><SkipForward className="size-6" /></button>
            <button type="button" onClick={reset} aria-label={t('Ulang', 'Reset')} className="inline-flex size-14 items-center justify-center rounded-full bg-black/40 text-white"><RotateCcw className="size-6" /></button>
          </div>
        </div>
      </Stage>
      <div className="flex flex-wrap items-center gap-3">
        <StageButton onClick={() => { unlockAudio(); stage.enter() }} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />{t('Bunyi', 'Sound')}</label>
        <span className="text-xs text-muted-foreground">{t('Spasi untuk mulai/jeda', 'Space to start/pause')}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => <button key={p.name[0]} type="button" onClick={() => { reset(); setCfg({ prep: cfg.prep, work: String(p.work), rest: String(p.rest), rounds: String(p.rounds), sets: String(p.sets), setRest: String(p.setRest) }) }} className="rounded-full border px-3 py-1 text-sm">{t(p.name[0], p.name[1])}</button>)}
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        <Field label={t('Bersiap (dtk)', 'Get ready (s)')} value={cfg.prep} onChange={set('prep')} />
        <Field label={t('Kerja (dtk)', 'Work (s)')} value={cfg.work} onChange={set('work')} />
        <Field label={t('Istirahat (dtk)', 'Rest (s)')} value={cfg.rest} onChange={set('rest')} />
        <Field label={t('Ronde', 'Rounds')} value={cfg.rounds} onChange={set('rounds')} />
        <Field label="Set" value={cfg.sets} onChange={set('sets')} />
        <Field label={t('Istirahat antarset (dtk)', 'Set rest (s)')} value={cfg.setRest} onChange={set('setRest')} />
      </div>
      <p className="text-sm text-muted-foreground">{t('Total durasi', 'Total time')}: <b>{fmtDuration(total)}</b></p>
      <Note>{t('Timer dihitung dari jam perangkat, jadi tetap tepat walau tab sempat tertinggal; tapi bunyi hanya terdengar selama halaman terbuka. Layar dijaga tetap menyala selama timer berjalan.', 'The timer counts from the device clock, so it stays accurate even if the tab lags; sounds only play while the page is open. The screen is kept awake while it runs.')}</Note>
    </div>
  )
}
