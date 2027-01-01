// Problem checklist items, written for this site (not copied from any
// published DCM/Mooney list): 8 areas × 8 statements a student may tick,
// and a short code that carries one student's answers to the counsellor.

export interface Area { id: string; name: [string, string]; items: [string, string][] }

export const AREAS: Area[] = [
  { id: 'sehat', name: ['Kesehatan & fisik', 'Health & body'], items: [
    ['Sering merasa lelah atau mengantuk di kelas', 'Often tired or sleepy in class'], ['Sering sakit kepala atau sakit perut', 'Frequent headaches or stomach aches'], ['Kurang tidur karena begadang', 'Too little sleep from staying up late'], ['Sering tidak sarapan sebelum sekolah', 'Often skip breakfast before school'],
    ['Kurang percaya diri dengan bentuk tubuh', 'Unhappy with my body'], ['Penglihatan atau pendengaran kurang jelas', 'Trouble seeing or hearing clearly'], ['Jarang berolahraga', 'Rarely exercise'], ['Terlalu lama main gawai sampai pusing', 'So much screen time I feel dizzy'],
  ] },
  { id: 'ekonomi', name: ['Keadaan ekonomi', 'Money matters'], items: [
    ['Uang saku sering tidak cukup', 'Pocket money is often not enough'], ['Sulit membeli buku atau perlengkapan sekolah', 'Hard to buy books or school supplies'], ['Ikut bekerja membantu penghasilan keluarga', 'Work to help the family income'], ['Khawatir tidak bisa melanjutkan sekolah karena biaya', 'Worried I cannot continue school because of costs'],
    ['Malu dengan keadaan ekonomi keluarga', 'Embarrassed by my family\u2019s finances'], ['Ongkos ke sekolah memberatkan', 'Transport to school is a burden'], ['Tidak punya gawai atau kuota untuk belajar', 'No device or data for studying'], ['Sering ikut memikirkan utang keluarga', 'Often worry about family debts'],
  ] },
  { id: 'keluarga', name: ['Keluarga', 'Family'], items: [
    ['Orang tua sering bertengkar', 'Parents often argue'], ['Jarang bisa bercerita dengan orang tua', 'Rarely able to talk to my parents'], ['Merasa dibandingkan dengan saudara', 'Feel compared with my siblings'], ['Tinggal terpisah dari orang tua', 'Live apart from my parents'],
    ['Terlalu banyak tugas rumah sehingga sulit belajar', 'So many chores it is hard to study'], ['Orang tua terlalu keras atau mengekang', 'Parents are too strict or controlling'], ['Ada anggota keluarga yang sakit lama', 'A family member has a long illness'], ['Merasa kurang diperhatikan di rumah', 'Feel overlooked at home'],
  ] },
  { id: 'nilai', name: ['Agama, nilai & moral', 'Faith, values & morals'], items: [
    ['Ibadah belum teratur', 'Not yet regular in worship'], ['Bingung membedakan yang benar dan salah dalam pergaulan', 'Unsure what is right or wrong among friends'], ['Pernah berbohong kepada orang tua atau guru dan merasa bersalah', 'Have lied to parents or teachers and feel guilty'], ['Terpengaruh ajakan teman untuk melanggar aturan', 'Pulled by friends into breaking rules'],
    ['Ingin belajar agama lebih dalam tetapi tidak tahu caranya', 'Want to learn more about my faith but don\u2019t know how'], ['Sering berkata kasar tanpa sadar', 'Often swear without noticing'], ['Sulit menepati janji', 'Hard to keep promises'], ['Pernah mencontek dan sulit berhenti', 'Have cheated and find it hard to stop'],
  ] },
  { id: 'pribadi', name: ['Pribadi & perasaan', 'Self & feelings'], items: [
    ['Mudah cemas atau khawatir berlebihan', 'Easily anxious or worried'], ['Mudah marah dan sulit mengendalikannya', 'Quick to anger and hard to calm down'], ['Sering merasa sedih tanpa alasan jelas', 'Often sad for no clear reason'], ['Kurang percaya diri berbicara di depan orang', 'Not confident speaking in front of others'],
    ['Sulit mengambil keputusan sendiri', 'Hard to make my own decisions'], ['Merasa tidak punya kelebihan', 'Feel I have no strengths'], ['Sering menunda pekerjaan', 'Often put things off'], ['Pernah merasa tidak ingin melanjutkan hidup', 'Have felt I don\u2019t want to go on living'],
  ] },
  { id: 'sosial', name: ['Hubungan sosial', 'Friends & social life'], items: [
    ['Sulit mendapat teman akrab', 'Hard to make close friends'], ['Pernah diejek, dikucilkan atau dirundung', 'Have been teased, left out or bullied'], ['Merasa canggung bergaul dengan lawan jenis', 'Awkward around the opposite sex'], ['Sering berselisih dengan teman', 'Often fall out with friends'],
    ['Merasa tidak diterima di kelompok kelas', 'Feel not accepted in my class'], ['Tertekan oleh masalah pacaran', 'Stressed by a relationship'], ['Takut menolak ajakan teman', 'Afraid to say no to friends'], ['Kecanduan media sosial atau gim', 'Hooked on social media or games'],
  ] },
  { id: 'belajar', name: ['Belajar', 'Learning'], items: [
    ['Sulit berkonsentrasi saat belajar', 'Hard to concentrate when studying'], ['Tidak tahu cara belajar yang cocok', 'Don\u2019t know how I learn best'], ['Nilai beberapa mapel di bawah KKM', 'Some subjects below the pass mark'], ['Takut atau tidak suka mapel tertentu', 'Afraid of or dislike certain subjects'],
    ['Sulit membagi waktu belajar dan bermain', 'Hard to balance study and play'], ['Malu bertanya kepada guru', 'Shy to ask teachers'], ['Tugas sering terlambat dikumpulkan', 'Often hand in work late'], ['Tidak punya tempat belajar yang nyaman di rumah', 'No comfortable place to study at home'],
  ] },
  { id: 'karier', name: ['Masa depan & karier', 'Future & career'], items: [
    ['Belum tahu cita-cita', 'Don\u2019t know what I want to be'], ['Bingung memilih sekolah atau jurusan lanjutan', 'Unsure which school or major to choose next'], ['Pilihan saya berbeda dengan keinginan orang tua', 'My choice differs from my parents\u2019 wish'], ['Belum tahu bakat dan minat sendiri', 'Don\u2019t know my talents and interests'],
    ['Khawatir tidak lulus ujian', 'Worried about failing exams'], ['Ingin langsung bekerja setelah lulus', 'Want to work straight after school'], ['Kurang informasi tentang beasiswa', 'Little information about scholarships'], ['Ragu dengan kemampuan diri untuk sukses', 'Doubt I can succeed'],
  ] },
]
export const ALL = AREAS.flatMap((a, ai) => a.items.map((it, ii) => ({ area: ai, idx: ai * 8 + ii, text: it })))
/** Items a counsellor should follow up quickly whatever the count. */
export const URGENT = [39, 41]

const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

export function encode(name: string, kelas: string, ticks: Set<number>) {
  const bytes = new Uint8Array(8)
  for (const i of ticks) bytes[i >> 3] |= 1 << (i & 7)
  return `DCM1~${name.replace(/~/g, ' ')}~${kelas.replace(/~/g, ' ')}~${b64(bytes)}`
}

export function decode(code: string): { name: string; kelas: string; ticks: Set<number> } | null {
  const m = code.trim().match(/^DCM1~([^~]*)~([^~]*)~([A-Za-z0-9_-]{11})$/)
  if (!m) return null
  try {
    const bytes = unb64(m[3])
    const ticks = new Set<number>()
    for (let i = 0; i < 64; i++) if (bytes[i >> 3] & (1 << (i & 7))) ticks.add(i)
    return { name: m[1].trim(), kelas: m[2].trim(), ticks }
  } catch { return null }
}
