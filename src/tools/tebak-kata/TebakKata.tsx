import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Play, SkipForward } from 'lucide-react'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { Segmented } from '@/components/tool/Segmented'
import { useT, useLang } from '@/lib/i18n'
import { randomInt } from '../undian/draw'
import { CATEGORIES } from './words'

const KEY = 'toowl:tebak-kata:v1'

/** Shuffled copy (Fisher–Yates with the unbiased random). */
function shuffle<T>(a: T[]): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

/** Up-component of the screen's normal from beta/gamma: +1 screen to the ceiling, −1 screen to the floor. */
export const faceUp = (beta: number, gamma: number) => Math.cos((beta * Math.PI) / 180) * Math.cos((gamma * Math.PI) / 180)

type Phase = 'setup' | 'play' | 'recap'
type Mark = { word: string; ok: boolean }

export default function TebakKata() {
  const t = useT()
  const lang = useLang()
  const stage = useStage()
  const [cat, setCat] = useState('makanan')
  const [secs, setSecs] = useState(60)
  const [own, setOwn] = useState(() => {
    try {
      return localStorage.getItem(KEY) ?? ''
    } catch {
      return ''
    }
  })
  const [phase, setPhase] = useState<Phase>('setup')
  const [left, setLeft] = useState(0)
  const [word, setWord] = useState('')
  const [marks, setMarks] = useState<Mark[]>([])
  const [rounds, setRounds] = useState<number[]>([])
  const [tilt, setTilt] = useState<'unknown' | 'on' | 'off'>('unknown')
  const queue = useRef<string[]>([])
  const armed = useRef(true)
  const cur = useRef('')
  const audio = useRef<AudioContext | null>(null)
  const lock = useRef<{ release: () => Promise<void> } | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, own)
    } catch {
      // Not remembered.
    }
  }, [own])

  const beep = useCallback((f: number) => {
    try {
      audio.current ??= new AudioContext()
      const ctx = audio.current
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = f
      g.gain.value = 0.15
      o.connect(g).connect(ctx.destination)
      o.start()
      o.stop(ctx.currentTime + 0.15)
    } catch {
      // No audio: silent play.
    }
    navigator.vibrate?.(f > 600 ? 80 : [40, 40, 40])
  }, [])

  const nextWord = useCallback(() => {
    if (!queue.current.length) {
      const own2 = own.split('\n').map((s) => s.trim()).filter(Boolean)
      const base = own2.length >= 5 ? own2 : [...(CATEGORIES.find((c) => c.id === cat)?.words ?? CATEGORIES[0].words).map((w) => (lang === 'en' ? w[1] : w[0])), ...own2]
      queue.current = shuffle(base)
    }
    cur.current = queue.current.pop()!
    setWord(cur.current)
  }, [cat, own, lang])

  const answer = useCallback(
    (ok: boolean) => {
      setMarks((m) => [...m, { word: cur.current, ok }])
      beep(ok ? 880 : 330)
      nextWord()
    },
    [beep, nextWord],
  )

  async function start() {
    // iOS asks for the sensor from a tap.
    let ok = typeof DeviceOrientationEvent !== 'undefined'
    const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }
    if (ok && D.requestPermission) ok = (await D.requestPermission().catch(() => 'denied')) === 'granted'
    setTilt(ok ? 'on' : 'off')
    queue.current = []
    armed.current = false
    setMarks([])
    setLeft(secs)
    nextWord()
    setPhase('play')
    void stage.enter()
    try {
      lock.current = await (navigator as unknown as { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request('screen') ?? null
    } catch {
      lock.current = null
    }
  }

  useEffect(() => {
    if (phase !== 'play') return
    const id = window.setInterval(() => setLeft((s) => s - 1), 1000)
    return () => window.clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (phase === 'play' && left <= 0) {
      beep(520)
      setRounds((r) => [...r, marks.filter((m) => m.ok).length])
      setPhase('recap')
      void lock.current?.release()
      stage.exit()
    }
  }, [left, phase, beep, marks, stage])

  useEffect(() => {
    if (phase !== 'play' || tilt !== 'on') return
    const on = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return
      const n = faceUp(e.beta, e.gamma)
      if (Math.abs(n) < 0.3) armed.current = true
      else if (armed.current && n < -0.7) {
        armed.current = false
        answer(true)
      } else if (armed.current && n > 0.7) {
        armed.current = false
        answer(false)
      }
    }
    window.addEventListener('deviceorientation', on)
    return () => window.removeEventListener('deviceorientation', on)
  }, [phase, tilt, answer])

  const score = marks.filter((m) => m.ok).length

  return (
    <div className="space-y-6">
      {phase !== 'play' && (
        <>
          <Segmented
            label={t('Kategori', 'Category')}
            value={cat}
            onChange={setCat}
            options={CATEGORIES.map((c) => ({ value: c.id, label: t(c.label[0], c.label[1]) }))}
          />
          <Segmented label={t('Waktu', 'Time')} value={secs} onChange={setSecs} options={[60, 90].map((n) => ({ value: n, label: `${n} ${t('detik', 'sec')}` }))} />
          <label className="block max-w-xl space-y-1 text-xs font-medium text-muted-foreground">
            {t('Daftar kata sendiri (satu per baris, minimal 5; kosongkan untuk pakai kategori)', 'Your own words (one per line, at least 5; leave empty to use the category)')}
            <textarea
              value={own}
              onChange={(e) => setOwn(e.target.value)}
              rows={4}
              className="w-full rounded-xl border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <button type="button" onClick={() => void start()} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">
            <Play className="size-4" /> {phase === 'recap' ? t('Ronde berikutnya', 'Next round') : t('Mulai', 'Start')}
          </button>
          <p className="text-xs text-muted-foreground">
            {t(
              'Taruh HP di dahi dengan layar menghadap temanmu. Miringkan ke bawah = benar, ke atas = lewati. Di iPhone diminta izin sensor gerak; tanpa sensor, pakai tombol di layar.',
              'Hold the phone on your forehead, screen facing your friends. Tilt down = correct, up = skip. iPhone asks for motion access; without a sensor, use the on-screen buttons.',
            )}
          </p>
        </>
      )}

      <Stage stage={stage} title={t('Tebak Kata', 'Word guess')} className={phase === 'play' ? 'space-y-4' : 'hidden'}>
        {phase === 'play' && (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
            <p className="text-sm text-muted-foreground">
              {left}s · {t('benar', 'correct')} {score}
            </p>
            <p className="text-5xl font-bold sm:text-7xl" aria-live="polite">{word}</p>
            <div className="flex gap-3">
              <button type="button" onClick={() => answer(false)} className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm hover:bg-muted">
                <SkipForward className="size-4" /> {t('Lewati', 'Skip')}
              </button>
              <button type="button" onClick={() => answer(true)} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">
                <Check className="size-4" /> {t('Benar', 'Correct')}
              </button>
            </div>
          </div>
        )}
      </Stage>
      {phase === 'play' && !stage.full && <StageButton onClick={() => void stage.enter()} />}

      {phase === 'recap' && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{t(`Ronde selesai: ${score} benar`, `Round over: ${score} correct`)}</h2>
          <ul className="grid gap-1 text-sm sm:grid-cols-2">
            {marks.map((m, i) => (
              <li key={i} className={m.ok ? 'font-medium' : 'text-muted-foreground line-through'}>
                {m.ok ? '✓' : '–'} {m.word}
              </li>
            ))}
          </ul>
          {rounds.length > 1 && <p className="text-sm text-muted-foreground">{t('Skor per ronde', 'Score per round')}: {rounds.join(' · ')}</p>}
        </section>
      )}
    </div>
  )
}
