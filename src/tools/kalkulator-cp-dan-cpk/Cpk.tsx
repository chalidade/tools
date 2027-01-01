import { Field, Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { mean, phi, sd } from '@/tools/peta-kendali-control-chart/spc'

// Process capability: measurements (pasted, any separator) and the spec
// limits → mean, overall and within-subgroup sigma (MR̄/1.128 in data
// order), Cp, Cpk, Pp, Ppk, expected ppm outside the spec, and a histogram
// with the spec limits and the fitted normal curve.

interface S { data: string; lsl: string; usl: string; target: string }
const SAMPLE = '10.02 9.98 10.01 10.00 9.99 10.03 10.01 9.97 10.00 10.02 9.98 10.00 10.01 9.99 10.00 10.01 10.04 10.02 10.00 9.99 10.00 9.98 9.99 10.01 10.00 10.02 10.01 10.03 10.00 10.01 9.97 9.99 10.00 9.98 10.00 10.00 10.02 10.01 10.03 10.00'

function histogram(v: number[], lsl: number, usl: number, m: number, s: number) {
  const W = 720, H = 240, L = 30, R = 20, T = 20, B = 30
  let lo = Math.min(...v, Number.isFinite(lsl) ? lsl : Infinity), hi = Math.max(...v, Number.isFinite(usl) ? usl : -Infinity)
  const span = hi - lo || 1; lo -= span * 0.1; hi += span * 0.1
  const bins = Math.min(30, Math.max(6, Math.round(Math.sqrt(v.length) * 1.5)))
  const bw = (hi - lo) / bins
  const counts = Array.from({ length: bins }, () => 0)
  v.forEach((x) => { counts[Math.min(bins - 1, Math.max(0, Math.floor((x - lo) / bw)))]++ })
  const curveMax = s > 0 ? (v.length * bw) / (s * Math.sqrt(2 * Math.PI)) : 0
  const top = Math.max(...counts, curveMax) * 1.1 || 1
  const X = (x: number) => L + ((x - lo) / (hi - lo)) * (W - L - R)
  const Y = (c: number) => H - B - (c / top) * (H - T - B)
  const o = [`<rect width="100%" height="100%" fill="#fff"/>`]
  counts.forEach((c, i) => { const x0 = lo + i * bw; const out = x0 + bw <= lsl || x0 >= usl; o.push(`<rect x="${X(x0) + 0.5}" y="${Y(c)}" width="${Math.max(0, X(x0 + bw) - X(x0) - 1)}" height="${H - B - Y(c)}" fill="${out ? '#f87171' : '#93c5fd'}"/>`) })
  if (s > 0) o.push(`<polyline fill="none" stroke="#1d4ed8" stroke-width="2" points="${Array.from({ length: 121 }, (_, i) => { const x = lo + ((hi - lo) * i) / 120; return `${X(x)},${Y(curveMax * Math.exp(-(((x - m) / s) ** 2) / 2))}` }).join(' ')}"/>`)
  const vline = (x: number, c: string, label: string) => { if (Number.isFinite(x)) o.push(`<line x1="${X(x)}" y1="${T - 6}" x2="${X(x)}" y2="${H - B}" stroke="${c}" stroke-width="2" stroke-dasharray="${label === 'x̄' ? '' : '6 4'}"/><text x="${X(x)}" y="${T - 8}" font-size="11" text-anchor="middle" fill="${c}">${label}</text>`) }
  vline(lsl, '#d32f2f', 'LSL'); vline(usl, '#d32f2f', 'USL'); vline(m, '#0a8a3a', 'x̄')
  o.push(`<line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="#999"/>`)
  for (let i = 0; i <= 4; i++) { const x = lo + ((hi - lo) * i) / 4; o.push(`<text x="${X(x)}" y="${H - 10}" font-size="10" text-anchor="middle" fill="#666">${Number(x.toPrecision(4))}</text>`) }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" font-family="Helvetica, Arial, sans-serif">${o.join('')}</svg>`
}

export default function Cpk() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-cp-dan-cpk', () => ({ data: SAMPLE, lsl: '9.95', usl: '10.05', target: '10' }))
  const v = s.data.split(/[\s;\t]+|,(?=\s|$)/).map((x) => parseFloat(x.replace(',', '.'))).filter(Number.isFinite)
  const lsl = s.lsl.trim() ? dec(s.lsl) : NaN, usl = s.usl.trim() ? dec(s.usl) : NaN
  const m = mean(v), so = sd(v)
  const mr = v.slice(1).map((x, i) => Math.abs(x - v[i]))
  const sw = mean(mr) / 1.128
  const two = Number.isFinite(lsl) && Number.isFinite(usl)
  const idx = (sig: number) => ({ p: two ? (usl - lsl) / (6 * sig) : NaN, pu: (usl - m) / (3 * sig), pl: (m - lsl) / (3 * sig) })
  const w = idx(sw), o = idx(so)
  const k = (x: { pu: number; pl: number }) => Math.min(...[x.pu, x.pl].filter(Number.isFinite))
  const ppm = (sig: number) => ((Number.isFinite(usl) ? 1 - phi((usl - m) / sig) : 0) + (Number.isFinite(lsl) ? phi((lsl - m) / sig) : 0)) * 1e6
  const outCount = v.filter((x) => x < lsl || x > usl).length
  const tone = (x: number) => (x >= 1.33 ? 'good' : 'bad') as 'good' | 'bad'
  const ok = v.length >= 5 && so > 0 && (Number.isFinite(lsl) || Number.isFinite(usl))
  const verdict = (x: number) => (x >= 1.67 ? t('sangat baik', 'excellent') : x >= 1.33 ? t('mampu', 'capable') : x >= 1 ? t('pas-pasan, perlu perbaikan', 'marginal, improve') : t('tidak mampu', 'not capable'))

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm"><span>{t('Data pengukuran (urut waktu, pisahkan dengan spasi atau baris baru)', 'Measurements (in time order, separated by spaces or new lines)')}</span>
        <textarea className={`${inputCls} min-h-28 font-mono text-xs`} value={s.data} onChange={(e) => setS({ ...s, data: e.target.value })} />
      </label>
      <div className="grid grid-cols-3 gap-3">
        <Field label="LSL" value={s.lsl} onChange={(x) => setS({ ...s, lsl: x })} hint={t('batas bawah spesifikasi', 'lower spec limit')} />
        <Field label="USL" value={s.usl} onChange={(x) => setS({ ...s, usl: x })} hint={t('batas atas spesifikasi', 'upper spec limit')} />
        <Field label={t('Target (opsional)', 'Target (optional)')} value={s.target} onChange={(x) => setS({ ...s, target: x })} />
      </div>
      {!ok ? <p className="text-sm text-amber-500">{t('Isi minimal 5 data yang bervariasi dan setidaknya satu batas spesifikasi.', 'Enter at least 5 varying readings and at least one spec limit.')}</p> : <>
        <Stats cols={4}>
          <Stat label="Cpk" value={fmt(k(w), 2)} tone={tone(k(w))} sub={verdict(k(w))} />
          <Stat label="Cp" value={two ? fmt(w.p, 2) : '–'} sub={t('potensi jika tepat di tengah', 'potential if centred')} />
          <Stat label="Ppk" value={fmt(k(o), 2)} tone={tone(k(o))} sub={t('kinerja keseluruhan', 'overall performance')} />
          <Stat label="Pp" value={two ? fmt(o.p, 2) : '–'} />
          <Stat label={t('Rata-rata', 'Mean')} value={fmt(m, 4)} sub={s.target.trim() ? t(`selisih target ${fmt(m - dec(s.target), 4)}`, `off target ${fmt(m - dec(s.target), 4)}`) : `n = ${v.length}`} />
          <Stat label={t('σ dalam (MR̄/1,128)', 'σ within (MR̄/1.128)')} value={fmt(sw, 4)} />
          <Stat label={t('σ keseluruhan', 'σ overall')} value={fmt(so, 4)} />
          <Stat label={t('Perkiraan di luar spek', 'Expected out of spec')} value={`${fmt(ppm(so), 0)} ppm`} tone={ppm(so) < 63 ? 'good' : 'bad'} sub={t(`${outCount} dari ${v.length} data aktual di luar`, `${outCount} of ${v.length} actual readings outside`)} />
        </Stats>
        <div className="rounded-lg border bg-white p-1" dangerouslySetInnerHTML={{ __html: histogram(v, lsl, usl, m, so) }} />
      </>}
      <Note>{t('Cp/Cpk memakai sigma jangka pendek (rentang bergerak antar data berurutan), Pp/Ppk memakai simpangan baku seluruh data. Patokan umum: ≥ 1,33 mampu, ≥ 1,67 untuk karakteristik kritis. Hitung hanya untuk proses yang terkendali (cek dulu dengan peta kendali) dan data yang kira-kira berdistribusi normal.', 'Cp/Cpk use short-term sigma (moving range between consecutive readings); Pp/Ppk use the standard deviation of all data. Rule of thumb: ≥ 1.33 capable, ≥ 1.67 for critical characteristics. Only meaningful for an in-control process (check with a control chart first) and roughly normal data.')}</Note>
    </div>
  )
}
