// Own questionnaire (not VARK, which is copyrighted). Each question has one
// option per style: [visual, auditory, kinesthetic], each an [id, en] pair.
export type Style = 'visual' | 'auditory' | 'kinesthetic'
export const STYLES: Style[] = ['visual', 'auditory', 'kinesthetic']

type Pair = [string, string]
export interface Question {
  q: Pair
  o: [Pair, Pair, Pair]
}

export const QUESTIONS: Question[] = [
  { q: ['Kamu mau belajar cara memakai aplikasi baru. Kamu lebih suka…', 'You want to learn a new app. You prefer to…'], o: [['melihat gambar atau panduan bergambar', 'look at screenshots or an illustrated guide'], ['mendengar seseorang menjelaskannya', 'hear someone explain it'], ['langsung mencoba sambil klik-klik', 'just try it and click around']] },
  { q: ['Saat mengingat isi pelajaran, yang paling mudah muncul adalah…', 'When recalling a lesson, what comes back most easily is…'], o: [['gambar, bagan, atau tulisan di papan', 'pictures, diagrams or what was on the board'], ['suara guru atau diskusi', 'the teacher’s voice or the discussion'], ['praktik atau gerakan yang kulakukan', 'the practice or movements I did']] },
  { q: ['Waktu belajar sendiri, kamu biasanya…', 'When studying alone, you usually…'], o: [['membuat catatan berwarna, peta konsep, atau menggarisbawahi', 'make colourful notes, mind maps or underline'], ['membaca keras-keras atau bergumam', 'read aloud or mumble to yourself'], ['mondar-mandir, memegang benda, atau mencoret-coret', 'pace, hold something or doodle']] },
  { q: ['Kamu mencari alamat yang belum pernah didatangi. Kamu lebih nyaman dengan…', 'You look for an address you have never visited. You are happiest with…'], o: [['peta atau gambar rute', 'a map or a route picture'], ['petunjuk lisan atau navigasi bersuara', 'spoken directions or voice navigation'], ['berjalan saja lalu menyesuaikan di jalan', 'just heading out and adjusting on the way']] },
  { q: ['Dalam rapat atau kelas, kamu paling terbantu oleh…', 'In a meeting or class, you are helped most by…'], o: [['slide, grafik, dan catatan tertulis', 'slides, charts and written notes'], ['penjelasan lisan dan tanya jawab', 'spoken explanation and Q&A'], ['studi kasus atau latihan langsung', 'a case study or a hands-on exercise']] },
  { q: ['Kamu merakit rak dari toko. Kamu…', 'You are assembling a shelf from a store. You…'], o: [['mengikuti gambar langkah demi langkah', 'follow the pictured steps one by one'], ['minta seseorang membacakan atau menjelaskan langkahnya', 'ask someone to read or explain the steps'], ['langsung merakit, melihat panduan hanya bila macet', 'start building and check the guide only when stuck']] },
  { q: ['Saat menjelaskan sesuatu kepada teman, kamu cenderung…', 'When explaining something to a friend, you tend to…'], o: [['menggambar atau menunjukkan gambar', 'draw or show a picture'], ['bercerita dan menjelaskan dengan kata-kata', 'tell it and explain in words'], ['memperagakan atau memberi contoh langsung', 'demonstrate or give a live example']] },
  { q: ['Yang paling mengganggu saat belajar adalah…', 'What bothers you most while studying is…'], o: [['ruangan berantakan atau penuh pemandangan', 'a messy or visually busy room'], ['suara bising atau percakapan', 'noise or conversation'], ['harus duduk diam terlalu lama', 'having to sit still for too long']] },
  { q: ['Untuk mengingat nomor atau daftar belanja, kamu…', 'To remember a number or a shopping list, you…'], o: [['membayangkan tulisannya', 'picture how it looks written down'], ['mengulanginya dalam hati atau dengan suara', 'repeat it silently or out loud'], ['menulisnya atau mengetuknya dengan jari', 'write it down or tap it out with your fingers']] },
  { q: ['Video tutorial terbaik menurutmu adalah yang…', 'The best tutorial video, for you, is one that…'], o: [['punya teks, label, dan animasi jelas', 'has text, labels and clear animation'], ['punya narator yang menjelaskan dengan baik', 'has a narrator who explains well'], ['membuatmu bisa langsung mengikuti dan mempraktikkan', 'lets you follow along and practise right away']] },
  { q: ['Kamu lebih mudah paham sebuah konsep bila…', 'You grasp a concept more easily when…'], o: [['melihat diagramnya', 'you see the diagram'], ['mendiskusikannya dengan orang lain', 'you discuss it with others'], ['mencoba memakainya pada contoh nyata', 'you try it on a real example']] },
  { q: ['Mengingat orang yang baru dikenal, kamu paling ingat…', 'Remembering someone you just met, you recall best…'], o: [['wajah dan penampilannya', 'their face and appearance'], ['nama dan suaranya', 'their name and voice'], ['apa yang kita kerjakan bersama', 'what we did together']] },
  { q: ['Menjelang ujian, cara belajar yang kamu pilih…', 'Before an exam, the way you prefer to revise is…'], o: [['membaca ulang ringkasan dan melihat bagan', 'rereading summaries and looking at charts'], ['merekam atau membahas materi bersama teman', 'recording or talking the material through with friends'], ['mengerjakan banyak soal latihan atau praktik', 'doing lots of practice problems or practicals']] },
  { q: ['Saat menunggu, kamu cenderung…', 'While waiting, you tend to…'], o: [['mengamati sekitar atau membaca', 'look around or read'], ['mengobrol atau mendengarkan sesuatu', 'chat or listen to something'], ['berjalan, mengetuk-ngetuk, atau memainkan benda', 'walk, tap or fiddle with something']] },
  { q: ['Instruksi yang paling jelas bagimu adalah…', 'The clearest instructions for you are…'], o: [['tertulis lengkap dengan gambar', 'written with pictures'], ['diucapkan dengan jelas', 'spoken clearly'], ['diperlihatkan lalu langsung dicoba', 'shown, then tried straight away']] },
]

/** Count of picks per style → share in percent, rounded so the three add up to 100. */
export function scores(picks: (number | null)[]): Record<Style, number> {
  const count: Record<Style, number> = { visual: 0, auditory: 0, kinesthetic: 0 }
  let n = 0
  for (const p of picks) {
    if (p === null) continue
    count[STYLES[p]]++
    n++
  }
  const pct: Record<Style, number> = { visual: 0, auditory: 0, kinesthetic: 0 }
  if (!n) return pct
  const raw = STYLES.map((s) => (count[s] * 100) / n)
  const fl = raw.map(Math.floor)
  let rest = 100 - fl.reduce((a, b) => a + b, 0)
  const order = raw.map((r, i) => ({ i, f: r - fl[i] })).sort((a, b) => b.f - a.f)
  for (const o of order) {
    if (rest <= 0) break
    fl[o.i]++
    rest--
  }
  STYLES.forEach((s, i) => (pct[s] = fl[i]))
  return pct
}

/** Styles within 8 points of the top one are all "strong"; one clear winner otherwise. */
export function leading(pct: Record<Style, number>): Style[] {
  const top = Math.max(...STYLES.map((s) => pct[s]))
  return STYLES.filter((s) => top - pct[s] <= 8)
}
