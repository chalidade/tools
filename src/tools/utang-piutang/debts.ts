// Money lent and borrowed, per person, kept in IndexedDB on this device.

import { localStore, newId } from '@/lib/local-store'
import { tr } from '@/lib/i18n'

export type Side = 'piutang' | 'utang'

export interface Entry {
  id: string
  /** YYYY-MM-DD */
  date: string
  type: 'pinjam' | 'bayar'
  amount: number
  note: string
  photo?: Blob
}

export interface Person {
  id: string
  createdAt: number
  name: string
  phone: string
  /** piutang: they owe me; utang: I owe them. */
  side: Side
  due: string
  entries: Entry[]
}

const store = localStore<Person>('tools-utang-piutang')
export const listPeople = store.list
export const savePerson = store.save
export const deletePerson = store.remove
export { newId }

export function balance(p: Person) {
  let lent = 0
  let paid = 0
  for (const e of p.entries) {
    if (e.type === 'pinjam') lent += e.amount
    else paid += e.amount
  }
  return { lent, paid, left: Math.max(0, lent - paid), over: Math.max(0, paid - lent) }
}

export function totals(people: Person[], today: string) {
  let piutang = 0
  let utang = 0
  let overdue = 0
  for (const p of people) {
    const { left } = balance(p)
    if (p.side === 'piutang') piutang += left
    else utang += left
    if (left > 0 && p.due && p.due < today) overdue++
  }
  return { piutang, utang, overdue }
}

const fmtDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(tr('id-ID', 'en-US'), { day: 'numeric', month: 'long', year: 'numeric' })
const rupiah = (n: number) => `Rp${Math.round(n).toLocaleString('id-ID')}`

/** Polite reminder messages, [label, text]. Indonesian only: they go to Indonesian contacts. */
export function templates(p: Person): [string, string][] {
  const { left } = balance(p)
  const sisa = rupiah(left)
  const due = p.due ? fmtDate(p.due) : ''
  if (p.side === 'utang') {
    return [
      ['Kabari pembayaran', `Halo ${p.name}, saya mau kabari soal pinjaman saya yang sisa ${sisa}. Saya usahakan bayar ${due ? `sebelum ${due}` : 'secepatnya'}. Terima kasih banyak atas bantuannya 🙏`],
      ['Minta waktu', `Halo ${p.name}, mohon maaf, untuk sisa pinjaman ${sisa} boleh saya minta waktu sedikit lagi? Nanti saya kabari tanggal pastinya. Terima kasih atas pengertiannya 🙏`],
    ]
  }
  return [
    ['Halus', `Halo ${p.name}, semoga sehat selalu. Mau mengingatkan pelan-pelan soal pinjaman yang sisa ${sisa}. Kalau sudah ada rezeki, boleh dikabari ya. Terima kasih 🙏`],
    ['Jatuh tempo', `Halo ${p.name}, sekadar mengingatkan, sisa pinjaman ${sisa} ${due ? `jatuh tempo ${due}` : 'belum dilunasi'}. Mohon dibantu pelunasannya ya. Terima kasih.`],
    ['Boleh dicicil', `Halo ${p.name}, sisa pinjaman tinggal ${sisa}. Kalau berat sekaligus, boleh dicicil kok. Kabari ya kapan bisanya. Terima kasih 🙏`],
  ]
}
