// Line drawings made for this tool, in a 200×200 box. Every shape is closed
// so a tap fills one area. Paths are SVG path data.

export interface Picture {
  id: string
  name: [string, string]
  /** Closed outline paths. */
  paths?: string[]
  /** Or one big character. */
  text?: string
}

const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`
const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`

export const PICTURES: Picture[] = [
  {
    id: 'ikan',
    name: ['Ikan', 'Fish'],
    paths: ['M30 100Q80 40 140 90Q150 100 140 110Q80 160 30 100z', 'M140 100L185 65L175 100L185 135z', circle(60, 92, 6), 'M95 70Q110 100 95 130', 'M100 140Q115 160 125 140'],
  },
  {
    id: 'rumah',
    name: ['Rumah', 'House'],
    paths: [rect(40, 95, 120, 80), 'M25 100L100 35L175 100z', rect(88, 125, 28, 50), rect(52, 112, 24, 24), rect(128, 112, 24, 24), rect(135, 50, 14, 30)],
  },
  {
    id: 'bunga',
    name: ['Bunga', 'Flower'],
    paths: [circle(100, 70, 18), circle(100, 36, 20), circle(133, 70, 20), circle(100, 104, 20), circle(67, 70, 20), 'M96 125h8v60h-8z', 'M100 160Q130 130 150 150Q130 175 100 160z', 'M100 150Q70 120 50 140Q70 165 100 150z'],
  },
  {
    id: 'mobil',
    name: ['Mobil', 'Car'],
    paths: ['M15 135V105Q15 95 30 92L55 90L75 60H135L160 90L180 95Q190 98 190 108V135z', 'M70 90L83 68H100V90z', 'M108 90V68H130L148 90z', circle(55, 138, 20), circle(150, 138, 20), circle(55, 138, 8), circle(150, 138, 8)],
  },
  {
    id: 'apel',
    name: ['Apel', 'Apple'],
    paths: ['M100 62Q60 38 38 80Q22 125 60 165Q80 185 100 172Q120 185 140 165Q178 125 162 80Q140 38 100 62z', 'M98 62Q100 40 112 28L120 34Q108 44 106 62z', 'M112 38Q140 18 162 36Q140 56 112 38z'],
  },
  {
    id: 'kucing',
    name: ['Kucing', 'Cat'],
    paths: ['M45 90L40 40L80 62Q100 58 120 62L160 40L155 90Q175 120 150 150Q100 185 50 150Q25 120 45 90z', circle(78, 100, 9), circle(122, 100, 9), 'M92 120L108 120L100 130z', 'M100 130Q90 145 78 140', 'M100 130Q110 145 122 140'],
  },
  {
    id: 'pesawat',
    name: ['Pesawat', 'Plane'],
    paths: ['M20 100Q30 85 60 88H150Q185 90 188 100Q185 110 150 112H60Q30 115 20 100z', 'M85 90L60 45H85L120 90z', 'M85 110L60 155H85L120 110z', 'M20 100L8 70L35 90z', circle(110, 100, 6), circle(135, 100, 6), circle(160, 100, 6)],
  },
  {
    id: 'matahari',
    name: ['Matahari & awan', 'Sun & cloud'],
    paths: [circle(70, 70, 30), 'M70 28V10L78 28z', 'M70 112V130L62 112z', 'M28 70H10L28 62z', 'M112 70H130L112 78z', 'M95 135Q80 135 80 150Q80 165 100 165H160Q185 165 185 148Q185 130 163 130Q155 112 130 115Q108 115 105 135z'],
  },
  {
    id: 'batik',
    name: ['Motif batik', 'Batik motif'],
    paths: [
      circle(60, 60, 28), circle(140, 60, 28), circle(60, 140, 28), circle(140, 140, 28),
      circle(100, 100, 24), circle(100, 100, 10),
      'M100 12L112 40L100 52L88 40z', 'M100 188L112 160L100 148L88 160z', 'M12 100L40 88L52 100L40 112z', 'M188 100L160 88L148 100L160 112z',
    ],
  },
  { id: 'huruf-a', name: ['Huruf A', 'Letter A'], text: 'A' },
  { id: 'huruf-b', name: ['Huruf B', 'Letter B'], text: 'B' },
  { id: 'angka-1', name: ['Angka 1', 'Number 1'], text: '1' },
  { id: 'angka-2', name: ['Angka 2', 'Number 2'], text: '2' },
  { id: 'angka-3', name: ['Angka 3', 'Number 3'], text: '3' },
]

/** Crayon colours: large and few. */
export const PALETTE = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#00acc1', '#1e88e5', '#8e24aa', '#f06292', '#8d6e63', '#212121', '#bdbdbd', '#ffffff']
