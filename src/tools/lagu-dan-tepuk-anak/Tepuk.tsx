import { useEffect, useRef, useState } from 'react'
import { Minus, Pause, Play, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react'
import { Note, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { fmtDuration, playTone, unlockAudio, useNow } from '@/lib/alarm'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Clapping chants for a kindergarten class: a set of short tepuk written
// for this tool (no copyrighted songs) plus the teacher's own, shown big for
// the class; a metronome with a flashing beat to keep the rhythm, and an
// activity timer that chimes at the end. Lyrics can be printed.

interface Chant { id: string; title: string; text: string }
interface S { bpm: number; mins: number; chants: Chant[]; cur: string }
const SAMPLES: [string, string][] = [
  ['Tepuk Semangat', 'Tepuk semangat… prok prok prok!\nPagi-pagi… prok prok prok!\nKita belajar… prok prok prok!\nSemangat… YES!'],
  ['Tepuk Diam', 'Tepuk diam… prok prok prok!\nMulut tutup… prok prok prok!\nTangan di lipat… prok prok prok!\nTelinga dengar… sssst!'],
  ['Tepuk Cuci Tangan', 'Basahi tangan… prok prok!\nSabun digosok… prok prok!\nSela jari, punggung tangan… prok prok prok!\nBilas, keringkan… bersih!'],
  ['Tepuk Antre', 'Satu di depan… prok!\nDua di belakang… prok prok!\nTidak berebut… prok prok prok!\nAntre rapi… hore!'],
  ['Tepuk Teman', 'Kanan teman… prok prok!\nKiri teman… prok prok!\nSemua teman… prok prok prok!\nSaling sayang… peluk!'],
]

export default function Tepuk() {
  const t = useT()
  const [s, setS] = useSaved<S>('lagu-dan-tepuk-anak', () => { const c = SAMPLES.map(([title, text]) => ({ id: rowId(), title, text })); return { bpm: 96, mins: 3, chants: c, cur: c[0].id } })
  const chant = s.chants.find((c) => c.id === s.cur) ?? s.chants[0]
  const upd = (k: keyof Chant, v: string) => chant && setS({ ...s, chants: s.chants.map((c) => (c.id === chant.id ? { ...c, [k]: v } : c)) })

  // Metronome: Web Audio clicks scheduled ahead, beat flash on screen.
  const [on, setOn] = useState(false)
  const [beat, setBeat] = useState(-1)
  const ctxRef = useRef<AudioContext | null>(null)
  useEffect(() => {
    if (!on) return
    const ctx = ctxRef.current ?? new AudioContext()
    ctxRef.current = ctx
    void ctx.resume()
    let next = ctx.currentTime + 0.05, n = 0
    const timers: number[] = []
    const tick = () => {
      while (next < ctx.currentTime + 0.12) {
        const o = ctx.createOscillator(), g = ctx.createGain()
        o.frequency.value = n % 4 === 0 ? 1500 : 1000
        g.gain.setValueAtTime(0.4, next); g.gain.exponentialRampToValueAtTime(0.001, next + 0.05)
        o.connect(g).connect(ctx.destination); o.start(next); o.stop(next + 0.06)
        const k = n % 4
        timers.push(window.setTimeout(() => setBeat(k), Math.max(0, (next - ctx.currentTime) * 1000)))
        next += 60 / s.bpm; n++
      }
    }
    const id = window.setInterval(tick, 25)
    return () => { clearInterval(id); timers.forEach(clearTimeout); setBeat(-1) }
  }, [on, s.bpm])

  // Activity timer, counted from Date.now().
  const [endAt, setEndAt] = useState<number | null>(null)
  const [left, setLeft] = useState(s.mins * 60000)
  const now = useNow(250, endAt !== null)
  const remain = endAt !== null ? Math.max(0, endAt - now) : left
  useEffect(() => { if (endAt !== null && remain === 0) { setEndAt(null); setLeft(0); playTone('chime', 0.7) } }, [endAt, remain])
  const startStop = () => { unlockAudio(); if (endAt !== null) { setLeft(remain); setEndAt(null) } else setEndAt(Date.now() + (left || s.mins * 60000)) }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">{s.chants.map((c) => <button key={c.id} type="button" onClick={() => setS({ ...s, cur: c.id })} className={`h-9 rounded-lg border px-3 text-sm ${chant?.id === c.id ? 'bg-brand-fill text-brand-ink' : ''}`}>{c.title || '…'}</button>)}
        <button type="button" onClick={() => { const c = { id: rowId(), title: t('Tepuk baru', 'New chant'), text: '' }; setS({ ...s, chants: [...s.chants, c], cur: c.id }) }} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah', 'Add')}</button></div>
      {chant && <div className={`rounded-2xl border p-6 transition-colors ${beat === 0 ? 'bg-brand-fill/30' : beat > 0 ? 'bg-brand-fill/10' : ''}`}>
        <p className="mb-3 text-center text-2xl font-extrabold">{chant.title}</p>
        <p className="whitespace-pre-line text-center text-2xl font-semibold leading-relaxed sm:text-3xl">{chant.text}</p>
      </div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3 rounded-lg border p-3">
          <p className="text-sm font-medium">{t('Metronom', 'Metronome')}</p>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setS({ ...s, bpm: Math.max(40, s.bpm - 4) })} aria-label="−" className="flex size-10 items-center justify-center rounded-lg border"><Minus className="size-4" /></button>
            <p className="w-24 text-center text-2xl font-bold tabular-nums">{s.bpm}<span className="ml-1 text-xs font-normal">BPM</span></p>
            <button type="button" onClick={() => setS({ ...s, bpm: Math.min(200, s.bpm + 4) })} aria-label="+" className="flex size-10 items-center justify-center rounded-lg border"><Plus className="size-4" /></button>
            <button type="button" onClick={() => setOn(!on)} className="ml-auto inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">{on ? <Pause className="size-4" /> : <Play className="size-4" />}{on ? t('Berhenti', 'Stop') : t('Mulai', 'Start')}</button>
          </div>
          <div className="flex justify-center gap-3">{[0, 1, 2, 3].map((i) => <span key={i} className={`size-6 rounded-full border-2 ${beat === i ? (i === 0 ? 'border-brand-2 bg-brand-fill' : 'border-brand-2 bg-brand-fill/60') : ''}`} />)}</div>
          <input type="range" min={40} max={200} value={s.bpm} onChange={(e) => setS({ ...s, bpm: Number(e.target.value) })} className="w-full" aria-label="BPM" />
        </div>
        <div className="space-y-3 rounded-lg border p-3">
          <p className="text-sm font-medium">{t('Timer kegiatan', 'Activity timer')}</p>
          <p className={`text-center text-5xl font-bold tabular-nums ${remain === 0 ? 'text-red-500' : ''}`}>{fmtDuration(remain)}</p>
          <div className="flex flex-wrap justify-center gap-1.5">{[1, 2, 3, 5, 10, 15].map((m) => <button key={m} type="button" onClick={() => { setS({ ...s, mins: m }); setEndAt(null); setLeft(m * 60000) }} className={`h-8 rounded-md border px-2.5 text-xs ${s.mins === m ? 'border-brand-2' : ''}`}>{m} {t('mnt', 'min')}</button>)}</div>
          <div className="flex justify-center gap-2">
            <button type="button" onClick={startStop} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">{endAt !== null ? <Pause className="size-4" /> : <Play className="size-4" />}{endAt !== null ? t('Jeda', 'Pause') : t('Mulai', 'Start')}</button>
            <button type="button" onClick={() => { setEndAt(null); setLeft(s.mins * 60000) }} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><RotateCcw className="size-4" />{t('Ulang', 'Reset')}</button>
          </div>
        </div>
      </div>
      {chant && <div className="space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">{t('Sunting lirik', 'Edit lyrics')}</p>
        <input className={inputCls} value={chant.title} onChange={(e) => upd('title', e.target.value)} aria-label={t('Judul', 'Title')} />
        <textarea className={`${inputCls} min-h-28`} value={chant.text} onChange={(e) => upd('text', e.target.value)} aria-label={t('Lirik', 'Lyrics')} />
        <button type="button" onClick={() => { const rest = s.chants.filter((c) => c.id !== chant.id); setS({ ...s, chants: rest, cur: rest[0]?.id ?? '' }) }} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" />{t('hapus tepuk ini', 'delete this chant')}</button>
      </div>}
      <button type="button" onClick={() => printHtml(t('Kumpulan tepuk', 'Clapping chants'), s.chants.map((c) => `<h2>${escapeHtml(c.title)}</h2><p style="white-space:pre-line;font-size:16px;color:#000">${escapeHtml(c.text)}</p>`).join(''))} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak semua lirik', 'Print all lyrics')}</button>
      <Note>{t('Tepuk contoh ditulis khusus untuk alat ini; tambahkan tepuk dan lagu kelasmu sendiri. Metronom membantu menjaga irama saat bertepuk atau bernyanyi; timer cocok untuk kegiatan bergiliran atau merapikan mainan. Halaman harus tetap terbuka.', 'The sample chants were written for this tool; add your class’s own chants and songs. The metronome keeps the beat for clapping or singing; the timer suits turn-taking or tidy-up time. Keep the page open.')}</Note>
    </div>
  )
}
