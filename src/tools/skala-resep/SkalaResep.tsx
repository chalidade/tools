import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, fmt, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { parseIngredients, scaleIngredient } from '../buku-resep/recipe'

// Paste an ingredient list, change the portions (or set one ingredient's
// amount, e.g. "I only have 750 g of flour"), and every amount follows.

const SAMPLE = `500 g tepung terigu
250 ml susu cair
3 butir telur
100 g gula pasir
1½ sdt ragi instan
50 g mentega
½ sdt garam`

export default function SkalaResep() {
  const t = useT()
  const [text, setText] = useState(SAMPLE)
  const [mode, setMode] = useState<'portion' | 'ingredient'>('portion')
  const [from, setFrom] = useState('10')
  const [to, setTo] = useState('25')
  const [pick, setPick] = useState(0)
  const [have, setHave] = useState('750')
  const ings = parseIngredients(text)
  const scalable = ings.map((g, i) => ({ g, i })).filter((x) => x.g.qty !== null)
  const base = ings[pick]?.qty ?? null
  const factor = mode === 'portion' ? (num(from) ? num(to) / num(from) : 1) : base ? num(have) / base : 1
  const dec = t(',', '.')
  const out = ings.map((g) => scaleIngredient(g, factor, dec))

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-3">
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Bahan (satu baris satu bahan)', 'Ingredients (one per line)')}
          <textarea className={`${inputCls} min-h-64 font-mono text-sm`} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <Segmented label={t('Ubah berdasarkan', 'Scale by')} value={mode} onChange={setMode} options={[{ value: 'portion', label: t('Jumlah porsi', 'Portions') }, { value: 'ingredient', label: t('Bahan yang ada', 'An ingredient I have') }]} />
        {mode === 'portion' ? (
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('Resep untuk (porsi)', 'Recipe makes (portions)')} value={from} onChange={setFrom} />
            <Field label={t('Mau dibuat (porsi)', 'Make (portions)')} value={to} onChange={setTo} />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Bahan patokan', 'Key ingredient')}
              <select className={inputCls} value={pick} onChange={(e) => setPick(Number(e.target.value))}>{scalable.map(({ g, i }) => <option key={i} value={i}>{g.raw}</option>)}</select>
            </label>
            <Field label={t(`Yang tersedia (${ings[pick]?.unit || t('buah', 'pcs')})`, `I have (${ings[pick]?.unit || 'pcs'})`)} value={have} onChange={setHave} />
          </div>
        )}
      </div>
      <div className="space-y-3">
        <p className="text-sm">{t('Faktor', 'Factor')}: <b className="tabular-nums">× {fmt(factor, 3)}</b>{mode === 'ingredient' && num(from) ? t(` · sekitar ${fmt(num(from) * factor, 1)} porsi`, ` · about ${fmt(num(from) * factor, 1)} portions`) : ''}</p>
        <ul className="divide-y rounded-xl border">
          {out.map((line, i) => <li key={i} className={`p-2 text-sm ${ings[i].qty === null ? 'text-muted-foreground' : ''}`}>{line}</li>)}
        </ul>
        <CopyButton text={out.join('\n')} label={t('Salin daftar bahan', 'Copy ingredient list')} variant="outline" />
        <Note>{t('Angka di awal baris yang diubah; pecahan seperti ½ dan 1½ dikenali. Gram jadi kg dan ml jadi liter otomatis bila besar. Waktu panggang dan ukuran loyang tidak ikut berubah, sesuaikan sendiri.', 'The number at the start of each line is scaled; fractions like ½ and 1½ work. Grams become kg and ml become litres when large. Baking time and tin size don’t scale, adjust them yourself.')}</Note>
      </div>
    </div>
  )
}
