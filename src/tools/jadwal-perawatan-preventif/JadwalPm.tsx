import { Check, FileSpreadsheet, Plus, Trash2 } from 'lucide-react'
import { Field, Note, inputCls, num } from '@/components/tool/Form'
import { locale, useT } from '@/lib/i18n'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { cn } from '@/lib/utils'

type Unit = 'day' | 'week' | 'month'

interface Task {
  id: string
  machine: string
  task: string
  every: string
  unit: Unit
  last: string
  pic: string
  history: string[]
}

const blank = (): Task[] => [
  { id: rowId(), machine: 'Kompresor 1', task: 'Kuras tangki & cek oli', every: '1', unit: 'week', last: todayIso(), pic: '', history: [] },
  { id: rowId(), machine: 'Kompresor 1', task: 'Ganti filter udara', every: '3', unit: 'month', last: todayIso(), pic: '', history: [] },
  { id: rowId(), machine: 'Genset 100 kVA', task: 'Ganti oli & filter (atau tiap 250 jam)', every: '3', unit: 'month', last: todayIso(), pic: '', history: [] },
]

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function nextDue(last: string, every: number, unit: Unit) {
  const d = new Date(`${last}T00:00:00`)
  if (Number.isNaN(d.getTime()) || !(every > 0)) return null
  if (unit === 'day') d.setDate(d.getDate() + every)
  else if (unit === 'week') d.setDate(d.getDate() + every * 7)
  else {
    const day = d.getDate()
    d.setDate(1)
    d.setMonth(d.getMonth() + every)
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()))
  }
  return d
}

export default function JadwalPm() {
  const t = useT()
  const [tasks, setTasks] = useSaved<Task[]>('jadwal-perawatan-preventif', blank)
  const soon = 7
  const today = new Date(`${todayIso()}T00:00:00`)
  const set = (id: string, p: Partial<Task>) => setTasks(tasks.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const rows = tasks
    .map((x) => {
      const due = nextDue(x.last, num(x.every), x.unit)
      const days = due ? Math.round((due.getTime() - today.getTime()) / 86_400_000) : null
      return { x, due, days, status: days === null ? 'none' : days < 0 ? 'late' : days <= soon ? 'soon' : 'ok' }
    })
    .sort((a, b) => (a.days ?? 1e9) - (b.days ?? 1e9))
  const UNIT: Record<Unit, string> = { day: t('hari', 'days'), week: t('minggu', 'weeks'), month: t('bulan', 'months') }
  const late = rows.filter((r) => r.status === 'late').length
  const dueSoon = rows.filter((r) => r.status === 'soon').length

  // The next 12 months: which tasks fall in each (repeating from their next due date).
  const months = Array.from({ length: 12 }, (_, i) => new Date(today.getFullYear(), today.getMonth() + i, 1))
  const inMonth = (x: Task, m: Date) => {
    let d = nextDue(x.last, num(x.every), x.unit)
    let n = 0
    const end = new Date(m.getFullYear(), m.getMonth() + 1, 0)
    while (d && d <= end && n < 400) {
      if (d >= m) return true
      d = nextDue(iso(d), num(x.every), x.unit)
      n++
    }
    return false
  }

  return (
    <div className="space-y-5">
      <p className="text-sm">
        <b className="text-red-600 dark:text-red-400">{late}</b> {t('lewat jadwal', 'overdue')} · <b className="text-amber-600 dark:text-amber-400">{dueSoon}</b> {t(`jatuh tempo ≤ ${soon} hari`, `due within ${soon} days`)} · {tasks.length} {t('tugas', 'tasks')}
      </p>
      <ul className="space-y-2">
        {rows.map(({ x, due, days, status }) => (
          <li key={x.id} className={cn('space-y-2 rounded-xl border p-3', status === 'late' && 'border-red-500/60', status === 'soon' && 'border-amber-500/60')}>
            <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[1fr_1.4fr_5rem_7rem_9rem_7rem]">
              <Field numeric={false} label={t('Mesin / aset', 'Machine / asset')} value={x.machine} onChange={(v) => set(x.id, { machine: v })} />
              <Field numeric={false} label={t('Pekerjaan', 'Task')} value={x.task} onChange={(v) => set(x.id, { task: v })} />
              <Field label={t('Tiap', 'Every')} value={x.every} onChange={(v) => set(x.id, { every: v })} />
              <label className="space-y-1 text-xs font-medium text-muted-foreground">
                {t('Satuan', 'Unit')}
                <select value={x.unit} onChange={(e) => set(x.id, { unit: e.target.value as Unit })} className={inputCls}>
                  {(Object.keys(UNIT) as Unit[]).map((u) => (
                    <option key={u} value={u}>
                      {UNIT[u]}
                    </option>
                  ))}
                </select>
              </label>
              <Field numeric={false} type="date" label={t('Terakhir dikerjakan', 'Last done')} value={x.last} onChange={(v) => set(x.id, { last: v })} />
              <Field numeric={false} label="PIC" value={x.pic} onChange={(v) => set(x.id, { pic: v })} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className={cn('tabular-nums', status === 'late' && 'font-semibold text-red-600 dark:text-red-400', status === 'soon' && 'font-semibold text-amber-600 dark:text-amber-400')}>
                {due ? `${t('Berikutnya', 'Next')}: ${due.toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · ` : ''}
                {days === null ? '—' : days < 0 ? t(`lewat ${-days} hari`, `${-days} days overdue`) : days === 0 ? t('hari ini', 'today') : t(`${days} hari lagi`, `in ${days} days`)}
              </span>
              <span className="flex gap-2">
                <button type="button" onClick={() => set(x.id, { last: todayIso(), history: [todayIso(), ...x.history].slice(0, 50) })} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-sm hover:bg-muted">
                  <Check className="size-4" /> {t('Selesai hari ini', 'Done today')}
                </button>
                <button type="button" onClick={() => setTasks(tasks.filter((y) => y.id !== x.id))} className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Remove')}>
                  <Trash2 className="size-4" />
                </button>
              </span>
            </div>
            {x.history.length > 0 && <p className="text-xs text-muted-foreground">{t('Riwayat', 'History')}: {x.history.slice(0, 6).join(', ')}</p>}
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setTasks([...tasks, { id: rowId(), machine: '', task: '', every: '1', unit: 'month', last: todayIso(), pic: '', history: [] }])} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
        <Plus className="size-4" /> {t('Tugas', 'Task')}
      </button>

      <section className="space-y-2">
        <h3 className="font-semibold">{t('Kalender PM 12 bulan', '12-month PM calendar')}</h3>
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[44rem] text-xs">
            <thead className="bg-muted/50 text-muted-foreground">
              <tr>
                <th className="p-2 text-left font-medium">{t('Mesin — pekerjaan', 'Machine — task')}</th>
                {months.map((m) => (
                  <th key={m.getTime()} className="p-1 font-medium">
                    {m.toLocaleDateString(locale(), { month: 'short' })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.map((x) => (
                <tr key={x.id} className="border-t">
                  <td className="p-2">
                    {x.machine} — {x.task}
                  </td>
                  {months.map((m) => (
                    <td key={m.getTime()} className="p-1 text-center">
                      {inMonth(x, m) ? <span className="inline-block size-3 rounded-full bg-brand-fill" aria-label="PM" /> : ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <button
        type="button"
        onClick={() =>
          void saveXlsx(`jadwal-pm-${todayIso()}.xlsx`, [
            {
              name: 'PM',
              rows: [
                [t('Mesin', 'Machine'), t('Pekerjaan', 'Task'), t('Interval', 'Interval'), t('Terakhir', 'Last'), t('Berikutnya', 'Next'), t('Status', 'Status'), 'PIC'],
                ...rows.map(({ x, due, days }) => [x.machine, x.task, `${x.every} ${UNIT[x.unit]}`, x.last, due ? iso(due) : '', days === null ? '' : days < 0 ? t(`lewat ${-days} hari`, `${-days} d overdue`) : t(`${days} hari lagi`, `in ${days} d`), x.pic]),
              ],
            },
          ])
        }
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
      >
        <FileSpreadsheet className="size-4" /> Excel
      </button>
      <Note>{t('Tersimpan di perangkat ini. Interval jam operasi (misalnya oli genset tiap 250 jam) bisa diubah jadi hari dari rata-rata jam jalan per hari.', 'Saved on this device. Run-hour intervals (e.g. genset oil every 250 h) can be turned into days from average daily run hours.')}</Note>
    </div>
  )
}
