import { useEffect, useMemo, useRef, useState } from 'react'
import { BellRing, Check, Flame, Plus, Trash2 } from 'lucide-react'
import { BackupBar } from '@/components/tool/BackupBar'
import { Field, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { todayIso } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { hijriMonthLength, toGregorian, toHijri } from '@/tools/hijriah/hijri'
import { heatmap, juzOfPage, khatamStats, longestStreak, QURAN_PAGES, rate, streak, toggleDay, type Habit, type Khatam } from './habits'
import { deleteHabit, deletePlan, listHabits, listPlans, newId, saveHabit, savePlan } from './store'

const TOOL = 'kebiasaan'
const fmtDay = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
const n1 = (n: number) => n.toLocaleString(locale(), { maximumFractionDigits: 1 })

interface Backup {
  habits: Habit[]
  plans: Khatam[]
}

export default function Kebiasaan() {
  const t = useT()
  const [tab, setTab] = useState<'habit' | 'khatam'>('habit')
  const [habits, setHabits] = useState<Habit[]>([])
  const [plans, setPlans] = useState<Khatam[]>([])
  const reload = async () => {
    setHabits(await listHabits())
    setPlans(await listPlans())
  }
  useEffect(() => {
    void reload()
  }, [])
  useReminders(habits)

  return (
    <div className="space-y-6">
      <Segmented
        label=""
        value={tab}
        onChange={setTab}
        options={[
          { value: 'habit', label: t('Kebiasaan', 'Habits') },
          { value: 'khatam', label: t('Target khatam', 'Quran plan') },
        ]}
      />
      {tab === 'habit' ? <Habits habits={habits} reload={reload} /> : <KhatamPlans plans={plans} reload={reload} />}
      <BackupBar
        tool={TOOL}
        hasData={habits.length + plans.length > 0}
        getData={(): Backup => ({ habits, plans })}
        onRestore={async (d: Backup) => {
          for (const h of habits) await deleteHabit(h.id)
          for (const p of plans) await deletePlan(p.id)
          for (const h of d.habits ?? []) await saveHabit(h)
          for (const p of d.plans ?? []) await savePlan(p)
          await reload()
        }}
      />
      <p className="text-xs text-muted-foreground">{t('Data hanya tersimpan di browser ini; cadangkan secara berkala.', 'Data stays in this browser only; back it up from time to time.')}</p>
    </div>
  )
}

/** Notifications while this page is open (the site has no server to wake a closed tab). */
function useReminders(habits: Habit[]) {
  const fired = useRef(new Set<string>())
  useEffect(() => {
    const timed = habits.filter((h) => h.remind)
    if (!timed.length || typeof Notification === 'undefined' || Notification.permission !== 'granted') return
    const tick = () => {
      const d = new Date()
      const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      const today = todayIso()
      for (const h of timed) {
        const key = `${h.id}|${today}`
        if (h.remind <= hm && !h.days.includes(today) && !fired.current.has(key)) {
          fired.current.add(key)
          try {
            new Notification(h.name)
          } catch {
            /* notifications blocked */
          }
        }
      }
    }
    tick()
    const id = window.setInterval(tick, 30_000)
    return () => window.clearInterval(id)
  }, [habits])
}

function Habits({ habits, reload }: { habits: Habit[]; reload: () => Promise<void> }) {
  const t = useT()
  const today = todayIso()
  const [adding, setAdding] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [freq, setFreq] = useState<'daily' | 'weekly'>('daily')
  const [perWeek, setPerWeek] = useState('3')
  const [remind, setRemind] = useState('')
  const [perm, setPerm] = useState(() => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission))

  async function update(h: Habit) {
    await saveHabit(h)
    await reload()
  }
  async function add() {
    if (!name.trim()) return
    if (remind && perm === 'default') setPerm(await Notification.requestPermission())
    await saveHabit({ id: newId(), createdAt: Date.now(), name: name.trim(), freq, perWeek: Math.min(7, Math.max(1, Math.round(num(perWeek)) || 3)), days: [], remind })
    setName('')
    setRemind('')
    setAdding(false)
    await reload()
  }

  return (
    <div className="space-y-4">
      <div className="flex">
        <button type="button" onClick={() => setAdding((a) => !a)} className="ml-auto inline-flex items-center gap-1 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          <Plus className="size-4" /> {t('Kebiasaan baru', 'New habit')}
        </button>
      </div>
      {adding && (
        <form
          className="space-y-4 rounded-xl border p-4"
          onSubmit={(e) => {
            e.preventDefault()
            void add()
          }}
        >
          <Field label={t('Nama kebiasaan', 'Habit')} value={name} onChange={setName} numeric={false} placeholder={t('Salat Duha, olahraga, baca 10 halaman…', 'Run, read 10 pages, drink water…')} />
          <div className="flex flex-wrap items-end gap-4">
            <Segmented
              label={t('Seberapa sering', 'How often')}
              value={freq}
              onChange={setFreq}
              options={[
                { value: 'daily', label: t('Tiap hari', 'Daily') },
                { value: 'weekly', label: t('Mingguan', 'Weekly') },
              ]}
            />
            {freq === 'weekly' && <Field label={t('Kali per minggu', 'Times a week')} value={perWeek} onChange={setPerWeek} className="w-32" />}
            <label className="space-y-1 text-sm">
              <span className="block font-medium">{t('Pengingat (opsional)', 'Reminder (optional)')}</span>
              <input type="time" value={remind} onChange={(e) => setRemind(e.target.value)} className={cn(inputCls, 'w-36')} />
            </label>
          </div>
          {remind && <p className="text-xs text-muted-foreground">{t('Pengingat muncul sebagai notifikasi selama halaman ini terbuka (di tab atau aplikasi terpasang); situs ini tidak punya server untuk membangunkan tab yang tertutup.', 'Reminders appear as notifications while this page is open (in a tab or the installed app); the site has no server to wake a closed tab.')}</p>}
          {remind && perm === 'denied' && <p className="text-xs text-red-600">{t('Notifikasi diblokir di browser ini.', 'Notifications are blocked in this browser.')}</p>}
          <button type="submit" disabled={!name.trim()} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
            {t('Simpan', 'Save')}
          </button>
        </form>
      )}
      <ul className="space-y-3">
        {habits.map((h) => {
          const done = h.days.includes(today)
          const weekCount = h.freq === 'weekly' ? h.days.filter((d) => d <= today && heatWeek(d) === heatWeek(today)).length : 0
          return (
            <li key={h.id} className="rounded-xl border p-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label={done ? t('Batalkan hari ini', 'Unmark today') : t('Tandai hari ini', 'Mark today')}
                  aria-pressed={done}
                  onClick={() => void update({ ...h, days: toggleDay(h.days, today) })}
                  className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl border', done && 'border-transparent bg-brand-fill text-brand-ink')}
                >
                  {done && <Check className="size-5" />}
                </button>
                <button type="button" onClick={() => setOpen(open === h.id ? null : h.id)} className="min-w-0 flex-1 text-left">
                  <span className="block truncate font-medium">{h.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {h.freq === 'daily' ? t('Tiap hari', 'Daily') : t(`${weekCount}/${h.perWeek} minggu ini`, `${weekCount}/${h.perWeek} this week`)}
                    {h.remind ? ` · ${h.remind}` : ''}
                  </span>
                </button>
                <span className="inline-flex items-center gap-1 text-sm font-semibold tabular-nums" title={h.freq === 'daily' ? t('Streak (hari)', 'Streak (days)') : t('Streak (minggu)', 'Streak (weeks)')}>
                  <Flame className={cn('size-4', streak(h, today) > 0 ? 'text-orange-500' : 'text-muted-foreground')} />
                  {streak(h, today)}
                  <span className="text-xs font-normal text-muted-foreground">{h.freq === 'daily' ? t('hari', 'd') : t('mgg', 'w')}</span>
                </span>
              </div>
              {open === h.id && <HabitDetail habit={h} today={today} onChange={update} onDelete={async () => {
                if (!window.confirm(t(`Hapus "${h.name}" beserta riwayatnya?`, `Delete "${h.name}" and its history?`))) return
                await deleteHabit(h.id)
                await reload()
              }} />}
            </li>
          )
        })}
      </ul>
      {habits.length === 0 && <p className="text-sm text-muted-foreground">{t('Belum ada kebiasaan. Tambah satu, lalu centang tiap hari.', 'No habits yet. Add one and tick it each day.')}</p>}
    </div>
  )
}

const heatWeek = (iso: string) => Math.floor((Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000 + 3) / 7)

function HabitDetail({ habit, today, onChange, onDelete }: { habit: Habit; today: string; onChange: (h: Habit) => Promise<void>; onDelete: () => void }) {
  const t = useT()
  const grid = useMemo(() => heatmap(habit.days, today, 20), [habit.days, today])
  const [day, setDay] = useState(today)
  return (
    <div className="mt-3 space-y-3 border-t pt-3">
      <div className="overflow-x-auto" aria-label={t('Kalender panas 20 minggu', '20-week heat calendar')}>
        <div className="flex gap-1">
          {grid.map((col, i) => (
            <div key={i} className="flex flex-col gap-1">
              {col.map((v, j) => (
                <span key={j} className={cn('size-3 rounded-sm', v === null ? 'bg-transparent' : v ? 'bg-brand-fill' : 'bg-muted')} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {t('Streak terpanjang', 'Longest streak')}: {longestStreak(habit)} {habit.freq === 'daily' ? t('hari', 'days') : t('minggu', 'weeks')} · {t('30 hari terakhir', 'Last 30 days')}: {Math.round(rate(habit, today) * 100)}% · {t('Total centang', 'Total ticks')}: {habit.days.length}
      </p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="space-y-1 text-sm">
          <span className="block text-xs text-muted-foreground">{t('Centang hari lain', 'Mark another day')}</span>
          <input type="date" value={day} max={today} onChange={(e) => setDay(e.target.value)} className={cn(inputCls, 'w-44')} />
        </label>
        <button type="button" disabled={!day || day > today} onClick={() => void onChange({ ...habit, days: toggleDay(habit.days, day) })} className="rounded-xl border px-3 py-2 text-sm hover:bg-muted disabled:opacity-50">
          {habit.days.includes(day) ? t('Batalkan', 'Unmark') : t('Tandai', 'Mark')} {fmtDay(day)}
        </button>
        <button type="button" onClick={onDelete} className="ml-auto inline-flex items-center gap-1 text-sm text-red-600">
          <Trash2 className="size-4" /> {t('Hapus', 'Delete')}
        </button>
      </div>
    </div>
  )
}

/** The next Ramadan (or the current one) as [first day, last day] ISO dates. */
function nextRamadan(): [string, string] | null {
  const now = new Date()
  const todayUtc = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
  const y = toHijri(todayUtc).year
  for (const year of [y, y + 1]) {
    const a = toGregorian({ year, month: 9, day: 1 })
    const b = toGregorian({ year, month: 9, day: hijriMonthLength(year, 9) })
    if (a && b && b >= todayUtc) return [a.toISOString().slice(0, 10), b.toISOString().slice(0, 10)]
  }
  return null
}

function KhatamPlans({ plans, reload }: { plans: Khatam[]; reload: () => Promise<void> }) {
  const t = useT()
  const today = todayIso()
  const [adding, setAdding] = useState(plans.length === 0)
  const [times, setTimes] = useState(1)
  const [target, setTarget] = useState('')
  const [before, setBefore] = useState('')
  const ramadan = useMemo(nextRamadan, [])

  function preset(n: number) {
    setTimes(n)
    if (ramadan) setTarget(ramadan[1])
  }
  async function create() {
    const start = ramadan && target === ramadan[1] && ramadan[0] > today ? ramadan[0] : today
    if (!target || target < today) return
    const page = Math.min(QURAN_PAGES - 1, Math.max(0, Math.round(num(before))))
    await savePlan({ id: newId(), createdAt: Date.now(), times, start, target, before: page, log: [] })
    setAdding(false)
    await reload()
  }

  return (
    <div className="space-y-4">
      {plans.map((p) => (
        <PlanCard key={p.id} plan={p} today={today} reload={reload} />
      ))}
      {!adding && (
        <button type="button" onClick={() => setAdding(true)} className="inline-flex items-center gap-1 rounded-xl border px-4 py-2 text-sm hover:bg-muted">
          <Plus className="size-4" /> {t('Rencana baru', 'New plan')}
        </button>
      )}
      {adding && (
        <form
          className="space-y-4 rounded-xl border p-4"
          onSubmit={(e) => {
            e.preventDefault()
            void create()
          }}
        >
          <h3 className="text-sm font-semibold">{t('Rencana khatam Al-Qur’an', 'Quran reading plan')}</h3>
          {ramadan && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">{t('Preset Ramadan', 'Ramadan preset')}:</span>
              {[1, 2, 3].map((n) => (
                <button key={n} type="button" onClick={() => preset(n)} className={cn('rounded-full border px-3 py-1 text-xs', times === n && target === ramadan[1] && 'bg-muted font-medium')}>
                  {t(`Khatam ${n}×`, `${n}× in Ramadan`)}
                </button>
              ))}
              <span className="text-xs text-muted-foreground">
                {fmtDay(ramadan[0])} – {fmtDay(ramadan[1])}
              </span>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <Segmented
              label={t('Berapa kali khatam', 'Complete readings')}
              value={String(times)}
              onChange={(v) => setTimes(Number(v))}
              options={['1', '2', '3'].map((v) => ({ value: v, label: `${v}×` }))}
            />
            <label className="space-y-1 text-sm">
              <span className="block font-medium">{t('Tanggal target', 'Target date')}</span>
              <input type="date" value={target} min={today} onChange={(e) => setTarget(e.target.value)} className={inputCls} />
            </label>
            <Field label={t('Halaman sekarang (0 = mulai)', 'Current page (0 = start)')} value={before} onChange={setBefore} hint={before ? `${t('Juz', 'Juz')} ${juzOfPage(Math.round(num(before)) + 1)}` : undefined} />
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={!target || target < today} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
              {t('Buat rencana', 'Create plan')}
            </button>
            {plans.length > 0 && (
              <button type="button" onClick={() => setAdding(false)} className="rounded-xl border px-4 py-2 text-sm hover:bg-muted">
                {t('Batal', 'Cancel')}
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">{t(`Hitungan memakai ${QURAN_PAGES} halaman Mushaf standar (30 juz ≈ 20 halaman).`, `Counted on the ${QURAN_PAGES}-page standard mushaf (30 juz ≈ 20 pages each).`)}</p>
        </form>
      )}
    </div>
  )
}

function PlanCard({ plan, today, reload }: { plan: Khatam; today: string; reload: () => Promise<void> }) {
  const t = useT()
  const s = khatamStats(plan, today)
  const [pages, setPages] = useState('')
  const todayRead = plan.log.filter((l) => l.date === today).reduce((a, l) => a + l.pages, 0)
  async function log(n: number) {
    if (!(n > 0)) return
    await savePlan({ ...plan, log: [...plan.log, { date: today, pages: n }] })
    setPages('')
    await reload()
  }
  const pct = Math.min(100, (s.read / s.total) * 100)
  return (
    <section className="space-y-4 rounded-xl border p-4">
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <h3 className="font-semibold">{t(`Khatam ${plan.times}×`, `${plan.times}× complete reading`)}</h3>
          <p className="text-xs text-muted-foreground">
            {t('Target', 'Target')} {fmtDay(plan.target)} · {s.left <= 0 ? t('Khatam, alhamdulillah ✓', 'Completed ✓') : t(`${s.daysLeft} hari lagi`, `${s.daysLeft} days left`)}
          </p>
        </div>
        <button
          type="button"
          aria-label={t('Hapus rencana', 'Delete plan')}
          onClick={() => {
            if (!window.confirm(t('Hapus rencana ini beserta catatan bacaan?', 'Delete this plan and its reading log?'))) return
            void deletePlan(plan.id).then(reload)
          }}
          className="rounded p-1 text-muted-foreground hover:bg-muted"
        >
          <Trash2 className="size-4" />
        </button>
      </div>
      <div>
        <div className="h-2 rounded bg-muted">
          <div className="h-2 rounded bg-brand-fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1 text-xs text-muted-foreground tabular-nums">
          {s.read}/{s.total} {t('halaman', 'pages')} · {t('sisa', 'left')} {s.left} · {t('sekarang halaman', 'now on page')} {s.currentPage} ({t('juz', 'juz')} {s.currentJuz})
        </p>
      </div>
      {s.left > 0 && (
        <div className="grid gap-3 rounded-xl bg-muted/40 p-3 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">{t('Per hari', 'Per day')}</p>
            <p className="text-xl font-semibold tabular-nums">{n1(s.perDay)} <span className="text-sm font-normal">{t('hlm', 'pp')}</span></p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{t('Per salat (5×)', 'Per prayer (5×)')}</p>
            <p className="text-xl font-semibold tabular-nums">{n1(s.perSalat)} <span className="text-sm font-normal">{t('hlm', 'pp')}</span></p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{t('Perkiraan khatam', 'Estimated finish')}</p>
            <p className={cn('text-sm font-semibold', s.eta && !s.onTrack && 'text-red-600 dark:text-red-400')}>
              {s.eta ? fmtDay(s.eta) : t('catat bacaan dulu', 'log some reading first')}
            </p>
            {s.eta && <p className="text-xs text-muted-foreground">{s.onTrack ? t('sesuai target', 'on track') : t('di belakang target', 'behind target')} · {n1(s.pace)} {t('hlm/hari (7 hari)', 'pp/day (7 days)')}</p>}
          </div>
        </div>
      )}
      {s.left > 0 && (
        <div className="flex flex-wrap items-end gap-2">
          <Field label={t('Catat bacaan hari ini (halaman)', 'Log today’s reading (pages)')} value={pages} onChange={setPages} className="w-56" />
          <button type="button" onClick={() => void log(Math.min(s.left, Math.round(num(pages))))} disabled={!(num(pages) >= 1)} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
            {t('Catat', 'Log')}
          </button>
          {[1, 5, 10].map((n) => (
            <button key={n} type="button" onClick={() => void log(n)} className="rounded-xl border px-3 py-2 text-sm hover:bg-muted">
              +{n}
            </button>
          ))}
          {todayRead > 0 && (
            <button type="button" onClick={() => void savePlan({ ...plan, log: plan.log.filter((l) => l.date !== today) }).then(reload)} className="text-xs text-muted-foreground underline">
              {t(`Hari ini ${todayRead} hlm · ulangi`, `Today ${todayRead} pp · reset`)}
            </button>
          )}
        </div>
      )}
      <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <BellRing className="size-3" /> {t('Perkiraan memakai rata-rata 7 hari terakhir.', 'The estimate uses the average of the last 7 days.')}
      </p>
    </section>
  )
}
