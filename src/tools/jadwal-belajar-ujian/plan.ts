// Study planner: every topic of every exam needs `sessions` study slots,
// plus one review slot the day before its exam. Days run from the start
// date to the last exam; each day has `slots` slots (none on rest days).
// Each slot goes to the pending task whose exam is nearest (earliest
// deadline first), at most `maxSame` slots of one subject a day so days
// stay mixed. Tasks that cannot fit before their exam are reported.

export interface Exam { id: string; subject: string; date: string; topics: string; sessions: number }
export interface Slot { exam: Exam; topic: string; review?: boolean }
export interface Day { date: string; slots: Slot[]; exams: Exam[]; rest: boolean }

const add = (iso: string, d: number) => { const x = new Date(`${iso}T12:00`); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10) }
export const topicList = (s: string) => s.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean)

export function plan(exams: Exam[], start: string, slots: number, restDays: number[], maxSame = 2) {
  const valid = exams.filter((e) => e.date && e.date > start && e.subject.trim())
  const tasks = valid.flatMap((e) => topicList(e.topics).flatMap((tp) => Array.from({ length: Math.max(1, e.sessions) }, (_, k) => ({ exam: e, topic: e.sessions > 1 ? `${tp} (${k + 1}/${e.sessions})` : tp }))))
  const pending = [...tasks]
  const last = valid.reduce((m, e) => (e.date > m ? e.date : m), start)
  const days: Day[] = []
  for (let d = start; d <= last; d = add(d, 1)) {
    const wd = new Date(`${d}T12:00`).getDay()
    const rest = restDays.includes(wd)
    const day: Day = { date: d, slots: [], exams: valid.filter((e) => e.date === d), rest }
    days.push(day)
    if (rest) continue
    const reviews = valid.filter((e) => add(d, 1) === e.date)
    for (const e of reviews) if (day.slots.length < slots) day.slots.push({ exam: e, topic: '', review: true })
    while (day.slots.length < slots) {
      const cand = pending.filter((tk) => tk.exam.date > d && day.slots.filter((x) => x.exam.id === tk.exam.id).length < maxSame).sort((a, b) => a.exam.date.localeCompare(b.exam.date))
      if (!cand.length) break
      const tk = cand[0]
      pending.splice(pending.indexOf(tk), 1)
      day.slots.push(tk)
    }
  }
  return { days, left: pending, total: tasks.length }
}
