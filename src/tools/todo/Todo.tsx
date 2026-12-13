import { useEffect, useMemo, useRef, useState } from 'react'
import { Bell, ChevronDown, ChevronRight, Plus, Repeat as RepeatIcon, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BackupBar } from '@/components/tool/BackupBar'
import { CopyButton } from '@/components/tool/CopyButton'
import { SyncPanel } from '@/components/tool/SyncPanel'
import { askNotify, backgroundNote, notify, ringUntilStopped, unlockAudio, useNow } from '@/lib/alarm'
import { collection, useCollection } from '@/lib/sync'
import { locale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { asText, blankTask, COL, inView, nextOccurrence, quickParse, repeatName, sortTasks, todayIso, type Priority, type Repeat, type Task, type View } from './tasks'

const store = collection<Task>(COL)
const PRIO_CLASS = ['', 'text-sky-500', 'text-amber-500', 'text-destructive']
const waLink = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`

export default function Todo() {
  const t = useT()
  const [tasks, loaded] = useCollection<Task>(COL)
  const [view, setView] = useState<View>('today')
  const [list, setList] = useState('')
  const [tag, setTag] = useState('')
  const [quick, setQuick] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [ringing, setRinging] = useState<Task | null>(null)
  const stop = useRef<(() => void) | null>(null)
  const now = useNow(15_000)
  const today = todayIso(new Date(now))

  const lists = useMemo(() => [...new Set(tasks.map((x) => x.list).filter(Boolean))].sort(), [tasks])
  const tags = useMemo(() => [...new Set(tasks.flatMap((x) => x.tags))].sort(), [tasks])
  const shown = useMemo(
    () => tasks.filter((x) => inView(x, view, today) && (!list || x.list === list) && (!tag || x.tags.includes(tag))).sort(sortTasks),
    [tasks, view, list, tag, today],
  )
  const counts = useMemo(() => {
    const c = { today: 0, week: 0, all: 0, done: 0 } as Record<View, number>
    for (const x of tasks) for (const v of ['today', 'week', 'all', 'done'] as View[]) if (inView(x, v, today)) c[v]++
    return c
  }, [tasks, today])

  // Reminders: a task with a due date and time rings once when that minute comes.
  useEffect(() => {
    const d = new Date(now)
    const stamp = `${todayIso(d)} ${d.toTimeString().slice(0, 5)}`
    const due = tasks.find((x) => !x.done && x.due && x.time && `${x.due} ${x.time}` <= stamp && x.reminded !== `${x.due} ${x.time}`)
    if (!due) return
    void store.put(due.id, { ...due, reminded: `${due.due} ${due.time}` })
    // Only ring for reminders from the last hour; older ones are just marked.
    if (Date.now() - new Date(`${due.due}T${due.time}`).getTime() > 3_600_000) return
    stop.current?.()
    stop.current = ringUntilStopped('chime', 0.6, 30_000)
    setRinging(due)
    notify(due.title, `${due.due} ${due.time}`)
  }, [now, tasks])

  const put = (task: Task) => store.put(task.id, task)

  async function toggle(task: Task) {
    const done = !task.done
    await put({ ...task, done, doneAt: done ? Date.now() : undefined })
    if (done) {
      const next = nextOccurrence(task)
      if (next) await put(next)
    }
  }

  async function add() {
    const p = quickParse(quick)
    if (!p.title) return
    if (p.time) {
      unlockAudio()
      void askNotify()
    }
    const task = { ...blankTask(list), ...p, tags: [...new Set([...(p.tags ?? []), ...(tag ? [tag] : [])])] }
    if (view === 'today' && !task.due) task.due = today
    setQuick('')
    await put(task)
  }

  const fmtDue = (x: Task) => {
    if (!x.due) return ''
    const label = x.due === today ? t('Hari ini', 'Today') : x.due < today ? new Date(`${x.due}T12:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' }) : new Date(`${x.due}T12:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' })
    return label + (x.time ? ` ${x.time}` : '')
  }

  const viewName: Record<View, string> = { today: t('Hari ini', 'Today'), week: t('7 hari', '7 days'), all: t('Semua', 'All'), done: t('Selesai', 'Done') }
  const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm'
  const text = asText(shown)

  return (
    <div className="space-y-4">
      {ringing && (
        <button
          className="flex w-full items-center gap-3 rounded-2xl bg-brand-fill p-4 text-left font-semibold text-brand-ink"
          onClick={() => {
            stop.current?.()
            setRinging(null)
          }}
        >
          <Bell className="shrink-0" /> {ringing.title} · {ringing.time}
          <span className="ml-auto text-sm font-normal">{t('Ketuk untuk berhenti', 'Tap to stop')}</span>
        </button>
      )}

      <div className="flex flex-wrap gap-1 rounded-xl border bg-muted/60 p-1">
        {(['today', 'week', 'all', 'done'] as View[]).map((v) => (
          <button key={v} onClick={() => setView(v)} className={cn('rounded-lg px-3 py-1.5 text-sm', view === v ? 'bg-background font-medium shadow-sm' : 'text-muted-foreground')}>
            {viewName[v]} <span className="font-mono text-xs text-muted-foreground">{counts[v]}</span>
          </button>
        ))}
      </div>

      {(lists.length > 0 || tags.length > 0) && (
        <div className="flex flex-wrap gap-1.5 text-xs">
          {lists.map((l) => (
            <button key={l} onClick={() => setList(list === l ? '' : l)} className={cn('rounded-full border px-2.5 py-1', list === l ? 'border-brand-2 bg-brand-2/15' : 'text-muted-foreground')}>
              {l}
            </button>
          ))}
          {tags.map((g) => (
            <button key={g} onClick={() => setTag(tag === g ? '' : g)} className={cn('rounded-full border px-2.5 py-1 font-mono', tag === g ? 'border-brand-2 bg-brand-2/15' : 'text-muted-foreground')}>
              #{g}
            </button>
          ))}
        </div>
      )}

      {view !== 'done' && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            void add()
          }}
        >
          <input
            className={field}
            value={quick}
            onChange={(e) => setQuick(e.target.value)}
            placeholder={t('Tambah tugas… mis. "Bayar listrik besok 09:00 #rumah !!"', 'Add a task… e.g. "Pay the bill tomorrow 09:00 #home !!"')}
          />
          <Button type="submit" disabled={!quick.trim()}>
            <Plus /> {t('Tambah', 'Add')}
          </Button>
        </form>
      )}

      <ul className="space-y-2">
        {shown.map((x) => {
          const isOpen = open === x.id
          const late = !x.done && x.due && (x.due < today || (x.due === today && x.time && x.time < new Date(now).toTimeString().slice(0, 5)))
          return (
            <li key={x.id} className={cn('rounded-xl border bg-card', isOpen && 'border-brand-2/60')}>
              <div className="flex items-start gap-3 p-3">
                <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[var(--brand-2)]" checked={x.done} onChange={() => void toggle(x)} aria-label={t('Selesai', 'Done')} />
                <button className="min-w-0 flex-1 text-left" onClick={() => setOpen(isOpen ? null : x.id)}>
                  <span className={cn('block', x.done && 'text-muted-foreground line-through')}>
                    {x.priority > 0 && <span className={cn('mr-1 font-bold', PRIO_CLASS[x.priority])}>{'!'.repeat(x.priority)}</span>}
                    {x.title}
                  </span>
                  <span className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
                    {x.due && <span className={cn(late && 'text-destructive')}>{fmtDue(x)}</span>}
                    {x.repeat !== 'none' && (
                      <span className="inline-flex items-center gap-0.5">
                        <RepeatIcon className="size-3" />
                        {repeatName(x.repeat)}
                      </span>
                    )}
                    {x.subs.length > 0 && <span>{x.subs.filter((s) => s.done).length}/{x.subs.length}</span>}
                    {x.list && <span>{x.list}</span>}
                    {x.tags.map((g) => (
                      <span key={g} className="font-mono">
                        #{g}
                      </span>
                    ))}
                  </span>
                </button>
                {isOpen ? <ChevronDown className="mt-1 size-4 text-muted-foreground" /> : <ChevronRight className="mt-1 size-4 text-muted-foreground" />}
              </div>
              {isOpen && <Editor task={x} lists={lists} onChange={(v) => void put(v)} onDelete={() => { void store.remove(x.id); setOpen(null) }} />}
            </li>
          )
        })}
        {loaded && !shown.length && <li className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">{view === 'done' ? t('Belum ada yang selesai.', 'Nothing done yet.') : t('Tidak ada tugas di sini.', 'No tasks here.')}</li>}
      </ul>

      {shown.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <CopyButton text={text} variant="outline" label={t('Salin sebagai teks', 'Copy as text')} />
          <a href={waLink(text)} target="_blank" rel="noopener" className="inline-flex h-8 items-center rounded-md border px-3 text-sm hover:bg-muted">
            {t('Kirim ke WhatsApp', 'Send to WhatsApp')}
          </a>
          {view === 'done' && (
            <Button variant="ghost" size="sm" onClick={() => window.confirm(t('Hapus semua tugas yang sudah selesai?', 'Delete all finished tasks?')) && void store.remove(...shown.map((x) => x.id))}>
              <Trash2 /> {t('Hapus yang selesai', 'Clear finished')}
            </Button>
          )}
        </div>
      )}

      <p className="text-xs text-muted-foreground">{backgroundNote()}</p>
      {loaded && (
        <BackupBar<Task[]>
          tool={COL}
          hasData={tasks.length > 0}
          getData={() => tasks}
          onRestore={async (data) => {
            await store.remove(...tasks.map((x) => x.id))
            await store.putMany(data.map((x) => ({ id: x.id, v: x })))
          }}
        />
      )}
      <SyncPanel toolName={t('To-Do List', 'To-Do List')} />
    </div>
  )
}

function Editor({ task, lists, onChange, onDelete }: { task: Task; lists: string[]; onChange: (t: Task) => void; onDelete: () => void }) {
  const t = useT()
  const [x, setX] = useState(task)
  const [sub, setSub] = useState('')
  useEffect(() => setX(task), [task])
  const commit = (v: Task) => {
    setX(v)
    onChange(v)
  }
  const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm'
  return (
    <div className="space-y-3 border-t p-3">
      <input className={field} value={x.title} onChange={(e) => setX({ ...x, title: e.target.value })} onBlur={() => x.title.trim() && commit({ ...x, title: x.title.trim() })} />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <label className="space-y-1 text-xs text-muted-foreground">
          {t('Tenggat', 'Due')}
          <input type="date" className={field} value={x.due} onChange={(e) => commit({ ...x, due: e.target.value, reminded: undefined })} />
        </label>
        <label className="space-y-1 text-xs text-muted-foreground">
          {t('Pengingat', 'Reminder')}
          <input
            type="time"
            className={field}
            value={x.time}
            onChange={(e) => {
              unlockAudio()
              void askNotify()
              commit({ ...x, time: e.target.value, due: x.due || todayIso(), reminded: undefined })
            }}
          />
        </label>
        <label className="space-y-1 text-xs text-muted-foreground">
          {t('Prioritas', 'Priority')}
          <select className={field} value={x.priority} onChange={(e) => commit({ ...x, priority: Number(e.target.value) as Priority })}>
            <option value={0}>{t('Biasa', 'None')}</option>
            <option value={1}>! {t('Rendah', 'Low')}</option>
            <option value={2}>!! {t('Sedang', 'Medium')}</option>
            <option value={3}>!!! {t('Tinggi', 'High')}</option>
          </select>
        </label>
        <label className="space-y-1 text-xs text-muted-foreground">
          {t('Ulangi', 'Repeat')}
          <select className={field} value={x.repeat} onChange={(e) => commit({ ...x, repeat: e.target.value as Repeat })}>
            {(['none', 'daily', 'weekdays', 'weekly', 'monthly'] as Repeat[]).map((r) => (
              <option key={r} value={r}>
                {repeatName(r)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="space-y-1 text-xs text-muted-foreground">
          {t('Daftar', 'List')}
          <input className={field} list="todo-lists" value={x.list} placeholder={t('mis. Kantor', 'e.g. Work')} onChange={(e) => setX({ ...x, list: e.target.value })} onBlur={() => commit({ ...x, list: x.list.trim() })} />
          <datalist id="todo-lists">
            {lists.map((l) => (
              <option key={l} value={l} />
            ))}
          </datalist>
        </label>
        <label className="space-y-1 text-xs text-muted-foreground">
          {t('Tag (pisah spasi)', 'Tags (space separated)')}
          <input
            className={field}
            defaultValue={x.tags.join(' ')}
            key={x.tags.join(' ')}
            onBlur={(e) => commit({ ...x, tags: [...new Set(e.target.value.split(/[\s,]+/).map((s) => s.replace(/^#/, '').toLowerCase()).filter(Boolean))] })}
          />
        </label>
      </div>
      <div className="space-y-1">
        {x.subs.map((s, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={s.done} onChange={() => commit({ ...x, subs: x.subs.map((y, j) => (j === i ? { ...y, done: !y.done } : y)) })} />
            <span className={cn('flex-1', s.done && 'text-muted-foreground line-through')}>{s.t}</span>
            <button aria-label={t('Hapus', 'Delete')} onClick={() => commit({ ...x, subs: x.subs.filter((_, j) => j !== i) })}>
              <X className="size-3.5 text-muted-foreground" />
            </button>
          </div>
        ))}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!sub.trim()) return
            commit({ ...x, subs: [...x.subs, { t: sub.trim(), done: false }] })
            setSub('')
          }}
        >
          <input className={field} value={sub} onChange={(e) => setSub(e.target.value)} placeholder={t('+ Subtugas', '+ Subtask')} />
        </form>
      </div>
      <textarea className={field} rows={2} placeholder={t('Catatan', 'Notes')} value={x.notes} onChange={(e) => setX({ ...x, notes: e.target.value })} onBlur={() => commit(x)} />
      <Button size="sm" variant="ghost" onClick={onDelete}>
        <Trash2 /> {t('Hapus tugas', 'Delete task')}
      </Button>
    </div>
  )
}
