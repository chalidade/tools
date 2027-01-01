// A plain human figure (our own drawing) on a 200 × 440 grid, front and
// back, with named regions for the place a complaint is marked. On the
// front view the patient's right is the viewer's left.

type P = [string, string]
export const OUTLINE = [
  'M100 14a24 24 0 1 1 0 48a24 24 0 1 1 0-48Z', // head
  'M90 60h20v18h-20Z', // neck
  'M58 86Q58 78 70 78L130 78Q142 78 142 86L136 200L140 240L60 240L64 200Z', // torso
  'M58 84L44 90L30 170L24 240L36 244L44 172L60 112Z', 'M142 84L156 90L170 170L176 240L164 244L156 172L140 112Z', // arms
  'M30 252a9 11 0 1 0 0.1 0Z', 'M170 252a9 11 0 1 0 0.1 0Z', // hands
  'M62 238L98 238L96 330L92 410L74 410L70 330Z', 'M138 238L102 238L104 330L108 410L126 410L130 330Z', // legs
  'M68 420a14 7 0 1 0 28 0a14 7 0 1 0-28 0Z', 'M104 420a14 7 0 1 0 28 0a14 7 0 1 0-28 0Z', // feet
]

interface R { x: number; y: number; w: number; h: number; front: P; back: P; side?: 'l' | 'r' }
const R = (x: number, y: number, w: number, h: number, front: P, back: P, side?: 'l' | 'r'): R => ({ x, y, w, h, front, back, side })
// side 'l' = viewer's left half. Front: viewer-left = patient's right; back: viewer-left = patient's left.
export const REGIONS: R[] = [
  R(76, 14, 48, 48, ['Kepala', 'Head'], ['Kepala belakang', 'Back of head']),
  R(88, 60, 24, 18, ['Leher', 'Neck'], ['Tengkuk', 'Nape']),
  R(64, 84, 36, 56, ['Dada', 'Chest'], ['Punggung atas', 'Upper back'], 'l'), R(100, 84, 36, 56, ['Dada', 'Chest'], ['Punggung atas', 'Upper back'], 'r'),
  R(66, 140, 22, 35, ['Perut kanan atas', 'Right upper abdomen'], ['Punggung tengah', 'Mid back'], 'l'), R(88, 140, 24, 35, ['Ulu hati', 'Epigastrium'], ['Tulang belakang tengah', 'Mid spine']), R(112, 140, 22, 35, ['Perut kiri atas', 'Left upper abdomen'], ['Punggung tengah', 'Mid back'], 'r'),
  R(66, 175, 22, 30, ['Pinggang depan', 'Flank'], ['Pinggang (daerah ginjal)', 'Loin (kidney area)'], 'l'), R(88, 175, 24, 30, ['Sekitar pusar', 'Around the navel'], ['Punggung bawah', 'Lower back']), R(112, 175, 22, 30, ['Pinggang depan', 'Flank'], ['Pinggang (daerah ginjal)', 'Loin (kidney area)'], 'r'),
  R(62, 205, 26, 35, ['Perut kanan bawah', 'Right lower abdomen'], ['Bokong', 'Buttock'], 'l'), R(88, 205, 24, 35, ['Perut bawah tengah', 'Lower mid abdomen'], ['Tulang ekor', 'Tailbone']), R(112, 205, 26, 35, ['Perut kiri bawah', 'Left lower abdomen'], ['Bokong', 'Buttock'], 'r'),
  R(40, 76, 24, 24, ['Bahu', 'Shoulder'], ['Bahu', 'Shoulder'], 'l'), R(136, 76, 24, 24, ['Bahu', 'Shoulder'], ['Bahu', 'Shoulder'], 'r'),
  R(28, 100, 34, 70, ['Lengan atas', 'Upper arm'], ['Lengan atas', 'Upper arm'], 'l'), R(138, 100, 34, 70, ['Lengan atas', 'Upper arm'], ['Lengan atas', 'Upper arm'], 'r'),
  R(20, 170, 30, 74, ['Lengan bawah', 'Forearm'], ['Lengan bawah', 'Forearm'], 'l'), R(150, 170, 30, 74, ['Lengan bawah', 'Forearm'], ['Lengan bawah', 'Forearm'], 'r'),
  R(18, 242, 24, 24, ['Tangan', 'Hand'], ['Tangan', 'Hand'], 'l'), R(158, 242, 24, 24, ['Tangan', 'Hand'], ['Tangan', 'Hand'], 'r'),
  R(60, 240, 40, 80, ['Paha', 'Thigh'], ['Paha belakang', 'Back of thigh'], 'l'), R(100, 240, 40, 80, ['Paha', 'Thigh'], ['Paha belakang', 'Back of thigh'], 'r'),
  R(66, 320, 34, 26, ['Lutut', 'Knee'], ['Lipat lutut', 'Back of knee'], 'l'), R(100, 320, 34, 26, ['Lutut', 'Knee'], ['Lipat lutut', 'Back of knee'], 'r'),
  R(68, 346, 32, 64, ['Tungkai bawah', 'Shin'], ['Betis', 'Calf'], 'l'), R(100, 346, 32, 64, ['Tungkai bawah', 'Shin'], ['Betis', 'Calf'], 'r'),
  R(64, 410, 36, 22, ['Kaki', 'Foot'], ['Tumit', 'Heel'], 'l'), R(100, 410, 36, 22, ['Kaki', 'Foot'], ['Tumit', 'Heel'], 'r'),
]

/** Region name for a point, with the patient's side added for paired parts. */
export function regionAt(x: number, y: number, view: 'front' | 'back'): [string, string] {
  const r = REGIONS.find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h)
  if (!r) return ['Titik lain', 'Other spot']
  const [id, en] = view === 'front' ? r.front : r.back
  if (!r.side || /kanan|kiri|right|left/i.test(id + en)) return [id, en]
  const right = view === 'front' ? r.side === 'l' : r.side === 'r'
  return [`${id} ${right ? 'kanan' : 'kiri'}`, `${right ? 'Right' : 'Left'} ${en.charAt(0).toLowerCase()}${en.slice(1)}`]
}
export const LEVEL_COLORS = ['#22c55e', '#84cc16', '#facc15', '#f59e0b', '#f97316', '#ef4444', '#b91c1c']
