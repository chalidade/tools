// Tajwid rules taught in TPQ, each with its letters, how it is read and
// short Qur'anic examples (the Qur'anic text itself), plus generators for
// letter-based quiz questions so practice never repeats the same set.

export type P = [string, string]
export interface Rule { id: string; group: string; name: string; meaning: P; letters?: string; how: P; examples: string[] }

export const GROUPS: [string, string, string][] = [['nun', 'Nun sukun & tanwin', 'Nun sakinah & tanween'], ['mim', 'Mim sukun', 'Mim sakinah'], ['ghunnah', 'Ghunnah & qalqalah', 'Ghunnah & qalqalah'], ['mad', 'Mad (panjang)', 'Madd (lengthening)'], ['lam', 'Alif lam & lafaz Allah', 'Al- & the name Allah']]

export const IZHAR = 'ءهعحغخ', IDGHAM_BI = 'ينمو', IDGHAM_BILA = 'لر', IQLAB = 'ب', IKHFA = 'تثجدذزسشصضطظفقك'
export const QAMARIYAH = 'ابغحجكوخفعقيمه', SYAMSIYAH = 'تثدذرزسشصضطظلن'
export const QALQALAH = 'قطبجد'

export const RULES: Rule[] = [
  { id: 'izhar', group: 'nun', name: 'Izhar halqi', meaning: ['jelas', 'clear'], letters: IZHAR, how: ['Nun mati/tanwin dibaca jelas tanpa dengung bila bertemu huruf tenggorokan.', 'Nun sakinah/tanween is read clearly, no nasal sound, before a throat letter.'], examples: ['مَنْ آمَنَ', 'عَذَابٌ أَلِيمٌ', 'مِنْ خَوْفٍ'] },
  { id: 'idgham-bi', group: 'nun', name: 'Idgham bighunnah', meaning: ['melebur dengan dengung', 'merged with nasal sound'], letters: IDGHAM_BI, how: ['Nun mati/tanwin dileburkan ke huruf sesudahnya disertai dengung ±2 harakat.', 'Merged into the next letter with a nasal hum of about 2 counts.'], examples: ['مَنْ يَقُولُ', 'مِنْ وَالٍ', 'يَوْمَئِذٍ نَاعِمَةٌ'] },
  { id: 'idgham-bila', group: 'nun', name: 'Idgham bilaghunnah', meaning: ['melebur tanpa dengung', 'merged without nasal sound'], letters: IDGHAM_BILA, how: ['Nun mati/tanwin dileburkan ke lam atau ra tanpa dengung.', 'Merged into lam or ra with no nasal sound.'], examples: ['مِنْ رَبِّهِمْ', 'هُدًى لِلْمُتَّقِينَ'] },
  { id: 'iqlab', group: 'nun', name: 'Iqlab', meaning: ['menukar', 'converting'], letters: IQLAB, how: ['Nun mati/tanwin berubah menjadi bunyi mim samar dengan dengung bila bertemu ba.', 'Turns into a hidden mim with a nasal hum before ba.'], examples: ['مِنْ بَعْدِ', 'سَمِيعٌ بَصِيرٌ'] },
  { id: 'ikhfa', group: 'nun', name: 'Ikhfa haqiqi', meaning: ['samar', 'hidden'], letters: IKHFA, how: ['Nun mati/tanwin dibaca samar antara izhar dan idgham, dengan dengung, bila bertemu 15 huruf ini.', 'Read hidden, between clear and merged, with a nasal hum, before these 15 letters.'], examples: ['مِنْ قَبْلِ', 'أَنْتُمْ', 'رِيحًا صَرْصَرًا'] },
  { id: 'ikhfa-syafawi', group: 'mim', name: 'Ikhfa syafawi', meaning: ['samar di bibir', 'hidden at the lips'], letters: 'ب', how: ['Mim mati bertemu ba: dibaca samar dengan dengung, bibir hampir rapat.', 'Mim sakinah before ba: hidden with a nasal hum, lips nearly closed.'], examples: ['تَرْمِيهِمْ بِحِجَارَةٍ'] },
  { id: 'idgham-mimi', group: 'mim', name: 'Idgham mimi', meaning: ['melebur mim', 'mim merging'], letters: 'م', how: ['Mim mati bertemu mim: dileburkan dengan dengung.', 'Mim sakinah before mim: merged with a nasal hum.'], examples: ['كَمْ مِنْ', 'لَهُمْ مَا'] },
  { id: 'izhar-syafawi', group: 'mim', name: 'Izhar syafawi', meaning: ['jelas di bibir', 'clear at the lips'], how: ['Mim mati bertemu selain ba dan mim: dibaca jelas, terutama sebelum wau dan fa.', 'Mim sakinah before any letter but ba and mim: read clearly, above all before waw and fa.'], examples: ['أَمْ لَمْ', 'لَهُمْ فِيهَا'] },
  { id: 'ghunnah', group: 'ghunnah', name: 'Ghunnah musyaddadah', meaning: ['dengung bertasydid', 'stressed nasal'], letters: 'نم', how: ['Nun atau mim bertasydid dibaca dengung ±2 harakat.', 'Nun or mim with shadda gets a nasal hum of about 2 counts.'], examples: ['إِنَّ', 'ثُمَّ'] },
  { id: 'qalqalah-sughra', group: 'ghunnah', name: 'Qalqalah sughra', meaning: ['pantulan kecil', 'small echo'], letters: QALQALAH, how: ['Huruf qalqalah yang sukun di tengah kata dipantulkan ringan.', 'A qalqalah letter with sukun inside a word bounces lightly.'], examples: ['يَقْطَعُونَ', 'يَجْعَلُونَ'] },
  { id: 'qalqalah-kubra', group: 'ghunnah', name: 'Qalqalah kubra', meaning: ['pantulan besar', 'big echo'], letters: QALQALAH, how: ['Huruf qalqalah di akhir bacaan yang diwaqafkan dipantulkan lebih kuat.', 'A qalqalah letter where you stop bounces more strongly.'], examples: ['مِنْ شَرِّ مَا خَلَقَ', 'وَتَبَّ'] },
  { id: 'mad-thabii', group: 'mad', name: 'Mad thabi’i', meaning: ['mad asli', 'natural madd'], how: ['Fathah + alif, kasrah + ya mati, dhammah + wau mati: panjang 2 harakat.', 'Fatha + alif, kasra + ya, damma + waw: 2 counts.'], examples: ['قَالَ', 'قِيلَ', 'يَقُولُ'] },
  { id: 'mad-wajib', group: 'mad', name: 'Mad wajib muttashil', meaning: ['wajib, bersambung', 'obligatory, joined'], how: ['Mad thabi’i bertemu hamzah dalam satu kata: 4–5 harakat.', 'Natural madd followed by hamzah in the same word: 4–5 counts.'], examples: ['جَاءَ', 'السَّمَاءِ'] },
  { id: 'mad-jaiz', group: 'mad', name: 'Mad jaiz munfashil', meaning: ['boleh, terpisah', 'permissible, separate'], how: ['Mad thabi’i di akhir kata bertemu hamzah di awal kata berikutnya: 2, 4 atau 5 harakat.', 'Natural madd at a word’s end before hamzah starting the next word: 2, 4 or 5 counts.'], examples: ['بِمَا أُنْزِلَ', 'قُوا أَنْفُسَكُمْ'] },
  { id: 'mad-aridh', group: 'mad', name: 'Mad ‘aridh lissukun', meaning: ['karena waqaf', 'due to stopping'], how: ['Mad thabi’i sebelum huruf terakhir yang diwaqafkan: 2, 4 atau 6 harakat.', 'Natural madd before the last letter when stopping: 2, 4 or 6 counts.'], examples: ['نَسْتَعِينُ', 'الدِّينِ'] },
  { id: 'mad-lazim', group: 'mad', name: 'Mad lazim kilmi mutsaqqal', meaning: ['lazim, bertasydid', 'necessary, with shadda'], how: ['Mad bertemu huruf bertasydid dalam satu kata: 6 harakat.', 'Madd followed by a shadda letter in the same word: 6 counts.'], examples: ['الطَّامَّةُ', 'الْحَاقَّةُ'] },
  { id: 'qamariyah', group: 'lam', name: 'Alif lam qamariyah', meaning: ['lam dibaca jelas', 'lam pronounced'], letters: QAMARIYAH, how: ['Alif lam sebelum 14 huruf qamariyah: lam dibaca jelas (al-).', 'Al- before the 14 moon letters: the lam is pronounced.'], examples: ['الْقَمَرُ', 'الْحَمْدُ'] },
  { id: 'syamsiyah', group: 'lam', name: 'Alif lam syamsiyah', meaning: ['lam lebur', 'lam assimilated'], letters: SYAMSIYAH, how: ['Alif lam sebelum 14 huruf syamsiyah: lam tidak dibaca, huruf sesudahnya bertasydid.', 'Al- before the 14 sun letters: the lam is silent and the next letter doubled.'], examples: ['الشَّمْسُ', 'الرَّحْمٰنِ'] },
  { id: 'tafkhim', group: 'lam', name: 'Lam jalalah tafkhim', meaning: ['tebal', 'heavy'], how: ['Lafaz Allah sesudah fathah atau dhammah dibaca tebal.', 'Allah after a fatha or damma is read heavy.'], examples: ['قَالَ اللَّهُ', 'رَسُولُ اللَّهِ'] },
  { id: 'tarqiq', group: 'lam', name: 'Lam jalalah tarqiq', meaning: ['tipis', 'light'], how: ['Lafaz Allah sesudah kasrah dibaca tipis.', 'Allah after a kasra is read light.'], examples: ['بِسْمِ اللَّهِ', 'بِاللَّهِ'] },
]

const pick = (s: string, r: () => number) => [...s][Math.floor(r() * [...s].length)]

export interface Quiz { prompt: string; ar: string; options: string[]; answer: string; explain: string; how?: P }

export function nunQuiz(r: () => number, tanwin: boolean): Quiz {
  const rule = RULES.filter((x) => x.group === 'nun')[Math.floor(r() * 5)]
  const l = pick(rule.letters!, r)
  return { prompt: tanwin ? 'tanwin + ' : 'نْ + ', ar: tanwin ? `ـٌ ${l}` : `نْ ${l}`, options: RULES.filter((x) => x.group === 'nun').map((x) => x.name), answer: rule.name, explain: `${l} ∈ ${rule.letters!.split('').join(' ')}` }
}
export function mimQuiz(r: () => number): Quiz {
  const k = Math.floor(r() * 3)
  const others = 'ءتثجحخدذرزسشصضطظعغفقكلنهوي'
  const l = k === 0 ? 'ب' : k === 1 ? 'م' : pick(others, r)
  const ans = ['Ikhfa syafawi', 'Idgham mimi', 'Izhar syafawi'][k]
  return { prompt: 'مْ + ', ar: `مْ ${l}`, options: ['Ikhfa syafawi', 'Idgham mimi', 'Izhar syafawi'], answer: ans, explain: k === 2 ? `${l} ≠ ب ، م` : `مْ + ${l}` }
}
export function lamQuiz(r: () => number): Quiz {
  const q = r() < 0.5
  const l = pick(q ? QAMARIYAH : SYAMSIYAH, r)
  return { prompt: 'الـ + ', ar: `ال${l}`, options: ['Alif lam qamariyah', 'Alif lam syamsiyah'], answer: q ? 'Alif lam qamariyah' : 'Alif lam syamsiyah', explain: `${l} ∈ ${(q ? QAMARIYAH : SYAMSIYAH).split('').join(' ')}` }
}
export function exampleQuiz(r: () => number): Quiz {
  const rule = RULES[Math.floor(r() * RULES.length)]
  const ex = rule.examples[Math.floor(r() * rule.examples.length)]
  const pair = rule.id === 'qamariyah' || rule.id === 'syamsiyah' ? ['qamariyah', 'syamsiyah'] : rule.id === 'tafkhim' || rule.id === 'tarqiq' ? ['tafkhim', 'tarqiq'] : null
  const opts = RULES.filter((x) => (pair ? pair.includes(x.id) : x.group === rule.group)).map((x) => x.name)
  for (let k = opts.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [opts[k], opts[j]] = [opts[j], opts[k]] }
  return { prompt: rule.id === 'mad-aridh' || rule.id === 'qalqalah-kubra' ? 'waqaf' : '', ar: ex, options: opts, answer: rule.name, explain: '', how: rule.how }
}
