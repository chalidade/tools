// Holland's six interest types (RIASEC). The activity statements and the
// suggestions here are our own, written for Indonesian secondary students;
// it is a self-exploration aid for counselling, not a standardized test.

export type Code = 'R' | 'I' | 'A' | 'S' | 'E' | 'C'
export const CODES: Code[] = ['R', 'I', 'A', 'S', 'E', 'C']

export const TYPES: Record<Code, { name: [string, string]; desc: [string, string]; majors: [string, string]; jobs: [string, string] }> = {
  R: {
    name: ['Realistic (Praktis)', 'Realistic (Doers)'],
    desc: ['Senang bekerja dengan tangan, alat, mesin, tanaman atau hewan; menyukai hasil yang nyata dan kegiatan fisik.', 'Likes working with hands, tools, machines, plants or animals; prefers tangible results and physical activity.'],
    majors: ['Teknik Mesin, Teknik Sipil, Teknik Elektro, Pertanian, Kehutanan, Peternakan, Perikanan, Pelayaran, Teknik Otomotif (SMK/D3/D4)', 'Mechanical, civil or electrical engineering, agriculture, forestry, animal science, fisheries, maritime studies, automotive technology'],
    jobs: ['teknisi, insinyur lapangan, montir, petani modern, pilot, chef, atlet', 'technician, field engineer, mechanic, modern farmer, pilot, chef, athlete'],
  },
  I: {
    name: ['Investigative (Pemikir)', 'Investigative (Thinkers)'],
    desc: ['Senang mengamati, meneliti, memecahkan soal dan memahami cara kerja sesuatu; suka sains dan berpikir logis.', 'Likes observing, researching, solving problems and understanding how things work; enjoys science and logic.'],
    majors: ['Kedokteran, Farmasi, Biologi, Kimia, Fisika, Matematika, Statistika, Ilmu Komputer, Teknik Informatika', 'Medicine, pharmacy, biology, chemistry, physics, mathematics, statistics, computer science'],
    jobs: ['dokter, peneliti, analis data, programmer, apoteker, ahli laboratorium', 'doctor, researcher, data analyst, programmer, pharmacist, lab scientist'],
  },
  A: {
    name: ['Artistic (Kreatif)', 'Artistic (Creators)'],
    desc: ['Senang mencipta dan mengekspresikan diri lewat gambar, musik, tulisan, desain atau pertunjukan; suka kebebasan dan ide baru.', 'Likes creating and self-expression through art, music, writing, design or performance; values freedom and new ideas.'],
    majors: ['Desain Komunikasi Visual, Desain Interior, Arsitektur, Seni Rupa, Musik, Film & Televisi, Sastra, Ilmu Komunikasi', 'Visual communication design, interior design, architecture, fine arts, music, film, literature, communication'],
    jobs: ['desainer grafis, arsitek, penulis, konten kreator, animator, musisi', 'graphic designer, architect, writer, content creator, animator, musician'],
  },
  S: {
    name: ['Social (Penolong)', 'Social (Helpers)'],
    desc: ['Senang membantu, mengajar, merawat dan bekerja sama dengan orang lain; peka terhadap perasaan orang.', 'Likes helping, teaching, caring for and working with people; sensitive to others’ feelings.'],
    majors: ['Pendidikan (PGSD, PG-PAUD, keguruan), Psikologi, Keperawatan, Kebidanan, Kesehatan Masyarakat, Ilmu Kesejahteraan Sosial, Bimbingan & Konseling', 'Teacher education, psychology, nursing, midwifery, public health, social work, counselling'],
    jobs: ['guru, perawat, psikolog, konselor, pekerja sosial, terapis', 'teacher, nurse, psychologist, counsellor, social worker, therapist'],
  },
  E: {
    name: ['Enterprising (Pemimpin)', 'Enterprising (Persuaders)'],
    desc: ['Senang memimpin, meyakinkan orang, berjualan dan mengambil keputusan; berani mengambil risiko dan suka tantangan.', 'Likes leading, persuading, selling and making decisions; takes risks and enjoys challenges.'],
    majors: ['Manajemen, Bisnis, Kewirausahaan, Hukum, Ilmu Politik, Hubungan Internasional, Pemasaran, Pariwisata', 'Management, business, entrepreneurship, law, political science, international relations, marketing, tourism'],
    jobs: ['pengusaha, manajer, sales, pengacara, politikus, marketing', 'entrepreneur, manager, salesperson, lawyer, politician, marketer'],
  },
  C: {
    name: ['Conventional (Teratur)', 'Conventional (Organizers)'],
    desc: ['Senang bekerja rapi dengan data, angka dan aturan yang jelas; teliti, terencana dan dapat diandalkan.', 'Likes orderly work with data, numbers and clear rules; careful, planned and dependable.'],
    majors: ['Akuntansi, Perpajakan, Perbankan, Administrasi Bisnis, Administrasi Publik, Sistem Informasi, Kearsipan, Aktuaria', 'Accounting, taxation, banking, business administration, public administration, information systems, actuarial science'],
    jobs: ['akuntan, staf keuangan, admin, auditor, pegawai bank, analis pajak', 'accountant, finance officer, administrator, auditor, bank officer, tax analyst'],
  },
}

/** 42 activities, 7 per type, interleaved R I A S E C. */
const Q: Record<Code, [string, string][]> = {
  R: [
    ['Memperbaiki sepeda, kipas angin atau barang yang rusak', 'Fixing a bike, a fan or something broken'],
    ['Merakit perabot atau model dari petunjuk', 'Assembling furniture or a model from instructions'],
    ['Berkebun atau merawat hewan peliharaan', 'Gardening or looking after animals'],
    ['Memakai perkakas seperti obeng, gergaji atau bor', 'Using tools such as a screwdriver, saw or drill'],
    ['Kegiatan di luar ruangan seperti berkemah atau mendaki', 'Outdoor activities like camping or hiking'],
    ['Memasak atau membuat kerajinan dengan tangan', 'Cooking or making crafts by hand'],
    ['Mengoperasikan mesin atau kendaraan', 'Operating machines or vehicles'],
  ],
  I: [
    ['Melakukan percobaan sains', 'Doing science experiments'],
    ['Mengerjakan soal matematika atau teka-teki logika', 'Solving maths problems or logic puzzles'],
    ['Membaca tentang penemuan, tubuh manusia atau luar angkasa', 'Reading about discoveries, the human body or space'],
    ['Mencari tahu mengapa sesuatu terjadi', 'Finding out why something happens'],
    ['Menganalisis data atau grafik', 'Analysing data or charts'],
    ['Belajar membuat program komputer', 'Learning to write computer programs'],
    ['Menonton dokumenter tentang alam atau teknologi', 'Watching documentaries on nature or technology'],
  ],
  A: [
    ['Menggambar, melukis atau mendesain', 'Drawing, painting or designing'],
    ['Bermain alat musik atau bernyanyi', 'Playing an instrument or singing'],
    ['Menulis cerita, puisi atau blog', 'Writing stories, poems or a blog'],
    ['Membuat video, foto atau konten media sosial', 'Making videos, photos or social media content'],
    ['Berakting atau tampil di panggung', 'Acting or performing on stage'],
    ['Menata ruangan atau memilih padu padan pakaian', 'Decorating a room or styling outfits'],
    ['Mencoba cara baru yang belum pernah dipakai orang', 'Trying new ways nobody has used before'],
  ],
  S: [
    ['Mengajari teman yang kesulitan belajar', 'Teaching a friend who is struggling'],
    ['Mendengarkan curhat dan memberi saran', 'Listening to someone’s problems and giving advice'],
    ['Ikut kegiatan sosial atau relawan', 'Joining community or volunteer work'],
    ['Merawat orang yang sakit', 'Caring for someone who is ill'],
    ['Bermain dan menjaga anak-anak', 'Playing with and looking after children'],
    ['Bekerja dalam kelompok', 'Working in a team'],
    ['Menengahi teman yang bertengkar', 'Helping friends settle an argument'],
  ],
  E: [
    ['Memimpin kelompok atau organisasi', 'Leading a group or organisation'],
    ['Berjualan atau menawarkan sesuatu', 'Selling or promoting something'],
    ['Berbicara di depan umum atau berdebat', 'Public speaking or debating'],
    ['Merencanakan usaha atau acara', 'Planning a business or an event'],
    ['Meyakinkan orang agar setuju dengan idemu', 'Convincing people to agree with your idea'],
    ['Mengambil keputusan untuk kelompok', 'Making decisions for a group'],
    ['Ikut lomba atau kompetisi', 'Entering contests or competitions'],
  ],
  C: [
    ['Merapikan catatan, berkas atau jadwal', 'Organising notes, files or schedules'],
    ['Mengelola uang kas atau anggaran', 'Managing a cash box or budget'],
    ['Mengetik dan mengisi data di tabel', 'Typing and entering data in a spreadsheet'],
    ['Mengikuti prosedur langkah demi langkah', 'Following step-by-step procedures'],
    ['Memeriksa pekerjaan agar tidak ada kesalahan', 'Checking work for mistakes'],
    ['Menyusun barang sesuai urutan atau kategori', 'Sorting items by order or category'],
    ['Membuat laporan yang rapi', 'Writing neat reports'],
  ],
}

export const QUESTIONS: { code: Code; text: [string, string] }[] = Array.from({ length: 7 }, (_, i) => CODES.map((c) => ({ code: c, text: Q[c][i] }))).flat()

/** answers: question index → 0 (dislike), 1 (neutral), 2 (like). Returns score per type as 0–100%. */
export function score(answers: Record<number, number>) {
  const raw: Record<Code, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 }
  QUESTIONS.forEach((q, i) => (raw[q.code] += answers[i] ?? 0))
  const pct = Object.fromEntries(CODES.map((c) => [c, (raw[c] / 14) * 100])) as Record<Code, number>
  const order = [...CODES].sort((a, b) => pct[b] - pct[a] || CODES.indexOf(a) - CODES.indexOf(b))
  return { pct, order, code: order.slice(0, 3).join('') }
}
