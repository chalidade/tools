import { Printer } from 'lucide-react'
import { Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'

// Picture flashcards for early readers: letters A–Z each with a word and an
// emoji picture (Indonesian or English word list), or numbers 1–20 with
// that many dots/objects, upper or lower case, colour or outline for
// colouring in, 2, 4 or 6 cards per A4 to cut out.

const ID: [string, string][] = [['Apel', '🍎'], ['Bola', '⚽'], ['Cicak', '🦎'], ['Domba', '🐑'], ['Elang', '🦅'], ['Foto', '📷'], ['Gajah', '🐘'], ['Harimau', '🐯'], ['Ikan', '🐟'], ['Jeruk', '🍊'], ['Kucing', '🐱'], ['Lebah', '🐝'], ['Mobil', '🚗'], ['Nanas', '🍍'], ['Obor', '🔥'], ['Pisang', '🍌'], ['Quran', '📖'], ['Roti', '🍞'], ['Sapi', '🐄'], ['Topi', '🎩'], ['Ular', '🐍'], ['Vas', '🏺'], ['Wortel', '🥕'], ['Xilofon', '🎼'], ['Yoyo', '🪀'], ['Zebra', '🦓']]
const EN: [string, string][] = [['Apple', '🍎'], ['Ball', '⚽'], ['Cat', '🐱'], ['Dog', '🐶'], ['Egg', '🥚'], ['Fish', '🐟'], ['Grapes', '🍇'], ['Hat', '🎩'], ['Ice cream', '🍦'], ['Juice', '🧃'], ['Kite', '🪁'], ['Lion', '🦁'], ['Moon', '🌙'], ['Nest', '🪺'], ['Orange', '🍊'], ['Pig', '🐷'], ['Queen', '👸'], ['Rabbit', '🐰'], ['Sun', '☀️'], ['Tree', '🌳'], ['Umbrella', '☂️'], ['Van', '🚐'], ['Whale', '🐳'], ['Xylophone', '🎼'], ['Yak', '🐃'], ['Zebra', '🦓']]
const OBJ = ['🍎', '⭐', '🐟', '🌸', '🚗', '🎈', '🐤', '🍓', '⚽', '🦋']
const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899']
interface S { kind: 'abc' | '123'; words: 'id' | 'en'; caseMode: 'upper' | 'both' | 'lower'; style: 'color' | 'outline'; per: '2' | '4' | '6'; to: '10' | '20' }

export default function Kartu() {
  const t = useT()
  const lang = useLang()
  const [s, setS] = useSaved<S>('kartu-huruf-dan-angka', () => ({ kind: 'abc', words: lang === 'en' ? 'en' : 'id', caseMode: 'both', style: 'color', per: '4', to: '10' }))
  const list = s.words === 'en' ? EN : ID
  const letter = (i: number) => { const u = String.fromCharCode(65 + i); return s.caseMode === 'upper' ? u : s.caseMode === 'lower' ? u.toLowerCase() : `${u}${u.toLowerCase()}` }
  const cards = s.kind === 'abc'
    ? list.map(([w, e], i) => ({ big: letter(i), pic: e, word: w, color: COLORS[i % COLORS.length] }))
    : Array.from({ length: Number(s.to) }, (_, i) => ({ big: String(i + 1), pic: OBJ[i % OBJ.length].repeat(i + 1), word: '', color: COLORS[i % COLORS.length], n: i + 1 }))
  const glyph = (c: (typeof cards)[number]) => (s.style === 'outline' ? `color:#fff;-webkit-text-stroke:3px #000` : `color:${c.color}`)
  const print = () => {
    const per = Number(s.per)
    const cols = per === 2 ? 1 : 2
    const h = per === 2 ? '128mm' : per === 4 ? '128mm' : '84mm'
    const big = per === 6 ? 96 : 150
    printHtml(t('Kartu huruf dan angka', 'Letter and number cards'), `<style>.g{display:grid;grid-template-columns:repeat(${cols},1fr);gap:4mm}.c{border:2px dashed #999;height:${h};box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;break-inside:avoid;font-family:system-ui,sans-serif;padding:3mm}.b{font-weight:900;line-height:1;font-size:${big}px}.p{font-size:${per === 6 ? 34 : 52}px;line-height:1.1;text-align:center;max-width:95%;word-break:break-all}.w{font-size:${per === 6 ? 22 : 30}px;font-weight:700;color:#000;margin-top:2mm}</style><div class="g">${cards.map((c) => `<div class="c"><div class="b" style="${glyph(c)}">${escapeHtml(c.big)}</div><div class="p" style="${s.kind === '123' && Number(c.big) > 10 ? `font-size:${per === 6 ? 22 : 30}px` : ''}">${c.pic}</div>${c.word ? `<div class="w">${escapeHtml(c.word)}</div>` : ''}</div>`).join('')}</div>`)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Jenis kartu', 'Cards')} value={s.kind} options={[{ value: 'abc', label: t('Huruf A–Z', 'Letters A–Z') }, { value: '123', label: t('Angka', 'Numbers') }]} onChange={(v) => setS({ ...s, kind: v as S['kind'] })} />
        {s.kind === 'abc' ? <>
          <Segmented label={t('Kata', 'Words')} value={s.words} options={[{ value: 'id', label: 'Indonesia' }, { value: 'en', label: 'English' }]} onChange={(v) => setS({ ...s, words: v as S['words'] })} />
          <Segmented label={t('Huruf', 'Case')} value={s.caseMode} options={[{ value: 'upper', label: 'A' }, { value: 'both', label: 'Aa' }, { value: 'lower', label: 'a' }]} onChange={(v) => setS({ ...s, caseMode: v as S['caseMode'] })} />
        </> : <Segmented label={t('Sampai', 'Up to')} value={s.to} options={[{ value: '10', label: '10' }, { value: '20', label: '20' }]} onChange={(v) => setS({ ...s, to: v as S['to'] })} />}
        <Segmented label={t('Gaya', 'Style')} value={s.style} options={[{ value: 'color', label: t('berwarna', 'colour') }, { value: 'outline', label: t('garis untuk diwarnai', 'outline to colour') }]} onChange={(v) => setS({ ...s, style: v as S['style'] })} />
        <Segmented label={t('Kartu per A4', 'Cards per A4')} value={s.per} options={[{ value: '2', label: '2' }, { value: '4', label: '4' }, { value: '6', label: '6' }]} onChange={(v) => setS({ ...s, per: v as S['per'] })} />
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {cards.map((c) => (
          <div key={c.big} className="flex aspect-[3/4] flex-col items-center justify-center rounded-lg border bg-white p-1 text-center">
            <span className="text-3xl font-black leading-none" style={s.style === 'outline' ? { color: '#fff', WebkitTextStroke: '1.5px #000' } : { color: c.color }}>{c.big}</span>
            <span className={s.kind === '123' ? 'break-all text-[10px] leading-tight' : 'text-3xl'}>{c.pic}</span>
            {c.word && <span className="text-xs font-semibold text-black">{c.word}</span>}
          </div>
        ))}
      </div>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t(`Cetak ${cards.length} kartu`, `Print ${cards.length} cards`)}</button>
      <Note>{t('Gambar memakai emoji, jadi tampilannya mengikuti perangkat yang mencetak. Cetak di kertas tebal (art paper / karton), potong di garis putus-putus, dan laminating agar awet. Gaya garis cocok untuk kegiatan mewarnai.', 'Pictures are emoji, so they look like the printing device’s emoji. Print on card stock, cut along the dashed lines and laminate to last. The outline style suits colouring-in activities.')}</Note>
    </div>
  )
}
