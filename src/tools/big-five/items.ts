/**
 * The 50-item IPIP Big-Five Factor Markers (Goldberg, 1992), from the
 * International Personality Item Pool (https://ipip.ori.org), which is in the
 * public domain. The Indonesian wording is our own translation.
 * `key` is +1 for items scored as written, −1 for reverse-keyed items.
 */
export type Domain = 'E' | 'A' | 'C' | 'S' | 'O'

export interface Item {
  domain: Domain
  key: 1 | -1
  textEn: string
  textId: string
}

// Domain S is emotional stability: the IPIP neuroticism items, reversed when scored.
const raw: [Domain, 1 | -1, string, string][] = [
  ['E', 1, 'I am the life of the party.', 'Saya orang yang menghidupkan suasana pesta.'],
  ['E', -1, "I don't talk a lot.", 'Saya tidak banyak bicara.'],
  ['E', 1, 'I feel comfortable around people.', 'Saya merasa nyaman berada di antara banyak orang.'],
  ['E', -1, 'I keep in the background.', 'Saya lebih suka berada di belakang layar.'],
  ['E', 1, 'I start conversations.', 'Saya yang biasanya memulai percakapan.'],
  ['E', -1, 'I have little to say.', 'Saya jarang punya sesuatu untuk dikatakan.'],
  ['E', 1, 'I talk to a lot of different people at parties.', 'Di pesta, saya mengobrol dengan banyak orang yang berbeda.'],
  ['E', -1, "I don't like to draw attention to myself.", 'Saya tidak suka menarik perhatian pada diri sendiri.'],
  ['E', 1, "I don't mind being the center of attention.", 'Saya tidak keberatan menjadi pusat perhatian.'],
  ['E', -1, 'I am quiet around strangers.', 'Saya pendiam di dekat orang yang belum saya kenal.'],
  ['A', -1, 'I feel little concern for others.', 'Saya kurang peduli pada orang lain.'],
  ['A', 1, 'I am interested in people.', 'Saya tertarik pada orang lain.'],
  ['A', -1, 'I insult people.', 'Saya suka menyinggung perasaan orang.'],
  ['A', 1, "I sympathize with others' feelings.", 'Saya ikut merasakan perasaan orang lain.'],
  ['A', -1, "I am not interested in other people's problems.", 'Saya tidak tertarik pada masalah orang lain.'],
  ['A', 1, 'I have a soft heart.', 'Saya berhati lembut.'],
  ['A', -1, 'I am not really interested in others.', 'Saya sebenarnya tidak terlalu tertarik pada orang lain.'],
  ['A', 1, 'I take time out for others.', 'Saya meluangkan waktu untuk orang lain.'],
  ['A', 1, "I feel others' emotions.", 'Saya bisa merasakan emosi orang lain.'],
  ['A', 1, 'I make people feel at ease.', 'Saya membuat orang merasa nyaman.'],
  ['C', 1, 'I am always prepared.', 'Saya selalu siap.'],
  ['C', -1, 'I leave my belongings around.', 'Saya meninggalkan barang-barang saya berserakan.'],
  ['C', 1, 'I pay attention to details.', 'Saya memperhatikan hal-hal kecil.'],
  ['C', -1, 'I make a mess of things.', 'Saya membuat segala sesuatu jadi berantakan.'],
  ['C', 1, 'I get chores done right away.', 'Saya langsung menyelesaikan pekerjaan rumah atau tugas rutin.'],
  ['C', -1, 'I often forget to put things back in their proper place.', 'Saya sering lupa mengembalikan barang ke tempatnya.'],
  ['C', 1, 'I like order.', 'Saya menyukai keteraturan.'],
  ['C', -1, 'I shirk my duties.', 'Saya menghindar dari tanggung jawab.'],
  ['C', 1, 'I follow a schedule.', 'Saya mengikuti jadwal.'],
  ['C', 1, 'I am exacting in my work.', 'Saya sangat cermat dalam bekerja.'],
  ['S', -1, 'I get stressed out easily.', 'Saya mudah merasa tertekan.'],
  ['S', 1, 'I am relaxed most of the time.', 'Saya santai hampir sepanjang waktu.'],
  ['S', -1, 'I worry about things.', 'Saya mudah khawatir.'],
  ['S', 1, 'I seldom feel blue.', 'Saya jarang merasa murung.'],
  ['S', -1, 'I am easily disturbed.', 'Saya mudah terganggu.'],
  ['S', -1, 'I get upset easily.', 'Saya mudah kesal.'],
  ['S', -1, 'I change my mood a lot.', 'Suasana hati saya sering berubah-ubah.'],
  ['S', -1, 'I have frequent mood swings.', 'Suasana hati saya sering naik turun.'],
  ['S', -1, 'I get irritated easily.', 'Saya mudah jengkel.'],
  ['S', -1, 'I often feel blue.', 'Saya sering merasa murung.'],
  ['O', 1, 'I have a rich vocabulary.', 'Saya punya banyak perbendaharaan kata.'],
  ['O', -1, 'I have difficulty understanding abstract ideas.', 'Saya sulit memahami gagasan yang abstrak.'],
  ['O', 1, 'I have a vivid imagination.', 'Imajinasi saya hidup.'],
  ['O', -1, 'I am not interested in abstract ideas.', 'Saya tidak tertarik pada gagasan yang abstrak.'],
  ['O', 1, 'I have excellent ideas.', 'Saya punya ide-ide bagus.'],
  ['O', -1, 'I do not have a good imagination.', 'Saya tidak punya imajinasi yang baik.'],
  ['O', 1, 'I am quick to understand things.', 'Saya cepat memahami sesuatu.'],
  ['O', 1, 'I use difficult words.', 'Saya memakai kata-kata yang sulit.'],
  ['O', 1, 'I spend time reflecting on things.', 'Saya meluangkan waktu untuk merenungkan banyak hal.'],
  ['O', 1, 'I am full of ideas.', 'Kepala saya penuh ide.'],
]

// Shown in a fixed mixed order (stride 7 is coprime with 50), not grouped by trait.
export const ITEMS: Item[] = Array.from({ length: raw.length }, (_, k) => {
  const [domain, key, textEn, textId] = raw[(k * 7) % raw.length]
  return { domain, key, textEn, textId }
})
