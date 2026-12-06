// The 50-item IPIP Big-Five Factor Markers (Goldberg, 1992), public domain,
// from the International Personality Item Pool (https://ipip.ori.org/). The
// English wording is IPIP's; the Indonesian translation is our own.
// Each item: factor, keyed + or −, English, Indonesian. Order as published.

export type Factor = 'E' | 'A' | 'C' | 'S' | 'O'

export interface Item {
  f: Factor
  plus: boolean
  en: string
  id: string
}

const I = (f: Factor, plus: boolean, en: string, id: string): Item => ({ f, plus, en, id })

export const ITEMS: Item[] = [
  I('E', true, 'Am the life of the party.', 'Menjadi pusat keramaian di pesta.'),
  I('A', false, 'Feel little concern for others.', 'Kurang peduli pada orang lain.'),
  I('C', true, 'Am always prepared.', 'Selalu siap dan bersiap-siap.'),
  I('S', false, 'Get stressed out easily.', 'Mudah merasa stres.'),
  I('O', true, 'Have a rich vocabulary.', 'Punya perbendaharaan kata yang kaya.'),
  I('E', false, "Don't talk a lot.", 'Tidak banyak bicara.'),
  I('A', true, 'Am interested in people.', 'Tertarik pada orang lain.'),
  I('C', false, 'Leave my belongings around.', 'Meninggalkan barang-barang di sembarang tempat.'),
  I('S', true, 'Am relaxed most of the time.', 'Sebagian besar waktu merasa santai.'),
  I('O', false, 'Have difficulty understanding abstract ideas.', 'Sulit memahami gagasan yang abstrak.'),
  I('E', true, 'Feel comfortable around people.', 'Merasa nyaman berada di antara orang-orang.'),
  I('A', false, 'Insult people.', 'Menghina orang lain.'),
  I('C', true, 'Pay attention to details.', 'Memperhatikan hal-hal kecil secara rinci.'),
  I('S', false, 'Worry about things.', 'Mencemaskan banyak hal.'),
  I('O', true, 'Have a vivid imagination.', 'Punya imajinasi yang hidup.'),
  I('E', false, 'Keep in the background.', 'Memilih berada di belakang layar.'),
  I('A', true, "Sympathize with others' feelings.", 'Ikut merasakan perasaan orang lain.'),
  I('C', false, 'Make a mess of things.', 'Membuat segala sesuatu jadi berantakan.'),
  I('S', true, 'Seldom feel blue.', 'Jarang merasa sedih atau murung.'),
  I('O', false, 'Am not interested in abstract ideas.', 'Tidak tertarik pada gagasan yang abstrak.'),
  I('E', true, 'Start conversations.', 'Memulai percakapan.'),
  I('A', false, "Am not interested in other people's problems.", 'Tidak tertarik pada masalah orang lain.'),
  I('C', true, 'Get chores done right away.', 'Langsung menyelesaikan pekerjaan rumah atau tugas rutin.'),
  I('S', false, 'Am easily disturbed.', 'Mudah terganggu.'),
  I('O', true, 'Have excellent ideas.', 'Punya ide-ide yang bagus.'),
  I('E', false, 'Have little to say.', 'Hanya punya sedikit hal untuk dikatakan.'),
  I('A', true, 'Have a soft heart.', 'Berhati lembut.'),
  I('C', false, 'Often forget to put things back in their proper place.', 'Sering lupa mengembalikan barang ke tempatnya.'),
  I('S', false, 'Get upset easily.', 'Mudah kesal atau tersinggung.'),
  I('O', false, 'Do not have a good imagination.', 'Imajinasiku kurang baik.'),
  I('E', true, 'Talk to a lot of different people at parties.', 'Mengobrol dengan banyak orang berbeda di sebuah acara.'),
  I('A', false, 'Am not really interested in others.', 'Tidak terlalu tertarik pada orang lain.'),
  I('C', true, 'Like order.', 'Menyukai keteraturan.'),
  I('S', false, 'Change my mood a lot.', 'Suasana hatiku sering berubah.'),
  I('O', true, 'Am quick to understand things.', 'Cepat memahami sesuatu.'),
  I('E', false, "Don't like to draw attention to myself.", 'Tidak suka menarik perhatian pada diriku.'),
  I('A', true, 'Take time out for others.', 'Meluangkan waktu untuk orang lain.'),
  I('C', false, 'Shirk my duties.', 'Melalaikan kewajiban.'),
  I('S', false, 'Have frequent mood swings.', 'Sering mengalami perubahan suasana hati yang tajam.'),
  I('O', true, 'Use difficult words.', 'Memakai kata-kata yang sulit.'),
  I('E', true, "Don't mind being the center of attention.", 'Tidak keberatan menjadi pusat perhatian.'),
  I('A', true, "Feel others' emotions.", 'Merasakan emosi orang lain.'),
  I('C', true, 'Follow a schedule.', 'Mengikuti jadwal.'),
  I('S', false, 'Get irritated easily.', 'Mudah jengkel.'),
  I('O', true, 'Spend time reflecting on things.', 'Meluangkan waktu untuk merenungkan berbagai hal.'),
  I('E', false, 'Am quiet around strangers.', 'Pendiam di dekat orang yang belum dikenal.'),
  I('A', true, 'Make people feel at ease.', 'Membuat orang lain merasa nyaman.'),
  I('C', true, 'Am exacting in my work.', 'Teliti dan menuntut ketepatan dalam pekerjaan.'),
  I('S', false, 'Often feel blue.', 'Sering merasa sedih atau murung.'),
  I('O', true, 'Am full of ideas.', 'Penuh dengan ide.'),
]

/** Per factor: 10 items, each 1–5 (reversed for − items) → 10–50. Unanswered items count as 3. */
export function scores(answers: (number | null)[]): Record<Factor, number> {
  const out: Record<Factor, number> = { E: 0, A: 0, C: 0, S: 0, O: 0 }
  ITEMS.forEach((it, i) => {
    const a = answers[i] ?? 3
    out[it.f] += it.plus ? a : 6 - a
  })
  return out
}
