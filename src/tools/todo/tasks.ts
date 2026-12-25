// To-do tasks: one synced record per task (collection 'todo').

import { tr } from '@/lib/i18n'

export type Repeat = 'none' | 'daily' | 'weekdays' | 'weekly' | 'monthly'
export type Priority = 0 | 1 | 2 | 3

export interface Sub {
  t: string
  done: boolean
}

export interface Task {
  id: string
  title: string
  notes: string
  done: boolean
  /** YYYY-MM-DD or '' */
  due: string
  /** HH:MM or '' (a reminder rings at that time while the page is open) */
  time: string
  priority: Priority
  list: string
  tags: string[]
  subs: Sub[]
  repeat: Repeat
  created: number
  doneAt?: number
  /** Set once its reminder has rung for the current due date/time. */
  reminded?: string
}

export const COL = 'todo'
export const newId = () => crypto.randomUUID?.().replace(/-/g, '').slice(0, 16) ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
export const todayIso = (d = new Date()) => d.toLocaleDateString('sv')

export function blankTask(list = ''): Task {
  return { id: newId(), title: '', notes: '', done: false, due: '', time: '', priority: 0, list, tags: [], subs: [], repeat: 'none', created: Date.now() }
}

/** "Beli susu besok #rumah !!" → title, due, tags, priority. Light quick-add parsing. */
export function quickParse(text: string, today = new Date()): Partial<Task> & { title: string } {
  let s = ` ${text} `
  const out: Partial<Task> & { title: string } = { title: '' }
  const tags = [...s.matchAll(/\s#([\p{L}\p{N}_-]+)/gu)].map((m) => m[1].toLowerCase())
  if (tags.length) out.tags = [...new Set(tags)]
  s = s.replace(/\s#[\p{L}\p{N}_-]+/gu, ' ')
  const bang = /\s(!{1,3})\s/.exec(s)
  if (bang) {
    out.priority = bang[1].length as Priority
    s = s.replace(bang[0], ' ')
  }
  const time = /\s(?:jam|pukul|at)?\s?(\d{1,2})[:.](\d{2})\s/i.exec(s)
  if (time && +time[1] < 24 && +time[2] < 60) {
    out.time = `${time[1].padStart(2, '0')}:${time[2]}`
    s = s.replace(time[0], ' ')
  }
  const addDays = (n: number) => {
    const d = new Date(today)
    d.setDate(d.getDate() + n)
    return todayIso(d)
  }
  const words: [RegExp, number][] = [
    [/\s(hari ini|today)\s/i, 0],
    [/\s(besok|tomorrow)\s/i, 1],
    [/\s(lusa)\s/i, 2],
  ]
  for (const [re, n] of words) {
    if (re.test(s)) {
      out.due = addDays(n)
      s = s.replace(re, ' ')
      break
    }
  }
  if (out.time && !out.due) out.due = todayIso(today)
  out.title = s.replace(/\s+/g, ' ').trim()
  return out
}

/** The next occurrence of a repeating task, or null. */
export function nextOccurrence(task: Task): Task | null {
  if (task.repeat === 'none') return null
  const base = task.due ? new Date(`${task.due}T12:00:00`) : new Date()
  const d = new Date(base)
  if (task.repeat === 'daily') d.setDate(d.getDate() + 1)
  if (task.repeat === 'weekly') d.setDate(d.getDate() + 7)
  if (task.repeat === 'monthly') {
    // 31 Jan → 28/29 Feb, not 3 March.
    const day = d.getDate()
    d.setDate(1)
    d.setMonth(d.getMonth() + 1)
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()))
  }
  if (task.repeat === 'weekdays') {
    do d.setDate(d.getDate() + 1)
    while (d.getDay() === 0 || d.getDay() === 6)
  }
  return { ...task, id: newId(), done: false, doneAt: undefined, reminded: undefined, due: todayIso(d), subs: task.subs.map((s) => ({ ...s, done: false })), created: Date.now() }
}

export type View = 'today' | 'week' | 'all' | 'done'

export function inView(task: Task, view: View, today = todayIso()) {
  if (view === 'done') return task.done
  if (task.done) return false
  if (view === 'all') return true
  if (!task.due) return false
  if (view === 'today') return task.due <= today
  const end = new Date(`${today}T12:00:00`)
  end.setDate(end.getDate() + 7)
  return task.due < todayIso(end)
}

export function sortTasks(a: Task, b: Task) {
  if (a.done !== b.done) return a.done ? 1 : -1
  const ad = a.due ? a.due + (a.time || '99') : '9999'
  const bd = b.due ? b.due + (b.time || '99') : '9999'
  return ad.localeCompare(bd) || b.priority - a.priority || a.created - b.created
}

export function asText(tasks: Task[]) {
  return tasks
    .map((t) => {
      const bits = [`${t.done ? '✅' : '⬜'} ${t.title}`]
      if (t.due) bits.push(`(${t.due}${t.time ? ' ' + t.time : ''})`)
      const subs = t.subs.map((s) => `   ${s.done ? '☑' : '☐'} ${s.t}`)
      return [bits.join(' '), ...subs].join('\n')
    })
    .join('\n')
}

export const repeatName = (r: Repeat) =>
  ({
    none: tr('Tidak berulang', 'Does not repeat'),
    daily: tr('Setiap hari', 'Every day'),
    weekdays: tr('Hari kerja (Sen–Jum)', 'Weekdays (Mon–Fri)'),
    weekly: tr('Setiap minggu', 'Every week'),
    monthly: tr('Setiap bulan', 'Every month'),
  })[r]
