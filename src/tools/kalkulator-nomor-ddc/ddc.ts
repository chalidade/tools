// DDC helpers: our own short names for the 100 divisions (numbers are
// facts; names are our wording, not OCLC's summaries), common subjects in
// Indonesian school and public libraries, Table 1 standard subdivisions,
// a few Table 2 areas, and the number-building rule.

type P = [string, string]
export const DIVISIONS: Record<string, P> = {
  '000': ['Karya umum & ilmu komputer', 'General works & computing'], '010': ['Bibliografi', 'Bibliographies'], '020': ['Ilmu perpustakaan & informasi', 'Library & information science'], '030': ['Ensiklopedia umum', 'General encyclopedias'], '040': ['(tidak dipakai)', '(unassigned)'], '050': ['Majalah & terbitan berkala', 'Magazines & serials'], '060': ['Organisasi & museum', 'Associations & museums'], '070': ['Jurnalistik & media berita', 'News media & journalism'], '080': ['Kumpulan karya umum, kutipan', 'General collections, quotations'], '090': ['Naskah kuno & buku langka', 'Manuscripts & rare books'],
  '100': ['Filsafat', 'Philosophy'], '110': ['Metafisika', 'Metaphysics'], '120': ['Epistemologi', 'Epistemology'], '130': ['Paranormal', 'Parapsychology & occultism'], '140': ['Aliran filsafat', 'Philosophical schools'], '150': ['Psikologi', 'Psychology'], '160': ['Logika', 'Logic'], '170': ['Etika', 'Ethics'], '180': ['Filsafat kuno & Timur', 'Ancient & Eastern philosophy'], '190': ['Filsafat Barat modern', 'Modern Western philosophy'],
  '200': ['Agama (umum)', 'Religion (general)'], '210': ['Filsafat agama', 'Philosophy of religion'], '220': ['Alkitab', 'Bible'], '230': ['Kekristenan, teologi', 'Christian theology'], '240': ['Kehidupan Kristiani', 'Christian practice'], '250': ['Gereja lokal & ordo', 'Local church & orders'], '260': ['Teologi sosial Kristen', 'Christian social theology'], '270': ['Sejarah gereja', 'Church history'], '280': ['Denominasi Kristen', 'Christian denominations'], '290': ['Agama lain (Islam 297)', 'Other religions (Islam 297)'],
  '300': ['Ilmu sosial', 'Social sciences'], '310': ['Statistik', 'Statistics'], '320': ['Ilmu politik', 'Political science'], '330': ['Ekonomi', 'Economics'], '340': ['Hukum', 'Law'], '350': ['Administrasi publik & militer', 'Public administration & military'], '360': ['Masalah & layanan sosial', 'Social problems & services'], '370': ['Pendidikan', 'Education'], '380': ['Perdagangan, komunikasi, transportasi', 'Commerce, communication, transport'], '390': ['Adat istiadat & folklor', 'Customs & folklore'],
  '400': ['Bahasa', 'Language'], '410': ['Linguistik', 'Linguistics'], '420': ['Bahasa Inggris', 'English'], '430': ['Bahasa Jerman', 'German'], '440': ['Bahasa Prancis', 'French'], '450': ['Bahasa Italia', 'Italian'], '460': ['Bahasa Spanyol & Portugis', 'Spanish & Portuguese'], '470': ['Bahasa Latin', 'Latin'], '480': ['Bahasa Yunani', 'Greek'], '490': ['Bahasa lain (Indonesia 499.221)', 'Other languages (Indonesian 499.221)'],
  '500': ['Sains', 'Science'], '510': ['Matematika', 'Mathematics'], '520': ['Astronomi', 'Astronomy'], '530': ['Fisika', 'Physics'], '540': ['Kimia', 'Chemistry'], '550': ['Ilmu kebumian', 'Earth sciences'], '560': ['Paleontologi', 'Palaeontology'], '570': ['Biologi', 'Biology'], '580': ['Tumbuhan', 'Plants'], '590': ['Hewan', 'Animals'],
  '600': ['Teknologi', 'Technology'], '610': ['Kedokteran & kesehatan', 'Medicine & health'], '620': ['Teknik', 'Engineering'], '630': ['Pertanian', 'Agriculture'], '640': ['Rumah tangga, masak, keluarga', 'Home, cooking, family'], '650': ['Manajemen & bisnis', 'Management & business'], '660': ['Teknik kimia', 'Chemical engineering'], '670': ['Manufaktur', 'Manufacturing'], '680': ['Produk khusus & kerajinan', 'Specific products & crafts'], '690': ['Konstruksi bangunan', 'Building construction'],
  '700': ['Kesenian', 'Arts'], '710': ['Tata kota & lanskap', 'Planning & landscape'], '720': ['Arsitektur', 'Architecture'], '730': ['Patung & keramik', 'Sculpture & ceramics'], '740': ['Menggambar & seni dekoratif', 'Drawing & decorative arts'], '750': ['Lukisan', 'Painting'], '760': ['Seni grafis', 'Printmaking'], '770': ['Fotografi', 'Photography'], '780': ['Musik', 'Music'], '790': ['Rekreasi, olahraga, film', 'Recreation, sports, film'],
  '800': ['Sastra (umum)', 'Literature (general)'], '810': ['Sastra Amerika', 'American literature'], '820': ['Sastra Inggris', 'English literature'], '830': ['Sastra Jerman', 'German literature'], '840': ['Sastra Prancis', 'French literature'], '850': ['Sastra Italia', 'Italian literature'], '860': ['Sastra Spanyol & Portugis', 'Spanish & Portuguese literature'], '870': ['Sastra Latin', 'Latin literature'], '880': ['Sastra Yunani', 'Greek literature'], '890': ['Sastra lain (Indonesia 899.221)', 'Other literatures (Indonesian 899.221)'],
  '900': ['Sejarah & geografi', 'History & geography'], '910': ['Geografi & perjalanan', 'Geography & travel'], '920': ['Biografi', 'Biography'], '930': ['Sejarah dunia kuno', 'Ancient history'], '940': ['Sejarah Eropa', 'History of Europe'], '950': ['Sejarah Asia (Indonesia 959.8)', 'History of Asia (Indonesia 959.8)'], '960': ['Sejarah Afrika', 'History of Africa'], '970': ['Sejarah Amerika Utara', 'History of North America'], '980': ['Sejarah Amerika Selatan', 'History of South America'], '990': ['Sejarah wilayah lain', 'History of other areas'],
}

/** Subjects people often look for, with the number most libraries use. */
export const SUBJECTS: [string, string, string][] = [
  ['004', 'Komputer, internet', 'Computers, internet'], ['005.1', 'Pemrograman', 'Programming'], ['020', 'Perpustakaan', 'Libraries'], ['030', 'Ensiklopedia', 'Encyclopedias'], ['070', 'Jurnalistik', 'Journalism'],
  ['150', 'Psikologi', 'Psychology'], ['155.4', 'Psikologi anak', 'Child psychology'], ['158.1', 'Pengembangan diri, motivasi', 'Self-help, motivation'], ['170', 'Etika, akhlak', 'Ethics'],
  ['2X0', 'Islam (umum, notasi 2X)', 'Islam (general, 2X notation)'], ['2X1', "Al-Qur'an & ilmu Al-Qur'an", 'Quran & Quranic studies'], ['2X1.3', 'Tafsir', 'Tafsir'], ['2X2', 'Hadis', 'Hadith'], ['2X3', 'Akidah, ilmu kalam', 'Creed (aqidah)'], ['2X4', 'Fikih', 'Fiqh'], ['2X4.3', 'Shalat', 'Prayer (salat)'], ['2X5', 'Akhlak & tasawuf', 'Ethics & sufism'], ['2X6', 'Sosial & budaya Islam', 'Islamic society & culture'], ['2X7', 'Filsafat & perkembangan Islam', 'Islamic thought'], ['2X8', 'Aliran & sekte', 'Sects'], ['2X9', 'Sejarah Islam & biografi', 'Islamic history & biography'], ['297', 'Islam (notasi DDC asli)', 'Islam (standard DDC)'], ['220', 'Alkitab', 'Bible'], ['294.3', 'Buddha', 'Buddhism'], ['294.5', 'Hindu', 'Hinduism'],
  ['306', 'Kebudayaan, sosiologi', 'Culture, sociology'], ['320', 'Politik', 'Politics'], ['330', 'Ekonomi', 'Economics'], ['332', 'Keuangan, perbankan', 'Finance, banking'], ['332.6', 'Investasi', 'Investing'], ['340', 'Hukum', 'Law'], ['342.598', 'Hukum tata negara Indonesia', 'Indonesian constitutional law'], ['345', 'Hukum pidana', 'Criminal law'], ['352', 'Pemerintahan daerah', 'Local government'], ['355', 'Militer', 'Military'], ['362', 'Kesejahteraan sosial', 'Social welfare'], ['363.7', 'Lingkungan hidup', 'Environment'], ['370', 'Pendidikan', 'Education'], ['371.3', 'Metode mengajar', 'Teaching methods'], ['372', 'Pendidikan dasar, PAUD', 'Primary & early education'], ['378', 'Pendidikan tinggi', 'Higher education'], ['398.2', 'Cerita rakyat, dongeng', 'Folk tales'],
  ['423', 'Kamus bahasa Inggris', 'English dictionaries'], ['428', 'Belajar bahasa Inggris', 'Learning English'], ['492.7', 'Bahasa Arab', 'Arabic language'], ['495.6', 'Bahasa Jepang', 'Japanese language'], ['499.221', 'Bahasa Indonesia', 'Indonesian language'], ['499.221 3', 'Kamus bahasa Indonesia', 'Indonesian dictionaries'], ['499.222', 'Bahasa Jawa', 'Javanese language'],
  ['510', 'Matematika', 'Mathematics'], ['512', 'Aljabar', 'Algebra'], ['516', 'Geometri', 'Geometry'], ['519.5', 'Statistika', 'Statistics (maths)'], ['520', 'Astronomi', 'Astronomy'], ['530', 'Fisika', 'Physics'], ['540', 'Kimia', 'Chemistry'], ['551', 'Geologi, cuaca', 'Geology, weather'], ['570', 'Biologi', 'Biology'], ['580', 'Tumbuhan', 'Plants'], ['590', 'Hewan', 'Animals'],
  ['610', 'Kesehatan, kedokteran', 'Health, medicine'], ['613', 'Hidup sehat, gizi', 'Healthy living, nutrition'], ['618.92', 'Kesehatan anak', 'Child health'], ['620', 'Teknik', 'Engineering'], ['621.3', 'Teknik listrik & elektronika', 'Electrical engineering'], ['629.2', 'Otomotif', 'Automotive'], ['630', 'Pertanian', 'Agriculture'], ['635', 'Berkebun', 'Gardening'], ['636', 'Peternakan', 'Animal husbandry'], ['639.3', 'Perikanan, budidaya ikan', 'Fish farming'], ['641.5', 'Resep masakan', 'Cookery'], ['646.4', 'Menjahit', 'Sewing'], ['649.1', 'Mengasuh anak', 'Parenting'], ['650.1', 'Sukses dalam karier', 'Career success'], ['657', 'Akuntansi', 'Accounting'], ['658', 'Manajemen', 'Management'], ['658.8', 'Pemasaran', 'Marketing'], ['658.11', 'Wirausaha, UMKM', 'Small business'], ['690', 'Bangunan', 'Building'],
  ['720', 'Arsitektur', 'Architecture'], ['741.5', 'Komik', 'Comics'], ['745.5', 'Kerajinan tangan', 'Handicrafts'], ['750', 'Lukisan', 'Painting'], ['770', 'Fotografi', 'Photography'], ['780', 'Musik', 'Music'], ['791.43', 'Film', 'Film'], ['793.7', 'Permainan, teka-teki', 'Games, puzzles'], ['796', 'Olahraga', 'Sports'], ['796.334', 'Sepak bola', 'Football'], ['796.345', 'Bulu tangkis', 'Badminton'],
  ['808', 'Teknik menulis, retorika', 'Writing & rhetoric'], ['808.8', 'Antologi', 'Anthologies'], ['813', 'Novel Amerika', 'American fiction'], ['823', 'Novel Inggris', 'English fiction'], ['895.6', 'Sastra Jepang', 'Japanese literature'], ['899.221 1', 'Puisi Indonesia', 'Indonesian poetry'], ['899.221 3', 'Novel & cerpen Indonesia', 'Indonesian fiction'],
  ['910', 'Geografi, perjalanan', 'Geography, travel'], ['912', 'Atlas, peta', 'Atlases, maps'], ['915.98', 'Geografi & wisata Indonesia', 'Geography & travel: Indonesia'], ['920', 'Biografi', 'Biography'], ['923.2', 'Biografi tokoh politik', 'Political biography'], ['930', 'Sejarah kuno', 'Ancient history'], ['940.53', 'Perang Dunia II', 'World War II'], ['959.8', 'Sejarah Indonesia', 'History of Indonesia'], ['959.803', 'Sejarah Indonesia masa kemerdekaan', 'Indonesia since independence'],
]

/** Table 1 standard subdivisions. */
export const STD: [string, string, string][] = [
  ['01', 'Filsafat & teori', 'Philosophy & theory'], ['02', 'Aneka (buku pegangan, daftar)', 'Miscellany (handbooks, lists)'], ['03', 'Kamus & ensiklopedia', 'Dictionaries & encyclopedias'], ['05', 'Terbitan berkala', 'Serials'], ['06', 'Organisasi & manajemen', 'Organisations & management'], ['07', 'Pendidikan & penelitian', 'Education & research'], ['071', 'Pendidikan, pelajaran', 'Education, teaching'], ['076', 'Soal latihan & ujian', 'Exercises & exam review'], ['08', 'Kelompok orang tertentu', 'Groups of people'], ['09', 'Sejarah & geografi', 'History & geography'],
]
/** A few Table 2 areas (used after -09). */
export const AREAS: [string, string, string][] = [
  ['598', 'Indonesia', 'Indonesia'], ['5982', 'Jawa', 'Java'], ['5981', 'Sumatra', 'Sumatra'], ['5983', 'Kalimantan', 'Kalimantan'], ['5984', 'Sulawesi', 'Sulawesi'], ['5986', 'Bali & Nusa Tenggara', 'Bali & Nusa Tenggara'], ['5985', 'Maluku', 'Maluku'], ['5951', 'Papua', 'Papua'], ['595', 'Malaysia', 'Malaysia'], ['5957', 'Singapura', 'Singapore'], ['52', 'Jepang', 'Japan'], ['51', 'Tiongkok', 'China'], ['53', 'Jazirah Arab', 'Arabian Peninsula'], ['41', 'Britania Raya', 'United Kingdom'], ['73', 'Amerika Serikat', 'United States'], ['4', 'Eropa', 'Europe'], ['5', 'Asia', 'Asia'],
]

/**
 * Add a standard subdivision (and optionally an area after 09) to a base
 * number: drop the base's trailing zeros, append the digits, put the point
 * back after the third digit. 370 + 09 + 598 → 370.959 8; 500 + 03 → 503;
 * 658 + 03 → 658.03. Some schedules say otherwise (extra zeros), which is
 * why the tool tells the user to check.
 */
export function addStd(base: string, std: string, area = ''): string {
  const digits = base.replace(/[^0-9X]/gi, '').toUpperCase()
  if (!/^[0-9X]{3,}$/.test(digits)) return ''
  const stripped = digits.replace(/0+$/, '')
  let n = stripped + std + (std === '09' ? area : '')
  if (n.length < 3) n = n.padEnd(3, '0')
  return format(n)
}
/** 3709598 → "370.959 8" (spaces every three digits after the point, as libraries print). */
export function format(n: string) {
  const head = n.slice(0, 3), tail = n.slice(3)
  if (!tail) return head
  return `${head}.${tail.match(/.{1,3}/g)!.join(' ')}`
}
export const divisionOf = (n: string) => { const d = n.replace(/\s/g, '').slice(0, 2); return /^[0-9]{2}$/.test(d) ? DIVISIONS[`${d}0`] : n.startsWith('2X') ? DIVISIONS['290'] : undefined }
