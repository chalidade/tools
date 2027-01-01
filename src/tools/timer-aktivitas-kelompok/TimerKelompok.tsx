import { useEffect, useRef, useState } from 'react'
import { Flag, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { backgroundNote, fmtDuration, playTone, unlockAudio, useNow, useWakeLock } from '@/lib/alarm'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Big timers, one per group, for workshops: countdown (each group's own
// clock, start all at once or one by one, bell when a group runs out) or
// race (one clock, each group taps "done" and gets its time and place).
// Full screen for the projector. Counted from Date.now(), never ticks.

interface G { id: string; name: string; color: string }
interface S { mode: 'down' | 'race'; minutes: string; groups: G[] }
interface Run { endAt: number | null; left: number | null; rang: boolean; done: number | null }
const COLORS = ['#22c55e', '#3b82f6', '#f97316', '#a855f7', '#ec4899', '#eab308', '#14b8a6', '#ef4444']

export default function TimerKelompok() {
  const t = useT()
  const [s, setS] = useSaved<S>('timer-aktivitas-kelompok', () => ({ mode: 'down', minutes: '10', groups: ['Kelompok 1', 'Kelompok 2', 'Kelompok 3', 'Kelompok 4'].map((name, i) => ({ id: String(i + 1), name, color: COLORS[i] })) }))
  const [runs, setRuns] = useState<Record<string, Run>>({})
  const [raceStart, setRaceStart] = useState<number | null>(null)
  const [raceStop, setRaceStop] = useState<number | null>(null)
  const total = Math.max(0.1, parseFloat(s.minutes.replace(',', '.')) || 1) * 60_000
  const anyRunning = s.mode === 'down' ? Object.values(runs).some((r) => r.endAt) : raceStart !== null && raceStop === null
  const now = useNow(200, anyRunning)
  const stage = useStage()
  useWakeLock(anyRunning)
  const run = (id: string): Run => runs[id] ?? { endAt: null, left: null, rang: false, done: null }
  const rem = (id: string) => { const r = run(id); return r.endAt ? Math.max(0, r.endAt - now) : r.left ?? total }
  const rangRef = useRef(new Set<string>())

  useEffect(() => {
    if (s.mode !== 'down') return
    for (const g of s.groups) {
      const r = runs[g.id]
      if (r?.endAt && r.endAt - now <= 0 && !rangRef.current.has(g.id)) {
        rangRef.current.add(g.id)
        playTone('bell', 0.6); window.setTimeout(() => playTone('bell', 0.6), 800)
        setRuns((x) => ({ ...x, [g.id]: { ...run(g.id), endAt: null, left: 0, rang: true } }))
      }
    }
  }, [now]) // eslint-disable-line react-hooks/exhaustive-deps

  const start = (id: string) => { unlockAudio(); rangRef.current.delete(id); const r = run(id); setRuns((x) => ({ ...x, [id]: { ...r, endAt: Date.now() + (r.left && r.left > 0 ? r.left : total), rang: false } })) }
  const pause = (id: string) => setRuns((x) => ({ ...x, [id]: { ...run(id), endAt: null, left: rem(id) } }))
  const reset = (id: string) => { rangRef.current.delete(id); setRuns((x) => { const y = { ...x }; delete y[id]; return y }) }
  const startAll = () => { unlockAudio(); const at = Date.now(); const y: Record<string, Run> = {}; for (const g of s.groups) { rangRef.current.delete(g.id); const r = run(g.id); y[g.id] = { ...r, endAt: at + (r.left && r.left > 0 ? r.left : total), rang: false } } setRuns(y) }
  const pauseAll = () => { const y: Record<string, Run> = {}; for (const g of s.groups) { const r = run(g.id); y[g.id] = r.endAt ? { ...r, endAt: null, left: rem(g.id) } : r } setRuns(y) }
  const resetAll = () => { rangRef.current.clear(); setRuns({}); setRaceStart(null); setRaceStop(null) }

  const elapsed = raceStart ? (raceStop ?? now) - raceStart : 0
  const finished = s.groups.filter((g) => run(g.id).done !== null).sort((a, b) => run(a.id).done! - run(b.id).done!)
  const finish = (id: string) => {
    if (!raceStart || run(id).done !== null) return
    playTone('chime', 0.5)
    const at = Date.now() - raceStart
    setRuns((x) => ({ ...x, [id]: { ...run(id), done: at } }))
    if (finished.length + 1 >= s.groups.length) setRaceStop(Date.now())
  }
  const big = stage.full
  const cols = s.groups.length <= 2 ? 'grid-cols-2' : s.groups.length <= 4 ? 'grid-cols-2' : s.groups.length <= 6 ? 'grid-cols-3' : 'grid-cols-4'
  const updG = (id: string, p: Partial<G>) => setS({ ...s, groups: s.groups.map((g) => (g.id === id ? { ...g, ...p } : g)) })

  return (
    <div className="space-y-5">
      <Segmented label={t('Mode', 'Mode')} value={s.mode} options={[{ value: 'down', label: t('hitung mundur per kelompok', 'countdown per group') }, { value: 'race', label: t('lomba: siapa selesai dulu', 'race: who finishes first') }]} onChange={(v) => { setS({ ...s, mode: v as S['mode'] }); resetAll() }} />
      <Stage stage={stage} title={t('Timer kelompok', 'Group timer')} className="rounded-xl border">
        <div className={`bg-neutral-950 p-3 text-white ${big ? 'flex flex-1 flex-col' : 'rounded-xl'}`}>
          {s.mode === 'race' && <p className={`text-center font-mono font-bold tabular-nums ${big ? 'text-[min(9vw,12vh)]' : 'text-5xl'}`}>{fmtDuration(elapsed)}</p>}
          <div className={`grid gap-3 ${cols} ${big ? 'flex-1' : ''}`}>
            {s.groups.map((g) => {
              const r = run(g.id), left = rem(g.id), f = left / total
              const out = s.mode === 'down' && left <= 0
              const place = finished.findIndex((x) => x.id === g.id)
              return (
                <div key={g.id} className={`flex flex-col items-center justify-center gap-2 rounded-xl p-3 ${out ? 'animate-pulse' : ''}`} style={{ background: out ? '#7f1d1d' : '#171717', borderTop: `6px solid ${g.color}` }}>
                  <p className={`text-center font-bold ${big ? 'text-[min(3.5vw,5vh)]' : 'text-lg'}`} style={{ color: g.color }}>{g.name}</p>
                  {s.mode === 'down' ? <>
                    <p className={`font-mono font-bold tabular-nums ${big ? 'text-[min(8vw,11vh)]' : 'text-4xl'}`}>{out ? t('Habis!', 'Time!') : fmtDuration(Math.ceil(left / 1000) * 1000)}</p>
                    <div className="h-2 w-full overflow-hidden rounded bg-neutral-800"><div className="h-full" style={{ width: `${f * 100}%`, background: left <= 10_000 ? '#ef4444' : f <= 0.2 ? '#facc15' : g.color }} /></div>
                    <div className="flex gap-1.5">
                      {r.endAt ? <button type="button" onClick={() => pause(g.id)} aria-label={t('Jeda', 'Pause')} className="rounded-lg border border-neutral-700 p-2"><Pause className="size-4" /></button> : <button type="button" onClick={() => start(g.id)} disabled={out} aria-label={t('Mulai', 'Start')} className="rounded-lg border border-neutral-700 p-2 disabled:opacity-30"><Play className="size-4" /></button>}
                      <button type="button" onClick={() => reset(g.id)} aria-label={t('Ulang', 'Reset')} className="rounded-lg border border-neutral-700 p-2"><RotateCcw className="size-4" /></button>
                    </div>
                  </> : <>
                    <p className={`font-mono font-bold tabular-nums ${big ? 'text-[min(6vw,9vh)]' : 'text-3xl'}`}>{r.done !== null ? fmtDuration(r.done) : '—'}</p>
                    {place >= 0 ? <p className="text-sm font-semibold text-yellow-300">{t(`Juara ${place + 1}`, `Place ${place + 1}`)}</p>
                      : <button type="button" onClick={() => finish(g.id)} disabled={!raceStart} className="inline-flex h-10 items-center gap-2 rounded-lg px-4 font-semibold text-black disabled:opacity-30" style={{ background: g.color }}><Flag className="size-4" />{t('Selesai', 'Done')}</button>}
                  </>}
                </div>
              )
            })}
          </div>
        </div>
      </Stage>
      <div className="flex flex-wrap gap-2">
        {s.mode === 'down' ? <>
          <button type="button" onClick={startAll} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Play className="size-4" />{t('Mulai semua', 'Start all')}</button>
          <button type="button" onClick={pauseAll} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Pause className="size-4" />{t('Jeda semua', 'Pause all')}</button>
        </> : <button type="button" onClick={() => { unlockAudio(); setRuns({}); setRaceStop(null); setRaceStart(Date.now()) }} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Play className="size-4" />{raceStart ? t('Mulai ulang lomba', 'Restart race') : t('Mulai lomba', 'Start race')}</button>}
        <button type="button" onClick={resetAll} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><RotateCcw className="size-4" />{t('Ulang semua', 'Reset all')}</button>
        <StageButton onClick={stage.enter} />
      </div>
      {s.mode === 'down' && <div className="flex flex-wrap items-end gap-2"><label className="space-y-1 text-sm"><span>{t('Menit per kelompok', 'Minutes per group')}</span><input className={`${inputCls} w-24 max-w-24`} inputMode="decimal" value={s.minutes} onChange={(e) => { setS({ ...s, minutes: e.target.value }); resetAll() }} /></label>{[3, 5, 10, 15, 20, 30].map((m) => <button key={m} type="button" onClick={() => { setS({ ...s, minutes: String(m) }); resetAll() }} className={`h-10 rounded-lg border px-3 text-sm ${s.minutes === String(m) ? 'border-brand-2 text-brand-2' : ''}`}>{m}</button>)}</div>}
      <div className="space-y-1.5"><div className="text-sm font-medium">{t(`Kelompok (${s.groups.length})`, `Groups (${s.groups.length})`)}</div>
        {s.groups.map((g) => <div key={g.id} className="flex items-center gap-2"><input type="color" className="size-9 rounded border bg-background p-0.5" value={g.color} onChange={(e) => updG(g.id, { color: e.target.value })} aria-label={t('Warna', 'Colour')} /><input className={`${inputCls} min-w-0 flex-1`} value={g.name} onChange={(e) => updG(g.id, { name: e.target.value })} aria-label={t('Nama kelompok', 'Group name')} /><button type="button" disabled={s.groups.length <= 1} onClick={() => setS({ ...s, groups: s.groups.filter((x) => x.id !== g.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500 disabled:opacity-30"><Trash2 className="size-4" /></button></div>)}
        <button type="button" disabled={s.groups.length >= 12} onClick={() => { const n = s.groups.length; setS({ ...s, groups: [...s.groups, { id: String(Date.now()), name: t(`Kelompok ${n + 1}`, `Group ${n + 1}`), color: COLORS[n % COLORS.length] }] }) }} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm disabled:opacity-40"><Plus className="size-4" />{t('Kelompok', 'Group')}</button>
      </div>
      <Note>{t('Hitung mundur: tiap kelompok punya jam sendiri (bisa diberi tambahan waktu dengan jeda), lonceng berbunyi saat habis. Lomba: satu jam berjalan, kelompok menekan "Selesai" dan mendapat urutan juara. ', 'Countdown: each group has its own clock (pause to give extra time), with a bell when it runs out. Race: one clock runs, groups tap "Done" and get their place. ')}{backgroundNote()}</Note>
    </div>
  )
}
