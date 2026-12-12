import { randomInt } from '../undian/draw'

export interface Role {
  id: string
  name: [string, string]
  team: 'bad' | 'good'
  help: [string, string]
}

export const ROLES: Role[] = [
  { id: 'wolf', name: ['Serigala', 'Wolf'], team: 'bad', help: ['Tiap malam, serigala sepakat memilih satu warga untuk dimangsa.', 'Each night the wolves agree on one villager to eat.'] },
  { id: 'villager', name: ['Warga', 'Villager'], team: 'good', help: ['Tidak punya kekuatan khusus. Cari serigala lewat diskusi dan voting.', 'No special power. Find the wolves by discussion and voting.'] },
  { id: 'seer', name: ['Peramal', 'Seer'], team: 'good', help: ['Tiap malam, tunjuk satu pemain; narator memberi tahu ia serigala atau bukan.', 'Each night point at one player; the narrator tells you if they are a wolf.'] },
  { id: 'doctor', name: ['Dokter', 'Doctor'], team: 'good', help: ['Tiap malam, lindungi satu pemain dari serangan serigala.', 'Each night protect one player from the wolves.'] },
  { id: 'hunter', name: ['Pemburu', 'Hunter'], team: 'good', help: ['Saat tersingkir, ajak satu pemain pergi bersamamu.', 'When eliminated, take one player down with you.'] },
  { id: 'witch', name: ['Penyihir', 'Witch'], team: 'good', help: ['Punya satu ramuan penyelamat dan satu ramuan racun, masing-masing sekali.', 'Has one healing and one poison potion, each used once.'] },
  { id: 'cupid', name: ['Cupid', 'Cupid'], team: 'good', help: ['Malam pertama, pilih dua pemain yang jadi pasangan; jika satu tersingkir, yang lain ikut.', 'On night one, link two players; if one is out, so is the other.'] },
]

/** How many wolves for n players, and the default role list. */
export function defaultRoles(n: number): string[] {
  const wolves = Math.max(1, Math.round(n / 4))
  const out = Array<string>(wolves).fill('wolf')
  if (n >= 5) out.push('seer')
  if (n >= 6) out.push('doctor')
  if (n >= 8) out.push('hunter')
  while (out.length < n) out.push('villager')
  return out.slice(0, Math.max(n, wolves))
}

export function deal(roles: string[]): string[] {
  const r = [...roles]
  for (let i = r.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

export const NIGHT: [string, string][] = [
  ['Semua pemain, tutup mata.', 'Everyone, close your eyes.'],
  ['Serigala, buka mata dan pilih korban. Lalu tutup mata.', 'Wolves, open your eyes and pick a victim. Then close them.'],
  ['Dokter, buka mata dan pilih yang dilindungi. Lalu tutup mata.', 'Doctor, open your eyes and pick who to protect. Then close them.'],
  ['Peramal, buka mata dan tunjuk satu pemain. Lalu tutup mata.', 'Seer, open your eyes and point at one player. Then close them.'],
  ['Semua pemain, buka mata. Umumkan siapa yang tersingkir semalam.', 'Everyone, open your eyes. Announce who was eliminated last night.'],
]
