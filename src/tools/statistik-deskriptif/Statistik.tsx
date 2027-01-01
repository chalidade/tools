import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Note, fmt, inputCls } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'
import { tableFromText, toNumber } from '@/tools/pembuat-grafik-dari-csv/chart'
import { bins, describe, type Desc } from './describe'

// Descriptive statistics for one or more columns pasted from Excel or
// typed: n, mean, median, mode, SD, variance, range, quartiles, IQR,
// skewness, kurtosis, SE and the 95% CI, outliers by the 1.5 IQR rule, a
// histogram and a box plot per column, and a table ready to paste.

const SAMPLE = `Pretest\tPosttest
62\t70
71\t78
58\t69
80\t85
66\t74
74\t80
69\t77
55\t66
77\t88
63\t72
70\t79
59\t64
85\t90
68\t75
72\t81`

export default function Statistik() {
  const t = useT()
  const [text, setText] = useState(SAMPLE)
  const [dp, setDp] = useState(2)
  const tb = tableFromText(text)
  const single = !tb || tb.header.every((h) => Number.isFinite(toNumber(h)))
  const cols: { name: string; x: number[] }[] = single || !tb
    ? [{ name: t('Data', 'Data'), x: text.split(/[\s;]+/).map(toNumber).filter(Number.isFinite) }]
    : tb.header.map((h, j) => ({ name: h || `${t('Kolom', 'Column')} ${j + 1}`, x: tb.rows.map((r) => toNumber(r[j] ?? '')).filter(Number.isFinite) })).filter((c) => c.x.length)
  const ds = cols.map((c) => ({ ...c, d: describe(c.x) })).filter((c): c is { name: string; x: number[]; d: Desc } => !!c.d)
  const f = (v: number) => (Number.isFinite(v) ? fmt(v, dp) : '–')
  const ROWS: [string, (d: Desc) => string][] = [
    ['N', (d) => String(d.n)], [t('Rata-rata (mean)', 'Mean'), (d) => f(d.mean)], [t('Median', 'Median'), (d) => f(d.median)], [t('Modus', 'Mode'), (d) => (d.modes.length ? d.modes.slice(0, 3).map(f).join('; ') + (d.modes.length > 3 ? '…' : '') : t('tidak ada', 'none'))],
    [t('Simpangan baku (sampel)', 'Std deviation (sample)'), (d) => f(d.sd)], [t('Simpangan baku (populasi)', 'Std deviation (population)'), (d) => f(d.sdPop)], [t('Varians (sampel)', 'Variance (sample)'), (d) => f(d.variance)],
    [t('Galat baku (SE)', 'Standard error'), (d) => f(d.se)], [t('IK 95% rata-rata', '95% CI of the mean'), (d) => `${f(d.ci[0])} – ${f(d.ci[1])}`],
    [t('Minimum', 'Minimum'), (d) => f(d.min)], [t('Kuartil 1', 'Quartile 1'), (d) => f(d.q1)], [t('Kuartil 3', 'Quartile 3'), (d) => f(d.q3)], [t('Maksimum', 'Maximum'), (d) => f(d.max)],
    [t('Jangkauan', 'Range'), (d) => f(d.range)], ['IQR', (d) => f(d.iqr)], [t('Kemencengan (skewness)', 'Skewness'), (d) => f(d.skew)], [t('Keruncingan (kurtosis)', 'Kurtosis'), (d) => f(d.kurt)],
    [t('Koefisien variasi', 'Coefficient of variation'), (d) => (Number.isFinite(d.cv) ? `${fmt(d.cv, 1)}%` : '–')], [t('Jumlah', 'Sum'), (d) => f(d.sum)], [t('Pencilan (1,5 IQR)', 'Outliers (1.5 IQR)'), (d) => (d.outliers.length ? d.outliers.map(f).join('; ') : t('tidak ada', 'none'))],
  ]
  const tsv = [['', ...ds.map((c) => c.name)].join('\t'), ...ROWS.map(([l, g]) => [l, ...ds.map((c) => g(c.d))].join('\t'))].join('\n')

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm"><span>{t('Tempel data dari Excel (baris pertama nama kolom) atau ketik angka dipisah spasi/baris', 'Paste data from Excel (first row column names) or type numbers separated by spaces/lines')}</span>
        <textarea rows={7} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2">{t('Desimal', 'Decimals')}<select className={`${inputCls} w-20 max-w-20`} value={dp} onChange={(e) => setDp(+e.target.value)}>{[0, 1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select></label>
        <CopyButton text={tsv} label={t('Salin tabel (tempel ke Excel/Word)', 'Copy table (paste into Excel/Word)')} variant="outline" />
      </div>
      {ds.length > 0 && <div className="overflow-x-auto rounded-xl border"><table className="w-full text-sm">
        <thead><tr className="bg-muted/50"><th className="p-2 text-left font-medium">{t('Statistik', 'Statistic')}</th>{ds.map((c) => <th key={c.name} className="p-2 text-right font-medium">{c.name}</th>)}</tr></thead>
        <tbody>{ROWS.map(([l, g]) => <tr key={l} className="border-t"><td className="p-2">{l}</td>{ds.map((c) => <td key={c.name} className="p-2 text-right tabular-nums">{g(c.d)}</td>)}</tr>)}</tbody>
      </table></div>}
      <div className="grid gap-4 sm:grid-cols-2">
        {ds.map((c) => {
          const b = bins(c.x)
          const max = Math.max(...b.map((x) => x.n))
          const W = 360, H = 150, lo = c.d.min, hi = c.d.max, sx = (v: number) => 20 + ((v - lo) / (hi - lo || 1)) * (W - 40)
          return (
            <div key={c.name} className="rounded-xl border p-3">
              <p className="mb-1 text-sm font-medium">{c.name}</p>
              <svg viewBox={`0 0 ${W} ${H + 60}`} className="w-full" role="img" aria-label={t(`Histogram dan box plot ${c.name}`, `Histogram and box plot of ${c.name}`)}>
                {b.map((x, i) => { const bw = (W - 40) / b.length; const h = (x.n / max) * (H - 20); return <g key={i}><rect x={20 + i * bw + 1} y={H - h} width={bw - 2} height={h} className="fill-brand-2/70" /><text x={20 + i * bw + bw / 2} y={H - h - 3} textAnchor="middle" fontSize="10" className="fill-foreground">{x.n || ''}</text></g> })}
                <line x1="20" x2={W - 20} y1={H} y2={H} className="stroke-muted-foreground" />
                <text x="20" y={H + 12} fontSize="9" className="fill-muted-foreground">{fmt(lo, dp)}</text><text x={W - 20} y={H + 12} fontSize="9" textAnchor="end" className="fill-muted-foreground">{fmt(hi, dp)}</text>
                <g transform={`translate(0 ${H + 22})`} className="stroke-foreground" fill="none">
                  <line x1={sx(c.d.min)} x2={sx(c.d.q1)} y1="14" y2="14" /><line x1={sx(c.d.q3)} x2={sx(c.d.max)} y1="14" y2="14" />
                  <rect x={sx(c.d.q1)} y="4" width={Math.max(1, sx(c.d.q3) - sx(c.d.q1))} height="20" className="fill-brand-2/20" />
                  <line x1={sx(c.d.median)} x2={sx(c.d.median)} y1="4" y2="24" strokeWidth="2" /><line x1={sx(c.d.min)} x2={sx(c.d.min)} y1="8" y2="20" /><line x1={sx(c.d.max)} x2={sx(c.d.max)} y1="8" y2="20" />
                  {c.d.outliers.map((o, i) => <circle key={i} cx={sx(o)} cy="14" r="3" className="fill-red-500 stroke-none" />)}
                </g>
              </svg>
            </div>
          )
        })}
      </div>
      <Note>{t('SD dan varians sampel memakai pembagi n − 1. Kuartil memakai metode inklusif (seperti QUARTILE.INC di Excel), jadi bisa sedikit berbeda dari SPSS. Skewness dan kurtosis adalah versi sampel yang dilaporkan SPSS/Excel; IK 95% memakai distribusi t. Lebar histogram mengikuti aturan Sturges.', 'Sample SD and variance divide by n − 1. Quartiles use the inclusive method (like Excel\u2019s QUARTILE.INC), so they may differ slightly from SPSS. Skewness and kurtosis are the sample versions SPSS/Excel report; the 95% CI uses the t distribution. Histogram bins follow Sturges\u2019 rule.')}</Note>
    </div>
  )
}
