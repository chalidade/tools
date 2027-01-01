// A small table of everyday Indonesian foods, per 100 g as eaten. The values
// are rounded estimates compiled by hand from common public nutrition tables
// (the Indonesian TKPI of the Ministry of Health and USDA FoodData Central
// are the references to compare with); they are NOT copied from either, and
// real dishes vary a lot with the recipe, oil and portion. Nothing here is
// medical advice.

export interface Food {
  id: string
  /** [Indonesian, English] */
  name: [string, string]
  group: 'staple' | 'protein' | 'veg' | 'fruit' | 'snack' | 'dish' | 'drink' | 'other'
  kcal: number
  protein: number
  carb: number
  fat: number
  /** Household portions: [Indonesian, English, grams]. 100 g is always offered too. */
  units: [string, string, number][]
}

const S = (a: string, b: string, g: number): [string, string, number] => [a, b, g]
const piring = S('piring', 'plate', 200)
const mangkuk = S('mangkuk', 'bowl', 250)
const gelas = S('gelas', 'glass', 240)
const potong = S('potong', 'piece', 40)
const butir = S('butir', 'piece', 55)
const buah = S('buah', 'piece', 100)

export const GROUPS: Record<Food['group'], [string, string]> = {
  staple: ['Makanan pokok', 'Staples'],
  protein: ['Lauk & protein', 'Protein'],
  veg: ['Sayur', 'Vegetables'],
  fruit: ['Buah', 'Fruit'],
  snack: ['Camilan & kue', 'Snacks & cakes'],
  dish: ['Makanan jadi', 'Prepared dishes'],
  drink: ['Minuman', 'Drinks'],
  other: ['Lainnya', 'Other'],
}

const f = (id: string, g: Food['group'], idn: string, en: string, kcal: number, protein: number, carb: number, fat: number, units: [string, string, number][]): Food => ({ id, group: g, name: [idn, en], kcal, protein, carb, fat, units })

export const FOODS: Food[] = [
  f('nasi-putih', 'staple', 'Nasi putih', 'Steamed white rice', 175, 3, 39.8, 0.3, [S('centong', 'scoop', 100), piring, mangkuk]),
  f('nasi-merah', 'staple', 'Nasi merah', 'Brown rice', 150, 3.3, 32, 1.1, [S('centong', 'scoop', 100), piring]),
  f('bubur-nasi', 'staple', 'Bubur nasi', 'Rice porridge', 50, 1.2, 10.5, 0.3, [mangkuk]),
  f('lontong', 'staple', 'Lontong', 'Rice cake (lontong)', 80, 1.5, 17.5, 0.2, [potong]),
  f('mie-rebus', 'staple', 'Mi instan (matang, dengan bumbu)', 'Instant noodles (cooked, seasoned)', 140, 3.2, 20, 5, [mangkuk, S('bungkus', 'pack', 330)]),
  f('mie-goreng', 'dish', 'Mi goreng', 'Fried noodles', 190, 5, 27, 7, [piring]),
  f('roti-tawar', 'staple', 'Roti tawar', 'White bread', 265, 8, 49, 3.2, [S('lembar', 'slice', 28)]),
  f('kentang-rebus', 'staple', 'Kentang rebus', 'Boiled potato', 87, 1.9, 20, 0.1, [buah]),
  f('singkong-rebus', 'staple', 'Singkong rebus', 'Boiled cassava', 146, 1.2, 35, 0.3, [potong]),
  f('ubi-rebus', 'staple', 'Ubi jalar rebus', 'Boiled sweet potato', 86, 1.6, 20, 0.1, [buah]),
  f('jagung-rebus', 'staple', 'Jagung rebus', 'Boiled corn', 96, 3.4, 21, 1.5, [S('tongkol', 'cob', 150)]),
  f('oatmeal', 'staple', 'Oat (matang)', 'Oatmeal (cooked)', 70, 2.5, 12, 1.5, [mangkuk]),
  f('telur-rebus', 'protein', 'Telur ayam rebus', 'Boiled egg', 155, 12.6, 1.1, 10.6, [butir]),
  f('telur-dadar', 'protein', 'Telur dadar', 'Omelette', 190, 11, 1.5, 15, [butir]),
  f('telur-ceplok', 'protein', 'Telur ceplok', 'Fried egg', 196, 13.6, 0.8, 15, [butir]),
  f('ayam-goreng', 'protein', 'Ayam goreng', 'Fried chicken', 260, 25, 6, 15, [potong, S('paha', 'thigh', 90)]),
  f('ayam-bakar', 'protein', 'Ayam bakar', 'Grilled chicken', 195, 27, 2, 9, [potong]),
  f('dada-ayam', 'protein', 'Dada ayam rebus (tanpa kulit)', 'Boiled chicken breast', 165, 31, 0, 3.6, [potong]),
  f('daging-sapi', 'protein', 'Daging sapi masak', 'Cooked beef', 250, 26, 0, 16, [potong]),
  f('rendang', 'protein', 'Rendang daging', 'Beef rendang', 290, 25, 5, 19, [potong]),
  f('ikan-goreng', 'protein', 'Ikan goreng', 'Fried fish', 210, 22, 4, 12, [potong, S('ekor kecil', 'small fish', 80)]),
  f('ikan-bakar', 'protein', 'Ikan bakar', 'Grilled fish', 150, 24, 0, 5.5, [potong]),
  f('ikan-asin', 'protein', 'Ikan asin goreng', 'Fried salted fish', 230, 38, 0, 9, [potong]),
  f('udang', 'protein', 'Udang goreng', 'Fried shrimp', 230, 20, 9, 12, [S('ekor', 'piece', 20)]),
  f('tempe-goreng', 'protein', 'Tempe goreng', 'Fried tempeh', 330, 19, 13, 23, [potong]),
  f('tempe-rebus', 'protein', 'Tempe kukus', 'Steamed tempeh', 200, 20, 9, 8.8, [potong]),
  f('tahu-goreng', 'protein', 'Tahu goreng', 'Fried tofu', 270, 17, 4, 21, [potong]),
  f('tahu-putih', 'protein', 'Tahu putih', 'Plain tofu', 80, 8, 2, 4.8, [potong]),
  f('bakso', 'protein', 'Bakso sapi', 'Beef meatball', 190, 10, 12, 11, [S('butir', 'ball', 25)]),
  f('sosis', 'protein', 'Sosis goreng', 'Fried sausage', 300, 12, 6, 25, [S('batang', 'piece', 30)]),
  f('kacang-tanah', 'protein', 'Kacang tanah sangrai', 'Roasted peanuts', 580, 25, 20, 49, [S('genggam', 'handful', 30)]),
  f('sayur-bayam', 'veg', 'Sayur bayam (bening)', 'Spinach soup', 25, 1.5, 4, 0.5, [mangkuk]),
  f('tumis-kangkung', 'veg', 'Tumis kangkung', 'Stir-fried water spinach', 70, 2.5, 5, 4.5, [S('porsi', 'serving', 100)]),
  f('sayur-asem', 'veg', 'Sayur asem', 'Tamarind vegetable soup', 35, 1.2, 7, 0.4, [mangkuk]),
  f('sayur-lodeh', 'veg', 'Sayur lodeh', 'Vegetable coconut curry', 80, 2, 7, 5, [mangkuk]),
  f('gado-gado', 'dish', 'Gado-gado', 'Gado-gado', 150, 6, 14, 8, [piring]),
  f('pecel', 'dish', 'Pecel sayur (dengan bumbu kacang)', 'Vegetables with peanut sauce', 130, 5, 13, 7, [piring]),
  f('lalapan', 'veg', 'Lalapan mentah', 'Raw vegetables', 20, 1.2, 4, 0.2, [S('porsi', 'serving', 80)]),
  f('pisang', 'fruit', 'Pisang', 'Banana', 90, 1, 23, 0.3, [buah, S('buah besar', 'large', 130)]),
  f('apel', 'fruit', 'Apel', 'Apple', 55, 0.3, 14, 0.4, [buah, S('buah besar', 'large', 180)]),
  f('jeruk', 'fruit', 'Jeruk', 'Orange', 45, 0.9, 11, 0.2, [buah]),
  f('mangga', 'fruit', 'Mangga', 'Mango', 60, 0.8, 15, 0.4, [buah, S('buah besar', 'large', 250)]),
  f('pepaya', 'fruit', 'Pepaya', 'Papaya', 46, 0.5, 12, 0, [potong]),
  f('semangka', 'fruit', 'Semangka', 'Watermelon', 30, 0.6, 7.6, 0.2, [potong, S('potong besar', 'big slice', 200)]),
  f('alpukat', 'fruit', 'Alpukat', 'Avocado', 160, 2, 9, 15, [S('buah', 'fruit', 200)]),
  f('gorengan-bakwan', 'snack', 'Bakwan / gorengan sayur', 'Vegetable fritter', 250, 4, 28, 14, [buah]),
  f('pisang-goreng', 'snack', 'Pisang goreng', 'Fried banana', 240, 1.5, 36, 10, [buah]),
  f('tahu-isi', 'snack', 'Tahu isi', 'Stuffed fried tofu', 220, 6, 20, 13, [buah]),
  f('risoles', 'snack', 'Risoles', 'Risoles', 230, 6, 26, 11, [buah]),
  f('lemper', 'snack', 'Lemper', 'Lemper', 200, 5, 30, 6, [buah]),
  f('klepon', 'snack', 'Klepon', 'Klepon', 180, 2, 38, 3, [S('butir', 'ball', 25)]),
  f('martabak-manis', 'snack', 'Martabak manis', 'Sweet martabak', 380, 7, 50, 17, [S('potong', 'slice', 60)]),
  f('martabak-telur', 'snack', 'Martabak telur', 'Savory martabak', 270, 10, 22, 16, [S('potong', 'slice', 70)]),
  f('donat', 'snack', 'Donat', 'Doughnut', 420, 5, 48, 23, [buah]),
  f('biskuit', 'snack', 'Biskuit', 'Biscuit', 450, 6.5, 70, 16, [S('keping', 'piece', 8)]),
  f('keripik', 'snack', 'Keripik kentang', 'Potato chips', 540, 6, 52, 34, [S('bungkus kecil', 'small bag', 30)]),
  f('cokelat', 'snack', 'Cokelat batang', 'Chocolate bar', 540, 7, 58, 31, [S('kotak', 'square', 10)]),
  f('nasi-goreng', 'dish', 'Nasi goreng', 'Fried rice', 220, 5, 31, 8.5, [piring]),
  f('nasi-uduk', 'dish', 'Nasi uduk', 'Coconut rice', 200, 3.5, 33, 6, [piring]),
  f('nasi-padang', 'dish', 'Nasi padang (nasi + rendang + sayur)', 'Padang rice set', 190, 9, 24, 7, [S('bungkus', 'pack', 400)]),
  f('soto-ayam', 'dish', 'Soto ayam (dengan nasi)', 'Chicken soto (with rice)', 95, 6, 11, 3, [mangkuk]),
  f('bakso-kuah', 'dish', 'Bakso kuah (dengan mi)', 'Meatball noodle soup', 85, 5, 11, 2.5, [mangkuk]),
  f('sate-ayam', 'dish', 'Sate ayam (bumbu kacang)', 'Chicken satay', 220, 20, 8, 12, [S('tusuk', 'stick', 25)]),
  f('lontong-sayur', 'dish', 'Lontong sayur', 'Lontong in vegetable curry', 105, 2.5, 15, 4, [piring]),
  f('ketoprak', 'dish', 'Ketoprak', 'Ketoprak', 160, 6, 22, 5.5, [piring]),
  f('mie-ayam', 'dish', 'Mi ayam', 'Chicken noodles', 180, 7, 25, 5.5, [mangkuk]),
  f('burger', 'dish', 'Burger keju', 'Cheeseburger', 270, 14, 28, 11, [buah]),
  f('pizza', 'dish', 'Pizza', 'Pizza', 270, 11, 33, 10, [S('potong', 'slice', 110)]),
  f('air-putih', 'drink', 'Air putih', 'Water', 0, 0, 0, 0, [gelas]),
  f('teh-manis', 'drink', 'Teh manis', 'Sweet tea', 35, 0, 9, 0, [gelas]),
  f('teh-tawar', 'drink', 'Teh tawar', 'Plain tea', 1, 0, 0.2, 0, [gelas]),
  f('kopi-hitam', 'drink', 'Kopi hitam (tanpa gula)', 'Black coffee', 2, 0.1, 0, 0, [S('cangkir', 'cup', 150)]),
  f('kopi-susu', 'drink', 'Kopi susu gula aren', 'Milk coffee with palm sugar', 75, 1.5, 12, 2.5, [S('gelas kecil', 'small cup', 250), S('gelas besar', 'large cup', 350)]),
  f('susu-sapi', 'drink', 'Susu sapi', 'Cow\'s milk', 60, 3.2, 4.8, 3.3, [gelas]),
  f('susu-kental', 'drink', 'Susu kental manis', 'Sweetened condensed milk', 330, 8, 55, 8, [S('sendok makan', 'tbsp', 20)]),
  f('jus-jeruk', 'drink', 'Jus jeruk', 'Orange juice', 45, 0.7, 10, 0.2, [gelas]),
  f('es-teh-manis', 'drink', 'Es teh manis', 'Iced sweet tea', 30, 0, 7.5, 0, [gelas]),
  f('soda', 'drink', 'Minuman bersoda', 'Soft drink', 42, 0, 10.6, 0, [S('kaleng', 'can', 330)]),
  f('boba', 'drink', 'Teh susu boba', 'Bubble milk tea', 95, 1.2, 18, 2, [S('gelas', 'cup', 500)]),
  f('minyak', 'other', 'Minyak goreng', 'Cooking oil', 884, 0, 0, 100, [S('sendok makan', 'tbsp', 13)]),
  f('gula', 'other', 'Gula pasir', 'Sugar', 387, 0, 100, 0, [S('sendok teh', 'tsp', 4), S('sendok makan', 'tbsp', 12)]),
  f('mentega', 'other', 'Mentega / margarin', 'Butter / margarine', 720, 0.5, 0.5, 80, [S('sendok teh', 'tsp', 5)]),
  f('kecap', 'other', 'Kecap manis', 'Sweet soy sauce', 190, 2, 44, 0, [S('sendok makan', 'tbsp', 15)]),
  f('sambal', 'other', 'Sambal', 'Chili sauce', 70, 1.5, 8, 4, [S('sendok makan', 'tbsp', 15)]),
  f('keju', 'other', 'Keju', 'Cheese', 350, 22, 3, 28, [S('lembar', 'slice', 20)]),
  f('madu', 'other', 'Madu', 'Honey', 300, 0.3, 80, 0, [S('sendok makan', 'tbsp', 20)]),
]

export const foodById = (id: string) => FOODS.find((x) => x.id === id)
