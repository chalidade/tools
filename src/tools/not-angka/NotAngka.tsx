import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRightLeft, Pause, Play, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { useLang, useT } from '@/lib/i18n'
import { parseNote, pc } from '@/lib/music'
import { cipherText, midiCipher, parseNotAngka, tuneEvents, type Tune } from '@/lib/not-angka'
import { PianoSynth } from '@/tools/piano/sound'
import { Staff } from './Staff'

type Mode = 'toStaff' | 'toCipher'

const KEYS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']

const EXAMPLES = [
  { id: 'ode', title: ['Ode to Joy (Beethoven)', 'Ode to Joy (Beethoven)'], text: 'do=C 4/4\n3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3. 2_ 2 - |\n3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2. 1_ 1 - |' },
  { id: 'twinkle', title: ['Twinkle Twinkle (lagu rakyat)', 'Twinkle Twinkle (folk)'], text: 'do=C 4/4\n1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - |\n5 5 4 4 | 3 3 2 - | 5 5 4 4 | 3 3 2 - |\n1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - |' },
  { id: 'birthday', title: ['Happy Birthday', 'Happy Birthday'], text: 'do=F 3/4\n5,_. 5,__ | 6, 5, 1 | 7, - 5,_. 5,__ | 6, 5, 2 | 1 - 5,_. 5,__ |\n5 3 1 | 7, 6, 4_. 4__ | 3 1 2 | 1 - - |' },
  { id: 'scale', title: ['Tangga nada & oktaf', 'Scale & octaves'], text: "do=G 4/4\n1 2 3 4 | 5 6 7 1' | 1' 7 6 5 | 4 3 2 1 | 5, 6, 7, 1 | 4# 5 4 - |" },
]

/** "C4 D4 E4:2 R:1 |" (beats after the colon) → a tune in the key, then back to cipher text. */
function namesToCipher(text: string, key: number, meter: [number, number]) {
  const lines: string[] = [`do=${KEYS[pc(key)].replace('♯', '#').replace('♭', 'b')} ${meter[0]}/${meter[1]}`]
  const out: string[] = []
  const bad: string[] = []
  for (const tok of text.trim().split(/\s+/)) {
    if (!tok) continue
    if (tok === '|') {
      out.push('|')
      continue
    }
    const [name, len] = tok.split(':')
    const beats = len ? Number(len) : 1
    if (!Number.isFinite(beats) || beats <= 0) {
      bad.push(tok)
      continue
    }
    if (/^[Rr0]$/.test(name)) {
      out.push(cipherText({ degree: 0, octave: 0, accidental: 0, beats }))
      continue
    }
    const m = /^([A-Ga-g][#b♯♭]?)(-?\d)$/.exec(name)
    const p = m ? parseNote(m[1]) : null
    if (!m || p === null) {
      bad.push(tok)
      continue
    }
    // Octave from the letter, so B#3 and Cb4 land right.
    const letterPc = parseNote(m[1][0])!
    const midi = letterPc + (p - letterPc > 6 ? p - letterPc - 12 : p - letterPc < -6 ? p - letterPc + 12 : p - letterPc) + 12 * (Number(m[2]) + 1)
    out.push(cipherText({ ...midiCipher(midi, key), beats }))
  }
  lines.push(out.join(' '))
  return { text: lines.join('\n'), bad }
}

export default function NotAngka() {
  const t = useT()
  const lang = useLang()
  const [mode, setMode] = useState<Mode>('toStaff')
  const [text, setText] = useState(EXAMPLES[0].text)
  const [shift, setShift] = useState(0)
  const [bpm, setBpm] = useState(100)
  const [title, setTitle] = useState('Ode to Joy')
  const [playing, setPlaying] = useState(false)
  const [active, setActive] = useState(-1)
  const [names, setNames] = useState('C4 C4 G4 G4 A4 A4 G4:2 | F4 F4 E4 E4 D4 D4 C4:2')
  const [namesKey, setNamesKey] = useState(0)
  const [width, setWidth] = useState(720)
  const box = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const synthRef = useRef<PianoSynth | null>(null)
  const timers = useRef<number[]>([])
  const stops = useRef<(() => void)[]>([])

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setWidth(Math.max(320, Math.floor(el.clientWidth))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [mode])

  const tune: Tune = useMemo(() => {
    const parsed = parseNotAngka(text)
    // Transposing changes the key; the numbers stay the same, the staff moves.
    return { ...parsed, key: pc(parsed.key + shift) }
  }, [text, shift])

  function stop() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    stops.current.forEach((s) => s())
    stops.current = []
    setPlaying(false)
    setActive(-1)
  }
  function play() {
    stop()
    const s = (synthRef.current ??= new PianoSynth())
    void s.ctx.resume()
    const t0 = s.now + 0.1
    const events = tuneEvents(tune, bpm)
    events.forEach((e) => {
      if (e.midi !== null) stops.current.push(s.playAt(e.midi, 0.75, t0 + e.t, e.d * 0.95))
      timers.current.push(window.setTimeout(() => setActive(e.index), (e.t + 0.1) * 1000))
    })
    const last = events[events.length - 1]
    if (last) timers.current.push(window.setTimeout(stop, (last.t + last.d + 0.3) * 1000))
    setPlaying(true)
  }
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout)
      synthRef.current?.close()
    },
    [],
  )

  function print() {
    const el = svg.current
    if (!el) return
    const frame = document.createElement('iframe')
    frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'
    document.body.appendChild(frame)
    const doc = frame.contentDocument!
    const meta = `do = ${KEYS[tune.key]} · ${tune.meter[0]}/${tune.meter[1]} · ♩ = ${bpm}`
    const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!)
    doc.open()
    doc.write(
      `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>@page{size:A4;margin:16mm}body{font-family:Georgia,serif;color:#000}h1{text-align:center;font-size:22px;margin:0 0 4px}p{text-align:center;margin:0 0 14px;font:13px system-ui}svg{width:100%;height:auto;color:#000}</style></head><body><h1>${esc(title)}</h1><p>${esc(meta)}</p>${el.outerHTML.replace(/var\(--brand-2-strong, #65a30d\)/g, 'currentColor')}</body></html>`,
    )
    doc.close()
    frame.contentWindow!.onafterprint = () => frame.remove()
    window.setTimeout(() => {
      frame.contentWindow!.focus()
      frame.contentWindow!.print()
      window.setTimeout(() => frame.remove(), 60_000)
    }, 200)
  }

  const converted = useMemo(() => namesToCipher(names, namesKey, [4, 4]), [names, namesKey])

  return (
    <div className="space-y-6">
      <Segmented
        label={t('Arah', 'Direction')}
        value={mode}
        onChange={(m) => {
          stop()
          setMode(m)
        }}
        options={[
          { value: 'toStaff', label: t('Not angka → not balok', 'Numbers → staff') },
          { value: 'toCipher', label: t('Nama nada → not angka', 'Note names → numbers') },
        ]}
      />

      {mode === 'toStaff' ? (
        <>
          <div className="space-y-3 rounded-3xl border bg-card p-4 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-end gap-3">
              <label className="space-y-1">
                <span className="block text-xs text-muted-foreground">{t('Contoh (domain publik)', 'Example (public domain)')}</span>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const x = EXAMPLES.find((q) => q.id === e.target.value)
                    if (x) {
                      setText(x.text)
                      setTitle(x.title[1].replace(/ \(.*\)$/, ''))
                      setShift(0)
                    }
                  }}
                  className="h-10 rounded-xl border bg-background px-3 text-sm"
                >
                  <option value="" disabled>
                    {t('Pilih…', 'Choose…')}
                  </option>
                  {EXAMPLES.map((x) => (
                    <option key={x.id} value={x.id}>
                      {lang === 'en' ? x.title[1] : x.title[0]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="block text-xs text-muted-foreground">{t('Judul', 'Title')}</span>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="h-10 w-48 rounded-xl border bg-background px-3 text-sm" />
              </label>
              <label className="space-y-1">
                <span className="block text-xs text-muted-foreground">{t('Transpos', 'Transpose')}</span>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="outline" onClick={() => setShift((s) => s - 1)}>
                    −
                  </Button>
                  <span className="w-20 text-center text-sm">
                    do = {KEYS[tune.key]} ({shift > 0 ? '+' : ''}
                    {shift})
                  </span>
                  <Button size="sm" variant="outline" onClick={() => setShift((s) => s + 1)}>
                    +
                  </Button>
                </div>
              </label>
              <label className="space-y-1">
                <span className="block text-xs text-muted-foreground">♩ =</span>
                <input type="number" min={30} max={240} value={bpm} onChange={(e) => setBpm(Math.min(240, Math.max(30, Number(e.target.value) || 100)))} className="h-10 w-20 rounded-xl border bg-background px-3 text-sm" />
              </label>
              <Button onClick={() => (playing ? stop() : play())}>
                {playing ? <Pause /> : <Play />} {playing ? t('Berhenti', 'Stop') : t('Putar', 'Play')}
              </Button>
              <Button variant="outline" onClick={print}>
                <Printer /> {t('Cetak / PDF', 'Print / PDF')}
              </Button>
            </div>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} spellCheck={false} className="w-full rounded-xl border bg-background p-3 font-mono text-sm" />
            <p className="text-xs text-muted-foreground">
              {t(
                "do=G 3/4 di awal = nada dasar dan birama. 1–7 nada, 0 diam, - tambah satu ketukan, | garis birama, ' oktaf atas (titik di atas), , oktaf bawah, # kres, b mol, _ setengah ketukan (garis nilai), __ seperempat, . titik (tambah setengah nilainya).",
                "do=G 3/4 at the start = key and time signature. 1–7 notes, 0 rest, - one more beat, | bar line, ' octave up (dot above), , octave down, # sharp, b flat, _ half a beat (underline), __ a quarter, . dot (adds half its value).",
              )}
              {tune.unknown.length > 0 && <b> {t('Tidak terbaca:', 'Not understood:')} {tune.unknown.slice(0, 6).join(' ')}</b>}
            </p>
          </div>
          <div ref={box} className="overflow-x-auto rounded-3xl border bg-card p-4 shadow-xs sm:p-6">
            <p className="text-center text-lg font-semibold">{title}</p>
            <p className="mb-2 text-center text-xs text-muted-foreground">
              do = {KEYS[tune.key]} · {tune.meter[0]}/{tune.meter[1]}
            </p>
            {tune.notes.length > 0 && <Staff ref={svg} tune={tune} width={width - 8} active={active} />}
          </div>
        </>
      ) : (
        <div className="space-y-3 rounded-3xl border bg-card p-4 shadow-xs sm:p-6">
          <textarea value={names} onChange={(e) => setNames(e.target.value)} rows={4} spellCheck={false} className="w-full rounded-xl border bg-background p-3 font-mono text-sm" />
          <p className="text-xs text-muted-foreground">
            {t('Tulis nama nada dengan oktaf (C4 = do tengah), ketukan setelah titik dua (G4:2 = dua ketukan, E4:0.5 = setengah), R = diam, | = garis birama.', 'Type note names with the octave (C4 = middle C), beats after a colon (G4:2 = two beats, E4:0.5 = half), R = rest, | = bar line.')}
          </p>
          <label className="flex items-center gap-2 text-sm">
            {t('Tulis dalam', 'Write in')} do =
            <select value={namesKey} onChange={(e) => setNamesKey(Number(e.target.value))} className="h-9 rounded-xl border bg-background px-2 text-sm">
              {KEYS.map((k, i) => (
                <option key={k} value={i}>
                  {k}
                </option>
              ))}
            </select>
          </label>
          <pre className="rounded-xl bg-muted/60 p-3 font-mono text-base whitespace-pre-wrap">{converted.text}</pre>
          {converted.bad.length > 0 && <p className="text-xs text-destructive">{t('Tidak terbaca:', 'Not understood:')} {converted.bad.join(' ')}</p>}
          <div className="flex gap-2">
            <CopyButton text={converted.text} />
            <Button
              variant="outline"
              onClick={() => {
                setText(converted.text)
                setShift(0)
                setMode('toStaff')
              }}
            >
              <ArrowRightLeft /> {t('Buka sebagai not balok', 'Open as staff')}
            </Button>
          </div>
        </div>
      )}

      <p className="text-sm leading-relaxed text-muted-foreground">
        {t(
          'Not angka ditulis biasa dengan keyboard, lalu langsung jadi not balok (kunci G) dengan angkanya di atas tiap not, bisa diputar dengan suara piano, ditranspos, dan dicetak atau disimpan sebagai PDF lewat dialog cetak. Not balok digambar sendiri sebagai SVG; balok (beam) belum dipakai, not 1/8 memakai bendera.',
          'Type numbered notation on a normal keyboard and see it as staff notation (treble clef) with the numbers above each note; play it with a piano sound, transpose it, and print it or save it as PDF from the print dialog. The staff is drawn as SVG by this tool; beams are not drawn yet, eighth notes use flags.',
        )}
      </p>
    </div>
  )
}
