import { tr } from '@/lib/i18n'
import { rowId } from '@/lib/row-id'

/** Present, excused, absent without notice, day off. */
export type Status = 'hadir' | 'izin' | 'alpa' | 'libur'
export interface Slot {
  day: number // 0 = Sunday
  time: string // HH:MM
}
export interface Student {
  id: string
  name: string
  subject: string
  phone: string
  fee: number // per session
  slots: Slot[]
  /** Sessions paid for, summed over every top-up. */
  paid: number
}
export interface Mark {
  id: string
  student: string
  date: string // YYYY-MM-DD
  status: Status
  note?: string
}
export interface LesData {
  students: Student[]
  marks: Mark[]
  /** Does an unexcused absence use up a paid session? */
  alpaCounts: boolean
}

export const blank = (): LesData => ({
  students: [
    { id: rowId(), name: 'Raka', subject: tr('Matematika SD', 'Primary maths'), phone: '', fee: 75000, slots: [{ day: 1, time: '16:00' }, { day: 4, time: '16:00' }], paid: 8 },
    { id: rowId(), name: 'Nadia', subject: tr('Bahasa Inggris', 'English'), phone: '', fee: 90000, slots: [{ day: 2, time: '15:30' }], paid: 4 },
  ],
  marks: [],
  alpaCounts: true,
})

/** Sessions a student has used up. */
export const used = (d: LesData, s: string) => d.marks.filter((m) => m.student === s && (m.status === 'hadir' || (d.alpaCounts && m.status === 'alpa'))).length
/** Paid sessions left; negative when more were held than paid for. */
export const remaining = (d: LesData, s: Student) => s.paid - used(d, s.id)

/** Marks a student on a date; null clears the mark. */
export function setMark(d: LesData, student: string, date: string, status: Status | null): LesData {
  const rest = d.marks.filter((m) => !(m.student === student && m.date === date))
  return { ...d, marks: status ? [...rest, { id: rowId(), student, date, status }] : rest }
}

export const DAYS: [string, string][] = [
  ['Minggu', 'Sunday'],
  ['Senin', 'Monday'],
  ['Selasa', 'Tuesday'],
  ['Rabu', 'Wednesday'],
  ['Kamis', 'Thursday'],
  ['Jumat', 'Friday'],
  ['Sabtu', 'Saturday'],
]

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const dayOf = (isoDate: string) => new Date(`${isoDate}T12:00:00`).getDay()

/** Students scheduled on a date, by time. */
export function scheduled(d: LesData, date: string) {
  const day = dayOf(date)
  return d.students
    .flatMap((s) => s.slots.filter((sl) => sl.day === day).map((sl) => ({ s, time: sl.time })))
    .sort((a, b) => a.time.localeCompare(b.time))
}

/** Attendance and amount per student for a month (YYYY-MM). */
export function monthSummary(d: LesData, month: string) {
  return d.students.map((s) => {
    const ms = d.marks.filter((m) => m.student === s.id && m.date.startsWith(month))
    const c = (st: Status) => ms.filter((m) => m.status === st).length
    const billable = c('hadir') + (d.alpaCounts ? c('alpa') : 0)
    return { s, hadir: c('hadir'), izin: c('izin'), alpa: c('alpa'), libur: c('libur'), billable, amount: billable * s.fee }
  })
}
