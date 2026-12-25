// A starter set of everyday Indonesian home dishes with rough ingredient
// amounts for four servings (our own estimates, to adjust to taste). Each
// ingredient is [Indonesian, English, quantity, unit].

export type Ing = [string, string, number, string]
export interface Dish {
  id: string
  name: string
  meal: ('pagi' | 'siang' | 'malam')[]
  ings: Ing[]
}

const B: Record<string, [string, string]> = {
  bm: ['bawang merah', 'shallots'],
  bp: ['bawang putih', 'garlic'],
  cabai: ['cabai merah', 'red chilli'],
  telur: ['telur', 'eggs'],
  beras: ['beras', 'rice'],
  ayam: ['ayam', 'chicken'],
  tahu: ['tahu', 'tofu'],
  tempe: ['tempe', 'tempeh'],
  minyak: ['minyak goreng', 'cooking oil'],
  kecap: ['kecap manis', 'sweet soy sauce'],
  santan: ['santan', 'coconut milk'],
  wortel: ['wortel', 'carrots'],
  kentang: ['kentang', 'potatoes'],
  kol: ['kol', 'cabbage'],
  kangkung: ['kangkung', 'water spinach'],
  bayam: ['bayam', 'spinach'],
  jagung: ['jagung manis', 'sweet corn'],
  tomat: ['tomat', 'tomatoes'],
  ikan: ['ikan (nila/kembung)', 'fish (tilapia/mackerel)'],
  daging: ['daging sapi', 'beef'],
  mi: ['mi telur', 'egg noodles'],
  roti: ['roti tawar', 'white bread'],
  susu: ['susu', 'milk'],
  sawi: ['sawi hijau', 'mustard greens'],
  buncis: ['buncis', 'green beans'],
  labu: ['labu siam', 'chayote'],
  kacang: ['kacang tanah', 'peanuts'],
  toge: ['tauge', 'bean sprouts'],
  terasi: ['terasi', 'shrimp paste'],
  serai: ['serai', 'lemongrass'],
  daun: ['daun salam', 'bay leaves'],
  jeruk: ['jeruk nipis', 'lime'],
  oat: ['oat', 'oats'],
  pisang: ['pisang', 'bananas'],
  udang: ['udang', 'shrimp'],
  kemiri: ['kemiri', 'candlenuts'],
  kunyit: ['kunyit', 'turmeric'],
  bihun: ['bihun', 'rice vermicelli'],
}
const i = (k: keyof typeof B, qty: number, unit: string): Ing => [B[k][0], B[k][1], qty, unit]

export const DISHES: Dish[] = [
  { id: 'nasgor', name: 'Nasi goreng telur', meal: ['pagi', 'malam'], ings: [i('beras', 400, 'g'), i('telur', 4, 'butir'), i('bm', 6, 'siung'), i('bp', 3, 'siung'), i('kecap', 3, 'sdm'), i('minyak', 4, 'sdm')] },
  { id: 'bubur', name: 'Bubur ayam', meal: ['pagi'], ings: [i('beras', 250, 'g'), i('ayam', 300, 'g'), i('bp', 3, 'siung'), i('daun', 2, 'lembar'), i('kecap', 2, 'sdm')] },
  { id: 'roti', name: 'Roti telur & susu', meal: ['pagi'], ings: [i('roti', 8, 'lembar'), i('telur', 4, 'butir'), i('susu', 800, 'ml')] },
  { id: 'oat', name: 'Oat pisang', meal: ['pagi'], ings: [i('oat', 200, 'g'), i('susu', 800, 'ml'), i('pisang', 4, 'buah')] },
  { id: 'nasuduk', name: 'Nasi uduk & telur dadar', meal: ['pagi'], ings: [i('beras', 400, 'g'), i('santan', 400, 'ml'), i('serai', 2, 'batang'), i('daun', 2, 'lembar'), i('telur', 4, 'butir'), i('minyak', 3, 'sdm')] },
  { id: 'miegoreng', name: 'Mi goreng sayur', meal: ['pagi', 'malam'], ings: [i('mi', 300, 'g'), i('sawi', 1, 'ikat'), i('telur', 2, 'butir'), i('bm', 5, 'siung'), i('bp', 3, 'siung'), i('kecap', 3, 'sdm'), i('minyak', 3, 'sdm')] },
  { id: 'sop', name: 'Sop ayam sayur', meal: ['siang', 'malam'], ings: [i('ayam', 500, 'g'), i('wortel', 2, 'buah'), i('kentang', 3, 'buah'), i('kol', 0.25, 'buah'), i('bp', 4, 'siung'), i('tomat', 1, 'buah')] },
  { id: 'ayamgoreng', name: 'Ayam goreng kunyit', meal: ['siang', 'malam'], ings: [i('ayam', 800, 'g'), i('kunyit', 2, 'ruas'), i('bp', 5, 'siung'), i('kemiri', 3, 'butir'), i('minyak', 250, 'ml')] },
  { id: 'tempetahu', name: 'Tempe & tahu bacem', meal: ['siang', 'malam'], ings: [i('tempe', 1, 'papan'), i('tahu', 8, 'potong'), i('kecap', 5, 'sdm'), i('bm', 6, 'siung'), i('bp', 4, 'siung'), i('daun', 2, 'lembar')] },
  { id: 'kangkung', name: 'Tumis kangkung', meal: ['siang', 'malam'], ings: [i('kangkung', 2, 'ikat'), i('bm', 5, 'siung'), i('bp', 3, 'siung'), i('cabai', 3, 'buah'), i('terasi', 1, 'sdt'), i('minyak', 2, 'sdm')] },
  { id: 'bayam', name: 'Sayur bening bayam jagung', meal: ['siang', 'malam'], ings: [i('bayam', 2, 'ikat'), i('jagung', 1, 'buah'), i('bm', 4, 'siung'), i('labu', 1, 'buah')] },
  { id: 'sayurasem', name: 'Sayur asem', meal: ['siang'], ings: [i('labu', 1, 'buah'), i('jagung', 1, 'buah'), i('kacang', 50, 'g'), i('buncis', 100, 'g'), i('bm', 5, 'siung'), i('cabai', 2, 'buah')] },
  { id: 'lodeh', name: 'Sayur lodeh', meal: ['siang', 'malam'], ings: [i('labu', 1, 'buah'), i('buncis', 150, 'g'), i('tempe', 0.5, 'papan'), i('santan', 500, 'ml'), i('bm', 6, 'siung'), i('bp', 3, 'siung'), i('daun', 2, 'lembar')] },
  { id: 'ikangoreng', name: 'Ikan goreng sambal tomat', meal: ['siang', 'malam'], ings: [i('ikan', 4, 'ekor'), i('jeruk', 1, 'buah'), i('tomat', 3, 'buah'), i('cabai', 5, 'buah'), i('bm', 5, 'siung'), i('minyak', 250, 'ml')] },
  { id: 'semur', name: 'Semur daging kentang', meal: ['siang', 'malam'], ings: [i('daging', 500, 'g'), i('kentang', 4, 'buah'), i('kecap', 6, 'sdm'), i('bm', 8, 'siung'), i('bp', 4, 'siung'), i('kemiri', 3, 'butir')] },
  { id: 'capcay', name: 'Capcay', meal: ['siang', 'malam'], ings: [i('wortel', 1, 'buah'), i('kol', 0.25, 'buah'), i('sawi', 1, 'ikat'), i('udang', 150, 'g'), i('bp', 4, 'siung'), i('minyak', 2, 'sdm')] },
  { id: 'gadogado', name: 'Gado-gado', meal: ['siang'], ings: [i('kol', 0.25, 'buah'), i('toge', 200, 'g'), i('kentang', 2, 'buah'), i('tahu', 4, 'potong'), i('tempe', 0.5, 'papan'), i('telur', 4, 'butir'), i('kacang', 250, 'g')] },
  { id: 'telurbalado', name: 'Telur balado', meal: ['siang', 'malam'], ings: [i('telur', 8, 'butir'), i('cabai', 8, 'buah'), i('bm', 8, 'siung'), i('tomat', 2, 'buah'), i('minyak', 4, 'sdm')] },
  { id: 'soto', name: 'Soto ayam', meal: ['pagi', 'siang'], ings: [i('ayam', 500, 'g'), i('bihun', 100, 'g'), i('toge', 150, 'g'), i('kunyit', 2, 'ruas'), i('serai', 2, 'batang'), i('bp', 5, 'siung'), i('bm', 6, 'siung'), i('telur', 4, 'butir')] },
  { id: 'opor', name: 'Opor ayam', meal: ['siang', 'malam'], ings: [i('ayam', 800, 'g'), i('santan', 800, 'ml'), i('kemiri', 4, 'butir'), i('serai', 2, 'batang'), i('bm', 8, 'siung'), i('bp', 5, 'siung'), i('daun', 3, 'lembar')] },
]

export const BASE_SERVINGS = 4
