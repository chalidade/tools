import { useEffect, useState } from 'react'
import { Maximize, Minus, Plus, RotateCcw, Trash2, Undo2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { useWakeLock } from '@/lib/alarm'
import { locale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'

interface Counter {
  id: string
  name: string
  value: number
  step: number
  /** 0 = no limit */
  limit: number
  color: number
}
interface Entry {
  at: number
  id: string
  delta: number
  value: number
}

const KEY = 'penghitung:v1'
const COLORS = ['bg-brand-fill text-brand-ink', 'bg-sky-500 text-white', 'bg-rose-500 text-white', 'bg-amber-400 text-black', 'bg-emerald-500 text-white', 'bg-violet-500 text-white']
const newCounter = (n: number, name: string): Counter => ({ id: Math.random().toString(36).slice(2, 9), name, value: 0, step: 1, limit: 0, color: n % COLORS.length })

function load(name: string): { counters: Counter[]; log: Entry[] } {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (Array.isArray(s?.counters) && s.counters.length) return { counters: s.counters, log: Array.isArray(s.log) ? s.log : [] }
  } catch {
    /* fresh */
  }
  return { counters: [newCounter(0, name)], log: [] }
}

/** Several named counters (people, stock, score), the Tasbih engine's sibling. */
export default function Penghitung() {
  const t = useT()
  const [init] = useState(() => load(t('Hitungan 1', 'Count 1')))
  const [counters, setCounters] = useState<Counter[]>(init.counters)
  const [log, setLog] = useState<Entry[]>(init.log)
  const [big, setBig] = useState<string | null>(null)
  const [vibrate, setVibrate] = useState(true)
  const [edit, setEdit] = useState<string | null>(null)
  useWakeLock(!!big)
  useEffect(() => localStorage.setItem(KEY, JSON.stringify({ counters, log: log.slice(-300) })), [counters, log])

  function bump(id: string, dir: 1 | -1) {
    const c = counters.find((x) => x.id === id)
    if (!c) return
    let value = c.value + dir * c.step
    if (c.limit && value > c.limit) value = c.limit
    if (value === c.value) return
    if (vibrate) navigator.vibrate?.(c.limit && value === c.limit ? [80, 60, 80] : 15)
    setCounters((all) => all.map((x) => (x.id === id ? { ...x, value } : x)))
    setLog((l) => [...l, { at: Date.now(), id, delta: value - c.value, value }])
  }
  function undo() {
    const last = log[log.length - 1]
    if (!last) return
    setCounters((all) => all.map((x) => (x.id === last.id ? { ...x, value: last.value - last.delta } : x)))
    setLog((l) => l.slice(0, -1))
  }
  const patch = (id: string, p: Partial<Counter>) => setCounters((all) => all.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const total = counters.reduce((a, c) => a + c.value, 0)
  const summary = counters.map((c) => `${c.name}: ${c.value}${c.limit ? `/${c.limit}` : ''}`).join('\n') + (counters.length > 1 ? `\n${t('Total', 'Total')}: ${total}` : '')
  const bigC = counters.find((c) => c.id === big)
  const nameOf = (id: string) => counters.find((c) => c.id === id)?.name ?? '—'

  useEffect(() => {
    if (!big) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') {
        e.preventDefault()
        bump(big, 1)
      }
      if (e.key === 'ArrowDown' || e.key === 'Backspace') bump(big, -1)
      if (e.key === 'Escape') setBig(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="space-y-4">
      {bigC && (
        <div className="fixed inset-0 z-[110] flex flex-col bg-background">
          <div className="flex items-center justify-between p-3">
            <p className="font-medium">{bigC.name}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="icon" aria-label={t('Kurangi', 'Decrease')} onClick={() => bump(bigC.id, -1)}>
                <Minus />
              </Button>
              <Button variant="outline" size="icon" aria-label={t('Tutup', 'Close')} onClick={() => setBig(null)}>
                <X />
              </Button>
            </div>
          </div>
          <button className={cn('m-3 mt-0 flex flex-1 flex-col items-center justify-center rounded-3xl select-none', COLORS[bigC.color])} onClick={() => bump(bigC.id, 1)}>
            <span className="font-mono text-[min(35vw,40vh)] leading-none font-bold tabular-nums">{bigC.value}</span>
            {bigC.limit > 0 && <span className="font-mono text-2xl opacity-70">/ {bigC.limit}</span>}
            <span className="mt-4 text-sm opacity-70">{t('Ketuk di mana saja untuk +', 'Tap anywhere for +')}{bigC.step}</span>
          </button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {counters.map((c) => (
          <div key={c.id} className="overflow-hidden rounded-2xl border bg-card">
            <div className="flex items-center gap-2 p-3">
              <input className="min-w-0 flex-1 bg-transparent font-medium outline-none" value={c.name} onChange={(e) => patch(c.id, { name: e.target.value })} aria-label={t('Nama hitungan', 'Counter name')} />
              <Button size="icon" variant="ghost" aria-label={t('Layar penuh', 'Full screen')} onClick={() => setBig(c.id)}>
                <Maximize />
              </Button>
              <Button size="icon" variant="ghost" aria-label={t('Pengaturan', 'Settings')} onClick={() => setEdit(edit === c.id ? null : c.id)}>
                ⋯
              </Button>
            </div>
            <button className={cn('flex h-36 w-full flex-col items-center justify-center select-none', COLORS[c.color])} onClick={() => bump(c.id, 1)}>
              <span className="font-mono text-6xl font-bold tabular-nums">{c.value}</span>
              {c.limit > 0 && (
                <span className="font-mono text-sm opacity-75">
                  / {c.limit} {c.value >= c.limit && '✓'}
                </span>
              )}
            </button>
            <div className="flex items-center justify-between gap-2 p-2">
              <Button variant="outline" size="icon" aria-label={t('Kurangi', 'Decrease')} onClick={() => bump(c.id, -1)}>
                <Minus />
              </Button>
              <span className="text-xs text-muted-foreground">
                {t('langkah', 'step')} {c.step}
              </span>
              <Button variant="outline" size="icon" aria-label={t('Tambah', 'Increase')} onClick={() => bump(c.id, 1)}>
                <Plus />
              </Button>
            </div>
            {edit === c.id && (
              <div className="space-y-2 border-t p-3 text-sm">
                <div className="grid grid-cols-3 gap-2">
                  <label className="space-y-1 text-xs text-muted-foreground">
                    {t('Langkah', 'Step')}
                    <input type="number" min={1} className="w-full rounded-lg border bg-background px-2 py-1.5 text-foreground" value={c.step} onChange={(e) => patch(c.id, { step: Math.max(1, Math.round(+e.target.value || 1)) })} />
                  </label>
                  <label className="space-y-1 text-xs text-muted-foreground">
                    {t('Batas (0 = tidak)', 'Limit (0 = none)')}
                    <input type="number" min={0} className="w-full rounded-lg border bg-background px-2 py-1.5 text-foreground" value={c.limit} onChange={(e) => patch(c.id, { limit: Math.max(0, Math.round(+e.target.value || 0)) })} />
                  </label>
                  <label className="space-y-1 text-xs text-muted-foreground">
                    {t('Nilai', 'Value')}
                    <input type="number" className="w-full rounded-lg border bg-background px-2 py-1.5 text-foreground" value={c.value} onChange={(e) => patch(c.id, { value: Math.round(+e.target.value || 0) })} />
                  </label>
                </div>
                <div className="flex gap-1">
                  {COLORS.map((cl, i) => (
                    <button key={i} aria-label={`${t('Warna', 'Colour')} ${i + 1}`} onClick={() => patch(c.id, { color: i })} className={cn('size-6 rounded-full border-2', cl, c.color === i ? 'border-foreground' : 'border-transparent')} />
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => patch(c.id, { value: 0 })}>
                    <RotateCcw /> {t('Nol-kan', 'Reset')}
                  </Button>
                  {counters.length > 1 && (
                    <Button size="sm" variant="ghost" onClick={() => setCounters((all) => all.filter((x) => x.id !== c.id))}>
                      <Trash2 /> {t('Hapus', 'Delete')}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={() => setCounters((all) => [...all, newCounter(all.length, `${t('Hitungan', 'Count')} ${all.length + 1}`)])} disabled={counters.length >= 12}>
          <Plus /> {t('Tambah hitungan', 'Add counter')}
        </Button>
        <Button variant="outline" onClick={undo} disabled={!log.length}>
          <Undo2 /> {t('Batalkan', 'Undo')}
        </Button>
        <Button variant="ghost" onClick={() => window.confirm(t('Nol-kan semua hitungan?', 'Reset every counter?')) && setCounters((all) => all.map((c) => ({ ...c, value: 0 })))}>
          <RotateCcw /> {t('Nol-kan semua', 'Reset all')}
        </Button>
        <CopyButton text={summary} variant="outline" label={t('Salin hasil', 'Copy totals')} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={vibrate} onChange={(e) => setVibrate(e.target.checked)} /> {t('Getar', 'Vibrate')}
        </label>
        {counters.length > 1 && (
          <span className="ml-auto font-mono text-sm">
            {t('Total', 'Total')} {total}
          </span>
        )}
      </div>

      {log.length > 0 && (
        <details className="rounded-xl border p-3 text-sm">
          <summary className="cursor-pointer text-muted-foreground">{t('Riwayat', 'History')} ({log.length})</summary>
          <ol className="mt-2 max-h-60 space-y-0.5 overflow-auto font-mono text-xs">
            {[...log].reverse().slice(0, 100).map((e, i) => (
              <li key={i} className="flex gap-3">
                <span className="text-muted-foreground">{new Date(e.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                <span className="flex-1 truncate">{nameOf(e.id)}</span>
                <span className={e.delta > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'}>{e.delta > 0 ? `+${e.delta}` : e.delta}</span>
                <span>{e.value}</span>
              </li>
            ))}
          </ol>
          <Button size="sm" variant="ghost" className="mt-2" onClick={() => setLog([])}>
            {t('Hapus riwayat', 'Clear history')}
          </Button>
        </details>
      )}
    </div>
  )
}
