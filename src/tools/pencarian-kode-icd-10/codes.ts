// A starter list of ICD-10 codes that come up most in Indonesian primary
// care and clinic billing, with short descriptions in our own words (not the
// WHO tabular list text). Codes are the WHO ICD-10 (2019) categories; check
// the full classification for anything not listed here.

/** [code, Indonesian, English, extra search words] */
export type Code = readonly [string, string, string, string?]

export const CODES: Code[] = [
  // A–B infections
  ['A01.0', 'Demam tifoid', 'Typhoid fever', 'tipes tifus'],
  ['A06.0', 'Disentri amuba akut', 'Acute amoebic dysentery', 'diare berdarah'],
  ['A09', 'Diare dan gastroenteritis diduga infeksi', 'Diarrhoea and gastroenteritis of presumed infectious origin', 'mencret gastroenteritis gea'],
  ['A15.0', 'Tuberkulosis paru, terkonfirmasi bakteriologis', 'Pulmonary tuberculosis, bacteriologically confirmed', 'tbc tb paru bta positif'],
  ['A16.2', 'Tuberkulosis paru tanpa konfirmasi bakteriologis', 'Pulmonary tuberculosis without bacteriological confirmation', 'tbc tb klinis'],
  ['A27.9', 'Leptospirosis', 'Leptospirosis', 'kencing tikus'],
  ['A30.9', 'Kusta (lepra)', 'Leprosy', 'lepra morbus hansen'],
  ['A90', 'Demam dengue', 'Dengue fever', 'dbd dd demam berdarah'],
  ['A91', 'Demam berdarah dengue', 'Dengue haemorrhagic fever', 'dbd dhf'],
  ['B01.9', 'Cacar air tanpa komplikasi', 'Varicella without complication', 'cacar air varisela'],
  ['B02.9', 'Herpes zoster tanpa komplikasi', 'Zoster without complication', 'cacar ular dompo'],
  ['B05.9', 'Campak tanpa komplikasi', 'Measles without complication', 'campak morbili'],
  ['B15.9', 'Hepatitis A akut', 'Acute hepatitis A', 'sakit kuning liver'],
  ['B16.9', 'Hepatitis B akut', 'Acute hepatitis B', 'liver'],
  ['B18.1', 'Hepatitis B kronik', 'Chronic viral hepatitis B', 'liver hbsag'],
  ['B20', 'Penyakit HIV', 'HIV disease', 'aids'],
  ['B35.4', 'Tinea korporis (kurap)', 'Tinea corporis', 'kurap jamur kulit'],
  ['B36.0', 'Panu (pitiriasis versikolor)', 'Pityriasis versicolor', 'panu jamur'],
  ['B37.0', 'Kandidiasis mulut (sariawan jamur)', 'Candidal stomatitis', 'oral thrush'],
  ['B50.9', 'Malaria falsiparum', 'Plasmodium falciparum malaria', 'malaria tropika'],
  ['B54', 'Malaria, tidak dirinci', 'Unspecified malaria', ''],
  ['B77.9', 'Askariasis (cacing gelang)', 'Ascariasis', 'cacingan'],
  ['B86', 'Skabies (kudis)', 'Scabies', 'gudik kudis'],
  ['U07.1', 'COVID-19, virus teridentifikasi', 'COVID-19, virus identified', 'corona covid'],
  // C–D neoplasms, blood
  ['C50.9', 'Kanker payudara', 'Malignant neoplasm of breast', 'ca mammae'],
  ['C53.9', 'Kanker leher rahim', 'Malignant neoplasm of cervix uteri', 'ca serviks'],
  ['D25.9', 'Mioma uteri', 'Leiomyoma of uterus', 'myoma'],
  ['D50.9', 'Anemia defisiensi besi', 'Iron deficiency anaemia', 'kurang darah'],
  ['D64.9', 'Anemia, tidak dirinci', 'Anaemia, unspecified', 'kurang darah'],
  // E endocrine, nutrition
  ['E03.9', 'Hipotiroid', 'Hypothyroidism', 'tiroid'],
  ['E05.9', 'Hipertiroid (tirotoksikosis)', 'Thyrotoxicosis', 'tiroid gondok'],
  ['E10.9', 'Diabetes melitus tipe 1 tanpa komplikasi', 'Type 1 diabetes without complications', 'dm kencing manis'],
  ['E11.9', 'Diabetes melitus tipe 2 tanpa komplikasi', 'Type 2 diabetes without complications', 'dm kencing manis gula'],
  ['E11.5', 'Diabetes tipe 2 dengan komplikasi pembuluh darah tepi', 'Type 2 diabetes with peripheral circulatory complications', 'kaki diabetik ulkus'],
  ['E44.0', 'Gizi kurang sedang', 'Moderate protein-energy malnutrition', 'gizi kurang wasting'],
  ['E43', 'Gizi buruk berat', 'Severe protein-energy malnutrition', 'gizi buruk marasmus'],
  ['E45', 'Gangguan pertumbuhan akibat kurang gizi (stunting)', 'Retarded development following malnutrition', 'stunting pendek'],
  ['E66.9', 'Obesitas', 'Obesity', 'kegemukan'],
  ['E78.5', 'Hiperlipidemia (kolesterol tinggi)', 'Hyperlipidaemia', 'kolesterol dislipidemia'],
  ['E79.0', 'Asam urat tinggi tanpa gejala', 'Asymptomatic hyperuricaemia', 'hiperurisemia'],
  ['E86', 'Dehidrasi (kekurangan cairan)', 'Volume depletion', 'dehidrasi'],
  // F mental
  ['F20.9', 'Skizofrenia', 'Schizophrenia', 'odgj gangguan jiwa'],
  ['F32.9', 'Episode depresi', 'Depressive episode', 'depresi'],
  ['F41.1', 'Gangguan cemas menyeluruh', 'Generalised anxiety disorder', 'cemas ansietas'],
  ['F41.2', 'Campuran cemas dan depresi', 'Mixed anxiety and depressive disorder', ''],
  ['F51.0', 'Insomnia non-organik', 'Nonorganic insomnia', 'susah tidur'],
  // G nervous
  ['G40.9', 'Epilepsi', 'Epilepsy', 'ayan kejang'],
  ['G43.9', 'Migrain', 'Migraine', 'sakit kepala sebelah'],
  ['G44.2', 'Sakit kepala tipe tegang', 'Tension-type headache', 'pusing tegang'],
  ['G51.0', 'Bell’s palsy', 'Bell’s palsy', 'wajah mencong lumpuh wajah'],
  ['G56.0', 'Sindrom terowongan karpal', 'Carpal tunnel syndrome', 'kesemutan tangan'],
  // H eye, ear
  ['H10.9', 'Konjungtivitis (mata merah)', 'Conjunctivitis', 'belekan mata merah'],
  ['H00.0', 'Bintitan (hordeolum)', 'Hordeolum', 'timbilan'],
  ['H25.9', 'Katarak senilis', 'Senile cataract', 'katarak'],
  ['H52.1', 'Rabun jauh (miopia)', 'Myopia', 'minus'],
  ['H61.2', 'Serumen menumpuk (kotoran telinga)', 'Impacted cerumen', 'kotoran telinga'],
  ['H66.9', 'Otitis media (radang telinga tengah)', 'Otitis media', 'congek telinga berair'],
  // I circulatory
  ['I10', 'Hipertensi esensial', 'Essential (primary) hypertension', 'darah tinggi ht'],
  ['I11.9', 'Penyakit jantung hipertensi tanpa gagal jantung', 'Hypertensive heart disease without heart failure', 'hhd'],
  ['I20.9', 'Angina pektoris', 'Angina pectoris', 'nyeri dada'],
  ['I21.9', 'Serangan jantung akut (infark miokard)', 'Acute myocardial infarction', 'ami stemi'],
  ['I50.9', 'Gagal jantung', 'Heart failure', 'chf'],
  ['I63.9', 'Stroke iskemik (infark serebral)', 'Cerebral infarction', 'stroke sumbatan'],
  ['I64', 'Stroke, tidak dirinci', 'Stroke, not specified', 'stroke'],
  ['I84.9', 'Wasir (hemoroid)', 'Haemorrhoids', 'ambeien hemoroid'],
  ['I83.9', 'Varises tungkai', 'Varicose veins of lower extremities', 'varises'],
  // J respiratory
  ['J00', 'Selesma (nasofaringitis akut)', 'Acute nasopharyngitis (common cold)', 'pilek flu batuk pilek commoncold'],
  ['J01.9', 'Sinusitis akut', 'Acute sinusitis', 'sinus'],
  ['J02.9', 'Faringitis akut', 'Acute pharyngitis', 'radang tenggorokan'],
  ['J03.9', 'Tonsilitis akut', 'Acute tonsillitis', 'amandel radang'],
  ['J06.9', 'Infeksi saluran napas atas akut (ISPA)', 'Acute upper respiratory infection', 'ispa batuk pilek'],
  ['J11.1', 'Influenza dengan gejala pernapasan', 'Influenza with other respiratory manifestations', 'flu'],
  ['J18.9', 'Pneumonia', 'Pneumonia', 'radang paru'],
  ['J20.9', 'Bronkitis akut', 'Acute bronchitis', 'batuk'],
  ['J30.4', 'Rinitis alergi', 'Allergic rhinitis', 'pilek alergi bersin'],
  ['J44.9', 'Penyakit paru obstruktif kronik (PPOK)', 'Chronic obstructive pulmonary disease', 'ppok copd'],
  ['J45.9', 'Asma', 'Asthma', 'sesak bengek'],
  // K digestive, teeth
  ['K02.9', 'Karies gigi', 'Dental caries', 'gigi berlubang'],
  ['K04.0', 'Pulpitis', 'Pulpitis', 'sakit gigi'],
  ['K04.7', 'Abses periapikal', 'Periapical abscess', 'gigi bengkak'],
  ['K05.1', 'Gingivitis kronik (radang gusi)', 'Chronic gingivitis', 'gusi berdarah'],
  ['K08.1', 'Gigi hilang karena dicabut atau trauma', 'Loss of teeth due to extraction or accident', 'ompong'],
  ['K12.0', 'Sariawan berulang (stomatitis aftosa)', 'Recurrent oral aphthae', 'sariawan'],
  ['K21.9', 'Refluks asam lambung (GERD)', 'Gastro-oesophageal reflux disease', 'gerd asam lambung'],
  ['K25.9', 'Tukak lambung', 'Gastric ulcer', 'ulkus maag'],
  ['K29.7', 'Gastritis', 'Gastritis', 'maag lambung'],
  ['K30', 'Dispepsia', 'Functional dyspepsia', 'maag kembung perih ulu hati'],
  ['K35.8', 'Usus buntu akut (apendisitis)', 'Acute appendicitis', 'usus buntu'],
  ['K40.9', 'Hernia inguinalis', 'Inguinal hernia', 'turun berok'],
  ['K59.0', 'Sembelit (konstipasi)', 'Constipation', 'susah bab'],
  ['K80.2', 'Batu empedu', 'Calculus of gallbladder', 'batu empedu'],
  // L skin
  ['L01.0', 'Impetigo', 'Impetigo', 'koreng'],
  ['L02.9', 'Abses kulit, bisul', 'Cutaneous abscess, furuncle', 'bisul'],
  ['L03.9', 'Selulitis', 'Cellulitis', ''],
  ['L20.9', 'Dermatitis atopik (eksim)', 'Atopic dermatitis', 'eksim'],
  ['L23.9', 'Dermatitis kontak alergi', 'Allergic contact dermatitis', 'alergi kulit'],
  ['L30.9', 'Dermatitis, tidak dirinci', 'Dermatitis, unspecified', 'gatal kulit'],
  ['L50.9', 'Biduran (urtikaria)', 'Urticaria', 'kaligata biduran'],
  ['L70.0', 'Jerawat (akne vulgaris)', 'Acne vulgaris', 'jerawat'],
  // M musculoskeletal
  ['M10.9', 'Gout (asam urat)', 'Gout', 'asam urat'],
  ['M15.9', 'Osteoartritis menyeluruh', 'Polyarthrosis', 'pengapuran sendi'],
  ['M17.9', 'Osteoartritis lutut', 'Gonarthrosis', 'pengapuran lutut'],
  ['M06.9', 'Artritis reumatoid', 'Rheumatoid arthritis', 'rematik'],
  ['M54.5', 'Nyeri punggung bawah', 'Low back pain', 'sakit pinggang encok lbp'],
  ['M54.2', 'Nyeri leher', 'Cervicalgia', 'leher kaku'],
  ['M79.1', 'Nyeri otot (mialgia)', 'Myalgia', 'pegal linu'],
  ['M75.0', 'Bahu beku (frozen shoulder)', 'Adhesive capsulitis of shoulder', 'bahu kaku'],
  // N genitourinary
  ['N18.9', 'Penyakit ginjal kronik', 'Chronic kidney disease', 'gagal ginjal ckd'],
  ['N20.0', 'Batu ginjal', 'Calculus of kidney', 'batu ginjal'],
  ['N39.0', 'Infeksi saluran kemih (ISK)', 'Urinary tract infection', 'isk anyang-anyangan'],
  ['N40', 'Pembesaran prostat jinak (BPH)', 'Hyperplasia of prostate', 'prostat'],
  ['N76.0', 'Vaginitis akut', 'Acute vaginitis', 'keputihan'],
  ['N94.6', 'Nyeri haid (dismenore)', 'Dysmenorrhoea', 'nyeri haid'],
  // O pregnancy
  ['O21.0', 'Mual muntah ringan saat hamil (hiperemesis ringan)', 'Mild hyperemesis gravidarum', 'mual hamil'],
  ['O13', 'Hipertensi karena kehamilan', 'Gestational hypertension', 'darah tinggi hamil'],
  ['O14.9', 'Preeklamsia', 'Pre-eclampsia', 'pe'],
  ['O24.4', 'Diabetes gestasional', 'Diabetes mellitus arising in pregnancy', 'gula hamil'],
  ['O80', 'Persalinan normal spontan tunggal', 'Single spontaneous delivery', 'partus normal melahirkan'],
  ['O82', 'Persalinan tunggal dengan bedah sesar', 'Single delivery by caesarean section', 'sc sesar'],
  ['O99.0', 'Anemia dalam kehamilan', 'Anaemia complicating pregnancy', 'anemia hamil'],
  ['Z34.9', 'Pemeriksaan kehamilan normal (ANC)', 'Supervision of normal pregnancy', 'anc periksa hamil'],
  // R symptoms
  ['R05', 'Batuk', 'Cough', 'batuk'],
  ['R10.4', 'Nyeri perut', 'Abdominal pain', 'sakit perut'],
  ['R11', 'Mual dan muntah', 'Nausea and vomiting', 'muntah'],
  ['R42', 'Pusing (vertigo/pening)', 'Dizziness and giddiness', 'pusing pening'],
  ['R50.9', 'Demam', 'Fever, unspecified', 'panas febris'],
  ['R51', 'Sakit kepala', 'Headache', 'pusing'],
  ['R53', 'Lemas dan lelah', 'Malaise and fatigue', 'lemas'],
  ['R56.0', 'Kejang demam', 'Febrile convulsions', 'step kejang'],
  // S–T injury
  ['S00.9', 'Cedera ringan di kepala', 'Superficial injury of head', 'benjol kepala'],
  ['S01.9', 'Luka terbuka di kepala', 'Open wound of head', 'luka robek kepala'],
  ['S61.9', 'Luka terbuka pergelangan dan tangan', 'Open wound of wrist and hand', 'luka sobek tangan'],
  ['S93.4', 'Keseleo pergelangan kaki', 'Sprain of ankle', 'terkilir'],
  ['T14.0', 'Luka lecet (vulnus ekskoriasi)', 'Superficial injury, unspecified body region', 'lecet'],
  ['T14.1', 'Luka terbuka (vulnus laseratum)', 'Open wound, unspecified body region', 'luka robek'],
  ['T30.0', 'Luka bakar', 'Burn, unspecified', 'kena api air panas'],
  ['T63.4', 'Sengatan serangga beracun', 'Venom of arthropods', 'tawon lebah'],
  ['T78.4', 'Reaksi alergi', 'Allergy, unspecified', 'alergi'],
  ['W54', 'Digigit anjing', 'Bitten or struck by dog', 'gigitan anjing rabies ghpr'],
  // Z encounters
  ['Z00.0', 'Pemeriksaan kesehatan umum', 'General medical examination', 'cek kesehatan medical checkup surat sehat'],
  ['Z01.2', 'Pemeriksaan gigi', 'Dental examination', 'periksa gigi'],
  ['Z23', 'Imunisasi', 'Need for immunisation', 'vaksin imunisasi'],
  ['Z30.4', 'Kontrol kontrasepsi (KB)', 'Surveillance of contraceptives', 'kb suntik pil'],
  ['Z09', 'Kontrol setelah pengobatan', 'Follow-up examination after treatment', 'kontrol'],
  ['Z76.0', 'Ambil resep ulang', 'Issue of repeat prescription', 'resep ulang'],
]

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

/** Matches a code prefix ("j06", "J06.9") or every word of the query. */
export function search(q: string, limit = 60): Code[] {
  const s = norm(q.trim())
  if (!s) return CODES
  const code = s.replace(/\s/g, '')
  if (/^[a-z]\d/.test(code)) {
    const hit = CODES.filter((c) => norm(c[0]).replace('.', '').startsWith(code.replace('.', '')))
    if (hit.length) return hit
  }
  const words = s.split(/\s+/)
  return CODES.map((c) => ({ c, text: norm(`${c[0]} ${c[1]} ${c[2]} ${c[3] ?? ''}`) }))
    .filter(({ text }) => words.every((w) => text.includes(w)))
    .map(({ c }) => c)
    .slice(0, limit)
}
