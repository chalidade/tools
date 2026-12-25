// Money lent and borrowed, per person, kept in IndexedDB on this device.

import { localStore, newId } from '@/lib/local-store'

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

const rupiah = (n: number) => `Rp${Math.round(n).toLocaleString('id-ID')}`

/**
 * Polite reminder messages, [label, text]. `en` picks the interface language of
 * the labels; the texts are Indonesian, since they go to Indonesian contacts,
 * unless `textEn` asks for English ones.
 */
export function templates(p: Person, en = false, textEn = false): [string, string][] {
  const { left } = balance(p)
  const sisa = rupiah(left)
  const due = p.due ? new Date(`${p.due}T00:00:00`).toLocaleDateString(textEn ? 'en-US' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
  const msg = (label: [string, string], id: string, english: string): [string, string] => [label[en ? 1 : 0], textEn ? english : id]
  if (p.side === 'utang') {
    return [
      msg(
        ['Kabari pembayaran', 'Payment update'],
        `Halo ${p.name}, saya mau kabari soal pinjaman saya yang sisa ${sisa}. Saya usahakan bayar ${due ? `sebelum ${due}` : 'secepatnya'}. Terima kasih banyak atas bantuannya 🙏`,
        `Hi ${p.name}, a quick update on the ${sisa} I still owe you. I will pay it back ${due ? `before ${due}` : 'as soon as I can'}. Thank you so much for your help 🙏`,
      ),
      msg(
        ['Minta waktu', 'Ask for time'],
        `Halo ${p.name}, mohon maaf, untuk sisa pinjaman ${sisa} boleh saya minta waktu sedikit lagi? Nanti saya kabari tanggal pastinya. Terima kasih atas pengertiannya 🙏`,
        `Hi ${p.name}, I am sorry, could I have a little more time for the remaining ${sisa}? I will let you know the exact date. Thank you for understanding 🙏`,
      ),
    ]
  }
  return [
    msg(
      ['Halus', 'Gentle'],
      `Halo ${p.name}, semoga sehat selalu. Mau mengingatkan pelan-pelan soal pinjaman yang sisa ${sisa}. Kalau sudah ada rezeki, boleh dikabari ya. Terima kasih 🙏`,
      `Hi ${p.name}, hope you are well. Just a gentle reminder about the remaining ${sisa}. Let me know when you are able to pay it back. Thank you 🙏`,
    ),
    msg(
      ['Jatuh tempo', 'Due date'],
      `Halo ${p.name}, sekadar mengingatkan, sisa pinjaman ${sisa} ${due ? `jatuh tempo ${due}` : 'belum dilunasi'}. Mohon dibantu pelunasannya ya. Terima kasih.`,
      `Hi ${p.name}, a reminder that the remaining ${sisa} ${due ? `is due on ${due}` : 'has not been paid yet'}. Please settle it when you can. Thank you.`,
    ),
    msg(
      ['Boleh dicicil', 'In installments'],
      `Halo ${p.name}, sisa pinjaman tinggal ${sisa}. Kalau berat sekaligus, boleh dicicil kok. Kabari ya kapan bisanya. Terima kasih 🙏`,
      `Hi ${p.name}, there is ${sisa} left on the loan. If that is a lot at once, installments are fine. Let me know what works for you. Thank you 🙏`,
    ),
  ]
}
