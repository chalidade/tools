// Our own word items for the verbal subtests, in Indonesian and English.
// Each item: the word, the right answer, then three wrong options.

export type WordItem = readonly [string, string, string, string, string]
/** Analogy: A is to B as C is to ?  [a, b, c, answer, wrong, wrong, wrong, why] */
export type AnalogyItem = readonly [string, string, string, string, string, string, string, string]

export const SYNONYM: Record<'id' | 'en', WordItem[]> = {
  id: [
    ['Cermat', 'Teliti', 'Ceroboh', 'Cepat', 'Cerdas'],
    ['Lazim', 'Biasa', 'Langka', 'Wajib', 'Lambat'],
    ['Kendala', 'Hambatan', 'Kendaraan', 'Tujuan', 'Bantuan'],
    ['Nisbi', 'Relatif', 'Mutlak', 'Nyata', 'Nihil'],
    ['Ambigu', 'Bermakna ganda', 'Jelas', 'Asing', 'Ringkas'],
    ['Fiktif', 'Rekaan', 'Nyata', 'Lama', 'Resmi'],
    ['Sahih', 'Benar', 'Palsu', 'Sakit', 'Ragu'],
    ['Wahana', 'Sarana', 'Tujuan', 'Musim', 'Hiburan'],
    ['Imbas', 'Dampak', 'Sebab', 'Bagian', 'Hadiah'],
    ['Kontras', 'Berlawanan', 'Serupa', 'Terang', 'Kontrak'],
    ['Andal', 'Dapat dipercaya', 'Mudah rusak', 'Andai', 'Mewah'],
    ['Sinkron', 'Selaras', 'Bertentangan', 'Singkat', 'Kacau'],
    ['Tenggat', 'Batas waktu', 'Tempat', 'Jarak', 'Hutang'],
    ['Lugas', 'Apa adanya', 'Berbelit', 'Lucu', 'Luas'],
    ['Purna', 'Selesai', 'Awal', 'Separuh', 'Murni'],
    ['Defisit', 'Kekurangan', 'Kelebihan', 'Keuntungan', 'Kerugian modal'],
    ['Konkret', 'Nyata', 'Abstrak', 'Keras', 'Rumit'],
    ['Prestise', 'Wibawa', 'Prestasi', 'Hadiah', 'Kekayaan'],
  ],
  en: [
    ['Meticulous', 'Careful', 'Careless', 'Quick', 'Clever'],
    ['Customary', 'Usual', 'Rare', 'Required', 'Slow'],
    ['Obstacle', 'Hindrance', 'Vehicle', 'Goal', 'Aid'],
    ['Ambiguous', 'Unclear', 'Obvious', 'Foreign', 'Brief'],
    ['Fictitious', 'Invented', 'Real', 'Ancient', 'Official'],
    ['Valid', 'Sound', 'Fake', 'Sick', 'Doubtful'],
    ['Impact', 'Effect', 'Cause', 'Part', 'Gift'],
    ['Reliable', 'Dependable', 'Fragile', 'Luxurious', 'Lazy'],
    ['Deadline', 'Time limit', 'Place', 'Distance', 'Debt'],
    ['Candid', 'Frank', 'Evasive', 'Sweet', 'Broad'],
    ['Deficit', 'Shortfall', 'Surplus', 'Profit', 'Asset'],
    ['Concrete', 'Tangible', 'Abstract', 'Hard', 'Complex'],
    ['Diligent', 'Hard-working', 'Idle', 'Dull', 'Polite'],
    ['Feasible', 'Workable', 'Impossible', 'Easy', 'Costly'],
    ['Lucid', 'Clear', 'Murky', 'Lucky', 'Loud'],
  ],
}

export const ANTONYM: Record<'id' | 'en', WordItem[]> = {
  id: [
    ['Statis', 'Dinamis', 'Tetap', 'Diam', 'Stabil'],
    ['Surplus', 'Defisit', 'Laba', 'Lebih', 'Untung'],
    ['Optimis', 'Pesimis', 'Yakin', 'Ceria', 'Realistis'],
    ['Mayoritas', 'Minoritas', 'Sebagian', 'Banyak', 'Umum'],
    ['Eksplisit', 'Implisit', 'Jelas', 'Tegas', 'Lengkap'],
    ['Sporadis', 'Terus-menerus', 'Jarang', 'Acak', 'Tersebar'],
    ['Prolog', 'Epilog', 'Dialog', 'Monolog', 'Katalog'],
    ['Absurd', 'Masuk akal', 'Aneh', 'Lucu', 'Mustahil'],
    ['Heterogen', 'Homogen', 'Beragam', 'Campur', 'Hibrida'],
    ['Agresif', 'Pasif', 'Aktif', 'Galak', 'Kasar'],
    ['Fana', 'Abadi', 'Sementara', 'Rapuh', 'Maya'],
    ['Kikir', 'Dermawan', 'Hemat', 'Pelit', 'Miskin'],
    ['Vertikal', 'Horizontal', 'Tegak', 'Diagonal', 'Miring'],
    ['Ekspor', 'Impor', 'Kirim', 'Jual', 'Dagang'],
    ['Modern', 'Kuno', 'Baru', 'Canggih', 'Terkini'],
    ['Lancung', 'Asli', 'Palsu', 'Licik', 'Curang'],
  ],
  en: [
    ['Static', 'Dynamic', 'Still', 'Fixed', 'Stable'],
    ['Surplus', 'Deficit', 'Profit', 'Excess', 'Gain'],
    ['Optimistic', 'Pessimistic', 'Hopeful', 'Cheerful', 'Realistic'],
    ['Majority', 'Minority', 'Portion', 'Many', 'Most'],
    ['Explicit', 'Implicit', 'Clear', 'Direct', 'Complete'],
    ['Sporadic', 'Constant', 'Rare', 'Random', 'Scattered'],
    ['Prologue', 'Epilogue', 'Dialogue', 'Monologue', 'Catalogue'],
    ['Absurd', 'Sensible', 'Strange', 'Funny', 'Impossible'],
    ['Heterogeneous', 'Homogeneous', 'Varied', 'Mixed', 'Hybrid'],
    ['Aggressive', 'Passive', 'Active', 'Fierce', 'Rude'],
    ['Transient', 'Permanent', 'Brief', 'Fragile', 'Virtual'],
    ['Stingy', 'Generous', 'Thrifty', 'Mean', 'Poor'],
    ['Vertical', 'Horizontal', 'Upright', 'Diagonal', 'Steep'],
    ['Export', 'Import', 'Ship', 'Sell', 'Trade'],
    ['Genuine', 'Fake', 'Real', 'Honest', 'Pure'],
  ],
}

export const ANALOGY: Record<'id' | 'en', AnalogyItem[]> = {
  id: [
    ['Dokter', 'Stetoskop', 'Tukang kayu', 'Gergaji', 'Rumah', 'Pohon', 'Paku besi', 'Alat utama pekerjaan.'],
    ['Air', 'Haus', 'Makanan', 'Lapar', 'Kenyang', 'Piring', 'Nasi', 'Yang menghilangkan rasa itu.'],
    ['Padi', 'Petani', 'Ikan', 'Nelayan', 'Laut', 'Jala', 'Pasar', 'Hasil dan orang yang menghasilkannya.'],
    ['Telur', 'Ayam', 'Susu', 'Sapi', 'Kambing', 'Putih', 'Keju', 'Hasil dan hewan penghasilnya.'],
    ['Termometer', 'Suhu', 'Barometer', 'Tekanan udara', 'Kecepatan', 'Hujan', 'Ketinggian', 'Alat ukur dan yang diukur.'],
    ['Buku', 'Perpustakaan', 'Lukisan', 'Galeri', 'Kuas', 'Pelukis', 'Kanvas', 'Benda dan tempat koleksinya.'],
    ['Panas', 'Api', 'Basah', 'Air', 'Hujan', 'Kering', 'Uap', 'Sifat dan sumbernya.'],
    ['Kaki', 'Sepatu', 'Kepala', 'Topi', 'Rambut', 'Leher', 'Kacamata', 'Bagian tubuh dan penutupnya.'],
    ['Pilot', 'Pesawat', 'Masinis', 'Kereta', 'Rel', 'Stasiun', 'Kapal', 'Pengemudi dan kendaraannya.'],
    ['Gula', 'Manis', 'Garam', 'Asin', 'Laut', 'Putih', 'Dapur', 'Benda dan rasanya.'],
    ['Detik', 'Menit', 'Gram', 'Kilogram', 'Ons', 'Berat', 'Timbangan', 'Satuan kecil dan satuan di atasnya.'],
    ['Lebah', 'Sarang', 'Kuda', 'Kandang', 'Pelana', 'Rumput', 'Lari', 'Hewan dan tempat tinggalnya.'],
  ],
  en: [
    ['Doctor', 'Stethoscope', 'Carpenter', 'Saw', 'House', 'Tree', 'Nail', 'The main tool of the job.'],
    ['Water', 'Thirst', 'Food', 'Hunger', 'Plate', 'Full', 'Rice', 'What takes that feeling away.'],
    ['Rice', 'Farmer', 'Fish', 'Fisher', 'Sea', 'Net', 'Market', 'A product and who produces it.'],
    ['Egg', 'Hen', 'Milk', 'Cow', 'Goat', 'White', 'Cheese', 'A product and the animal it comes from.'],
    ['Thermometer', 'Temperature', 'Barometer', 'Air pressure', 'Speed', 'Rain', 'Height', 'A gauge and what it measures.'],
    ['Book', 'Library', 'Painting', 'Gallery', 'Brush', 'Painter', 'Canvas', 'An object and where it is collected.'],
    ['Foot', 'Shoe', 'Head', 'Hat', 'Hair', 'Neck', 'Glasses', 'A body part and what covers it.'],
    ['Pilot', 'Plane', 'Train driver', 'Train', 'Rail', 'Station', 'Ship', 'A driver and the vehicle.'],
    ['Sugar', 'Sweet', 'Salt', 'Salty', 'Sea', 'White', 'Kitchen', 'A thing and its taste.'],
    ['Second', 'Minute', 'Gram', 'Kilogram', 'Ounce', 'Weight', 'Scale', 'A small unit and the one above it.'],
    ['Bee', 'Hive', 'Bird', 'Nest', 'Fly', 'Wing', 'Branch', 'An animal and its home.'],
  ],
}

/** Groups of people for syllogisms; neutral, so what you already know does not help. */
export const SYLLO_TERMS: Record<'id' | 'en', string[]> = {
  id: ['pelukis', 'pelari', 'penyanyi', 'pemanah', 'penari', 'perenang', 'pendaki', 'penulis', 'pemain catur', 'pesulap'],
  en: ['painters', 'runners', 'singers', 'archers', 'dancers', 'swimmers', 'climbers', 'writers', 'chess players', 'magicians'],
}
