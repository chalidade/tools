// Word lists for Tebak Kata, written for this site. Entries are [id, en].
export type Pair = [string, string]

export const CATEGORIES: { id: string; label: Pair; words: Pair[] }[] = [
  { id: 'makanan', label: ['Makanan', 'Food'], words: [
    ['Nasi goreng', 'Fried rice'], ['Bakso', 'Meatball soup'], ['Rendang', 'Rendang'], ['Martabak', 'Martabak'], ['Gado-gado', 'Gado-gado'],
    ['Soto ayam', 'Chicken soup'], ['Es teh', 'Iced tea'], ['Pisang goreng', 'Fried banana'], ['Sate', 'Satay'], ['Klepon', 'Klepon'],
    ['Mie instan', 'Instant noodles'], ['Cilok', 'Cilok'], ['Kerupuk', 'Crackers'], ['Es campur', 'Mixed ice dessert'], ['Tempe', 'Tempeh'],
  ] },
  { id: 'daerah', label: ['Daerah', 'Places'], words: [
    ['Bali', 'Bali'], ['Yogyakarta', 'Yogyakarta'], ['Danau Toba', 'Lake Toba'], ['Raja Ampat', 'Raja Ampat'], ['Monas', 'Monas'],
    ['Borobudur', 'Borobudur'], ['Bandung', 'Bandung'], ['Pulau Komodo', 'Komodo Island'], ['Malioboro', 'Malioboro'], ['Bromo', 'Mount Bromo'],
    ['Jakarta', 'Jakarta'], ['Lombok', 'Lombok'], ['Medan', 'Medan'], ['Makassar', 'Makassar'], ['Kalimantan', 'Borneo'],
  ] },
  { id: 'hewan', label: ['Hewan', 'Animals'], words: [
    ['Kucing', 'Cat'], ['Gajah', 'Elephant'], ['Komodo', 'Komodo dragon'], ['Jerapah', 'Giraffe'], ['Kupu-kupu', 'Butterfly'],
    ['Penguin', 'Penguin'], ['Orang utan', 'Orangutan'], ['Kuda nil', 'Hippo'], ['Kelelawar', 'Bat'], ['Kura-kura', 'Turtle'],
    ['Cicak', 'Gecko'], ['Burung hantu', 'Owl'], ['Lumba-lumba', 'Dolphin'], ['Semut', 'Ant'], ['Ayam jago', 'Rooster'],
  ] },
  { id: 'profesi', label: ['Profesi', 'Jobs'], words: [
    ['Dokter', 'Doctor'], ['Guru', 'Teacher'], ['Petani', 'Farmer'], ['Pilot', 'Pilot'], ['Tukang cukur', 'Barber'],
    ['Koki', 'Chef'], ['Polisi', 'Police officer'], ['Pemadam kebakaran', 'Firefighter'], ['Penyiar radio', 'Radio host'], ['Satpam', 'Security guard'],
    ['Pengemudi ojek', 'Motorbike taxi driver'], ['Arsitek', 'Architect'], ['Wartawan', 'Journalist'], ['Montir', 'Mechanic'], ['Penjahit', 'Tailor'],
  ] },
  { id: 'budaya', label: ['Film, lagu & budaya', 'Culture'], words: [
    ['Wayang kulit', 'Shadow puppets'], ['Angklung', 'Angklung'], ['Batik', 'Batik'], ['Tari kecak', 'Kecak dance'], ['Gamelan', 'Gamelan'],
    ['Kebaya', 'Kebaya'], ['Lagu Indonesia Raya', 'National anthem'], ['Layang-layang', 'Kite'], ['Panjat pinang', 'Greasy-pole climbing'], ['Gotong royong', 'Mutual help'],
    ['Reog Ponorogo', 'Reog Ponorogo'], ['Tahun baru', 'New Year'], ['Lebaran', 'Eid'], ['Pasar malam', 'Night market'], ['Becak', 'Pedicab'],
  ] },
]
