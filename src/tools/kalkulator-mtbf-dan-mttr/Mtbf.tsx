import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Machine reliability from a breakdown log: the period, planned running
// hours per day and each breakdown (date, repair minutes, cause) → MTBF,
// MTTR, inherent availability, failure rate, the chance of running a given
// number of hours without a breakdown, and the causes that cost most.

interface Fail { id: string; date: string; min: string; cause: string }
interface S { machine: string; days: string; hours: string; t: string; fails: Fail[] }

export default function Mtbf() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-mtbf-dan-mttr', () => ({ machine: 'Mesin press #2', days: '30', hours: '16', t: '100', fails: [
    { id: rowId(), date: '2026-12-02', min: '45', cause: 'Seal hidrolik bocor' },
    { id: rowId(), date: '2026-12-08', min: '120', cause: 'Motor overheat' },
    { id: rowId(), date: '2026-12-15', min: '30', cause: 'Sensor posisi' },
    { id: rowId(), date: '2026-12-21', min: '60', cause: 'Seal hidrolik bocor' },
  ] }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const n = s.fails.length
  const planned = dec(s.days) * dec(s.hours)
  const repair = s.fails.reduce((a, f) => a + dec(f.min), 0) / 60
  const up = Math.max(0, planned - repair)
  const mtbf = n ? up / n : up
  const mttr = n ? repair / n : 0
  const avail = mtbf + mttr ? mtbf / (mtbf + mttr) : 1
  const T = dec(s.t)
  const rel = mtbf ? Math.exp(-T / mtbf) : 0
  const causes = Object.entries(s.fails.reduce<Record<string, [number, number]>>((a, f) => { const k = f.cause.trim() || '-'; const c = a[k] ?? [0, 0]; return { ...a, [k]: [c[0] + 1, c[1] + dec(f.min)] } }, {})).sort((a, b) => b[1][1] - a[1][1])
  const upd = (id: string, k: keyof Fail, v: string) => setS({ ...s, fails: s.fails.map((f) => (f.id === id ? { ...f, [k]: v } : f)) })

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Mesin', 'Machine')} numeric={false} value={s.machine} onChange={set('machine')} />
        <Field label={t('Periode (hari)', 'Period (days)')} value={s.days} onChange={set('days')} />
        <Field label={t('Jam operasi per hari', 'Running hours per day')} value={s.hours} onChange={set('hours')} />
      </div>
      <div className="space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">{t(`Catatan kerusakan (${n})`, `Breakdown log (${n})`)}</p>
        {s.fails.map((f) => (
          <div key={f.id} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <input type="date" className={`${inputCls} w-40 max-w-40`} value={f.date} onChange={(e) => upd(f.id, 'date', e.target.value)} aria-label={t('Tanggal', 'Date')} />
            <input className={`${inputCls} w-24 max-w-24`} inputMode="decimal" value={f.min} onChange={(e) => upd(f.id, 'min', e.target.value)} aria-label={t('Lama perbaikan (menit)', 'Repair minutes')} placeholder={t('menit', 'min')} />
            <input className={`${inputCls} min-w-0 flex-1 basis-40`} value={f.cause} onChange={(e) => upd(f.id, 'cause', e.target.value)} aria-label={t('Penyebab', 'Cause')} placeholder={t('penyebab', 'cause')} />
            <button type="button" onClick={() => setS({ ...s, fails: s.fails.filter((x) => x.id !== f.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, fails: [...s.fails, { id: rowId(), date: new Date().toISOString().slice(0, 10), min: '', cause: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah kerusakan', 'Add breakdown')}</button>
        <p className="text-xs text-muted-foreground">{t('Lama perbaikan dihitung dari mesin berhenti sampai jalan lagi (menit).', 'Repair time runs from the stop until the machine runs again (minutes).')}</p>
      </div>
      <Stats cols={4}>
        <Stat label="MTBF" value={`${fmt(mtbf, 1)} ${t('jam', 'h')}`} sub={t('rata-rata waktu antar kerusakan', 'mean time between failures')} />
        <Stat label="MTTR" value={`${fmt(mttr * 60, 0)} ${t('menit', 'min')}`} sub={t('rata-rata waktu perbaikan', 'mean time to repair')} />
        <Stat label={t('Ketersediaan', 'Availability')} value={`${fmt(avail * 100, 1)}%`} sub="MTBF ÷ (MTBF + MTTR)" tone={avail >= 0.95 ? 'good' : 'bad'} />
        <Stat label={t('Laju kerusakan', 'Failure rate')} value={`${fmt(mtbf ? 1000 / mtbf : 0, 2)}`} sub={t('kerusakan per 1.000 jam', 'failures per 1,000 h')} />
      </Stats>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="max-w-56"><Field label={t('Peluang jalan tanpa rusak selama (jam)', 'Chance of running without failure for (h)')} value={s.t} onChange={set('t')} /></div>
        <Stats cols={2}><Stat label={t("Keandalan R(t)", "Reliability R(t)")} value={`${fmt(rel * 100, 1)}%`} sub="e^(−t / MTBF)" tone={rel >= 0.8 ? "good" : "bad"} /></Stats>
      </div>
      {causes.length > 0 && <div className="rounded-lg border">
        <p className="border-b px-3 py-2 text-sm font-medium">{t('Penyebab, urut menit hilang', 'Causes by minutes lost')}</p>
        {causes.map(([k, [c, m]]) => <div key={k} className="flex items-center gap-2 px-3 py-1 text-sm"><span className="min-w-0 flex-1 truncate">{k}</span><span className="tabular-nums text-muted-foreground">{c}×</span><span className="w-20 text-right tabular-nums">{fmt(m, 0)} {t('mnt', 'min')}</span><div className="h-2 w-24 rounded bg-muted/40"><div className="h-full rounded bg-red-500" style={{ width: `${repair ? (m / 60 / repair) * 100 : 0}%` }} /></div></div>)}
      </div>}
      <Note>{t('MTBF = waktu jalan ÷ jumlah kerusakan; MTTR = total waktu perbaikan ÷ jumlah kerusakan. Keandalan memakai anggapan laju kerusakan tetap (distribusi eksponensial), cocok untuk kerusakan acak, kurang tepat untuk komponen yang aus.', 'MTBF = running time ÷ number of failures; MTTR = total repair time ÷ number of failures. Reliability assumes a constant failure rate (exponential), which suits random failures better than wear-out.')}</Note>
    </div>
  )
}
