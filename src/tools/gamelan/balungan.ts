// Gamelan cipher notation (kepatihan) as it is usually written for balungan:
// one character per beat, gatra of four, "." for a held/empty beat,
// "(6)" for a note marked with the gong, ' / , after a digit for the high or
// low octave (written as dots above/below on paper).

export interface Beat {
  degree: number // 0 = empty beat
  octave: number
  gong: boolean
}

export function parseBalungan(text: string): Beat[] {
  const beats: Beat[] = []
  let gong = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === '(') gong = true
    else if (c === ')') gong = false
    else if (c === '.' || c === '0') beats.push({ degree: 0, octave: 0, gong })
    else if (c >= '1' && c <= '7') {
      let octave = 0
      while (text[i + 1] === "'" || text[i + 1] === ',' || text[i + 1] === '̇' || text[i + 1] === '̣') {
        octave += text[i + 1] === "'" || text[i + 1] === '̇' ? 1 : -1
        i++
      }
      beats.push({ degree: Number(c), octave, gong })
    }
  }
  return beats
}

/** Practice patterns written for this tool (not traditional gendhing). */
export const EXERCISES: { id: string; laras: 'slendro' | 'pelog'; title: readonly [string, string]; text: string }[] = [
  { id: 'up-slendro', laras: 'slendro', title: ['Tangga nada slendro naik-turun', 'Slendro scale up and down'], text: "1235 61'2'1' 6532 1..(.)" },
  { id: 'up-pelog', laras: 'pelog', title: ['Tangga nada pelog naik-turun', 'Pelog scale up and down'], text: "1234 5671' 7654 321(.)" },
  { id: 'gatra', laras: 'slendro', title: ['Latihan gatra (slendro)', 'Gatra drill (slendro)'], text: '.2.1 .2.6 .2.1 .2.(6) .3.5 .3.2 .3.5 .3.(2)' },
  { id: 'pelog-drill', laras: 'pelog', title: ['Latihan gatra (pelog)', 'Gatra drill (pelog)'], text: '3532 6532 3532 653(2) 5654 2123 5654 212(1)' },
]
