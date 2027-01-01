import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Takt time and line balance: shift length, breaks, shifts and the demand
// per day → takt time; the cycle time of each process step → bottleneck,
// whether the line keeps up, the minimum number of operators (work content
// ÷ takt), line balance efficiency, and daily output at the bottleneck.

interface Step { id: string; name: string; ct: string }
interface S { shift: string; breaks: string; shifts: string; demand: string; steps: Step[] }

export default function Takt() {
  const t = useT()
  const [s, setS] = useSaved<S>('takt-time-dan-cycle-time', () => ({ shift: '480', breaks: '60', shifts: '2', demand: '1200', steps: [
    { id: rowId(), name: 'Potong', ct: '38' }, { id: rowId(), name: 'Rakit', ct: '52' }, { id: rowId(), name: 'Las', ct: '45' }, { id: rowId(), name: 'Cek & kemas', ct: '30' },
  ] }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const avail = Math.max(0, dec(s.shift) - dec(s.breaks)) * Math.max(1, dec(s.shifts)) * 60 // seconds per day
  const demand = dec(s.demand)
  const takt = demand > 0 ? avail / demand : 0
  const cts = s.steps.map((x) => dec(x.ct))
  const work = cts.reduce((a, b) => a + b, 0)
  const bott = Math.max(0, ...cts)
  const bi = cts.indexOf(bott)
  const ops = takt ? work / takt : 0
  const eff = bott && cts.length ? work / (cts.length * bott) : 0
  const out = bott ? avail / bott : 0
  const upd = (id: string, k: keyof Step, v: string) => setS({ ...s, steps: s.steps.map((x) => (x.id === id ? { ...x, [k]: v } : x)) })
  const maxBar = Math.max(bott, takt) || 1

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Lama shift (menit)', 'Shift length (min)')} value={s.shift} onChange={set('shift')} />
        <Field label={t('Istirahat per shift (menit)', 'Breaks per shift (min)')} value={s.breaks} onChange={set('breaks')} />
        <Field label={t('Jumlah shift per hari', 'Shifts per day')} value={s.shifts} onChange={set('shifts')} />
        <Field label={t('Permintaan per hari (unit)', 'Demand per day (units)')} value={s.demand} onChange={set('demand')} />
      </div>
      <Stats cols={4}>
        <Stat label="Takt time" value={`${fmt(takt, 1)} ${t('detik', 's')}`} sub={t(`${fmt(avail / 60, 0)} menit kerja ÷ ${fmt(demand, 0)} unit`, `${fmt(avail / 60, 0)} work min ÷ ${fmt(demand, 0)} units`)} />
        <Stat label={t('Proses terlama (bottleneck)', 'Bottleneck')} value={`${fmt(bott, 1)} ${t('detik', 's')}`} sub={s.steps[bi]?.name} tone={bott <= takt ? 'good' : 'bad'} />
        <Stat label={t('Operator minimum', 'Minimum operators')} value={fmt(Math.ceil(ops - 1e-9), 0)} sub={t(`total kerja ${fmt(work, 0)} dtk ÷ takt = ${fmt(ops, 2)}`, `work content ${fmt(work, 0)} s ÷ takt = ${fmt(ops, 2)}`)} />
        <Stat label={t('Kapasitas per hari', 'Daily capacity')} value={`${fmt(out, 0)} unit`} sub={out >= demand ? t('cukup memenuhi permintaan', 'meets demand') : t(`kurang ${fmt(demand - out, 0)} unit`, `${fmt(demand - out, 0)} short`)} tone={out >= demand ? 'good' : 'bad'} />
      </Stats>
      <div className="space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">{t('Waktu siklus per proses (detik)', 'Cycle time per step (seconds)')}</p>
        {s.steps.map((x, i) => (
          <div key={x.id} className="flex items-center gap-2">
            <input className={`${inputCls} min-w-0 max-w-40 flex-1`} value={x.name} onChange={(e) => upd(x.id, 'name', e.target.value)} aria-label={t('Proses', 'Step')} />
            <input className={`${inputCls} w-20 max-w-20 shrink-0`} inputMode="decimal" value={x.ct} onChange={(e) => upd(x.id, 'ct', e.target.value)} aria-label={t('Waktu siklus', 'Cycle time')} />
            <div className="relative h-6 min-w-0 flex-1 rounded bg-muted/40">
              <div className={`h-full rounded ${cts[i] > takt ? 'bg-red-500' : 'bg-brand-fill'}`} style={{ width: `${(cts[i] / maxBar) * 100}%` }} />
              {takt > 0 && <div className="absolute inset-y-0 w-0.5 bg-foreground" style={{ left: `${(takt / maxBar) * 100}%` }} title="takt" />}
            </div>
            <button type="button" onClick={() => setS({ ...s, steps: s.steps.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, steps: [...s.steps, { id: rowId(), name: '', ct: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah proses', 'Add step')}</button>
        <p className="text-xs text-muted-foreground">{t('Garis hitam = takt time. Batang merah melewati takt: proses itu tidak bisa mengejar permintaan.', 'Black line = takt time. Red bars exceed takt: that step cannot keep up with demand.')}</p>
      </div>
      <Stats cols={2}>
        <Stat label={t('Efisiensi keseimbangan lini', 'Line balance efficiency')} value={`${fmt(eff * 100, 1)}%`} sub={t('total kerja ÷ (jumlah proses × bottleneck)', 'work content ÷ (steps × bottleneck)')} tone={eff >= 0.85 ? 'good' : 'bad'} />
        <Stat label={t('Waktu menganggur lini per unit', 'Idle time per unit')} value={`${fmt(cts.length * bott - work, 1)} ${t('detik', 's')}`} />
      </Stats>
      <Note>{t('Takt time = waktu kerja tersedia ÷ permintaan; irama yang harus diikuti lini. Bila ada proses lebih lama dari takt, pecah pekerjaannya, tambah operator di proses itu atau tambah waktu kerja.', 'Takt time = available working time ÷ demand: the pace the line must follow. If a step takes longer than takt, split its work, add an operator there or add working time.')}</Note>
    </div>
  )
}
