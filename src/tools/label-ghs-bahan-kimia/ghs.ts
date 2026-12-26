// GHS hazard pictograms (drawn here as simple vector glyphs inside the red
// diamond, 100 × 100 viewBox), the hazard (H) and precautionary (P)
// statements used most often, and helpers shared by the GHS label and the
// short SDS sheet. Statement wording: English as in the UN GHS text;
// Indonesian is our translation.

export type Picto = 'GHS01' | 'GHS02' | 'GHS03' | 'GHS04' | 'GHS05' | 'GHS06' | 'GHS07' | 'GHS08' | 'GHS09'

export const PICTOS: Record<Picto, { id: string; en: string; glyph: string }> = {
  GHS01: { id: 'Bahan peledak', en: 'Explosive', glyph: '<circle cx="46" cy="58" r="13" fill="#000"/><path d="M55 47l6-6" stroke="#000" stroke-width="3"/><path d="M62 30l2 8 7-4-4 7 8 2-8 3 4 7-7-4-2 8-2-8-7 4 4-7-8-3 8-2-4-7 7 4z" fill="#000"/><path d="M28 40l-6-4M30 76l-6 4M66 76l6 4M24 58h-6" stroke="#000" stroke-width="3"/>' },
  GHS02: { id: 'Mudah menyala', en: 'Flammable', glyph: '<path d="M50 22c4 12 16 18 16 34a16 16 0 0 1-32 0c0-8 4-12 7-16 0 6 3 9 6 10-2-10 0-19 3-28z" fill="#000"/><rect x="30" y="74" width="40" height="5" fill="#000"/>' },
  GHS03: { id: 'Pengoksidasi', en: 'Oxidiser', glyph: '<circle cx="50" cy="58" r="12" fill="none" stroke="#000" stroke-width="5"/><path d="M50 20c3 9 12 13 12 25 0 4-2 7-4 9a12 12 0 0 0-16 0c-2-2-4-5-4-9 0-6 3-9 5-12 0 4 2 6 4 7-1-7 0-13 3-20z" fill="#000"/><rect x="30" y="74" width="40" height="5" fill="#000"/>' },
  GHS04: { id: 'Gas bertekanan', en: 'Gas under pressure', glyph: '<rect x="26" y="44" width="46" height="18" rx="9" fill="#000"/><rect x="72" y="49" width="6" height="8" fill="#000"/><rect x="78" y="47" width="3" height="12" fill="#000"/>' },
  GHS05: { id: 'Korosif', en: 'Corrosive', glyph: '<path d="M30 26l10 4-4 14-9-3z M58 26l10 4-4 14-9-3z" fill="#000"/><path d="M34 48v6M34 58v4M62 48v6M62 58v4" stroke="#000" stroke-width="3"/><path d="M24 70h20l6-4h10l-4 6h-30z" fill="#000"/><path d="M58 70h18v6H58z" fill="#000"/><rect x="24" y="78" width="52" height="3" fill="#000"/>' },
  GHS06: { id: 'Toksik akut', en: 'Acute toxicity', glyph: '<path d="M50 24c-11 0-18 7-18 17 0 6 3 10 7 12v6h22v-6c4-2 7-6 7-12 0-10-7-17-18-17z" fill="#000"/><circle cx="43" cy="42" r="4.5" fill="#fff"/><circle cx="57" cy="42" r="4.5" fill="#fff"/><path d="M48 50h4l-2 4z" fill="#fff"/><path d="M28 62l44 16M72 62L28 78" stroke="#000" stroke-width="6" stroke-linecap="round"/>' },
  GHS07: { id: 'Iritasi / berbahaya', en: 'Irritant / harmful', glyph: '<rect x="45" y="24" width="10" height="36" rx="3" fill="#000"/><circle cx="50" cy="70" r="6" fill="#000"/>' },
  GHS08: { id: 'Bahaya kesehatan', en: 'Health hazard', glyph: '<circle cx="50" cy="26" r="7" fill="#000"/><path d="M36 36h28l-2 24h-4l-2 22H44l-2-22h-4z" fill="#000"/><path d="M50 42l2.5 6 6.5.5-5 4 1.5 6.5-5.5-3.5-5.5 3.5 1.5-6.5-5-4 6.5-.5z" fill="#fff"/>' },
  GHS09: { id: 'Bahaya lingkungan', en: 'Environmental hazard', glyph: '<path d="M36 72V44M36 50l-8-8M36 56l9-9M36 46l-5-10" stroke="#000" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M50 66c6-6 14-6 20 0-6 6-14 6-20 0z" fill="#000"/><path d="M70 66l7-5v10z" fill="#000"/><circle cx="55" cy="65" r="1.5" fill="#fff"/><rect x="24" y="74" width="54" height="3" fill="#000"/>' },
}

/** One pictogram as an SVG string (red diamond on white). */
export function pictoSvg(p: Picto, size = 100) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100"><path d="M50 3L97 50L50 97L3 50Z" fill="#fff" stroke="#e00" stroke-width="7" stroke-linejoin="round"/><g transform="translate(50 50) scale(0.82) translate(-50 -52)">${PICTOS[p].glyph}</g></svg>`
}

export const H: [string, string, string][] = [
  ['H200', 'Bahan peledak tidak stabil', 'Unstable explosive'],
  ['H220', 'Gas sangat mudah menyala', 'Extremely flammable gas'],
  ['H222', 'Aerosol sangat mudah menyala', 'Extremely flammable aerosol'],
  ['H224', 'Cairan dan uap amat sangat mudah menyala', 'Extremely flammable liquid and vapour'],
  ['H225', 'Cairan dan uap sangat mudah menyala', 'Highly flammable liquid and vapour'],
  ['H226', 'Cairan dan uap mudah menyala', 'Flammable liquid and vapour'],
  ['H228', 'Padatan mudah menyala', 'Flammable solid'],
  ['H270', 'Dapat menyebabkan atau memperhebat kebakaran; pengoksidasi', 'May cause or intensify fire; oxidiser'],
  ['H272', 'Dapat memperhebat kebakaran; pengoksidasi', 'May intensify fire; oxidiser'],
  ['H280', 'Berisi gas bertekanan; dapat meledak bila dipanaskan', 'Contains gas under pressure; may explode if heated'],
  ['H290', 'Dapat bersifat korosif terhadap logam', 'May be corrosive to metals'],
  ['H300', 'Fatal bila tertelan', 'Fatal if swallowed'],
  ['H301', 'Toksik bila tertelan', 'Toxic if swallowed'],
  ['H302', 'Berbahaya bila tertelan', 'Harmful if swallowed'],
  ['H304', 'Dapat fatal bila tertelan dan masuk saluran napas', 'May be fatal if swallowed and enters airways'],
  ['H310', 'Fatal bila terkena kulit', 'Fatal in contact with skin'],
  ['H311', 'Toksik bila terkena kulit', 'Toxic in contact with skin'],
  ['H312', 'Berbahaya bila terkena kulit', 'Harmful in contact with skin'],
  ['H314', 'Menyebabkan luka bakar kulit parah dan kerusakan mata', 'Causes severe skin burns and eye damage'],
  ['H315', 'Menyebabkan iritasi kulit', 'Causes skin irritation'],
  ['H317', 'Dapat menyebabkan reaksi alergi pada kulit', 'May cause an allergic skin reaction'],
  ['H318', 'Menyebabkan kerusakan mata serius', 'Causes serious eye damage'],
  ['H319', 'Menyebabkan iritasi mata serius', 'Causes serious eye irritation'],
  ['H330', 'Fatal bila terhirup', 'Fatal if inhaled'],
  ['H331', 'Toksik bila terhirup', 'Toxic if inhaled'],
  ['H332', 'Berbahaya bila terhirup', 'Harmful if inhaled'],
  ['H334', 'Dapat menyebabkan alergi, asma atau sesak napas bila terhirup', 'May cause allergy or asthma symptoms or breathing difficulties if inhaled'],
  ['H335', 'Dapat menyebabkan iritasi saluran pernapasan', 'May cause respiratory irritation'],
  ['H336', 'Dapat menyebabkan kantuk atau pusing', 'May cause drowsiness or dizziness'],
  ['H340', 'Dapat menyebabkan cacat genetik', 'May cause genetic defects'],
  ['H350', 'Dapat menyebabkan kanker', 'May cause cancer'],
  ['H351', 'Diduga dapat menyebabkan kanker', 'Suspected of causing cancer'],
  ['H360', 'Dapat merusak kesuburan atau janin', 'May damage fertility or the unborn child'],
  ['H370', 'Menyebabkan kerusakan organ', 'Causes damage to organs'],
  ['H372', 'Menyebabkan kerusakan organ melalui paparan lama atau berulang', 'Causes damage to organs through prolonged or repeated exposure'],
  ['H373', 'Dapat menyebabkan kerusakan organ melalui paparan lama atau berulang', 'May cause damage to organs through prolonged or repeated exposure'],
  ['H400', 'Sangat toksik bagi kehidupan akuatik', 'Very toxic to aquatic life'],
  ['H410', 'Sangat toksik bagi kehidupan akuatik dengan efek jangka panjang', 'Very toxic to aquatic life with long lasting effects'],
  ['H411', 'Toksik bagi kehidupan akuatik dengan efek jangka panjang', 'Toxic to aquatic life with long lasting effects'],
  ['H412', 'Berbahaya bagi kehidupan akuatik dengan efek jangka panjang', 'Harmful to aquatic life with long lasting effects'],
]
export const P: [string, string, string][] = [
  ['P102', 'Jauhkan dari jangkauan anak-anak', 'Keep out of reach of children'],
  ['P201', 'Dapatkan instruksi khusus sebelum digunakan', 'Obtain special instructions before use'],
  ['P210', 'Jauhkan dari panas, permukaan panas, percikan, api terbuka dan sumber penyulut lain. Dilarang merokok', 'Keep away from heat, hot surfaces, sparks, open flames and other ignition sources. No smoking'],
  ['P233', 'Jaga wadah tetap tertutup rapat', 'Keep container tightly closed'],
  ['P260', 'Jangan menghirup debu/asap/gas/kabut/uap/semprotan', 'Do not breathe dust/fume/gas/mist/vapours/spray'],
  ['P261', 'Hindari menghirup debu/asap/gas/kabut/uap/semprotan', 'Avoid breathing dust/fume/gas/mist/vapours/spray'],
  ['P264', 'Cuci tangan sampai bersih setelah menangani', 'Wash hands thoroughly after handling'],
  ['P270', 'Jangan makan, minum atau merokok saat menggunakan produk ini', 'Do not eat, drink or smoke when using this product'],
  ['P271', 'Gunakan hanya di luar ruangan atau di tempat berventilasi baik', 'Use only outdoors or in a well-ventilated area'],
  ['P273', 'Hindari pelepasan ke lingkungan', 'Avoid release to the environment'],
  ['P280', 'Pakai sarung tangan, pakaian pelindung, pelindung mata dan wajah', 'Wear protective gloves/protective clothing/eye protection/face protection'],
  ['P284', 'Pakai pelindung pernapasan', 'Wear respiratory protection'],
  ['P301+P310', 'JIKA TERTELAN: Segera hubungi pusat informasi keracunan atau dokter', 'IF SWALLOWED: Immediately call a POISON CENTER/doctor'],
  ['P301+P330+P331', 'JIKA TERTELAN: Bilas mulut. JANGAN dimuntahkan', 'IF SWALLOWED: Rinse mouth. Do NOT induce vomiting'],
  ['P303+P361+P353', 'JIKA TERKENA KULIT (atau rambut): Segera lepaskan semua pakaian yang terkontaminasi. Bilas kulit dengan air', 'IF ON SKIN (or hair): Take off immediately all contaminated clothing. Rinse skin with water'],
  ['P304+P340', 'JIKA TERHIRUP: Pindahkan korban ke udara segar dan biarkan bernapas dengan nyaman', 'IF INHALED: Remove person to fresh air and keep comfortable for breathing'],
  ['P305+P351+P338', 'JIKA TERKENA MATA: Bilas hati-hati dengan air selama beberapa menit. Lepaskan lensa kontak bila mudah. Lanjutkan membilas', 'IF IN EYES: Rinse cautiously with water for several minutes. Remove contact lenses, if present and easy to do. Continue rinsing'],
  ['P308+P313', 'JIKA terpapar atau dikhawatirkan: Dapatkan saran/perawatan medis', 'IF exposed or concerned: Get medical advice/attention'],
  ['P337+P313', 'Jika iritasi mata berlanjut: Dapatkan saran/perawatan medis', 'If eye irritation persists: Get medical advice/attention'],
  ['P370+P378', 'Bila terjadi kebakaran: Gunakan media yang sesuai untuk memadamkan', 'In case of fire: Use appropriate media to extinguish'],
  ['P391', 'Kumpulkan tumpahan', 'Collect spillage'],
  ['P403+P233', 'Simpan di tempat berventilasi baik. Jaga wadah tetap tertutup rapat', 'Store in a well-ventilated place. Keep container tightly closed'],
  ['P403+P235', 'Simpan di tempat berventilasi baik. Jaga tetap sejuk', 'Store in a well-ventilated place. Keep cool'],
  ['P405', 'Simpan dalam keadaan terkunci', 'Store locked up'],
  ['P410+P403', 'Lindungi dari sinar matahari. Simpan di tempat berventilasi baik', 'Protect from sunlight. Store in a well-ventilated place'],
  ['P501', 'Buang isi/wadah sesuai peraturan yang berlaku', 'Dispose of contents/container in accordance with local regulations'],
]

/** The pictograms a set of H codes calls for (a common mapping, not exhaustive). */
export function suggestPictos(codes: string[]): Picto[] {
  const s = new Set<Picto>()
  for (const c of codes) {
    const n = parseInt(c.slice(1))
    if (n >= 200 && n <= 205) s.add('GHS01')
    else if ([220, 222, 224, 225, 226, 228].includes(n)) s.add('GHS02')
    else if (n === 270 || n === 272) s.add('GHS03')
    else if (n === 280) s.add('GHS04')
    else if (n === 290 || n === 314 || n === 318) s.add('GHS05')
    else if ([300, 301, 310, 311, 330, 331].includes(n)) s.add('GHS06')
    else if ([302, 312, 315, 317, 319, 332, 335, 336].includes(n)) s.add('GHS07')
    else if ([304, 334, 340, 350, 351, 360, 370, 372, 373].includes(n)) s.add('GHS08')
    else if (n >= 400 && n <= 411) s.add('GHS09')
  }
  // The skull or corrosion symbol makes the exclamation mark unnecessary for the same effect.
  if ((s.has('GHS06') || s.has('GHS05')) && s.has('GHS07')) s.delete('GHS07')
  return [...s].sort()
}
/** "Bahaya" when any category-1 style code is present, else "Peringatan". */
export function suggestSignal(codes: string[]): 'Bahaya' | 'Peringatan' | '' {
  if (!codes.length) return ''
  const danger = ['H200', 'H220', 'H222', 'H224', 'H225', 'H270', 'H300', 'H301', 'H304', 'H310', 'H311', 'H314', 'H318', 'H330', 'H331', 'H334', 'H340', 'H350', 'H360', 'H370', 'H372']
  return codes.some((c) => danger.includes(c)) ? 'Bahaya' : 'Peringatan'
}
