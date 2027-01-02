// Quiz data written for this tool from common public knowledge (facts are not
// copyrightable; the wording is ours). Flags are plain geometry, drawn in
// Flag.tsx. There is no province map: no openly licensed boundary data is
// bundled, so provinces are asked by capital and by island group instead.
// Sources checked against: Kemendagri province list (2022, 38 provinces),
// Kemdikbud's list of Pahlawan Nasional, Kemdikbud folk-song catalogue.

export type Group = 'sumatra' | 'jawa' | 'kalimantan' | 'sulawesi' | 'baliNusa' | 'maluku' | 'papua'

export const GROUPS: Record<Group, [string, string]> = {
  sumatra: ['Sumatra', 'Sumatra'],
  jawa: ['Jawa', 'Java'],
  kalimantan: ['Kalimantan', 'Kalimantan'],
  sulawesi: ['Sulawesi', 'Sulawesi'],
  baliNusa: ['Bali & Nusa Tenggara', 'Bali & Nusa Tenggara'],
  maluku: ['Maluku', 'Maluku'],
  papua: ['Papua', 'Papua'],
}

export const PROVINCES: { name: string; capital: string; group: Group }[] = [
  { name: 'Aceh', capital: 'Banda Aceh', group: 'sumatra' },
  { name: 'Sumatera Utara', capital: 'Medan', group: 'sumatra' },
  { name: 'Sumatera Barat', capital: 'Padang', group: 'sumatra' },
  { name: 'Riau', capital: 'Pekanbaru', group: 'sumatra' },
  { name: 'Kepulauan Riau', capital: 'Tanjungpinang', group: 'sumatra' },
  { name: 'Jambi', capital: 'Jambi', group: 'sumatra' },
  { name: 'Sumatera Selatan', capital: 'Palembang', group: 'sumatra' },
  { name: 'Kepulauan Bangka Belitung', capital: 'Pangkalpinang', group: 'sumatra' },
  { name: 'Bengkulu', capital: 'Bengkulu', group: 'sumatra' },
  { name: 'Lampung', capital: 'Bandar Lampung', group: 'sumatra' },
  { name: 'DKI Jakarta', capital: 'Jakarta', group: 'jawa' },
  { name: 'Banten', capital: 'Serang', group: 'jawa' },
  { name: 'Jawa Barat', capital: 'Bandung', group: 'jawa' },
  { name: 'Jawa Tengah', capital: 'Semarang', group: 'jawa' },
  { name: 'DI Yogyakarta', capital: 'Yogyakarta', group: 'jawa' },
  { name: 'Jawa Timur', capital: 'Surabaya', group: 'jawa' },
  { name: 'Bali', capital: 'Denpasar', group: 'baliNusa' },
  { name: 'Nusa Tenggara Barat', capital: 'Mataram', group: 'baliNusa' },
  { name: 'Nusa Tenggara Timur', capital: 'Kupang', group: 'baliNusa' },
  { name: 'Kalimantan Barat', capital: 'Pontianak', group: 'kalimantan' },
  { name: 'Kalimantan Tengah', capital: 'Palangka Raya', group: 'kalimantan' },
  { name: 'Kalimantan Selatan', capital: 'Banjarmasin', group: 'kalimantan' },
  { name: 'Kalimantan Timur', capital: 'Samarinda', group: 'kalimantan' },
  { name: 'Kalimantan Utara', capital: 'Tanjung Selor', group: 'kalimantan' },
  { name: 'Sulawesi Utara', capital: 'Manado', group: 'sulawesi' },
  { name: 'Gorontalo', capital: 'Gorontalo', group: 'sulawesi' },
  { name: 'Sulawesi Tengah', capital: 'Palu', group: 'sulawesi' },
  { name: 'Sulawesi Barat', capital: 'Mamuju', group: 'sulawesi' },
  { name: 'Sulawesi Selatan', capital: 'Makassar', group: 'sulawesi' },
  { name: 'Sulawesi Tenggara', capital: 'Kendari', group: 'sulawesi' },
  { name: 'Maluku', capital: 'Ambon', group: 'maluku' },
  { name: 'Maluku Utara', capital: 'Sofifi', group: 'maluku' },
  { name: 'Papua', capital: 'Jayapura', group: 'papua' },
  { name: 'Papua Barat', capital: 'Manokwari', group: 'papua' },
  { name: 'Papua Barat Daya', capital: 'Sorong', group: 'papua' },
  { name: 'Papua Selatan', capital: 'Merauke', group: 'papua' },
  { name: 'Papua Tengah', capital: 'Nabire', group: 'papua' },
  { name: 'Papua Pegunungan', capital: 'Jayawijaya (Wamena)', group: 'papua' },
]

/** Pahlawan nasional: [name, what they are known for (id), (en)]. */
export const HEROES: { name: string; id: string; en: string }[] = [
  { name: 'Ir. Soekarno', id: 'Proklamator dan presiden pertama Indonesia', en: 'Proclaimer and first president of Indonesia' },
  { name: 'Mohammad Hatta', id: 'Proklamator dan wakil presiden pertama', en: 'Proclaimer and first vice president' },
  { name: 'R.A. Kartini', id: 'Tokoh emansipasi perempuan dari Jepara', en: 'Women’s emancipation figure from Jepara' },
  { name: 'Ki Hajar Dewantara', id: 'Bapak Pendidikan Nasional, pendiri Taman Siswa', en: 'Father of national education, founder of Taman Siswa' },
  { name: 'Pangeran Diponegoro', id: 'Pemimpin Perang Jawa (1825–1830)', en: 'Leader of the Java War (1825–1830)' },
  { name: 'Cut Nyak Dhien', id: 'Pejuang perempuan dari Aceh melawan Belanda', en: 'Acehnese woman fighter against the Dutch' },
  { name: 'Sultan Hasanuddin', id: 'Raja Gowa, "Ayam Jantan dari Timur"', en: 'King of Gowa, "Rooster of the East"' },
  { name: 'Pattimura', id: 'Pemimpin perlawanan rakyat Maluku tahun 1817', en: 'Leader of the 1817 Maluku uprising' },
  { name: 'Jenderal Sudirman', id: 'Panglima Besar TNI pertama, gerilya melawan Belanda', en: 'First commander-in-chief of the army, led the guerrilla war' },
  { name: 'Bung Tomo', id: 'Penyulut semangat pertempuran 10 November di Surabaya', en: 'Rallied fighters in the 10 November battle of Surabaya' },
  { name: 'Imam Bonjol', id: 'Pemimpin Perang Padri di Sumatera Barat', en: 'Leader of the Padri War in West Sumatra' },
  { name: 'Dewi Sartika', id: 'Perintis pendidikan perempuan di Bandung', en: 'Pioneer of girls’ schooling in Bandung' },
  { name: 'Cut Nyak Meutia', id: 'Pejuang perempuan Aceh', en: 'Acehnese woman fighter' },
  { name: 'Teuku Umar', id: 'Pejuang Aceh, suami Cut Nyak Dhien', en: 'Acehnese fighter, husband of Cut Nyak Dhien' },
  { name: 'Sultan Agung', id: 'Raja Mataram yang menyerang Batavia', en: 'King of Mataram who attacked Batavia' },
  { name: 'Ki Bagus Hadikusumo', id: 'Tokoh Muhammadiyah dan perumus UUD 1945', en: 'Muhammadiyah leader and drafter of the 1945 constitution' },
  { name: 'K.H. Hasyim Asy’ari', id: 'Pendiri Nahdlatul Ulama', en: 'Founder of Nahdlatul Ulama' },
  { name: 'K.H. Ahmad Dahlan', id: 'Pendiri Muhammadiyah', en: 'Founder of Muhammadiyah' },
  { name: 'Sam Ratulangi', id: 'Tokoh dari Sulawesi Utara, gubernur pertama Sulawesi', en: 'Figure from North Sulawesi, first governor of Sulawesi' },
  { name: 'I Gusti Ngurah Rai', id: 'Pemimpin Puputan Margarana di Bali', en: 'Leader of the Puputan Margarana in Bali' },
  { name: 'Martha Christina Tiahahu', id: 'Pejuang muda perempuan dari Maluku', en: 'Young woman fighter from Maluku' },
  { name: 'W.R. Supratman', id: 'Pencipta lagu Indonesia Raya', en: 'Composer of Indonesia Raya' },
  { name: 'Tan Malaka', id: 'Tokoh pergerakan kemerdekaan dan penulis "Madilog"', en: 'Independence activist, author of "Madilog"' },
]

/** Lagu daerah: song → origin (province or region). */
export const SONGS: { title: string; origin: string }[] = [
  { title: 'Ampar-Ampar Pisang', origin: 'Kalimantan Selatan' },
  { title: 'Apuse', origin: 'Papua' },
  { title: 'Bubuy Bulan', origin: 'Jawa Barat' },
  { title: 'Cing Cangkeling', origin: 'Jawa Barat' },
  { title: 'Cublak-Cublak Suweng', origin: 'Jawa Tengah' },
  { title: 'Gundul-Gundul Pacul', origin: 'Jawa Tengah' },
  { title: 'Kicir-Kicir', origin: 'DKI Jakarta' },
  { title: 'Jali-Jali', origin: 'DKI Jakarta' },
  { title: 'Rasa Sayange', origin: 'Maluku' },
  { title: 'Ayo Mama', origin: 'Maluku' },
  { title: 'Burung Kakak Tua', origin: 'Maluku' },
  { title: 'O Ina Ni Keke', origin: 'Sulawesi Utara' },
  { title: 'Si Patokaan', origin: 'Sulawesi Utara' },
  { title: 'Ayam Den Lapeh', origin: 'Sumatera Barat' },
  { title: 'Kampuang Nan Jauh di Mato', origin: 'Sumatera Barat' },
  { title: 'Sinanggar Tullo', origin: 'Sumatera Utara' },
  { title: 'Butet', origin: 'Sumatera Utara' },
  { title: 'Bungong Jeumpa', origin: 'Aceh' },
  { title: 'Lisoi', origin: 'Sumatera Utara' },
  { title: 'Tanduk Majeng', origin: 'Jawa Timur' },
  { title: 'Lir-Ilir', origin: 'Jawa Tengah' },
  { title: 'Bengawan Solo', origin: 'Jawa Tengah' },
  { title: 'Soleram', origin: 'Riau' },
  { title: 'Injit-Injit Semut', origin: 'Jambi' },
  { title: 'Anak Kambing Saya', origin: 'Nusa Tenggara Timur' },
  { title: 'Tutu Koda', origin: 'Nusa Tenggara Timur' },
  { title: 'Meong-Meong', origin: 'Bali' },
  { title: 'Paris Barantai', origin: 'Kalimantan Selatan' },
]

export interface FlagSpec {
  name: [string, string]
  /** 'h' = horizontal bands, 'v' = vertical bands, 'disc' = disc on a field (colors: field, disc), 'cross' = Nordic cross (field, cross). */
  kind: 'h' | 'v' | 'disc' | 'cross'
  colors: string[]
}

const R = '#d52b1e'
const W = '#ffffff'
export const FLAGS: FlagSpec[] = [
  { name: ['Indonesia', 'Indonesia'], kind: 'h', colors: [R, W] },
  { name: ['Monako', 'Monaco'], kind: 'h', colors: [R, W] },
  { name: ['Polandia', 'Poland'], kind: 'h', colors: [W, '#dc143c'] },
  { name: ['Jerman', 'Germany'], kind: 'h', colors: ['#000000', '#dd0000', '#ffce00'] },
  { name: ['Belanda', 'Netherlands'], kind: 'h', colors: ['#ae1c28', W, '#21468b'] },
  { name: ['Rusia', 'Russia'], kind: 'h', colors: [W, '#0039a6', '#d52b1e'] },
  { name: ['Hongaria', 'Hungary'], kind: 'h', colors: ['#ce2939', W, '#477050'] },
  { name: ['Bulgaria', 'Bulgaria'], kind: 'h', colors: [W, '#00966e', '#d62612'] },
  { name: ['Estonia', 'Estonia'], kind: 'h', colors: ['#0072ce', '#000000', W] },
  { name: ['Lituania', 'Lithuania'], kind: 'h', colors: ['#fdb913', '#006a44', '#c1272d'] },
  { name: ['Austria', 'Austria'], kind: 'h', colors: ['#ed2939', W, '#ed2939'] },
  { name: ['Yaman', 'Yemen'], kind: 'h', colors: ['#ce1126', W, '#000000'] },
  { name: ['Prancis', 'France'], kind: 'v', colors: ['#0055a4', W, '#ef4135'] },
  { name: ['Italia', 'Italy'], kind: 'v', colors: ['#009246', W, '#ce2b37'] },
  { name: ['Irlandia', 'Ireland'], kind: 'v', colors: ['#169b62', W, '#ff883e'] },
  { name: ['Belgia', 'Belgium'], kind: 'v', colors: ['#000000', '#fdda24', '#ef3340'] },
  { name: ['Rumania', 'Romania'], kind: 'v', colors: ['#002b7f', '#fcd116', '#ce1126'] },
  { name: ['Nigeria', 'Nigeria'], kind: 'v', colors: ['#008751', W, '#008751'] },
  { name: ['Mali', 'Mali'], kind: 'v', colors: ['#14b53a', '#fcd116', '#ce1126'] },
  { name: ['Peru', 'Peru'], kind: 'v', colors: ['#d91023', W, '#d91023'] },
  { name: ['Jepang', 'Japan'], kind: 'disc', colors: [W, '#bc002d'] },
  { name: ['Bangladesh', 'Bangladesh'], kind: 'disc', colors: ['#006a4e', '#f42a41'] },
  { name: ['Palau', 'Palau'], kind: 'disc', colors: ['#4aadd6', '#ffde00'] },
  { name: ['Laos', 'Laos'], kind: 'h', colors: ['#ce1126', '#002868', '#ce1126'] },
  { name: ['Swedia', 'Sweden'], kind: 'cross', colors: ['#006aa7', '#fecc00'] },
  { name: ['Finlandia', 'Finland'], kind: 'cross', colors: [W, '#003580'] },
  { name: ['Denmark', 'Denmark'], kind: 'cross', colors: ['#c8102e', W] },
]
