import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Count beats or breaths: tap once per beat for 15/30/60 s (× 4/2/1), or
// tap a few beats and read the rate from the average interval. Time comes
// from performance.now(), never from interval ticks.

type Kind = 'pulse' | 'resp'
const RANGES: { age: [string, string]; pulse: string; resp: string }[] = [
  { age: ['Bayi baru lahir (0–1 bln)', 'Newborn (0–1 mo)'], pulse: '100–180', resp: '30–60' },
  { age: ['Bayi (1–12 bln)', 'Infant (1–12 mo)'], pulse: '100–160', resp: '30–50' },
  { age: ['Balita (1–3 th)', 'Toddler (1–3 y)'], pulse: '90–150', resp: '24–40' },
  { age: ['Prasekolah (3–5 th)', 'Preschool (3–5 y)'], pulse: '80–140', resp: '22–34' },
  { age: ['Usia sekolah (6–12 th)', 'School age (6–12 y)'], pulse: '70–120', resp: '18–30' },
  { age: ['Remaja (13–18 th)', 'Adolescent (13–18 y)'], pulse: '60–100', resp: '12–20' },
  { age: ['Dewasa', 'Adult'], pulse: '60–100', resp: '12–20' },
]

export default function HitungNadi() {
  const t = useT()
  const [kind, setKind] = useState<Kind>('pulse')
  const [mode, setMode] = useState<'timed' | 'tap'>('timed')
  const [secs, setSecs] = useState(kind === 'pulse' ? 15 : 30)
  const [count, setCount] = useState(0)
  const [start, setStart] = useState<number | null>(null)
  const [now, setNow] = useState(0)
  const [taps, setTaps] = useState<number[]>([])
  const raf = useRef(0)

  const elapsed = start ? Math.min(secs, (now - start) / 1000) : 0
  const finished = start !== null && elapsed >= secs
  useEffect(() => {
    if (start === null || finished) return
    const loop = () => {
      setNow(performance.now())
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf.current)
  }, [start, finished])
  useEffect(() => {
    if (finished && 'vibrate' in navigator) navigator.vibrate?.(200)
  }, [finished])

  const reset = () => {
    setCount(0)
    setStart(null)
    setTaps([])
  }
  const tap = () => {
    const tnow = performance.now()
    if (mode === 'timed') {
      if (finished) return
      if (start === null) {
        setStart(tnow)
        setNow(tnow)
        setCount(1)
      } else setCount((c) => c + 1)
    } else {
      setTaps((xs) => [...xs.filter((x) => tnow - x < 15000), tnow].slice(-12))
    }
  }

  const rateTimed = finished ? Math.round((count * 60) / secs) : null
  const intervals = taps.slice(1).map((x, i) => x - taps[i])
  const rateTap = intervals.length >= 3 ? Math.round(60000 / (intervals.reduce((a, b) => a + b, 0) / intervals.length)) : null
  const rate = mode === 'timed' ? rateTimed : rateTap
  const adult = kind === 'pulse' ? [60, 100] : [12, 20]
  const label = kind === 'pulse' ? t('×/menit (nadi)', 'beats/min') : t('×/menit (napas)', 'breaths/min')

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Hitung', 'Count')} value={kind} onChange={(k) => { setKind(k); setSecs(k === 'pulse' ? 15 : 30); reset() }} options={[{ value: 'pulse', label: t('Nadi', 'Pulse') }, { value: 'resp', label: t('Napas', 'Breathing') }]} />
        <Segmented label={t('Cara', 'Method')} value={mode} onChange={(m) => { setMode(m); reset() }} options={[{ value: 'timed', label: t('Hitung dalam waktu', 'Timed count') }, { value: 'tap', label: t('Ketuk irama', 'Tap the rhythm') }]} />
        {mode === 'timed' && <Segmented label={t('Lama', 'Duration')} value={secs} onChange={(s) => { setSecs(s); reset() }} options={[15, 30, 60].map((s) => ({ value: s, label: `${s} ${t('dtk', 's')}` }))} />}
      </div>

      <button
        type="button"
        onPointerDown={tap}
        className={`flex h-64 w-full select-none flex-col items-center justify-center rounded-3xl border-2 text-center transition active:scale-[0.99] ${finished ? 'border-brand-2' : 'border-dashed hover:bg-muted/40'}`}
        style={{ touchAction: 'manipulation' }}
      >
        {rate !== null ? (
          <>
            <span className="text-6xl font-bold tabular-nums">{rate}</span>
            <span className="text-sm text-muted-foreground">{label}</span>
          </>
        ) : mode === 'timed' ? (
          <>
            <span className="text-6xl font-bold tabular-nums">{count}</span>
            <span className="text-sm text-muted-foreground">{start === null ? t('Ketuk di sini pada denyut/napas pertama untuk mulai', 'Tap here on the first beat/breath to start') : `${Math.ceil(secs - elapsed)} ${t('detik lagi', 's left')}`}</span>
          </>
        ) : (
          <>
            <span className="text-6xl font-bold tabular-nums">{taps.length}</span>
            <span className="text-sm text-muted-foreground">{t('Ketuk mengikuti denyut, minimal 4 ketukan', 'Tap along with each beat, at least 4 taps')}</span>
          </>
        )}
        {start !== null && !finished && <span className="mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-muted"><span className="block h-full bg-brand-fill" style={{ width: `${(elapsed / secs) * 100}%` }} /></span>}
      </button>
      <div className="flex items-center gap-3">
        <button type="button" onClick={reset} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm hover:bg-muted"><RotateCcw className="size-4" /> {t('Ulang', 'Reset')}</button>
        {rate !== null && (
          <span className={`text-sm font-medium ${rate < adult[0] || rate > adult[1] ? 'text-amber-500' : 'text-brand-2'}`}>
            {rate < adult[0] ? t('Di bawah rentang dewasa', 'Below the adult range') : rate > adult[1] ? t('Di atas rentang dewasa', 'Above the adult range') : t('Dalam rentang normal dewasa', 'Within the normal adult range')} ({adult[0]}–{adult[1]})
          </span>
        )}
      </div>
      <table className="w-full text-sm">
        <thead className="text-xs text-muted-foreground"><tr><th className="py-1 text-left font-medium">{t('Usia', 'Age')}</th><th className="text-right font-medium">{t('Nadi', 'Pulse')}</th><th className="text-right font-medium">{t('Napas', 'Breathing')}</th></tr></thead>
        <tbody>{RANGES.map((r, i) => <tr key={i} className="border-t"><td className="py-1">{t(...r.age)}</td><td className="text-right tabular-nums">{r.pulse}</td><td className="text-right tabular-nums">{r.resp}</td></tr>)}</tbody>
      </table>
      <Note>{t('Rentang kira-kira saat istirahat, dari literatur keperawatan dan pediatri; acuan klinis bisa sedikit berbeda. Hitung nadi tidak teratur dan napas bayi selama 60 detik penuh.', 'Approximate resting ranges from nursing and paediatric references; clinical charts differ slightly. Count irregular pulses and infant breathing for a full 60 seconds.')}</Note>
    </div>
  )
}
