import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Pause, Play, Smartphone } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { MixRecorder } from '@/components/tool/MixRecorder'
import { CipherNote } from '@/components/tool/CipherNote'
import { useLang, useT } from '@/lib/i18n'
import { noteName } from '@/lib/music'
import { cipherMidi, midiCipher, parseKey, parseNotAngka, tuneEvents } from '@/lib/not-angka'
import { AngklungSynth } from './sound'
import { CIPHER_SONGS } from './songs'

type Mode = 'play' | 'class' | 'conductor'
type Set = 'diatonic' | 'chromatic'

/** Colour per scale degree, the same on every phone in a class. */
const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#6366f1', '#a855f7']
const KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B♭']

/** Notes of the set from "5," (G below do) up to "3''", as MIDI in the key. */
function notesOf(set: Set, key: number) {
  const lo = 55 + key
  const hi = 76 + key
  const out: number[] = []
  for (let m = lo; m <= hi; m++) {
    const c = midiCipher(m, key)
    if (set === 'chromatic' || c.accidental === 0) out.push(m)
  }
  return out
}

function Label({ midi, tonic, className }: { midi: number; tonic: number; className?: string }) {
  const c = midiCipher(midi, tonic)
  return <CipherNote degree={c.degree} octave={c.octave} accidental={c.accidental} className={className} />
}

export default function Angklung() {
  const t = useT()
  const lang = useLang()
  const stage = useStage({ landscape: false })
  const [mode, setMode] = useState<Mode>('play')
  const [set, setSet] = useState<Set>('diatonic')
  const [key, setKey] = useState(0)
  const [mine, setMine] = useState(60)
  const [shake, setShake] = useState(false)
  const [text, setText] = useState(CIPHER_SONGS[0]?.text ?? '')
  const [bpm, setBpm] = useState(CIPHER_SONGS[0]?.bpm ?? 100)
  const [withSound, setWithSound] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [at, setAt] = useState(-1)
  const synthRef = useRef<AngklungSynth | null>(null)
  const timers = useRef<number[]>([])
  const pointers = useRef(new Map<number, number>())
  const [held, setHeld] = useState<number[]>([])

  const synth = useCallback(() => (synthRef.current ??= new AngklungSynth()), [])
  useEffect(() => () => synthRef.current?.close(), [])

  const notes = useMemo(() => notesOf(set, key), [set, key])
  const tonic = key

  const on = useCallback(
    (m: number) => {
      const s = synth()
      s.resume()
      s.start(m)
      setHeld((h) => (h.includes(m) ? h : [...h, m]))
    },
    [synth],
  )
  const off = useCallback((m: number) => {
    synthRef.current?.stop(m)
    setHeld((h) => h.filter((x) => x !== m))
  }, [])

  const onDown = (e: ReactPointerEvent, m: number) => {
    e.preventDefault()
    ;(e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId)
    pointers.current.set(e.pointerId, m)
    on(m)
  }
  const onUp = (e: ReactPointerEvent) => {
    const m = pointers.current.get(e.pointerId)
    pointers.current.delete(e.pointerId)
    if (m !== undefined && ![...pointers.current.values()].includes(m)) off(m)
  }

  // Keyboard: A S D F G H J K L ; for the diatonic notes from do upwards.
  useEffect(() => {
    const row = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon']
    const start = notes.findIndex((m) => m >= 60 + key)
    const byKey = (code: string) => {
      const i = row.indexOf(code)
      return i >= 0 ? notes.filter((m) => midiCipher(m, key).accidental === 0)[Math.max(0, start) + i - (set === 'chromatic' ? 0 : 0)] : undefined
    }
    const down = (e: KeyboardEvent) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.composedPath()[0] as HTMLElement).tagName ?? '')) return
      if (e.repeat || e.ctrlKey || e.metaKey) return
      const m = mode === 'class' && e.code === 'Space' ? mine : byKey(e.code)
      if (m === undefined) return
      e.preventDefault()
      on(m)
    }
    const up = (e: KeyboardEvent) => {
      const m = mode === 'class' && e.code === 'Space' ? mine : byKey(e.code)
      if (m !== undefined) off(m)
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [notes, key, set, mode, mine, on, off])

  // Class mode: shake the phone itself to play its note.
  useEffect(() => {
    if (!shake || mode !== 'class') return
    let stopAt = 0
    let timer = 0
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.acceleration ?? e.accelerationIncludingGravity
      if (!a) return
      const g = e.acceleration ? 0 : 9.8
      const mag = Math.abs(Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0) - g)
      if (mag > 6) {
        on(mine)
        stopAt = performance.now() + 220
        clearTimeout(timer)
        timer = window.setTimeout(() => performance.now() >= stopAt && off(mine), 240)
      }
    }
    window.addEventListener('devicemotion', onMotion)
    return () => {
      window.removeEventListener('devicemotion', onMotion)
      clearTimeout(timer)
      off(mine)
    }
  }, [shake, mode, mine, on, off])

  async function enableShake() {
    const DM = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> }
    if (typeof DM.requestPermission === 'function') {
      try {
        if ((await DM.requestPermission()) !== 'granted') return
      } catch {
        return
      }
    }
    synth().resume()
    setShake(true)
  }

  /* ---- Conductor: walk a not-angka tune, showing which number plays ---- */
  const tune = useMemo(() => parseNotAngka(text, key), [text, key])
  const events = useMemo(() => tuneEvents(tune, bpm), [tune, bpm])

  function stopSong() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    synthRef.current?.stopAll()
    setPlaying(false)
    setAt(-1)
  }
  function playSong() {
    stopSong()
    const s = synth()
    s.resume()
    const lead = 1.2
    events.forEach((e, i) => {
      timers.current.push(window.setTimeout(() => setAt(i), (lead + e.t) * 1000))
      if (withSound && e.midi !== null) {
        const m = e.midi
        timers.current.push(window.setTimeout(() => s.start(m), (lead + e.t) * 1000))
        timers.current.push(window.setTimeout(() => s.stop(m), (lead + e.t + e.d * 0.9) * 1000))
      }
    })
    const last = events[events.length - 1]
    if (last) timers.current.push(window.setTimeout(stopSong, (lead + last.t + last.d + 0.4) * 1000))
    setAt(-1)
    setPlaying(true)
  }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const cur = at >= 0 ? tune.notes[at] : null
  const nextNote = tune.notes.slice(at + 1).find((n) => n.degree !== 0) ?? null

  const big = (midi: number | null, label: string) => {
    if (midi === null) return <div className="flex h-full items-center justify-center text-6xl text-muted-foreground">0</div>
    const c = midiCipher(midi, key)
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-3xl text-white" style={{ background: COLORS[c.degree - 1] }}>
        <CipherNote degree={c.degree} octave={c.octave} accidental={c.accidental} className="text-[min(40vw,12rem)] font-black" />
        <span className="text-sm opacity-80">{label}</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented
          label={t('Mode', 'Mode')}
          value={mode}
          onChange={(m) => {
            stopSong()
            setMode(m)
          }}
          options={[
            { value: 'play', label: t('Main sendiri', 'Play') },
            { value: 'class', label: t('Kelas: 1 HP 1 nada', 'Class: one note per phone') },
            { value: 'conductor', label: t('Layar dirigen', 'Conductor screen') },
          ]}
        />
        <Segmented
          label={t('Set angklung', 'Angklung set')}
          value={set}
          onChange={setSet}
          options={[
            { value: 'diatonic', label: t('Diatonis', 'Diatonic') },
            { value: 'chromatic', label: t('Kromatis', 'Chromatic') },
          ]}
        />
        <label className="space-y-1">
          <span className="block text-xs font-medium text-muted-foreground">do =</span>
          <select value={key} onChange={(e) => setKey(Number(e.target.value))} className="h-9 rounded-xl border bg-background px-2 text-sm">
            {KEYS.map((k) => (
              <option key={k} value={parseKey(k.replace('♭', 'b'))!}>
                {k}
              </option>
            ))}
          </select>
        </label>
      </div>

      <Stage stage={stage} title="Angklung" className="rounded-3xl border bg-card p-3 shadow-xs sm:p-5">
        {mode === 'play' && (
          <div className={cn('grid touch-none grid-cols-5 gap-2 select-none sm:grid-cols-8', stage.full && 'min-h-0 flex-1 auto-rows-fr')}>
            {notes.map((m) => {
              const c = midiCipher(m, tonic)
              return (
                <button
                  key={m}
                  type="button"
                  onPointerDown={(e) => onDown(e, m)}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                  onPointerLeave={onUp}
                  onContextMenu={(e) => e.preventDefault()}
                  className={cn(
                    'flex flex-col items-center justify-center rounded-2xl border-2 text-white shadow-sm transition-transform',
                    stage.full ? 'min-h-0' : 'h-24',
                    held.includes(m) && 'wiggle brightness-110',
                    c.accidental !== 0 && 'opacity-80',
                  )}
                  style={{ background: c.accidental ? '#3f3f46' : COLORS[c.degree - 1], borderColor: 'rgba(0,0,0,.15)' }}
                >
                  <Label midi={m} tonic={tonic} className="text-2xl font-bold" />
                  <span className="mt-1 text-[10px] opacity-80">{noteName(m, true)}</span>
                </button>
              )
            })}
          </div>
        )}

        {mode === 'class' && (
          <div className={cn('flex flex-col gap-3', stage.full && 'min-h-0 flex-1')}>
            <button
              type="button"
              onPointerDown={(e) => onDown(e, mine)}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onPointerLeave={onUp}
              onContextMenu={(e) => e.preventDefault()}
              className={cn('touch-none rounded-3xl select-none', stage.full ? 'min-h-0 flex-1' : 'h-80', held.includes(mine) && 'wiggle')}
            >
              {big(mine, t('Tahan atau goyangkan HP', 'Hold or shake the phone'))}
            </button>
            {!stage.full && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">{t('Nada HP ini:', "This phone's note:")}</span>
                {notes.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMine(m)}
                    className={cn('rounded-lg border px-2 py-1 text-lg', mine === m && 'ring-2 ring-foreground')}
                  >
                    <Label midi={m} tonic={tonic} />
                  </button>
                ))}
                {'DeviceMotionEvent' in window && !shake && (
                  <Button variant="outline" onClick={enableShake}>
                    <Smartphone /> {t('Bunyi saat HP digoyang', 'Play when shaken')}
                  </Button>
                )}
                {shake && <span className="text-sm text-muted-foreground">{t('Goyang HP aktif.', 'Shake to play is on.')}</span>}
              </div>
            )}
          </div>
        )}

        {mode === 'conductor' && (
          <div className={cn('grid gap-3 sm:grid-cols-[2fr_1fr]', stage.full ? 'min-h-0 flex-1' : 'h-80')}>
            {big(cur ? cipherMidi(cur, key) : null, at < 0 ? t('Bersiap…', 'Get ready…') : t('Sekarang', 'Now'))}
            <div className="hidden opacity-70 sm:block">{big(nextNote ? cipherMidi(nextNote, key) : null, t('Berikutnya', 'Next'))}</div>
          </div>
        )}

        <div className={cn('flex-wrap items-center gap-3', stage.full ? 'hidden' : 'mt-4 flex')}>
          <StageButton onClick={stage.enter} />
          {mode === 'play' && <MixRecorder source={() => ({ ctx: synth().ctx, node: synth().master })} name="Angklung" />}
        </div>
      </Stage>

      {mode === 'conductor' && (
        <div className="space-y-3 rounded-3xl border bg-card p-4 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-end gap-3">
            <label className="space-y-1">
              <span className="block text-xs text-muted-foreground">{t('Lagu contoh', 'Example tune')}</span>
              <select
                defaultValue=""
                onChange={(e) => {
                  const s = CIPHER_SONGS.find((x) => x.id === e.target.value)
                  if (s) {
                    setText(s.text)
                    setBpm(s.bpm)
                  }
                }}
                className="h-10 rounded-xl border bg-background px-3 text-sm"
              >
                <option value="" disabled>
                  {t('Pilih…', 'Choose…')}
                </option>
                {CIPHER_SONGS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {lang === 'en' ? s.en : s.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="block text-xs text-muted-foreground">BPM</span>
              <input
                type="number"
                min={40}
                max={200}
                value={bpm}
                onChange={(e) => setBpm(Math.min(200, Math.max(40, Number(e.target.value) || 90)))}
                className="h-10 w-20 rounded-xl border bg-background px-3 text-sm"
              />
            </label>
            <label className="flex h-10 items-center gap-2 text-sm">
              <input type="checkbox" checked={withSound} onChange={(e) => setWithSound(e.target.checked)} />
              {t('Ikut bunyikan', 'Play the sound too')}
            </label>
            <Button onClick={() => (playing ? stopSong() : playSong())}>
              {playing ? <Pause /> : <Play />} {playing ? t('Berhenti', 'Stop') : t('Mulai', 'Start')}
            </Button>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            spellCheck={false}
            className="w-full rounded-xl border bg-background p-3 font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground">
            {t(
              "Tulis not angka: 1–7, 0 = diam, - = tambah satu ketukan, ' = oktaf atas, , = oktaf bawah, _ = setengah ketukan.",
              "Type numbered notation: 1–7, 0 = rest, - = one more beat, ' = octave up, , = octave down, _ = half a beat.",
            )}
            {tune.unknown.length > 0 && ` ${t('Tidak terbaca:', 'Not understood:')} ${tune.unknown.slice(0, 5).join(' ')}`}
          </p>
        </div>
      )}

      <p className="text-sm leading-relaxed text-muted-foreground">
        {t(
          'Tahan tombol untuk menggetarkan angklung; lepas untuk berhenti. Untuk kelas: tiap HP memilih satu nada di mode "1 HP 1 nada" (warna dan angkanya sama di semua HP), lalu satu layar (laptop/proyektor) membuka "Layar dirigen" yang menunjukkan nomor yang harus dibunyikan. Suara disintesis sendiri dari tabung bambu yang dipukul berulang, bukan rekaman.',
          'Hold a button to shake the angklung; let go to stop. For a class: each phone picks one note in "one note per phone" (same colours and numbers on every phone), and one screen (laptop/projector) opens the "Conductor screen", which shows which number to play. The sound is synthesised from bamboo tubes knocked repeatedly, not recorded.',
        )}
      </p>
    </div>
  )
}
