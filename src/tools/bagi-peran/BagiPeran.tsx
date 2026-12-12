import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, Minus, Moon, Pause, Play, Plus, Shuffle, Sun, Volume2 } from 'lucide-react'
import { useT, useLang } from '@/lib/i18n'
import { deal, defaultRoles, NIGHT, ROLES } from './roles'

export default function BagiPeran() {
  const t = useT()
  const lang = useLang()
  const [n, setN] = useState(8)
  const [counts, setCounts] = useState<Record<string, number>>(() => count(defaultRoles(8)))
  const [dealt, setDealt] = useState<string[] | null>(null)
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [speak, setSpeak] = useState(false)
  const [secs, setSecs] = useState(180)
  const [running, setRunning] = useState(false)
  const timer = useRef(0)

  const total = Object.values(counts).reduce((a, b) => a + b, 0)

  function setPlayers(v: number) {
    const p = Math.min(30, Math.max(3, v))
    setN(p)
    setCounts(count(defaultRoles(p)))
  }
  const bump = (id: string, d: number) => setCounts((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + d) }))

  function start() {
    const list = Object.entries(counts).flatMap(([id, k]) => Array<string>(k).fill(id))
    setDealt(deal(list))
    setI(0)
    setOpen(false)
    setStep(0)
  }

  const say = (text: string) => {
    if (!speak || !('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang === 'en' ? 'en-US' : 'id-ID'
    speechSynthesis.speak(u)
  }
  const night = (k: number) => lang === 'en' ? NIGHT[k][1] : NIGHT[k][0]

  useEffect(() => {
    if (!running) return
    timer.current = window.setInterval(() => setSecs((s) => (s <= 1 ? (setRunning(false), 0) : s - 1)), 1000)
    return () => window.clearInterval(timer.current)
  }, [running])

  const role = (id: string) => ROLES.find((r) => r.id === id)!
  const roleName = (id: string) => (lang === 'en' ? role(id).name[1] : role(id).name[0])
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  if (dealt) {
    const done = i >= dealt.length
    return (
      <div className="space-y-6">
        {!done ? (
          <div className="rounded-xl border bg-muted/40 p-6 text-center">
            <p className="text-sm text-muted-foreground">{t(`Pemain ${i + 1} dari ${dealt.length}`, `Player ${i + 1} of ${dealt.length}`)}</p>
            {open ? (
              <>
                <p className="mt-3 text-4xl font-bold">{roleName(dealt[i])}</p>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{lang === 'en' ? role(dealt[i]).help[1] : role(dealt[i]).help[0]}</p>
                <button type="button" onClick={() => { setOpen(false); setI(i + 1) }} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">
                  <EyeOff className="size-4" /> {t('Tutup & oper ke pemain berikutnya', 'Hide & pass to the next player')}
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setOpen(true)} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">
                <Eye className="size-4" /> {t('Lihat peranku (yang lain jangan mengintip)', 'See my role (others, don’t peek)')}
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="rounded-xl border bg-muted/40 p-6 text-center" aria-live="polite">
              <p className="inline-flex items-center gap-2 text-sm text-muted-foreground"><Moon className="size-4" /> {t('Panduan narator', 'Narrator guide')} ({step + 1}/{NIGHT.length})</p>
              <p className="mx-auto mt-3 max-w-md text-xl font-semibold">{night(step)}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" disabled={step === 0} onClick={() => { setStep(step - 1); say(night(step - 1)) }} className="rounded-xl border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50">{t('Sebelumnya', 'Back')}</button>
                <button type="button" onClick={() => { const k = (step + 1) % NIGHT.length; setStep(k); say(night(k)) }} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">{step === NIGHT.length - 1 ? t('Malam berikutnya', 'Next night') : t('Lanjut', 'Next')}</button>
                <button type="button" onClick={() => say(night(step))} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm hover:bg-muted"><Volume2 className="size-4" /> {t('Bacakan', 'Read aloud')}</button>
              </div>
              <label className="mt-3 inline-flex items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" checked={speak} onChange={(e) => setSpeak(e.target.checked)} /> {t('Bacakan otomatis (suara perangkat)', 'Read automatically (device voice)')}
              </label>
            </div>
            <div className="rounded-xl border p-5 text-center">
              <p className="inline-flex items-center gap-2 text-sm text-muted-foreground"><Sun className="size-4" /> {t('Timer diskusi siang', 'Day discussion timer')}</p>
              <p className="mt-2 text-4xl font-semibold tabular-nums">{fmt(secs)}</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={() => setRunning(!running)} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm hover:bg-muted">
                  {running ? <Pause className="size-4" /> : <Play className="size-4" />} {running ? t('Jeda', 'Pause') : t('Mulai', 'Start')}
                </button>
                {[120, 180, 300].map((s) => <button key={s} type="button" onClick={() => { setRunning(false); setSecs(s) }} className="rounded-xl border px-3 py-2 text-sm hover:bg-muted">{fmt(s)}</button>)}
              </div>
            </div>
            <details className="text-sm"><summary className="cursor-pointer text-muted-foreground">{t('Daftar peran (hanya untuk narator)', 'Role list (narrator only)')}</summary>
              <p className="mt-2">{dealt.map((r, k) => `${k + 1}. ${roleName(r)}`).join(' · ')}</p>
            </details>
          </>
        )}
        <button type="button" onClick={() => setDealt(null)} className="text-sm text-muted-foreground underline">{t('Permainan baru', 'New game')}</button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium">{t('Jumlah pemain', 'Players')}</span>
        <button type="button" aria-label="−" onClick={() => setPlayers(n - 1)} className="rounded-lg border p-2"><Minus className="size-4" /></button>
        <span className="w-8 text-center text-lg font-semibold">{n}</span>
        <button type="button" aria-label="+" onClick={() => setPlayers(n + 1)} className="rounded-lg border p-2"><Plus className="size-4" /></button>
      </div>
      <ul className="max-w-md divide-y rounded-xl border">
        {ROLES.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-3 px-3 py-2">
            <span className="text-sm"><span className="font-medium">{lang === 'en' ? r.name[1] : r.name[0]}</span> <span className="text-xs text-muted-foreground">{lang === 'en' ? r.help[1] : r.help[0]}</span></span>
            <span className="flex shrink-0 items-center gap-2">
              <button type="button" aria-label="−" onClick={() => bump(r.id, -1)} className="rounded-lg border p-1.5"><Minus className="size-3.5" /></button>
              <span className="w-5 text-center text-sm tabular-nums">{counts[r.id] ?? 0}</span>
              <button type="button" aria-label="+" onClick={() => bump(r.id, 1)} className="rounded-lg border p-1.5"><Plus className="size-3.5" /></button>
            </span>
          </li>
        ))}
      </ul>
      <p className={`text-sm ${total === n ? 'text-muted-foreground' : 'text-destructive'}`}>
        {t(`Peran terpilih ${total} dari ${n} pemain`, `${total} roles for ${n} players`)}
      </p>
      <button type="button" disabled={total !== n || !(counts.wolf > 0)} onClick={start} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50">
        <Shuffle className="size-4" /> {t('Bagikan peran', 'Deal roles')}
      </button>
    </div>
  )
}

function count(list: string[]) {
  const c: Record<string, number> = {}
  for (const r of list) c[r] = (c[r] ?? 0) + 1
  return c
}
