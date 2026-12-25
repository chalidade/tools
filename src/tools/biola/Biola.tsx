import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { elementAt } from '@/lib/element-at'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { MixRecorder } from '@/components/tool/MixRecorder'
import { CipherNote } from '@/components/tool/CipherNote'
import { useT } from '@/lib/i18n'
import { SHARPS, midiToFreq, noteName } from '@/lib/music'
import { midiCipher, parseKey } from '@/lib/not-angka'
import { CHORD_TYPES, INSTRUMENTS, voicings } from '@/tools/chords/theory'
import { GuitarSynth } from '@/tools/guitar/sound'
import { SustainSynth } from './sound'

type Inst = 'ukulele' | 'suling' | 'violin'

const UKE = INSTRUMENTS.find((i) => i.id === 'ukulele')!
const UKE_CHORDS = ['C', 'G', 'Am', 'F', 'Dm', 'Em', 'D', 'A', 'E7', 'G7', 'C7', 'Bb', 'A7', 'D7', 'Fm', 'Bm']
/** Violin strings, low to high. */
const VIOLIN = [55, 62, 69, 76]
/** Suling keys, as semitones from C4 (G and up sit below middle C, like real bamboo sulings). */
const SULING_KEYS = [
  { v: 0, l: 'C' },
  { v: 2, l: 'D' },
  { v: 4, l: 'E' },
  { v: 5, l: 'F' },
  { v: -5, l: 'G' },
  { v: -3, l: 'A' },
  { v: -2, l: 'B♭' },
]
const POSITIONS = 13 // open string + 12 semitones
/** First-position finger for each semitone above the open string (0 = open). */
const FINGER = ['0', '1', '1', '2', '2', '3', '4', '4', '', '', '', '', '']

function chordVoicing(name: string) {
  const m = /^([A-G][b#]?)(.*)$/.exec(name)!
  const root = parseKey(m[1])!
  const type = CHORD_TYPES.find((c) => c.suffix === m[2]) ?? CHORD_TYPES[0]
  return voicings(UKE, root, type, 1)[0] ?? [0, 0, 0, 0]
}

export default function Biola() {
  const t = useT()
  const stage = useStage()
  const [inst, setInst] = useState<Inst>('violin')
  const [chord, setChord] = useState('C')
  const [sulingKey, setSulingKey] = useState(0)
  const [active, setActive] = useState<string[]>([])
  const ukeRef = useRef<GuitarSynth | null>(null)
  const susRef = useRef<SustainSynth | null>(null)
  const pointers = useRef(new Map<number, { id: string; last: number }>())
  const strumRef = useRef<HTMLDivElement>(null)

  const uke = useCallback(() => (ukeRef.current ??= new GuitarSynth()), [])
  const sus = useCallback(() => (susRef.current ??= new SustainSynth()), [])
  useEffect(
    () => () => {
      ukeRef.current?.close()
      susRef.current?.close()
    },
    [],
  )

  const voicing = useMemo(() => chordVoicing(chord), [chord])

  /* ---- Ukulele ---- */
  const pluckString = useCallback(
    (s: number, velocity = 0.75, when = 0) => {
      const fret = voicing[s]
      if (fret < 0) return
      const g = uke()
      g.ctx.resume()
      g.pluck(s, UKE.strings[s] + fret, velocity, when)
      setActive((a) => [...a.filter((x) => x !== `u${s}`), `u${s}`])
      window.setTimeout(() => setActive((a) => a.filter((x) => x !== `u${s}`)), 120)
    },
    [uke, voicing],
  )
  const strum = useCallback(
    (down: boolean) => {
      const g = uke()
      g.ctx.resume()
      const order = down ? [0, 1, 2, 3] : [3, 2, 1, 0]
      order.forEach((s, i) => pluckString(s, down ? 0.8 : 0.6, g.ctx.currentTime + i * 0.012))
    },
    [uke, pluckString],
  )
  // Swipe across the strings: each string crossed is plucked.
  const stringAt = (y: number) => {
    const r = strumRef.current?.getBoundingClientRect()
    if (!r) return -1
    return Math.max(0, Math.min(3, Math.floor(((y - r.top) / r.height) * 4)))
  }
  const onStrumDown = (e: ReactPointerEvent) => {
    e.preventDefault()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    const s = stringAt(e.clientY)
    pointers.current.set(e.pointerId, { id: 'strum', last: s })
    pluckString(s)
  }
  const onStrumMove = (e: ReactPointerEvent) => {
    const p = pointers.current.get(e.pointerId)
    if (!p) return
    const s = stringAt(e.clientY)
    if (s === p.last) return
    const step = s > p.last ? 1 : -1
    for (let k = p.last + step; k !== s + step; k += step) pluckString(k, 0.7)
    p.last = s
  }
  const onStrumUp = (e: ReactPointerEvent) => pointers.current.delete(e.pointerId)

  /* ---- Violin & suling: held notes ---- */
  const start = useCallback(
    (pointer: number | string, id: string, midi: number, voice: 'violin' | 'suling') => {
      const s = sus()
      s.resume()
      s.noteOn(pointer, voice, midiToFreq(midi))
      setActive((a) => [...a, id])
    },
    [sus],
  )
  const end = useCallback((pointer: number | string, id: string) => {
    susRef.current?.noteOff(pointer)
    setActive((a) => {
      const i = a.indexOf(id)
      return i < 0 ? a : [...a.slice(0, i), ...a.slice(i + 1)]
    })
  }, [])

  const cellAt = (x: number, y: number) => {
    const el = elementAt(x, y)?.closest<HTMLElement>('[data-midi]')
    return el ? { midi: Number(el.dataset.midi), id: el.dataset.id! } : null
  }
  const onHoldDown = (e: ReactPointerEvent, voice: 'violin' | 'suling') => {
    e.preventDefault()
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    const c = cellAt(e.clientX, e.clientY)
    if (!c) return
    pointers.current.set(e.pointerId, { id: c.id, last: c.midi })
    start(e.pointerId, c.id, c.midi, voice)
  }
  // Sliding a finger glides the pitch, like sliding along a string.
  const onHoldMove = (e: ReactPointerEvent) => {
    const p = pointers.current.get(e.pointerId)
    if (!p) return
    const c = cellAt(e.clientX, e.clientY)
    if (!c || c.id === p.id) return
    susRef.current?.glide(e.pointerId, midiToFreq(c.midi))
    setActive((a) => [...a.filter((x) => x !== p.id), c.id])
    p.id = c.id
    p.last = c.midi
  }
  const onHoldUp = (e: ReactPointerEvent) => {
    const p = pointers.current.get(e.pointerId)
    if (!p) return
    pointers.current.delete(e.pointerId)
    end(e.pointerId, p.id)
  }

  // Suling: one diatonic octave and a half, from 1 to 3'.
  const sulingNotes = useMemo(() => [0, 2, 4, 5, 7, 9, 11, 12, 14, 16].map((s) => 60 + sulingKey + s), [sulingKey])

  // Keyboard: A S D F G H J K L ; plays the suling notes; for the violin the same row plays the A string.
  useEffect(() => {
    if (inst === 'ukulele') {
      const down = (e: KeyboardEvent) => {
        if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.composedPath()[0] as HTMLElement).tagName ?? '')) return
        if (e.code === 'ArrowDown' || e.code === 'Space') {
          e.preventDefault()
          strum(true)
        } else if (e.code === 'ArrowUp') {
          e.preventDefault()
          strum(false)
        }
      }
      window.addEventListener('keydown', down)
      return () => window.removeEventListener('keydown', down)
    }
    const row = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon']
    const midiFor = (code: string) => {
      const i = row.indexOf(code)
      if (i < 0) return null
      return inst === 'suling' ? sulingNotes[i] : 69 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][i]
    }
    const down = (e: KeyboardEvent) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.composedPath()[0] as HTMLElement).tagName ?? '')) return
      if (e.repeat || e.ctrlKey || e.metaKey) return
      const m = midiFor(e.code)
      if (m === null) return
      e.preventDefault()
      start(e.code, `k${m}`, m, inst)
    }
    const up = (e: KeyboardEvent) => {
      const m = midiFor(e.code)
      if (m !== null) end(e.code, `k${m}`)
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      susRef.current?.allOff()
    }
  }, [inst, sulingNotes, start, end, strum])

  const recordSource = () => (inst === 'ukulele' ? { ctx: uke().ctx, node: uke().master } : { ctx: sus().ctx, node: sus().master })

  return (
    <div className="space-y-6">
      <Segmented
        label={t('Alat musik', 'Instrument')}
        value={inst}
        onChange={(i) => {
          susRef.current?.allOff()
          setActive([])
          setInst(i)
        }}
        options={[
          { value: 'violin', label: t('Biola', 'Violin') },
          { value: 'suling', label: 'Suling' },
          { value: 'ukulele', label: 'Ukulele' },
        ]}
      />

      <Stage stage={stage} title={inst === 'violin' ? t('Biola', 'Violin') : inst === 'suling' ? 'Suling' : 'Ukulele'} className="rounded-3xl border bg-card p-3 shadow-xs sm:p-5">
        {inst === 'violin' && (
          <div
            className={cn('grid touch-none gap-1 rounded-2xl bg-zinc-900 p-2 select-none', stage.full ? 'min-h-0 flex-1' : 'h-72')}
            style={{ gridTemplateRows: `repeat(${VIOLIN.length}, minmax(0, 1fr))` }}
            onPointerDown={(e) => onHoldDown(e, 'violin')}
            onPointerMove={onHoldMove}
            onPointerUp={onHoldUp}
            onPointerCancel={onHoldUp}
            onContextMenu={(e) => e.preventDefault()}
          >
            {[...VIOLIN].reverse().map((open) => (
              <div key={open} className="relative grid gap-px" style={{ gridTemplateColumns: `repeat(${POSITIONS}, minmax(0, 1fr))` }}>
                <div className="pointer-events-none absolute inset-x-0 top-1/2 h-0.5 bg-zinc-400/70" />
                {Array.from({ length: POSITIONS }, (_, i) => {
                  const midi = open + i
                  const id = `v${midi}.${open}`
                  const natural = !SHARPS[midi % 12].includes('♯')
                  return (
                    <div
                      key={i}
                      data-midi={midi}
                      data-id={id}
                      className={cn(
                        'relative z-10 flex flex-col items-center justify-center rounded-md text-[10px] leading-tight text-zinc-300',
                        i === 0 ? 'bg-zinc-700' : 'bg-zinc-800/60',
                        active.includes(id) && 'bg-brand-2 text-black',
                      )}
                    >
                      <span className={cn('font-semibold', natural ? 'text-xs' : 'opacity-70')}>{noteName(midi)}</span>
                      {FINGER[i] && <span className="opacity-60">{t('jari', 'f')} {FINGER[i]}</span>}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        )}

        {inst === 'suling' && (
          <div
            className={cn('grid touch-none grid-cols-5 gap-2 select-none sm:grid-cols-10', stage.full ? 'min-h-0 flex-1 auto-rows-fr' : '')}
            onPointerDown={(e) => onHoldDown(e, 'suling')}
            onPointerMove={onHoldMove}
            onPointerUp={onHoldUp}
            onPointerCancel={onHoldUp}
            onContextMenu={(e) => e.preventDefault()}
          >
            {sulingNotes.map((m) => {
              const c = midiCipher(m, sulingKey)
              const id = `s${m}`
              return (
                <div
                  key={m}
                  data-midi={m}
                  data-id={id}
                  className={cn('flex flex-col items-center justify-center rounded-2xl border bg-background py-6', active.includes(id) && 'border-transparent bg-brand-2 text-black')}
                >
                  <CipherNote degree={c.degree} octave={c.octave} className="text-3xl font-bold" />
                  <span className="mt-1 text-xs opacity-70">{noteName(m)}</span>
                </div>
              )
            })}
          </div>
        )}

        {inst === 'ukulele' && (
          <div className={cn('flex flex-col gap-3', stage.full && 'min-h-0 flex-1')}>
            <div className="flex flex-wrap gap-1.5">
              {UKE_CHORDS.map((c) => (
                <button key={c} type="button" onClick={() => setChord(c)} className={cn('rounded-lg border px-3 py-1.5 text-sm font-semibold', chord === c && 'border-transparent bg-brand-2 text-black')}>
                  {c.replace('b', '♭')}
                </button>
              ))}
            </div>
            <div
              ref={strumRef}
              className={cn('relative grid touch-none grid-rows-4 rounded-2xl bg-gradient-to-r from-amber-800 to-amber-600 select-none', stage.full ? 'min-h-0 flex-1' : 'h-56')}
              onPointerDown={onStrumDown}
              onPointerMove={onStrumMove}
              onPointerUp={onStrumUp}
              onPointerCancel={onStrumUp}
            >
              {UKE.strings.map((open, s) => (
                <div key={s} className="relative flex items-center">
                  <div className={cn('h-0.5 w-full bg-zinc-100/80 transition-[height]', active.includes(`u${s}`) && 'h-1.5 bg-white')} />
                  <span className="absolute left-2 rounded bg-black/40 px-1.5 text-xs text-white">
                    {noteName(open).replace(/\d/, '')} · {voicing[s] < 0 ? '×' : voicing[s]}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => strum(true)}>
                <ArrowDown /> {t('Genjreng bawah', 'Strum down')}
              </Button>
              <Button variant="outline" onClick={() => strum(false)}>
                <ArrowUp /> {t('Genjreng atas', 'Strum up')}
              </Button>
            </div>
          </div>
        )}

        <div className={cn('flex-wrap items-center gap-3', stage.full ? 'hidden' : 'mt-4 flex')}>
          <StageButton onClick={stage.enter} />
          {inst === 'suling' && (
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              {t('Suling', 'Suling')} do =
              <select value={sulingKey} onChange={(e) => setSulingKey(Number(e.target.value))} className="h-9 rounded-xl border bg-background px-2 text-sm text-foreground">
                {SULING_KEYS.map((k) => (
                  <option key={k.v} value={k.v}>
                    {k.l}
                  </option>
                ))}
              </select>
            </label>
          )}
          <MixRecorder source={recordSource} name={inst === 'violin' ? t('Biola', 'Violin') : inst === 'suling' ? 'Suling' : 'Ukulele'} />
        </div>
      </Stage>

      <p className="text-sm leading-relaxed text-muted-foreground">
        {inst === 'violin'
          ? t(
              'Papan jari biola: empat senar G D A E (atas = E). Tiap kotak satu semitone; angka "jari" adalah penjarian posisi pertama (0 = senar lepas). Tahan untuk menggesek, geser jari untuk meluncur ke nada lain. Suara biola ini sintesis, cocok untuk mencari nada dan latihan intonasi, tetapi tidak menyamai biola sungguhan. Keyboard: A S D F G H J K L ; = senar A, nada do-re-mi.',
              'Violin fingerboard: four strings G D A E (top = E). Each box is one semitone; the "f" number is the first-position fingering (0 = open string). Hold to bow, slide to glide to another note. This violin is synthesised: good for finding notes and practising intonation, but it does not sound like a real violin. Keyboard: A S D F G H J K L ; = the A string, do-re-mi.',
            )
          : inst === 'suling'
            ? t(
                'Suling diatonis dengan not angka: tahan untuk meniup, geser ke nada lain untuk legato. Pilih nada dasar (do) sesuai suling yang dipakai. Keyboard: A S D F G H J K L ;. Suara sintesis (nada dasar + napas), bukan rekaman.',
                'A diatonic suling with numbered notation: hold to blow, slide to another note for legato. Pick the key (do) of your suling. Keyboard: A S D F G H J K L ;. The sound is synthesised (tone + breath), not recorded.',
              )
            : t(
                'Pilih kunci, lalu usap senar dari atas ke bawah (atau sebaliknya) untuk genjreng, atau ketuk satu senar. Bentuk kunci ukulele (G C E A) diambil dari tool Kunci Gitar & Ukulele. Keyboard: Spasi/↓ genjreng bawah, ↑ genjreng atas.',
                'Pick a chord, then swipe across the strings to strum, or tap one string. Ukulele shapes (G C E A) come from the Guitar & Ukulele Chords tool. Keyboard: Space/↓ strum down, ↑ strum up.',
              )}
      </p>
    </div>
  )
}
