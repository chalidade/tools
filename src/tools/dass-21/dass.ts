// DASS-21 (Lovibond & Lovibond, 1995). Free to use for non-commercial and
// clinical purposes; source: Psychology Foundation of Australia, https://www2.psy.unsw.edu.au/dass/
// The Indonesian wording is our own translation; the validated Indonesian
// version is Damanik (2006), Universitas Indonesia.
export type Scale = 'depression' | 'anxiety' | 'stress'
export const SCALES: Scale[] = ['depression', 'anxiety', 'stress']

type Pair = [string, string]
export const ITEMS: { scale: Scale; text: Pair }[] = [
  { scale: 'stress', text: ['Saya merasa sulit untuk menenangkan diri', 'I found it hard to wind down'] },
  { scale: 'anxiety', text: ['Saya menyadari mulut saya terasa kering', 'I was aware of dryness of my mouth'] },
  { scale: 'depression', text: ['Saya sama sekali tidak bisa merasakan perasaan positif', 'I couldn’t seem to experience any positive feeling at all'] },
  { scale: 'anxiety', text: ['Saya mengalami kesulitan bernapas (misalnya napas cepat atau sesak tanpa habis berolahraga)', 'I experienced breathing difficulty (e.g. excessively rapid breathing, breathlessness without exertion)'] },
  { scale: 'depression', text: ['Saya merasa sulit menemukan dorongan untuk memulai suatu kegiatan', 'I found it difficult to work up the initiative to do things'] },
  { scale: 'stress', text: ['Saya cenderung bereaksi berlebihan terhadap suatu keadaan', 'I tended to over-react to situations'] },
  { scale: 'anxiety', text: ['Saya mengalami gemetar (misalnya pada tangan)', 'I experienced trembling (e.g. in the hands)'] },
  { scale: 'stress', text: ['Saya merasa menghabiskan banyak energi karena cemas', 'I felt that I was using a lot of nervous energy'] },
  { scale: 'anxiety', text: ['Saya khawatir pada situasi yang bisa membuat saya panik dan mempermalukan diri', 'I was worried about situations in which I might panic and make a fool of myself'] },
  { scale: 'depression', text: ['Saya merasa tidak ada hal yang bisa dinantikan', 'I felt that I had nothing to look forward to'] },
  { scale: 'stress', text: ['Saya merasa gelisah', 'I found myself getting agitated'] },
  { scale: 'stress', text: ['Saya merasa sulit untuk bersantai', 'I found it difficult to relax'] },
  { scale: 'depression', text: ['Saya merasa sedih dan murung', 'I felt down-hearted and blue'] },
  { scale: 'stress', text: ['Saya tidak sabar terhadap hal apa pun yang menghalangi saya menyelesaikan pekerjaan', 'I was intolerant of anything that kept me from getting on with what I was doing'] },
  { scale: 'anxiety', text: ['Saya merasa hampir panik', 'I felt I was close to panic'] },
  { scale: 'depression', text: ['Saya tidak bisa antusias terhadap hal apa pun', 'I was unable to become enthusiastic about anything'] },
  { scale: 'depression', text: ['Saya merasa tidak berharga sebagai manusia', 'I felt I wasn’t worth much as a person'] },
  { scale: 'stress', text: ['Saya merasa mudah tersinggung', 'I felt that I was rather touchy'] },
  { scale: 'anxiety', text: ['Saya merasakan detak jantung saya padahal tidak sedang beraktivitas fisik', 'I was aware of the action of my heart in the absence of physical exertion'] },
  { scale: 'anxiety', text: ['Saya merasa takut tanpa alasan yang jelas', 'I felt scared without any good reason'] },
  { scale: 'depression', text: ['Saya merasa hidup tidak ada artinya', 'I felt that life was meaningless'] },
]
export const LIFE_ITEM = 20 // index of "life was meaningless"
export const CHOICES: Pair[] = [
  ['Tidak pernah', 'Did not apply to me'],
  ['Kadang-kadang', 'Some of the time'],
  ['Sering', 'A good part of the time'],
  ['Hampir selalu', 'Most of the time'],
]

export type Severity = 0 | 1 | 2 | 3 | 4 // normal … extremely severe
// Lower bound of mild, moderate, severe, extremely severe (doubled DASS-21 scores).
const CUT: Record<Scale, [number, number, number, number]> = {
  depression: [10, 14, 21, 28],
  anxiety: [8, 10, 15, 20],
  stress: [15, 19, 26, 34],
}

export function scaleScore(scale: Scale, answers: (number | null)[]): number {
  let sum = 0
  ITEMS.forEach((it, i) => {
    if (it.scale === scale) sum += answers[i] ?? 0
  })
  return sum * 2
}
export function severity(scale: Scale, score: number): Severity {
  const c = CUT[scale]
  let s = 0
  for (const lo of c) if (score >= lo) s++
  return s as Severity
}
