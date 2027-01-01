import { useEffect, useRef, useState } from 'react'
import { RotateCcw, Shuffle, Undo2 } from 'lucide-react'
import { Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { playTone, unlockAudio } from '@/lib/alarm'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { parseNames, randomInt, uniqueNames } from '@/tools/undian/draw'

// Random student picker: one class list per saved slot, names drawn one
// (or a few) at a time without repeats until everyone has had a turn, with
// a short shuffle on screen and a sound; who has been picked, an undo, and
// full screen for the projector. Uses the crypto random from `undian`.

interface Kelas { name: string; text: string; picked: string[] }
interface S { classes: Kelas[]; at: number; count: number }

const SAMPLE = 'Adinda\nBagas\nCitra\nDimas\nEka\nFarhan\nGita\nHendra\nIndah\nJoko\nKirana\nLuthfi\nMaya\nNanda\nOkta\nPutri'

export default function Pemilih() {
  const t = useT()
  const [s, setS] = useSaved<S>('pemilih-siswa-acak', () => ({ classes: [{ name: '7A', text: SAMPLE, picked: [] }, { name: '7B', text: '', picked: [] }], at: 0, count: 1 }))
  const [show, setShow] = useState<string[]>([])
  const [spinning, setSpinning] = useState(false)
  const timer = useRef(0)
  const stage = useStage()
  const k = s.classes[s.at] ?? s.classes[0]
  const names = uniqueNames(parseNames(k.text))
  const left = names.filter((n) => !k.picked.includes(n))
  const setK = (patch: Partial<Kelas>) => setS({ ...s, classes: s.classes.map((c, i) => (i === s.at ? { ...c, ...patch } : c)) })
  useEffect(() => () => clearInterval(timer.current), [])

  const draw = () => {
    if (spinning || !left.length) return
    unlockAudio()
    const pool = [...left], out: string[] = []
    for (let i = 0; i < Math.min(s.count, pool.length); i++) out.push(pool.splice(randomInt(pool.length), 1)[0])
    setSpinning(true)
    let n = 0
    timer.current = window.setInterval(() => {
      n++
      setShow(out.map(() => left[randomInt(left.length)]))
      if (n % 3 === 0) playTone('beep', 0.15)
      if (n >= 14) {
        clearInterval(timer.current)
        setShow(out); setSpinning(false)
        playTone('chime', 0.5)
        setK({ picked: [...k.picked, ...out] })
      }
    }, 80)
  }
  const undo = () => { if (!k.picked.length) return; const last = k.picked.slice(0, -show.length || -1); setK({ picked: last }); setShow([]) }
  const reset = () => { setK({ picked: [] }); setShow([]) }
  const big = stage.full

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-1.5">
        {s.classes.map((c, i) => <button key={i} type="button" onClick={() => { setS({ ...s, at: i }); setShow([]) }} className={`h-9 rounded-lg border px-3 text-sm ${i === s.at ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{c.name || t('Kelas', 'Class')}</button>)}
        <button type="button" onClick={() => setS({ ...s, classes: [...s.classes, { name: t(`Kelas ${s.classes.length + 1}`, `Class ${s.classes.length + 1}`), text: '', picked: [] }], at: s.classes.length })} className="h-9 rounded-lg border border-dashed px-3 text-sm">+ {t('Kelas', 'Class')}</button>
      </div>
      <Stage stage={stage} title={k.name} className="rounded-xl border">
        <div className={`flex flex-col items-center justify-center gap-4 bg-gradient-to-b from-indigo-950 to-neutral-950 p-6 text-white ${big ? 'flex-1' : 'min-h-72 rounded-xl'}`}>
          <p className="font-mono text-xs uppercase tracking-widest text-white/60">{k.name} · {t(`sisa ${left.length} dari ${names.length}`, `${left.length} of ${names.length} left`)}</p>
          <div className="flex flex-wrap justify-center gap-4">
            {(show.length ? show : ['?']).map((n, i) => (
              <p key={i} className={`rounded-2xl px-6 py-3 text-center font-extrabold transition-colors ${spinning ? 'text-white/50' : show.length ? 'bg-amber-400 text-black' : 'text-white/30'} ${big ? 'text-[min(9vw,13vh)]' : 'text-5xl'}`}>{n}</p>
            ))}
          </div>
          <button type="button" onClick={draw} disabled={spinning || !left.length} className={`inline-flex items-center gap-2 rounded-2xl bg-brand-fill font-bold text-brand-ink disabled:opacity-40 ${big ? 'h-20 px-10 text-3xl' : 'h-12 px-6 text-lg'}`}><Shuffle className={big ? 'size-8' : 'size-5'} />{left.length ? t('Pilih!', 'Pick!') : t('Semua sudah dapat giliran', 'Everyone has had a turn')}</button>
        </div>
      </Stage>
      <div className="flex flex-wrap items-end gap-2">
        <StageButton onClick={stage.enter} />
        <button type="button" onClick={undo} disabled={!k.picked.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-40"><Undo2 className="size-4" />{t('Batalkan pilihan terakhir', 'Undo last pick')}</button>
        <button type="button" onClick={reset} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><RotateCcw className="size-4" />{t('Mulai putaran baru', 'New round')}</button>
        <Segmented label={t('Sekali pilih', 'Per pick')} value={String(s.count)} options={[1, 2, 3, 4].map((n) => ({ value: String(n), label: t(`${n} siswa`, `${n} student${n > 1 ? 's' : ''}`) }))} onChange={(v) => setS({ ...s, count: +v })} />
      </div>
      {k.picked.length > 0 && <div className="flex flex-wrap gap-1.5 text-sm"><span className="text-muted-foreground">{t('Sudah:', 'Picked:')}</span>{k.picked.map((n, i) => <span key={n} className="rounded-md border px-2 py-0.5"><span className="mr-1 font-mono text-xs text-muted-foreground">{i + 1}</span>{n}</span>)}</div>}
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-sm"><span>{t('Nama kelas', 'Class name')}</span><input className={inputCls} value={k.name} onChange={(e) => setK({ name: e.target.value })} /></label>
        <label className="space-y-1 text-sm sm:col-span-2"><span>{t(`Daftar siswa (${names.length}), satu per baris atau pisah koma`, `Students (${names.length}), one per line or comma-separated`)}</span><textarea rows={5} className={`${inputCls} h-auto py-2`} value={k.text} onChange={(e) => setK({ text: e.target.value })} /></label>
      </div>
      {s.classes.length > 1 && <button type="button" onClick={() => setS({ ...s, classes: s.classes.filter((_, i) => i !== s.at), at: 0 })} className="text-sm text-red-500">{t(`Hapus kelas ${k.name}`, `Delete class ${k.name}`)}</button>}
      <Note>{t('Nama yang sudah keluar tidak dipilih lagi sampai semua siswa dapat giliran; daftar dan giliran tiap kelas tersimpan di perangkat ini. Pengacakan memakai angka acak kriptografis browser.', 'A name that has come up is not picked again until everyone has had a turn; each class list and its turns are kept on this device. Picks use the browser\u2019s cryptographic random numbers.')}</Note>
    </div>
  )
}
