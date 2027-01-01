import { ImageDown, Printer } from 'lucide-react'
import { Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { svgToPng } from '@/tools/denah-sederhana/plan'
import { chartSvg, iMR, pChart, signals, xbarR } from './spc'

// Control charts from measurement data: X̄-R (one subgroup per row, 2–10
// readings), I-MR (one reading per row) or p (defectives and sample size
// per row) → centre line and 3-sigma limits, points outside the limits and
// runs of seven on one side flagged, charts to download or print.

type Kind = 'xbar' | 'imr' | 'p'
interface S { kind: Kind; xbar: string; imr: string; p: string }
const nums = (line: string) => line.split(/[\s;,\t]+/).map((x) => parseFloat(x)).filter((v) => Number.isFinite(v))
const SAMPLE_X = '10.02 9.98 10.01 10.00 9.99\n10.03 10.01 9.97 10.00 10.02\n9.98 10.00 10.01 9.99 10.00\n10.01 10.04 10.02 10.00 9.99\n10.00 9.98 9.99 10.01 10.00\n10.02 10.01 10.03 10.00 10.01\n9.97 9.99 10.00 9.98 10.00\n10.00 10.02 10.01 10.03 10.00\n10.05 10.06 10.04 10.07 10.05\n10.01 9.99 10.00 10.02 10.00'
const SAMPLE_I = '50.2\n49.8\n50.1\n50.4\n49.9\n50.0\n50.3\n49.7\n50.2\n50.1\n51.6\n50.0'
const SAMPLE_P = '4 200\n6 200\n3 180\n5 200\n8 220\n2 200\n5 200\n14 210\n4 190\n6 200'

export default function PetaKendali() {
  const t = useT()
  const [s, setS] = useSaved<S>('peta-kendali-control-chart', () => ({ kind: 'xbar', xbar: SAMPLE_X, imr: SAMPLE_I, p: SAMPLE_P }))
  const rows = s[s.kind].split('\n').map(nums).filter((r) => r.length)
  let charts: { svg: string; title: string; out: number; run: number }[] = []
  let info: [string, string, string?][] = []
  let err = ''
  if (s.kind === 'xbar') {
    const n = rows[0]?.length ?? 0
    const g = rows.filter((r) => r.length === n)
    const res = g.length >= 2 ? xbarR(g) : null
    if (!res) err = t('Isi minimal 2 subgrup, tiap baris 2–10 angka dengan jumlah sama.', 'Enter at least 2 subgroups, each row 2–10 readings of the same count.')
    else {
      const a = { title: `X̄ (n = ${res.n})`, values: res.xb, lim: res.x }, b = { title: 'R', values: res.r, lim: res.rl }
      charts = [a, b].map((c) => { const sg = signals(c.values, c.lim); return { svg: chartSvg(c), title: c.title, out: sg.out.filter(Boolean).length, run: sg.run.filter(Boolean).length } })
      info = [['X̿', fmt(res.X, 4)], ['R̄', fmt(res.R, 4)], ['σ (R̄/d₂)', fmt(res.sigma, 4)], [t('Batas X̄', 'X̄ limits'), `${fmt(res.x.lcl, 4)} – ${fmt(res.x.ucl, 4)}`]]
      if (g.length < rows.length) err = t(`${rows.length - g.length} baris diabaikan karena jumlah angkanya beda.`, `${rows.length - g.length} rows ignored: different count.`)
    }
  } else if (s.kind === 'imr') {
    const v = rows.map((r) => r[0])
    if (v.length < 3) err = t('Isi minimal 3 angka, satu per baris.', 'Enter at least 3 readings, one per line.')
    else {
      const res = iMR(v)
      const a = { title: 'I', values: v, lim: res.x }, b = { title: 'MR', values: res.mr, lim: res.rl }
      charts = [a, b].map((c) => { const sg = signals(c.values, c.lim); return { svg: chartSvg(c), title: c.title, out: sg.out.filter(Boolean).length, run: sg.run.filter(Boolean).length } })
      info = [['X̄', fmt(res.X, 4)], ['MR̄', fmt(res.M, 4)], ['σ (MR̄/1,128)', fmt(res.sigma, 4)], [t('Batas I', 'I limits'), `${fmt(res.x.lcl, 4)} – ${fmt(res.x.ucl, 4)}`]]
    }
  } else {
    const ok = rows.filter((r) => r.length >= 2 && r[1] > 0)
    if (ok.length < 2) err = t('Tiap baris: jumlah cacat dan ukuran sampel, minimal 2 baris.', 'Each row: defectives and sample size, at least 2 rows.')
    else {
      const res = pChart(ok.map((r) => r[0]), ok.map((r) => r[1]))
      const c = { title: 'p', values: res.p, lim: res.lim }
      const sg = signals(c.values, c.lim)
      charts = [{ svg: chartSvg(c), title: 'p', out: sg.out.filter(Boolean).length, run: sg.run.filter(Boolean).length }]
      info = [['p̄', `${fmt(res.P * 100, 2)}%`], [t('Sampel total', 'Total inspected'), fmt(ok.reduce((a, r) => a + r[1], 0), 0)], [t('Cacat total', 'Total defective'), fmt(ok.reduce((a, r) => a + r[0], 0), 0)]]
    }
  }
  const signalsTotal = charts.reduce((a, c) => a + c.out + c.run, 0)
  const png = async () => { const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="${260 * charts.length}">${charts.map((c, i) => c.svg.replace('<svg ', `<svg y="${i * 260}" `)).join('')}</svg>`; downloadBlob(await svgToPng(svg, 760, 260 * charts.length), 'peta-kendali.png') }

  return (
    <div className="space-y-5">
      <Segmented label={t('Jenis peta', 'Chart type')} value={s.kind} options={[{ value: 'xbar', label: 'X̄-R' }, { value: 'imr', label: 'I-MR' }, { value: 'p', label: t('p (proporsi cacat)', 'p (defective share)') }]} onChange={(v) => setS({ ...s, kind: v as Kind })} />
      <label className="block space-y-1 text-sm"><span>{s.kind === 'xbar' ? t('Satu subgrup per baris (2–10 angka, pisahkan dengan spasi)', 'One subgroup per line (2–10 readings, space-separated)') : s.kind === 'imr' ? t('Satu angka per baris', 'One reading per line') : t('Per baris: jumlah cacat, ukuran sampel', 'Per line: defectives, sample size')}</span>
        <textarea className={`${inputCls} min-h-40 font-mono text-xs`} value={s[s.kind]} onChange={(e) => setS({ ...s, [s.kind]: e.target.value })} />
      </label>
      {err && <p className="text-sm text-amber-500">{err}</p>}
      {info.length > 0 && <Stats cols={4}>{info.map(([k, v]) => <Stat key={k} label={k} value={v} />)}{charts.length > 0 && <Stat label={t('Sinyal tidak terkendali', 'Out-of-control signals')} value={String(signalsTotal)} tone={signalsTotal ? 'bad' : 'good'} sub={signalsTotal ? t('titik merah: di luar batas; oranye: 7 berturut di satu sisi', 'red: outside limits; orange: run of 7') : t('proses terkendali', 'process in control')} />}</Stats>}
      {charts.map((c) => <div key={c.title} className="overflow-x-auto rounded-lg border bg-white p-1" dangerouslySetInnerHTML={{ __html: c.svg.replace('<svg ', '<svg style="width:100%;height:auto;min-width:560px" ') }} />)}
      {charts.length > 0 && <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => printHtml(t('Peta kendali', 'Control chart'), `<h1>Peta kendali ${s.kind === 'xbar' ? 'X̄-R' : s.kind === 'imr' ? 'I-MR' : 'p'}</h1><p>${info.map(([k, v]) => `${k}: ${v}`).join(' · ')}</p>${charts.map((c) => c.svg.replace('<svg ', '<svg style="width:100%;height:auto" ')).join('')}`)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak', 'Print')}</button>
        <button type="button" onClick={() => void png()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><ImageDown className="size-4" />PNG</button>
      </div>}
      <Note>{t('Batas kendali 3 sigma dihitung dari data itu sendiri (fase awal). Setelah proses stabil, bekukan batasnya dan pakai untuk data berikutnya. Batas kendali bukan batas spesifikasi; untuk membandingkan dengan spesifikasi pakai Kalkulator Cp & Cpk.', 'Three-sigma limits are computed from the data itself (phase I). Once the process is stable, freeze the limits and use them for new data. Control limits are not specification limits; to compare with specs, use the Cp & Cpk Calculator.')}</Note>
    </div>
  )
}
