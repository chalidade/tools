// A starter library for writing nursing care plans in the SDKI–SLKI–SIKI
// structure used in Indonesia. Diagnosis codes and titles are the official
// SDKI ones; the signs, outcome criteria and actions below are our own short
// wording of standard nursing practice, NOT the text of the PPNI books —
// nurses adapt them and check against SDKI/SLKI/SIKI and their facility's SPO.

export interface Dx {
  code: string
  title: string
  category: string
  signs: string[]
  outcome: string
  criteria: string[]
  intervention: string
  o: string[]
  t: string[]
  e: string[]
  k: string[]
}

export const LIBRARY: Dx[] = [
  {
    code: 'D.0077', title: 'Nyeri Akut', category: 'Psikologis · Nyeri dan kenyamanan',
    signs: ['Mengeluh nyeri', 'Tampak meringis', 'Bersikap protektif', 'Gelisah', 'Frekuensi nadi meningkat', 'Sulit tidur'],
    outcome: 'Tingkat Nyeri menurun', criteria: ['Keluhan nyeri menurun (skala nyeri ≤ 3)', 'Meringis menurun', 'Gelisah menurun', 'Frekuensi nadi membaik'],
    intervention: 'Manajemen Nyeri',
    o: ['Identifikasi lokasi, karakteristik, durasi, frekuensi, kualitas dan intensitas nyeri (PQRST)', 'Identifikasi skala nyeri', 'Identifikasi faktor yang memperberat dan memperingan nyeri', 'Monitor efek samping analgetik'],
    t: ['Berikan teknik nonfarmakologis (napas dalam, kompres, distraksi)', 'Kontrol lingkungan yang memperberat nyeri (suhu, cahaya, kebisingan)', 'Fasilitasi istirahat dan tidur'],
    e: ['Jelaskan penyebab, periode dan pemicu nyeri', 'Ajarkan teknik relaksasi napas dalam'],
    k: ['Kolaborasi pemberian analgetik, jika perlu'],
  },
  {
    code: 'D.0130', title: 'Hipertermia', category: 'Lingkungan · Keamanan dan proteksi',
    signs: ['Suhu tubuh di atas nilai normal', 'Kulit merah', 'Kulit terasa hangat', 'Takikardi', 'Takipnea'],
    outcome: 'Termoregulasi membaik', criteria: ['Suhu tubuh 36,5–37,5 °C', 'Kulit merah menurun', 'Takikardi menurun'],
    intervention: 'Manajemen Hipertermia',
    o: ['Identifikasi penyebab hipertermia', 'Monitor suhu tubuh tiap 2–4 jam', 'Monitor kadar elektrolit dan haluaran urin'],
    t: ['Sediakan lingkungan yang dingin', 'Longgarkan atau lepaskan pakaian', 'Berikan cairan oral', 'Lakukan kompres hangat di dahi, leher, aksila'],
    e: ['Anjurkan tirah baring', 'Anjurkan banyak minum'],
    k: ['Kolaborasi pemberian cairan dan elektrolit intravena, jika perlu', 'Kolaborasi pemberian antipiretik'],
  },
  {
    code: 'D.0001', title: 'Bersihan Jalan Napas Tidak Efektif', category: 'Fisiologis · Respirasi',
    signs: ['Batuk tidak efektif', 'Sputum berlebih', 'Ronkhi atau mengi', 'Dispnea', 'Gelisah', 'Frekuensi napas berubah'],
    outcome: 'Bersihan Jalan Napas meningkat', criteria: ['Batuk efektif meningkat', 'Produksi sputum menurun', 'Ronkhi/mengi menurun', 'Frekuensi napas membaik'],
    intervention: 'Manajemen Jalan Napas',
    o: ['Monitor pola napas (frekuensi, kedalaman, usaha napas)', 'Monitor bunyi napas tambahan', 'Monitor sputum (jumlah, warna, aroma)'],
    t: ['Posisikan semi-Fowler atau Fowler', 'Berikan minum hangat', 'Lakukan fisioterapi dada, jika perlu', 'Lakukan pengisapan lendir kurang dari 15 detik, jika perlu', 'Berikan oksigen, jika perlu'],
    e: ['Anjurkan asupan cairan 2000 mL/hari bila tidak ada kontraindikasi', 'Ajarkan teknik batuk efektif'],
    k: ['Kolaborasi pemberian bronkodilator, ekspektoran, mukolitik, jika perlu'],
  },
  {
    code: 'D.0005', title: 'Pola Napas Tidak Efektif', category: 'Fisiologis · Respirasi',
    signs: ['Dispnea', 'Penggunaan otot bantu napas', 'Pola napas abnormal (takipnea, bradipnea)', 'Pernapasan cuping hidung'],
    outcome: 'Pola Napas membaik', criteria: ['Dispnea menurun', 'Penggunaan otot bantu napas menurun', 'Frekuensi napas membaik'],
    intervention: 'Pemantauan Respirasi',
    o: ['Monitor frekuensi, irama, kedalaman dan upaya napas', 'Monitor saturasi oksigen', 'Monitor adanya sumbatan jalan napas'],
    t: ['Atur interval pemantauan sesuai kondisi pasien', 'Posisikan semi-Fowler', 'Dokumentasikan hasil pemantauan'],
    e: ['Jelaskan tujuan dan prosedur pemantauan'],
    k: ['Kolaborasi pemberian oksigen dan terapi sesuai indikasi'],
  },
  {
    code: 'D.0019', title: 'Defisit Nutrisi', category: 'Fisiologis · Nutrisi dan cairan',
    signs: ['Berat badan menurun minimal 10% di bawah rentang ideal', 'Nafsu makan menurun', 'Cepat kenyang setelah makan', 'Membran mukosa pucat'],
    outcome: 'Status Nutrisi membaik', criteria: ['Porsi makan yang dihabiskan meningkat', 'Berat badan membaik', 'Nafsu makan membaik'],
    intervention: 'Manajemen Nutrisi',
    o: ['Identifikasi status nutrisi', 'Identifikasi alergi dan intoleransi makanan', 'Monitor asupan makanan', 'Monitor berat badan'],
    t: ['Sajikan makanan secara menarik dan suhu yang sesuai', 'Berikan makanan tinggi kalori dan protein', 'Lakukan oral hygiene sebelum makan'],
    e: ['Anjurkan posisi duduk saat makan', 'Ajarkan diet yang diprogramkan'],
    k: ['Kolaborasi dengan ahli gizi untuk menentukan kalori dan jenis nutrien'],
  },
  {
    code: 'D.0023', title: 'Hipovolemia', category: 'Fisiologis · Nutrisi dan cairan',
    signs: ['Nadi teraba lemah', 'Tekanan darah menurun', 'Turgor kulit menurun', 'Membran mukosa kering', 'Volume urin menurun', 'Merasa haus'],
    outcome: 'Status Cairan membaik', criteria: ['Kekuatan nadi meningkat', 'Turgor kulit meningkat', 'Output urin meningkat', 'Tekanan darah membaik'],
    intervention: 'Manajemen Hipovolemia',
    o: ['Periksa tanda dan gejala hipovolemia', 'Monitor intake dan output cairan'],
    t: ['Hitung kebutuhan cairan', 'Berikan posisi modified Trendelenburg', 'Berikan asupan cairan oral'],
    e: ['Anjurkan memperbanyak asupan cairan oral', 'Anjurkan menghindari perubahan posisi mendadak'],
    k: ['Kolaborasi pemberian cairan IV (isotonis/hipotonis/koloid) sesuai program'],
  },
  {
    code: 'D.0056', title: 'Intoleransi Aktivitas', category: 'Fisiologis · Aktivitas dan istirahat',
    signs: ['Mengeluh lelah', 'Frekuensi jantung meningkat > 20% dari kondisi istirahat', 'Dispnea saat atau setelah aktivitas', 'Merasa lemah'],
    outcome: 'Toleransi Aktivitas meningkat', criteria: ['Kemudahan melakukan aktivitas sehari-hari meningkat', 'Keluhan lelah menurun', 'Dispnea saat aktivitas menurun'],
    intervention: 'Manajemen Energi',
    o: ['Identifikasi gangguan fungsi tubuh yang menyebabkan kelelahan', 'Monitor kelelahan fisik dan emosional', 'Monitor pola dan jam tidur'],
    t: ['Sediakan lingkungan nyaman dan rendah stimulus', 'Lakukan latihan rentang gerak pasif/aktif', 'Fasilitasi duduk di sisi tempat tidur bila tidak dapat berpindah atau berjalan'],
    e: ['Anjurkan tirah baring', 'Anjurkan melakukan aktivitas secara bertahap'],
    k: ['Kolaborasi dengan ahli gizi tentang cara meningkatkan asupan makanan'],
  },
  {
    code: 'D.0054', title: 'Gangguan Mobilitas Fisik', category: 'Fisiologis · Aktivitas dan istirahat',
    signs: ['Mengeluh sulit menggerakkan ekstremitas', 'Kekuatan otot menurun', 'Rentang gerak (ROM) menurun', 'Nyeri saat bergerak'],
    outcome: 'Mobilitas Fisik meningkat', criteria: ['Pergerakan ekstremitas meningkat', 'Kekuatan otot meningkat', 'Rentang gerak meningkat'],
    intervention: 'Dukungan Mobilisasi',
    o: ['Identifikasi adanya nyeri atau keluhan fisik lainnya', 'Identifikasi toleransi fisik melakukan pergerakan', 'Monitor kondisi umum selama mobilisasi'],
    t: ['Fasilitasi aktivitas mobilisasi dengan alat bantu', 'Fasilitasi melakukan pergerakan', 'Libatkan keluarga untuk membantu pasien'],
    e: ['Jelaskan tujuan dan prosedur mobilisasi', 'Ajarkan mobilisasi sederhana (duduk di tempat tidur, pindah ke kursi)'],
    k: ['Kolaborasi dengan fisioterapis, jika perlu'],
  },
  {
    code: 'D.0080', title: 'Ansietas', category: 'Psikologis · Integritas ego',
    signs: ['Merasa bingung atau khawatir', 'Sulit berkonsentrasi', 'Tampak gelisah', 'Tampak tegang', 'Sulit tidur'],
    outcome: 'Tingkat Ansietas menurun', criteria: ['Verbalisasi khawatir menurun', 'Perilaku gelisah menurun', 'Perilaku tegang menurun', 'Pola tidur membaik'],
    intervention: 'Reduksi Ansietas',
    o: ['Identifikasi saat tingkat ansietas berubah', 'Monitor tanda-tanda ansietas verbal dan nonverbal'],
    t: ['Ciptakan suasana terapeutik untuk menumbuhkan kepercayaan', 'Temani pasien untuk mengurangi kecemasan', 'Dengarkan dengan penuh perhatian'],
    e: ['Jelaskan prosedur termasuk sensasi yang mungkin dialami', 'Anjurkan keluarga tetap bersama pasien', 'Latih teknik relaksasi'],
    k: ['Kolaborasi pemberian obat antiansietas, jika perlu'],
  },
  {
    code: 'D.0142', title: 'Risiko Infeksi', category: 'Lingkungan · Keamanan dan proteksi',
    signs: ['Faktor risiko: prosedur invasif (infus, kateter, luka operasi)', 'Penyakit kronis (mis. diabetes)', 'Malnutrisi', 'Penurunan imunitas'],
    outcome: 'Tingkat Infeksi menurun', criteria: ['Kemerahan, bengkak, nyeri di area risiko menurun', 'Demam menurun', 'Kadar leukosit membaik'],
    intervention: 'Pencegahan Infeksi',
    o: ['Monitor tanda dan gejala infeksi lokal dan sistemik'],
    t: ['Batasi jumlah pengunjung', 'Cuci tangan sebelum dan sesudah kontak dengan pasien dan lingkungannya', 'Pertahankan teknik aseptik pada pasien berisiko tinggi', 'Lakukan perawatan luka/area infus sesuai SPO'],
    e: ['Jelaskan tanda dan gejala infeksi', 'Ajarkan cara mencuci tangan dengan benar', 'Anjurkan meningkatkan asupan nutrisi dan cairan'],
    k: ['Kolaborasi pemberian imunisasi/antibiotik, jika perlu'],
  },
  {
    code: 'D.0143', title: 'Risiko Jatuh', category: 'Lingkungan · Keamanan dan proteksi',
    signs: ['Faktor risiko: usia ≥ 65 tahun atau anak < 2 tahun', 'Riwayat jatuh', 'Penggunaan alat bantu jalan', 'Kekuatan otot menurun', 'Efek obat (sedatif, diuretik)'],
    outcome: 'Tingkat Jatuh menurun', criteria: ['Jatuh dari tempat tidur tidak terjadi', 'Jatuh saat berdiri, berjalan, ke kamar mandi tidak terjadi'],
    intervention: 'Pencegahan Jatuh',
    o: ['Identifikasi faktor risiko jatuh', 'Hitung risiko jatuh dengan skala (Morse / Humpty Dumpty) tiap shift'],
    t: ['Pastikan roda tempat tidur terkunci', 'Pasang pagar tempat tidur', 'Atur tempat tidur pada posisi terendah', 'Pasang penanda risiko jatuh', 'Dekatkan bel pemanggil'],
    e: ['Anjurkan memanggil perawat jika butuh bantuan berpindah', 'Anjurkan memakai alas kaki tidak licin'],
    k: [],
  },
  {
    code: 'D.0129', title: 'Gangguan Integritas Kulit/Jaringan', category: 'Lingkungan · Keamanan dan proteksi',
    signs: ['Kerusakan jaringan dan/atau lapisan kulit', 'Nyeri', 'Perdarahan', 'Kemerahan'],
    outcome: 'Integritas Kulit dan Jaringan meningkat', criteria: ['Kerusakan lapisan kulit menurun', 'Kemerahan menurun', 'Nyeri menurun'],
    intervention: 'Perawatan Integritas Kulit',
    o: ['Identifikasi penyebab gangguan integritas kulit', 'Monitor karakteristik luka (warna, ukuran, cairan, bau)'],
    t: ['Ubah posisi tiap 2 jam bila tirah baring', 'Bersihkan dan rawat luka sesuai SPO', 'Gunakan pelembap pada kulit kering'],
    e: ['Anjurkan minum air cukup', 'Anjurkan meningkatkan asupan nutrisi'],
    k: ['Kolaborasi prosedur debridemen atau pemberian antibiotik, jika perlu'],
  },
  {
    code: 'D.0111', title: 'Defisit Pengetahuan', category: 'Perilaku · Penyuluhan dan pembelajaran',
    signs: ['Menanyakan masalah yang dihadapi', 'Menunjukkan perilaku tidak sesuai anjuran', 'Persepsi keliru terhadap masalah'],
    outcome: 'Tingkat Pengetahuan meningkat', criteria: ['Perilaku sesuai anjuran meningkat', 'Kemampuan menjelaskan pengetahuan tentang topik meningkat', 'Pertanyaan tentang masalah yang dihadapi menurun'],
    intervention: 'Edukasi Kesehatan',
    o: ['Identifikasi kesiapan dan kemampuan menerima informasi'],
    t: ['Sediakan materi dan media pendidikan kesehatan', 'Jadwalkan pendidikan kesehatan sesuai kesepakatan', 'Berikan kesempatan untuk bertanya'],
    e: ['Jelaskan faktor risiko yang dapat memengaruhi kesehatan', 'Ajarkan perilaku hidup bersih dan sehat'],
    k: [],
  },
]
