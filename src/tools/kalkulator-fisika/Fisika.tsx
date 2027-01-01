import { useState } from 'react'
import { Note, inputCls } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'
import { FORMULAS, TOPICS, solveFor, substitute } from './formulas'

// Physics homework calculator: pick a topic and a formula, choose which
// quantity is asked, fill in the rest → the answer written the way a
// teacher expects (Diketahui, Ditanya, Rumus, Substitusi, Jawab). Also a
// series/parallel resistor helper under Electricity.

const fmtN = (x: number) => { if (!Number.isFinite(x)) return '–'; const a = Math.abs(x); if (a !== 0 && (a >= 1e7 || a < 1e-4)) return x.toExponential(3).replace('.', ','); return Number(x.toPrecision(6)).toString().replace('.', ',') }
const val = (s: string) => Number(s.replace(',', '.'))

export default function Fisika() {
  const t = useT()
  const [topic, setTopic] = useState('glb')
  const [fid, setFid] = useState('glbb-s')
  const [unknown, setUnknown] = useState('s')
  const [vals, setVals] = useState<Record<string, string>>({ v0: '5', a: '2', t: '4' })
  const [rs, setRs] = useState('4, 6, 12')
  const list = FORMULAS.filter((f) => f.topic === topic)
  const fm = FORMULAS.find((f) => f.id === fid) ?? list[0]
  const pick = (id: string) => { const f = FORMULAS.find((x) => x.id === id)!; setFid(id); setUnknown(f.vars[0].k); setVals(Object.fromEntries(f.vars.filter((v) => v.def).map((v) => [v.k, v.def!]))) }
  const known = fm.vars.filter((v) => v.k !== unknown)
  const missing = known.filter((v) => !Number.isFinite(val(vals[v.k] ?? '')) || (vals[v.k] ?? '').trim() === '')
  const roots = missing.length ? [] : solveFor(fm, unknown, Object.fromEntries(known.map((v) => [v.k, val(vals[v.k])])))
  const uv = fm.vars.find((v) => v.k === unknown)!
  const sub = substitute(fm.text, Object.fromEntries(known.map((v) => [v.k, (vals[v.k] ?? '').replace('.', ',')])))
  const R = rs.split(/[,;\s]+/).map(val).filter((x) => x > 0)
  const seri = R.reduce((a, b) => a + b, 0), par = R.length ? 1 / R.reduce((a, b) => a + 1 / b, 0) : NaN

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">{TOPICS.map(([k, i, e]) => <button key={k} type="button" onClick={() => { setTopic(k); pick(FORMULAS.find((f) => f.topic === k)!.id) }} aria-pressed={topic === k} className={`rounded-full border px-3 py-1 text-sm ${topic === k ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{t(i, e)}</button>)}</div>
      <div className="flex flex-wrap gap-2">{list.map((f) => <button key={f.id} type="button" onClick={() => pick(f.id)} aria-pressed={f.id === fm.id} className={`rounded-lg border px-3 py-2 text-left text-sm ${f.id === fm.id ? 'border-brand-2' : ''}`}><div className="font-medium">{t(...f.name)}</div><div className="font-mono text-xs text-muted-foreground">{f.text}</div></button>)}</div>
      <div className="space-y-2 rounded-xl border p-3">
        <div className="text-sm font-medium">{t('Yang ditanya: pilih lalu isi besaran lain', 'What is asked: pick it, then fill in the others')}</div>
        {fm.vars.map((v) => (
          <div key={v.k} className="flex flex-wrap items-center gap-2 text-sm">
            <label className="flex w-64 items-center gap-2"><input type="radio" name="unknown" checked={unknown === v.k} onChange={() => setUnknown(v.k)} /><span className="w-10 font-mono font-semibold">{v.k}</span><span className="text-muted-foreground">{t(...v.name)}</span></label>
            {unknown === v.k ? <span className="font-mono text-brand-2">= ?</span> : <input className={`${inputCls} w-32 max-w-32 font-mono`} inputMode="decimal" value={vals[v.k] ?? ''} onChange={(e) => setVals({ ...vals, [v.k]: e.target.value })} aria-label={v.k} />}
            <span className="text-muted-foreground">{v.unit}</span>
          </div>))}
      </div>
      <div className="space-y-1 rounded-xl border bg-muted/30 p-4 text-sm leading-relaxed">
        <div><b>{t('Diketahui', 'Given')}:</b> {known.map((v) => `${v.k} = ${(vals[v.k] || '?').replace('.', ',')} ${v.unit}`).join('; ')}</div>
        <div><b>{t('Ditanya', 'Asked')}:</b> {uv.k} ({t(...uv.name)})</div>
        <div><b>{t('Rumus', 'Formula')}:</b> <span className="font-mono">{fm.text}</span></div>
        <div><b>{t('Substitusi', 'Substitute')}:</b> <span className="font-mono">{sub}</span></div>
        <div className="pt-1 text-lg"><b>{t('Jawab', 'Answer')}:</b> {missing.length ? <span className="text-sm text-muted-foreground">{t(`isi ${missing.map((m) => m.k).join(', ')}`, `fill in ${missing.map((m) => m.k).join(', ')}`)}</span> : roots.length ? <span className="font-mono">{uv.k} = <b>{fmtN(roots[0])}</b> {uv.unit}{roots.length > 1 && <span className="text-sm text-muted-foreground"> ({t('akar lain', 'other root')}: {roots.slice(1, 3).map(fmtN).join('; ')})</span>}</span> : <span className="text-sm text-red-500">{t('Tidak ada nilai yang memenuhi; cek angka dan tandanya.', 'No value satisfies it; check the numbers and signs.')}</span>}</div>
      </div>
      {topic === 'listrik' && <div className="space-y-2 rounded-xl border p-3 text-sm">
        <div className="font-medium">{t('Hambatan seri & paralel', 'Resistors in series & parallel')}</div>
        <input className={`${inputCls} font-mono`} value={rs} onChange={(e) => setRs(e.target.value)} aria-label={t('Hambatan (Ω)', 'Resistances (Ω)')} placeholder="4, 6, 12" />
        {R.length > 0 && <div className="font-mono">Rs = {R.map(fmtN).join(' + ')} = <b>{fmtN(seri)} Ω</b><br />1/Rp = {R.map((x) => `1/${fmtN(x)}`).join(' + ')} → Rp = <b>{fmtN(par)} Ω</b></div>}
      </div>}
      <Note>{t('Pakai satuan SI (m, kg, s) supaya hasilnya benar: 72 km/jam = 20 m/s, 500 g = 0,5 kg. g bawaan 10 m/s², ubah ke 9,8 bila soal memintanya. Untuk rumus berpangkat (mis. GLBB) bisa ada dua akar; yang ditampilkan lebih dulu adalah akar positif terkecil.', 'Use SI units (m, kg, s) for correct answers: 72 km/h = 20 m/s, 500 g = 0.5 kg. g defaults to 10 m/s²; change it to 9.8 if the problem says so. Squared formulas can have two roots; the smallest non-negative one is shown first.')}</Note>
    </div>
  )
}
