import { Check, Printer, Shuffle, X } from 'lucide-react'
import { useState } from 'react'
import { Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useT } from '@/lib/i18n'
import { randomInt } from '@/tools/undian/draw'
import { AR_FONT, HURUF, MARKS, forms, withHarakat, type Harakat } from './hijaiyah'

// Hijaiyah letter cards for TPQ: the 30 letters bare or with a harakat
// (fathah … sukun), their joined forms, a "which letter is this?" quiz,
// and printable cards (12 per A4, big letter, name and reading below).

type View = 'kartu' | 'bentuk' | 'kuis'
function makeQ(score: number, n: number) {
  const i = randomInt(HURUF.length)
  const set = new Set([i]); while (set.size < 4) set.add(randomInt(HURUF.length))
  const opts = [...set]
  for (let k = opts.length - 1; k > 0; k--) { const j = randomInt(k + 1); [opts[k], opts[j]] = [opts[j], opts[k]] }
  return { i, opts, picked: -1, score, n }
}
const HARAKAT: Harakat[] = ['none', 'fathah', 'kasrah', 'dhammah', 'fathatain', 'kasratain', 'dhammatain', 'sukun']

export default function Hijaiyah() {
  const t = useT()
  const [view, setView] = useState<View>('kartu')
  const [hk, setHk] = useState<Harakat>('none')
  const [q, setQ] = useState(() => makeQ(0, 0))
  const label = (k: Harakat) => (k === 'none' ? t('Huruf saja', 'Letter only') : t(...MARKS[k].name))
  const cards = HURUF.map((h) => ({ h, ...withHarakat(h, hk) }))
  const newQ = () => setQ(makeQ(q.score, q.n))
  const print = () => printHtml(t('Kartu hijaiyah', 'Hijaiyah cards'), `<style>.g{display:grid;grid-template-columns:repeat(3,1fr);gap:0}.c{border:1px dashed #aaa;height:66mm;display:flex;flex-direction:column;align-items:center;justify-content:center;break-inside:avoid}.a{font-family:${AR_FONT.replace(/"/g, "'")};font-size:110px;line-height:1.2;direction:rtl}.n{font-size:16px;font-weight:700;margin-top:4px}.r{font-size:13px;color:#555}</style><div class="g">${cards.map((c) => `<div class="c"><div class="a">${escapeHtml(c.text)}</div><div class="n">${escapeHtml(c.h.name)}</div>${hk !== 'none' ? `<div class="r">${escapeHtml(c.read)}</div>` : ''}</div>`).join('')}</div>`)

  return (
    <div className="space-y-5">
      <Segmented label={t('Tampilan', 'View')} value={view} options={[{ value: 'kartu', label: t('Kartu', 'Cards') }, { value: 'bentuk', label: t('Bentuk sambung', 'Joined forms') }, { value: 'kuis', label: t('Kuis', 'Quiz') }]} onChange={(v) => setView(v as View)} />
      {view === 'kartu' && <>
        <div className="flex flex-wrap gap-2">{HARAKAT.map((k) => <button key={k} type="button" aria-pressed={hk === k} onClick={() => setHk(k)} className={`rounded-full border px-3 py-1 text-sm ${hk === k ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{label(k)}{k !== 'none' && <span className="ml-1" style={{ fontFamily: AR_FONT }}>{'ب' + MARKS[k].mark}</span>}</button>)}</div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6" dir="rtl">{cards.map((c) => (
          <div key={c.h.ch} className="flex flex-col items-center rounded-xl border p-2" dir="ltr">
            <span className="text-5xl leading-[1.6]" style={{ fontFamily: AR_FONT }} dir="rtl">{c.text}</span>
            <span className="text-sm font-semibold">{c.h.name}</span>
            {hk !== 'none' && <span className="text-xs text-muted-foreground">{c.read.replace('(mati)', t('(mati)', '(silent vowel)'))}</span>}
          </div>))}</div>
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak 30 kartu (12 per A4)', 'Print 30 cards (12 per A4)')}</button>
      </>}
      {view === 'bentuk' && <div className="overflow-x-auto"><table className="w-full text-center">
        <thead><tr className="border-b text-xs text-muted-foreground"><th className="p-1 text-left">{t('Huruf', 'Letter')}</th><th className="p-1">{t('Sendiri', 'Isolated')}</th><th className="p-1">{t('Awal', 'Initial')}</th><th className="p-1">{t('Tengah', 'Medial')}</th><th className="p-1">{t('Akhir', 'Final')}</th></tr></thead>
        <tbody>{HURUF.filter((h) => h.ch !== 'لا').map((h) => { const f = forms(h); const cells = h.joins ? f : [f[0], '–', '–', f[1] ?? '–']; return <tr key={h.ch} className="border-b"><td className="p-1 text-left text-sm font-medium">{h.name}</td>{cells.map((x, k) => <td key={k} className="p-1 text-3xl leading-[1.7]" style={{ fontFamily: AR_FONT }} dir="rtl">{x}</td>)}</tr> })}</tbody>
      </table><p className="mt-2 text-xs text-muted-foreground">{t('Huruf ا د ذ ر ز و tidak bisa disambung ke huruf sesudahnya, jadi hanya punya bentuk sendiri dan akhir.', 'ا د ذ ر ز و never join to the next letter, so they have only isolated and final shapes.')}</p></div>}
      {view === 'kuis' && <div className="space-y-4">
        <div className="text-sm text-muted-foreground">{t(`Skor ${q.score}/${q.n}`, `Score ${q.score}/${q.n}`)}</div>
        <div className="flex h-48 items-center justify-center rounded-2xl border-2 text-8xl" style={{ fontFamily: AR_FONT }} dir="rtl">{HURUF[q.i].ch}</div>
        <div className="grid grid-cols-2 gap-2">{q.opts.map((o) => { const right = o === q.i, chosen = q.picked === o; return <button key={o} type="button" disabled={q.picked >= 0} onClick={() => setQ({ ...q, picked: o, score: q.score + (right ? 1 : 0), n: q.n + 1 })} className={`flex h-14 items-center justify-center gap-2 rounded-xl border text-lg font-medium ${q.picked >= 0 && right ? 'border-emerald-500 bg-emerald-500/15' : chosen ? 'border-red-500 bg-red-500/15' : ''}`}>{q.picked >= 0 && right && <Check className="size-5 text-emerald-500" />}{chosen && !right && <X className="size-5 text-red-500" />}{HURUF[o].name}</button> })}</div>
        {q.picked >= 0 && <button type="button" onClick={() => newQ()} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Shuffle className="size-4" />{t('Soal berikutnya', 'Next')}</button>}
      </div>}
      <Note>{t('Huruf Arab memakai fon di perangkatmu; bila bentuknya tampak kurang rapi, pasang fon Arab seperti Amiri atau Noto Naskh Arabic. Cara baca Latin mengikuti kebiasaan TPQ/Iqro’ (mis. ث = tsa, ص = sho); pelafalan yang benar tetap perlu dicontohkan ustadz.', 'Arabic text uses your device’s fonts; if the shapes look rough, install an Arabic font such as Amiri or Noto Naskh Arabic. Latin readings follow Indonesian TPQ habits (e.g. ث = tsa, ص = sho); correct pronunciation still needs a teacher.')}</Note>
    </div>
  )
}
