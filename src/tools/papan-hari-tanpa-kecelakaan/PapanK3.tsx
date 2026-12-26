import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num } from '@/components/tool/Form'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { todayIso } from '@/lib/ledger'
import { useNow, useWakeLock } from '@/lib/alarm'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// "X days without a lost-time accident" board for a factory or site TV:
// date of the last accident, company name, target and workforce → days
// counted from the calendar (updates itself at midnight), safe man-hours,
// progress to the target and the best record, shown full screen with the
// screen kept awake.

interface S { company: string; last: string; best: string; target: string; workers: string; hours: string; slogan: string }
const DAY = 86_400_000
const dayStart = (iso: string) => new Date(`${iso}T00:00`).getTime()

export default function PapanK3() {
  const t = useT()
  const [s, setS] = useSaved<S>('papan-hari-tanpa-kecelakaan', () => ({ company: 'PT Maju Selamat', last: addDays(todayIso(), -128), best: '365', target: '500', workers: '250', hours: '8', slogan: 'Utamakan Keselamatan, Pulang dengan Selamat' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const stage = useStage()
  useWakeLock(stage.full)
  const now = useNow(60_000)
  const today = new Date(now)
  const midnight = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  const days = Math.max(0, Math.round((midnight - dayStart(s.last)) / DAY))
  const target = num(s.target)
  const best = Math.max(num(s.best), days)
  const manHours = days * num(s.workers) * num(s.hours)
  const pct = target ? Math.min(100, (days / target) * 100) : 0
  const [sure, setSure] = useState(false)
  const reset = () => {
    if (!sure) { setSure(true); return }
    setSure(false)
    if (days > num(s.best)) setS({ ...s, best: String(days), last: todayIso() }); else setS({ ...s, last: todayIso() }) }
  const dateLabel = today.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="space-y-5">
      <Stage stage={stage} title={s.company} className="rounded-xl border">
        <div className={`flex flex-col items-center justify-center gap-3 bg-[#0b3d1a] text-center text-white ${stage.full ? 'flex-1 rounded-xl' : 'rounded-xl px-4 py-8'}`}>
          <p className="text-lg font-semibold uppercase tracking-widest text-white/80 sm:text-2xl">{s.company}</p>
          <p className={`font-bold leading-none tabular-nums text-[#c8f03c] ${stage.full ? 'text-[min(34vw,42vh)]' : 'text-8xl sm:text-9xl'}`}>{fmt(days, 0)}</p>
          <p className={`font-semibold uppercase ${stage.full ? 'text-[min(5vw,6vh)]' : 'text-xl sm:text-3xl'}`}>{t('Hari tanpa kecelakaan kerja', 'Days without a lost-time accident')}</p>
          <div className={`grid grid-cols-3 gap-6 text-white/85 ${stage.full ? 'text-[min(2.4vw,3vh)]' : 'text-sm'}`}>
            <div><p className="font-bold tabular-nums">{fmt(manHours, 0)}</p><p className="text-white/60">{t('jam kerja aman', 'safe man-hours')}</p></div>
            <div><p className="font-bold tabular-nums">{fmt(best, 0)}</p><p className="text-white/60">{t('rekor terbaik', 'best record')}</p></div>
            <div><p className="font-bold tabular-nums">{target ? fmt(target, 0) : '–'}</p><p className="text-white/60">{t('target hari', 'target days')}</p></div>
          </div>
          {target > 0 && <div className="h-3 w-2/3 overflow-hidden rounded-full bg-white/15"><div className="h-full bg-[#c8f03c]" style={{ width: `${pct}%` }} /></div>}
          <p className={`max-w-3xl font-medium text-white/90 ${stage.full ? 'text-[min(2.8vw,3.5vh)]' : 'text-base'}`}>{s.slogan}</p>
          <p className="text-xs text-white/50">{t(`Kecelakaan terakhir ${new Date(dayStart(s.last)).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} · ${dateLabel}`, `Last accident ${new Date(dayStart(s.last)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} · ${dateLabel}`)}</p>
        </div>
      </Stage>
      <div className="flex flex-wrap gap-2">
        <StageButton onClick={stage.enter} />
        <button type="button" onClick={reset} onBlur={() => setSure(false)} className="inline-flex h-10 items-center rounded-lg border px-3 text-sm text-red-500">{sure ? t('Yakin? Klik sekali lagi untuk mulai dari 0', 'Sure? Click again to restart at 0') : t('Ada kecelakaan hari ini (mulai dari 0)', 'Accident today (restart at 0)')}</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nama perusahaan / proyek', 'Company / project')} numeric={false} value={s.company} onChange={set('company')} />
        <Field label={t('Tanggal kecelakaan terakhir', 'Last accident date')} type="date" numeric={false} value={s.last} onChange={(v) => setS({ ...s, last: v || todayIso() })} />
        <Field label={t('Target (hari)', 'Target (days)')} value={s.target} onChange={set('target')} />
        <Field label={t('Rekor terbaik (hari)', 'Best record (days)')} value={s.best} onChange={set('best')} />
        <Field label={t('Jumlah pekerja', 'Workers')} value={s.workers} onChange={set('workers')} />
        <Field label={t('Jam kerja per hari', 'Hours per day')} value={s.hours} onChange={set('hours')} />
        <div className="col-span-2"><Field label={t('Slogan', 'Slogan')} numeric={false} value={s.slogan} onChange={set('slogan')} /></div>
      </div>
      <Stats cols={3}>
        <Stat label={t('Hari aman', 'Safe days')} value={fmt(days, 0)} tone="good" />
        <Stat label={t('Jam kerja aman', 'Safe man-hours')} value={fmt(manHours, 0)} sub={t('pekerja × jam × hari', 'workers × hours × days')} />
        <Stat label={t('Menuju target', 'Toward target')} value={target ? `${fmt(pct, 0)}%` : '–'} sub={target && days < target ? t(`${fmt(target - days, 0)} hari lagi`, `${fmt(target - days, 0)} days to go`) : undefined} />
      </Stats>
      <Note>{t('Hari dihitung dari tanggal kalender dan bertambah sendiri lewat tengah malam selama halaman terbuka; layar dijaga tetap menyala saat layar penuh. Untuk TV pabrik, buka di browser TV atau laptop yang tersambung HDMI, lalu tekan Layar penuh. Jam kerja aman di sini perkiraan; untuk laporan resmi pakai data absensi.', 'Days come from the calendar and tick over at midnight while the page is open; the screen is kept awake in full screen. For a factory TV, open it in the TV’s browser or on a laptop over HDMI and press Full screen. Safe man-hours here are an estimate; use attendance data for official reports.')}</Note>
    </div>
  )
}

function addDays(iso: string, n: number) {
  const d = new Date(`${iso}T12:00`)
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
