// Exam participants shared by the exam card and seating plan tools: the
// list ("name; ID; class" per line), participant numbers, and rooms filled
// up to a capacity, either class by class or with classes interleaved so
// neighbours come from different classes.

export interface Person { name: string; nis: string; kelas: string }
export interface Seat extends Person { no: string; room: number; seat: number }
export interface ExamSetup { prefix: string; start: string; capacity: string; mix: boolean; text: string }

export const SAMPLE_PESERTA = Array.from({ length: 40 }, (_, i) => {
  const names = ['Adinda', 'Bagas', 'Citra', 'Dimas', 'Eka', 'Farhan', 'Gita', 'Hendra', 'Indah', 'Joko', 'Kirana', 'Luthfi', 'Maya', 'Nanda', 'Okta', 'Putri', 'Raka', 'Salsa', 'Tegar', 'Umi']
  const last = ['Pratama', 'Lestari', 'Saputra', 'Wulandari', 'Hidayat', 'Ramadhani']
  return `${names[i % 20]} ${last[(i * 7) % 6]}; ${2026101 + i}; ${i < 20 ? 'IX-A' : 'IX-B'}`
}).join('\n')

export const defaultSetup = (): ExamSetup => ({ prefix: '26-09-', start: '1', capacity: '20', mix: true, text: SAMPLE_PESERTA })

export function parsePeople(text: string): Person[] {
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const [name, nis = '', kelas = ''] = l.split(/\s*[;\t|]\s*/)
    return { name, nis, kelas }
  })
}

/** Orders people (interleaving classes when `mix`), numbers them and fills rooms of `capacity`. */
export function assignSeats(s: ExamSetup): Seat[] {
  const people = parsePeople(s.text)
  let order = people
  if (s.mix) {
    const groups = new Map<string, Person[]>()
    for (const p of people) groups.set(p.kelas, [...(groups.get(p.kelas) ?? []), p])
    const lists = [...groups.values()]
    order = []
    for (let i = 0; order.length < people.length; i++) for (const g of lists) if (g[i]) order.push(g[i])
  }
  const cap = Math.max(1, Math.floor(Number(s.capacity) || 20))
  const start = Math.max(0, Math.floor(Number(s.start) || 1))
  const width = String(start + people.length - 1).length < 3 ? 3 : String(start + people.length - 1).length
  return order.map((p, i) => ({ ...p, no: `${s.prefix}${String(start + i).padStart(width, '0')}`, room: Math.floor(i / cap) + 1, seat: (i % cap) + 1 }))
}

export const roomCount = (seats: Seat[]) => seats.reduce((a, x) => Math.max(a, x.room), 0)
