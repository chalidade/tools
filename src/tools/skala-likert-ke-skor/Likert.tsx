import { useState } from 'react'
import { FileSpreadsheet } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { saveXlsx } from '@/lib/ledger'
import { useT } from '@/lib/i18n'
import { tableFromText } from '@/tools/pembuat-grafik-dari-csv/chart'

// Likert questionnaire to scores: answers pasted from Excel or Google Forms
// (numbers or SS/S/N/TS/STS words), negative items reversed, optional
// dimensions as item ranges → each respondent's total, mean and category
// on equal-width intervals, item means, the category spread; Excel out.

const WORDS: Record<string, number> = { sts: 1, 'sangat tidak setuju': 1, ts: 2, 'tidak setuju': 2, n: 3, netral: 3, 'ragu-ragu': 3, rr: 3, kr: 3, s: 4, setuju: 4, ss: 5, 'sangat setuju': 5, sd: 1, 'strongly disagree': 1, d: 2, disagree: 2, neutral: 3, a: 4, agree: 4, sa: 5, 'strongly agree': 5 }
const SAMPLE = `Responden\tP1\tP2\tP3\tP4\tP5\tP6\tP7\tP8
R01\t4\t5\t2\t4\t5\t4\t1\t4
R02\t3\t3\t3\t4\t3\t3\t3\t3
R03\tSS\tS\tTS\tSS\tS\tSS\tSTS\tS
R04\t2\t2\t4\t3\t2\t2\t4\t2
R05\t5\t4\t1\t5\t5\t4\t2\t5
R06\t3\t4\t2\t3\t4\t4\t2\t3`
const CAT: Record<number, [string, string][]> = {
  3: [['Rendah', 'Low'], ['Sedang', 'Moderate'], ['Tinggi', 'High']],
  4: [['Sangat rendah', 'Very low'], ['Rendah', 'Low'], ['Tinggi', 'High'], ['Sangat tinggi', 'Very high']],
  5: [['Sangat rendah', 'Very low'], ['Rendah', 'Low'], ['Sedang', 'Moderate'], ['Tinggi', 'High'], ['Sangat tinggi', 'Very high']],
}

function parseList(s: string, n: number): number[] {
  const out = new Set<number>()
  for (const part of s.split(/[,;\s]+/).filter(Boolean)) {
    const m = part.match(/^(?:P|Q|item)?(\d+)(?:-(?:P|Q)?(\d+))?$/i)
    if (!m) continue
    const a = +m[1], b = m[2] ? +m[2] : a
    for (let i = Math.min(a, b); i <= Math.max(a, b); i++) if (i >= 1 && i <= n) out.add(i - 1)
  }
  return [...out]
}

export default function Likert() {
  const t = useT()
  const [text, setText] = useState(SAMPLE)
  const [points, setPoints] = useState('5')
  const [rev, setRev] = useState('3, 7')
  const [dims, setDims] = useState('Motivasi: 1-4\nKedisiplinan: 5-8')
  const [cats, setCats] = useState('5')
  const [firstIsName, setFirstIsName] = useState(true)
  const P = Math.max(2, Math.floor(Number(points) || 5))
  const tb = tableFromText(text)
  const items = tb ? (firstIsName ? tb.header.slice(1) : tb.header) : []
  const n = items.length
  const revSet = new Set(parseList(rev, n))
  const val = (raw: string) => { const c = raw.trim().toLowerCase(); if (!c) return NaN; const v = Number(c.replace(',', '.')); if (Number.isFinite(v)) return v; return P === 5 ? WORDS[c] ?? NaN : NaN }
  const resp = (tb?.rows ?? []).map((r, i) => {
    const raw = firstIsName ? r.slice(1) : r
    const v = items.map((_, j) => { const x = val(raw[j] ?? ''); return Number.isFinite(x) ? (revSet.has(j) ? P + 1 - x : x) : NaN })
    return { name: firstIsName ? r[0] : `R${i + 1}`, v }
  })
  const bad = resp.reduce((a, r) => a + r.v.filter((x) => !Number.isFinite(x) || x < 1 || x > P).length, 0)
  const dimList = dims.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [name, list = ''] = l.split(':'); return { name: name.trim(), idx: parseList(list, n) } }).filter((d) => d.idx.length)
  const k = Number(cats)
  const category = (meanScore: number) => { const w = (P - 1) / k; const i = Math.min(k - 1, Math.max(0, Math.floor((meanScore - 1) / w))); return t(...CAT[k][i]) }
  const ok = (xs: number[]) => xs.filter(Number.isFinite)
  const rows = resp.map((r) => { const g = ok(r.v); const total = g.reduce((a, b) => a + b, 0); const m = g.length ? total / g.length : NaN; return { ...r, total, mean: m, cat: Number.isFinite(m) ? category(m) : '', dims: dimList.map((d) => { const xs = ok(d.idx.map((j) => r.v[j])); const s = xs.reduce((a, b) => a + b, 0); return { s, m: xs.length ? s / xs.length : NaN } }) } })
  const itemMean = items.map((_, j) => { const xs = ok(resp.map((r) => r.v[j])); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN })
  const spread = CAT[k].map((c) => rows.filter((r) => r.cat === t(...c)).length)
  const allMean = rows.length ? ok(rows.map((r) => r.mean)).reduce((a, b) => a + b, 0) / ok(rows.map((r) => r.mean)).length : NaN
  const w = (P - 1) / k
  const excel = () => saveXlsx('skor-likert.xlsx', [
    { name: t('Skor', 'Scores'), rows: [[t('Responden', 'Respondent'), ...items.map((it, j) => (revSet.has(j) ? `${it} (R)` : it)), ...dimList.flatMap((d) => [`${d.name} Σ`, `${d.name} x̄`]), t('Total', 'Total'), t('Rata-rata', 'Mean'), t('Kategori', 'Category')], ...rows.map((r) => [r.name, ...r.v.map((x) => (Number.isFinite(x) ? x : null)), ...r.dims.flatMap((d) => [d.s, Math.round(d.m * 100) / 100]), r.total, Math.round(r.mean * 100) / 100, r.cat])] },
    { name: t('Per butir', 'Per item'), rows: [[t('Butir', 'Item'), t('Dibalik', 'Reversed'), t('Rata-rata', 'Mean')], ...items.map((it, j) => [it, revSet.has(j) ? t('ya', 'yes') : '', Math.round(itemMean[j] * 100) / 100])] },
  ])

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm"><span>{t('Jawaban responden: tempel dari Excel/Google Sheets (baris = responden, kolom = butir). Angka atau SS/S/N/TS/STS.', 'Answers pasted from Excel/Google Sheets (rows = respondents, columns = items). Numbers or SA/A/N/D/SD.')}</span>
        <textarea rows={7} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Jumlah pilihan skala', 'Scale points')} value={points} onChange={setPoints} />
        <Field label={t('Butir negatif (dibalik)', 'Reverse-scored items')} numeric={false} value={rev} onChange={setRev} hint={t('mis. 3, 7, 10-12', 'e.g. 3, 7, 10-12')} />
        <Segmented label={t('Jumlah kategori', 'Categories')} value={cats} options={[{ value: '3', label: '3' }, { value: '4', label: '4' }, { value: '5', label: '5' }]} onChange={setCats} />
        <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={firstIsName} onChange={(e) => setFirstIsName(e.target.checked)} />{t('Kolom pertama nama responden', 'First column is the respondent')}</label>
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Dimensi / variabel (opsional), satu per baris: nama: butir', 'Dimensions (optional), one per line: name: items')}</span><textarea rows={2} className={`${inputCls} h-auto py-2 text-xs`} value={dims} onChange={(e) => setDims(e.target.value)} /></label>
      {bad > 0 && <p className="text-sm text-amber-500">{t(`${bad} sel kosong atau di luar 1–${P} diabaikan.`, `${bad} cells empty or outside 1–${P} were skipped.`)}</p>}
      <Stats cols={3}>
        <Stat label={t('Responden × butir', 'Respondents × items')} value={`${rows.length} × ${n}`} />
        <Stat label={t('Rata-rata skor per butir', 'Mean score per item')} value={Number.isFinite(allMean) ? fmt(allMean, 2) : '–'} sub={Number.isFinite(allMean) ? category(allMean) : ''} />
        <Stat label={t('Sebaran kategori', 'Category spread')} value={spread.join(' / ')} sub={CAT[k].map((c) => t(...c)).join(' / ')} />
      </Stats>
      <p className="text-xs text-muted-foreground">{t('Interval kategori (rata-rata):', 'Category intervals (mean):')} {CAT[k].map((c, i) => `${t(...c)} ${fmt(1 + i * w, 2)}–${fmt(1 + (i + 1) * w, 2)}`).join(' · ')}</p>
      <div className="overflow-x-auto rounded-xl border"><table className="w-full text-xs">
        <thead><tr className="bg-muted/50"><th className="p-2 text-left">{t('Responden', 'Respondent')}</th>{items.map((it, j) => <th key={j} className={`p-1.5 ${revSet.has(j) ? 'text-amber-600' : ''}`}>{it}{revSet.has(j) ? '*' : ''}</th>)}{dimList.map((d) => <th key={d.name} className="p-1.5">{d.name}</th>)}<th className="p-1.5">Σ</th><th className="p-1.5">x̄</th><th className="p-1.5 text-left">{t('Kategori', 'Category')}</th></tr></thead>
        <tbody>
          {rows.map((r, i) => <tr key={i} className="border-t"><td className="p-2">{r.name}</td>{r.v.map((x, j) => <td key={j} className="p-1.5 text-center tabular-nums">{Number.isFinite(x) ? x : '·'}</td>)}{r.dims.map((d, j) => <td key={j} className="p-1.5 text-center tabular-nums">{fmt(d.m, 2)}</td>)}<td className="p-1.5 text-center font-medium tabular-nums">{r.total}</td><td className="p-1.5 text-center tabular-nums">{fmt(r.mean, 2)}</td><td className="p-1.5">{r.cat}</td></tr>)}
          <tr className="border-t-2 text-muted-foreground"><td className="p-2">{t('Rata-rata butir', 'Item mean')}</td>{itemMean.map((m, j) => <td key={j} className="p-1.5 text-center tabular-nums">{fmt(m, 2)}</td>)}<td colSpan={dimList.length + 3} /></tr>
        </tbody>
      </table></div>
      <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><FileSpreadsheet className="size-4" />{t('Simpan Excel', 'Save Excel')}</button>
      <Note>{t(`Butir negatif dibalik dengan (${P} + 1) − jawaban; nilai yang tampil di tabel sudah dibalik (*). Kategori memakai interval sama lebar: (skor tertinggi − terendah) ÷ jumlah kategori = ${fmt(w, 2)}. Untuk uji validitas dan reliabilitas, pakai alat Uji Validitas & Reliabilitas.`, `Reverse items become (${P} + 1) − answer; the table shows reversed values (*). Categories use equal-width intervals: (max − min) ÷ categories = ${fmt(w, 2)}. For validity and reliability, use the Validity & Reliability tool.`)}</Note>
    </div>
  )
}
