// Avatar parts, all drawn here as SVG strings on a 200×200 canvas (nothing
// copied from other avatar sets). Face centre is (100, 100).

export interface Choice {
  face: number
  skin: number
  hair: number
  hairColor: number
  eyes: number
  brows: number
  mouth: number
  glasses: number
  head: number // 0 none, 1 hijab, 2 peci, 3 topi
  headColor: number
  shirt: number
  shirtColor: number
  bg: number
}

export const SKINS = ['#fde0c8', '#f6c9a0', '#e0a878', '#c68a5c', '#9c6a43', '#6e4529']
export const HAIRS = ['#1b1512', '#4a2e1c', '#8a5a2b', '#c9a24b', '#9a9a9a', '#b5331f']
export const CLOTHES = ['#2d6a4f', '#1d4e89', '#b5179e', '#e07a1f', '#c1121f', '#3a3a3a', '#f4f1de', '#14a3a3']
export const BGS = ['#dff3e4', '#d9e7ff', '#ffe5d4', '#f3dcff', '#fff3b8', '#d8d8d8', '#1f2a37']

export const COUNTS = { face: 4, hair: 6, eyes: 4, brows: 3, mouth: 4, glasses: 3, head: 4, shirt: 4 }
export const LABELS: Record<keyof typeof COUNTS, [string[], string[]]> = {
  face: [['Oval', 'Bulat', 'Kotak', 'Hati'], ['Oval', 'Round', 'Square', 'Heart']],
  hair: [['Gundul', 'Pendek', 'Panjang', 'Keriting', 'Jabrik', 'Kuncir'], ['Bald', 'Short', 'Long', 'Curly', 'Spiky', 'Ponytail']],
  eyes: [['Bulat', 'Senang', 'Mengantuk', 'Lebar'], ['Round', 'Happy', 'Sleepy', 'Wide']],
  brows: [['Lurus', 'Naik', 'Tebal'], ['Straight', 'Raised', 'Thick']],
  mouth: [['Senyum', 'Tertawa', 'Datar', 'Kecil'], ['Smile', 'Laugh', 'Flat', 'Small']],
  glasses: [['Tanpa', 'Bulat', 'Kotak'], ['None', 'Round', 'Square']],
  head: [['Tanpa', 'Hijab', 'Peci', 'Topi'], ['None', 'Hijab', 'Peci', 'Cap']],
  shirt: [['Kaos', 'Kemeja', 'Hoodie', 'Batik'], ['T-shirt', 'Shirt', 'Hoodie', 'Batik']],
}

const facePath = (f: number) =>
  [
    '<ellipse cx="100" cy="100" rx="50" ry="60"/>',
    '<circle cx="100" cy="102" r="56"/>',
    '<rect x="48" y="44" width="104" height="116" rx="30"/>',
    '<path d="M50 80 Q50 44 100 44 Q150 44 150 80 Q150 120 100 162 Q50 120 50 80Z"/>',
  ][f]

const hairBack = (h: number, c: string) =>
  [
    '',
    '',
    `<path d="M46 90 Q40 30 100 30 Q160 30 154 90 L160 170 Q130 160 130 130 L70 130 Q70 160 40 170Z" fill="${c}"/>`,
    `<g fill="${c}"><circle cx="58" cy="60" r="22"/><circle cx="142" cy="60" r="22"/><circle cx="100" cy="38" r="26"/><circle cx="72" cy="42" r="20"/><circle cx="128" cy="42" r="20"/></g>`,
    '',
    `<circle cx="148" cy="46" r="14" fill="${c}"/>`,
  ][h]

const hairFront = (h: number, c: string) =>
  [
    '',
    `<path d="M50 84 Q44 36 100 36 Q156 36 150 84 Q140 58 100 58 Q60 58 50 84Z" fill="${c}"/>`,
    `<path d="M50 90 Q44 34 100 34 Q156 34 150 90 Q135 56 100 62 Q70 56 50 90Z" fill="${c}"/>`,
    `<path d="M52 80 Q60 52 100 54 Q140 52 148 80 Q130 64 100 66 Q70 64 52 80Z" fill="${c}"/>`,
    `<path d="M50 84 L58 38 L74 58 L88 30 L102 56 L120 30 L128 58 L146 38 L150 84 Q130 62 100 62 Q70 62 50 84Z" fill="${c}"/>`,
    `<path d="M50 84 Q44 36 100 36 Q156 36 150 84 Q140 58 100 58 Q60 58 50 84Z" fill="${c}"/>`,
  ][h]

const eyes = (e: number) => {
  const l = 80
  const r = 120
  return [
    `<circle cx="${l}" cy="100" r="5" fill="#222"/><circle cx="${r}" cy="100" r="5" fill="#222"/>`,
    `<path d="M72 102 Q80 92 88 102 M112 102 Q120 92 128 102" stroke="#222" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    `<path d="M72 100 H88 M112 100 H128" stroke="#222" stroke-width="3.5" stroke-linecap="round"/><path d="M74 100 Q80 106 86 100 M114 100 Q120 106 126 100" stroke="#222" stroke-width="2" fill="none"/>`,
    `<g><ellipse cx="${l}" cy="100" rx="8" ry="9" fill="#fff" stroke="#222" stroke-width="2"/><circle cx="${l}" cy="101" r="4" fill="#222"/><ellipse cx="${r}" cy="100" rx="8" ry="9" fill="#fff" stroke="#222" stroke-width="2"/><circle cx="${r}" cy="101" r="4" fill="#222"/></g>`,
  ][e]
}

const brows = (b: number, c: string) =>
  [
    `<path d="M70 85 H90 M110 85 H130" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`,
    `<path d="M70 88 Q80 78 90 84 M110 84 Q120 78 130 88" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    `<path d="M68 86 L92 82 M108 82 L132 86" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`,
  ][b]

const mouth = (m: number) =>
  [
    '<path d="M82 128 Q100 144 118 128" stroke="#7a2b2b" stroke-width="4" fill="none" stroke-linecap="round"/>',
    '<path d="M80 124 Q100 156 120 124Z" fill="#7a2b2b"/><path d="M86 126 H114 Q112 134 100 134 Q88 134 86 126Z" fill="#fff"/>',
    '<path d="M86 132 H114" stroke="#7a2b2b" stroke-width="4" stroke-linecap="round"/>',
    '<ellipse cx="100" cy="132" rx="7" ry="5" fill="#7a2b2b"/>',
  ][m]

const glasses = (g: number) =>
  [
    '',
    '<g fill="rgba(255,255,255,.25)" stroke="#222" stroke-width="3"><circle cx="80" cy="100" r="15"/><circle cx="120" cy="100" r="15"/></g><path d="M95 100 H105 M65 98 L50 94 M135 98 L150 94" stroke="#222" stroke-width="3"/>',
    '<g fill="rgba(255,255,255,.25)" stroke="#222" stroke-width="3"><rect x="64" y="86" width="32" height="26" rx="5"/><rect x="104" y="86" width="32" height="26" rx="5"/></g><path d="M96 98 H104 M64 95 L50 92 M136 95 L150 92" stroke="#222" stroke-width="3"/>',
  ][g]

const headBack = (h: number, c: string) => (h === 1 ? `<path d="M100 22 Q40 22 38 100 Q38 150 30 200 H170 Q162 150 162 100 Q160 22 100 22Z" fill="${c}"/>` : '')
const headFront = (h: number, c: string) =>
  [
    '',
    `<path d="M48 96 Q44 34 100 32 Q156 34 152 96 Q142 56 100 56 Q58 56 48 96Z" fill="${c}"/>`,
    `<path d="M52 66 Q54 30 100 28 Q146 30 148 66 Q100 52 52 66Z" fill="${c}"/><rect x="50" y="62" width="100" height="6" rx="3" fill="${c}"/>`,
    `<path d="M50 72 Q52 28 100 28 Q148 28 150 72Z" fill="${c}"/><path d="M146 70 Q176 70 178 80 Q150 82 140 78Z" fill="${c}"/>`,
  ][h]

const shirt = (s: number, c: string) =>
  [
    `<path d="M20 200 Q24 164 70 158 Q100 176 130 158 Q176 164 180 200Z" fill="${c}"/>`,
    `<path d="M20 200 Q24 164 70 158 L100 190 L130 158 Q176 164 180 200Z" fill="${c}"/><path d="M70 158 L100 190 L84 160Z M130 158 L100 190 L116 160Z" fill="#fff" opacity=".85"/>`,
    `<path d="M16 200 Q20 160 66 154 Q100 170 134 154 Q180 160 184 200Z" fill="${c}"/><path d="M82 168 Q100 186 118 168" stroke="rgba(0,0,0,.25)" stroke-width="4" fill="none"/><path d="M92 176 V196 M108 176 V196" stroke="#fff" stroke-width="2.5"/>`,
    `<path d="M20 200 Q24 164 70 158 Q100 176 130 158 Q176 164 180 200Z" fill="${c}"/><g fill="rgba(255,255,255,.55)"><circle cx="50" cy="184" r="3"/><circle cx="80" cy="192" r="3"/><circle cx="110" cy="186" r="3"/><circle cx="140" cy="192" r="3"/><circle cx="162" cy="182" r="3"/><circle cx="95" cy="172" r="2.5"/><circle cx="125" cy="174" r="2.5"/></g>`,
  ][s]

export function avatarSvg(c: Choice, round = false): string {
  const skin = SKINS[c.skin]
  const hair = HAIRS[c.hairColor]
  const headCol = CLOTHES[c.headColor]
  const bg = BGS[c.bg]
  const browCol = c.head === 1 || c.hair === 0 ? '#2b1d14' : hair
  const hasHair = c.head !== 1 && c.head !== 2
  const clip = round ? '<clipPath id="r"><circle cx="100" cy="100" r="100"/></clipPath>' : ''
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400">`,
    `<defs>${clip}</defs>`,
    `<g${round ? ' clip-path="url(#r)"' : ''}>`,
    `<rect width="200" height="200" fill="${bg}"/>`,
    headBack(c.head, headCol),
    hasHair ? hairBack(c.hair, hair) : '',
    `<rect x="86" y="140" width="28" height="34" fill="${skin}"/>`,
    shirt(c.shirt, CLOTHES[c.shirtColor]),
    `<g fill="${skin}">${facePath(c.face)}<ellipse cx="48" cy="104" rx="7" ry="11"/><ellipse cx="152" cy="104" rx="7" ry="11"/></g>`,
    hasHair ? hairFront(c.hair, hair) : '',
    eyes(c.eyes),
    brows(c.brows, browCol),
    `<circle cx="70" cy="118" r="7" fill="#e86a6a" opacity=".18"/><circle cx="130" cy="118" r="7" fill="#e86a6a" opacity=".18"/>`,
    mouth(c.mouth),
    glasses(c.glasses),
    headFront(c.head, headCol),
    `</g></svg>`,
  ].join('')
}

export function randomChoice(r: (n: number) => number): Choice {
  return {
    face: r(COUNTS.face), skin: r(SKINS.length), hair: r(COUNTS.hair), hairColor: r(HAIRS.length),
    eyes: r(COUNTS.eyes), brows: r(COUNTS.brows), mouth: r(COUNTS.mouth),
    glasses: r(3) === 0 ? 1 + r(2) : 0,
    head: r(4) === 0 ? 1 + r(3) : 0, headColor: r(CLOTHES.length),
    shirt: r(COUNTS.shirt), shirtColor: r(CLOTHES.length), bg: r(BGS.length),
  }
}
