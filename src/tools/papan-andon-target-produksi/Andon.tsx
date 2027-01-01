import { useEffect, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Field, Note, fmt, num } from '@/components/tool/Form'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { useNow, useWakeLock } from '@/lib/alarm'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Andon board for a line TV: shift times, one break and the shift target
// → plan up to now (the target spread over the working minutes), the actual
// count tapped in with a big +1 button or the space bar, the gap in pieces
// and minutes, a per-hour plan vs actual table, and a status light the
// leader can switch (running, material, quality, machine).

type Status = 'run' | 'material' | 'quality' | 'machine' | 'stop'
interface S { line: string; product: string; start: string; end: string; brk: string; brkMin: string; target: string; actual: number; hours: Record<string, number>; status: Status }
const STATUS: Record<Status, [string, string, string]> = {
  run: ['Berjalan normal', 'Running', '#16a34a'], material: ['Tunggu material', 'Waiting material', '#eab308'], quality: ['Masalah kualitas', 'Quality issue', '#f97316'], machine: ['Mesin rusak', 'Machine down', '#dc2626'], stop: ['Istirahat / berhenti', 'Break / stopped', '#2563eb'],
}
const mins = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return (h || 0) * 60 + (m || 0) }

export default function Andon() {
  const t = useT()
  const [s, setS] = useSaved<S>('papan-andon-target-produksi', () => ({ line: 'LINE A', product: 'Bracket BR-01', start: '07:00', end: '16:00', brk: '12:00', brkMin: '60', target: '960', actual: 0, hours: {}, status: 'run' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const stage = useStage()
  useWakeLock(stage.full)
  const now = useNow(1000)
  const d = new Date(now)
  const nowMin = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60
  let st = mins(s.start), en = mins(s.end)
  if (en <= st) en += 1440 // night shift past midnight
  const cur = nowMin < st && en > 1440 ? nowMin + 1440 : nowMin
  const b0 = mins(s.brk) + (mins(s.brk) < st ? 1440 : 0), b1 = b0 + num(s.brkMin)
  const work = (to: number) => { const x = Math.min(Math.max(to, st), en); return x - st - Math.max(0, Math.min(x, b1) - Math.max(st, b0)) }
  const total = work(en)
  const target = num(s.target)
  const plan = total ? Math.floor((target * work(cur)) / total) : 0
  const gap = s.actual - plan
  const pace = total ? total / target : 0 // minutes per piece
  const [sure, setSure] = useState(false)
  const add = (n: number) => {
    const h = String(d.getHours()).padStart(2, '0')
    setS((p) => ({ ...p, actual: Math.max(0, p.actual + n), hours: { ...p.hours, [h]: Math.max(0, (p.hours[h] ?? 0) + n) } }))
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!stage.full || !(e.key === ' ' || e.key === 'Enter' || e.key === '+')) return
      e.preventDefault(); add(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  const hourRows: { h: number; plan: number; act: number }[] = []
  for (let m = Math.floor(st / 60) * 60; m < en; m += 60) {
    const p = total ? (target * (work(m + 60) - work(m))) / total : 0
    hourRows.push({ h: m % 1440 / 60, plan: Math.round(p), act: s.hours[String((m % 1440) / 60).padStart(2, '0')] ?? 0 })
  }
  const [label, labelEn, color] = STATUS[s.status]
  const big = stage.full

  return (
    <div className="space-y-5">
      <Stage stage={stage} title={s.line} className="rounded-xl border">
        <div className={`flex flex-col gap-3 bg-black p-4 text-white ${big ? 'flex-1' : 'rounded-xl'}`}>
          <div className="flex items-center justify-between gap-3">
            <div><p className={`font-bold tracking-wide ${big ? 'text-[min(4vw,6vh)]' : 'text-2xl'}`}>{s.line}</p><p className="text-white/60">{s.product}</p></div>
            <div className="flex items-center gap-3"><span className={`rounded-full ${big ? 'size-[min(6vw,9vh)]' : 'size-10'} animate-pulse`} style={{ background: color, boxShadow: `0 0 24px ${color}` }} /><span className={`font-semibold ${big ? 'text-[min(2.6vw,4vh)]' : 'text-lg'}`}>{t(label, labelEn)}</span></div>
            <p className={`tabular-nums text-white/80 ${big ? 'text-[min(3vw,5vh)]' : 'text-xl'}`}>{d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
          <div className={`grid grid-cols-3 gap-3 text-center ${big ? 'flex-1' : ''}`}>
            {[[t('TARGET', 'TARGET'), fmt(target, 0), '#fff'], [t('RENCANA SAAT INI', 'PLAN NOW'), fmt(plan, 0), '#93c5fd'], [t('AKTUAL', 'ACTUAL'), fmt(s.actual, 0), gap >= 0 ? '#4ade80' : '#f87171']].map(([k, v, c]) => (
              <div key={k} className="flex flex-col justify-center rounded-lg bg-white/5 py-3"><p className={`text-white/60 ${big ? 'text-[min(2vw,3vh)]' : 'text-xs'}`}>{k}</p><p className={`font-bold leading-none tabular-nums ${big ? 'text-[min(11vw,20vh)]' : 'text-5xl'}`} style={{ color: c }}>{v}</p></div>
            ))}
          </div>
          <div className={`flex items-center justify-between rounded-lg px-4 py-2 ${gap >= 0 ? 'bg-green-600/30' : 'bg-red-600/40'}`}>
            <p className={`font-bold tabular-nums ${big ? 'text-[min(5vw,8vh)]' : 'text-3xl'}`}>{gap >= 0 ? '+' : ''}{fmt(gap, 0)}</p>
            <p className={`text-right ${big ? 'text-[min(2.2vw,3.4vh)]' : 'text-sm'}`}>{gap >= 0 ? t('di depan rencana', 'ahead of plan') : t(`tertinggal ±${fmt(-gap * pace, 0)} menit`, `behind by about ${fmt(-gap * pace, 0)} min`)} · {t('capaian', 'achieved')} {target ? fmt((s.actual / target) * 100, 0) : 0}%</p>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => add(-1)} aria-label="−1" className="flex h-16 w-20 items-center justify-center rounded-lg bg-white/10"><Minus className="size-7" /></button>
            <button type="button" onClick={() => add(1)} className="flex h-16 flex-1 items-center justify-center gap-2 rounded-lg bg-[#c8f03c] text-2xl font-bold text-black"><Plus className="size-8" />1</button>
          </div>
          {big && <p className="text-center text-xs text-white/40">{t('Spasi atau Enter = +1', 'Space or Enter = +1')}</p>}
        </div>
      </Stage>
      <div className="flex flex-wrap gap-2">
        <StageButton onClick={stage.enter} />
        {(Object.keys(STATUS) as Status[]).map((k) => <button key={k} type="button" onClick={() => setS({ ...s, status: k })} className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm ${s.status === k ? 'border-brand-2' : ''}`}><span className="size-3 rounded-full" style={{ background: STATUS[k][2] }} />{t(STATUS[k][0], STATUS[k][1])}</button>)}
        <button type="button" onClick={() => { if (!sure) { setSure(true); return } setSure(false); setS({ ...s, actual: 0, hours: {}, status: 'run' }) }} onBlur={() => setSure(false)} className="inline-flex h-10 items-center rounded-lg border px-3 text-sm text-red-500">{sure ? t('Yakin? Klik lagi', 'Sure? Click again') : t('Mulai shift baru (nol)', 'New shift (reset)')}</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="Line" numeric={false} value={s.line} onChange={set('line')} />
        <Field label={t('Produk', 'Product')} numeric={false} value={s.product} onChange={set('product')} />
        <Field label={t('Target shift (pcs)', 'Shift target (pcs)')} value={s.target} onChange={set('target')} />
        <Field label={t('Aktual (koreksi)', 'Actual (correct)')} value={String(s.actual)} onChange={(v) => setS({ ...s, actual: num(v) })} />
        <Field label={t('Mulai shift', 'Shift start')} type="time" numeric={false} value={s.start} onChange={set('start')} />
        <Field label={t('Selesai shift', 'Shift end')} type="time" numeric={false} value={s.end} onChange={set('end')} />
        <Field label={t('Istirahat mulai', 'Break starts')} type="time" numeric={false} value={s.brk} onChange={set('brk')} />
        <Field label={t('Lama istirahat (menit)', 'Break length (min)')} value={s.brkMin} onChange={set('brkMin')} />
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-3 py-1.5 text-left">{t('Jam', 'Hour')}</th><th className="text-right">{t('Rencana', 'Plan')}</th><th className="text-right">{t('Aktual', 'Actual')}</th><th className="px-3 text-right">{t('Selisih', 'Gap')}</th></tr></thead>
          <tbody className="divide-y">{hourRows.map((r) => <tr key={r.h}><td className="px-3 py-1 tabular-nums">{String(r.h).padStart(2, '0')}.00–{String((r.h + 1) % 24).padStart(2, '0')}.00</td><td className="text-right tabular-nums">{r.plan}</td><td className="text-right tabular-nums">{r.act}</td><td className={`px-3 text-right tabular-nums ${r.act - r.plan >= 0 ? 'text-green-500' : 'text-red-500'}`}>{r.plan || r.act ? r.act - r.plan : ''}</td></tr>)}</tbody>
        </table>
      </div>
      <Note>{t('Rencana dihitung merata dari target dibagi menit kerja (shift dikurangi istirahat), mengikuti jam perangkat. Layar dijaga tetap menyala saat layar penuh. Hitungan tersimpan di perangkat ini; satu perangkat untuk satu line.', 'The plan spreads the target evenly over the working minutes (shift minus break) by the device clock. The screen stays awake in full screen. Counts are saved on this device; use one device per line.')}</Note>
    </div>
  )
}
