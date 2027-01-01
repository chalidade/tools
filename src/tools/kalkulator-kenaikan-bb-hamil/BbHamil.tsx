import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, Warn, dec, fmt } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { useSaved } from '@/lib/use-saved'

// Gestational weight gain by pre-pregnancy BMI (IOM 2009): total range, the
// weekly rate in the 2nd–3rd trimester and 0.5–2 kg in the first; the
// expected band at any week, and a log of weigh-ins drawn against it.

type P = [string, string]
const GROUPS: { max: number; name: P; total: [number, number]; rate: [number, number, number]; twins?: [number, number] }[] = [
  { max: 18.5, name: ['Kurus (< 18,5)', 'Underweight (< 18.5)'], total: [12.5, 18], rate: [0.44, 0.51, 0.58] },
  { max: 25, name: ['Normal (18,5–24,9)', 'Normal (18.5–24.9)'], total: [11.5, 16], rate: [0.35, 0.42, 0.5], twins: [16.8, 24.5] },
  { max: 30, name: ['Berlebih (25–29,9)', 'Overweight (25–29.9)'], total: [7, 11.5], rate: [0.23, 0.28, 0.33], twins: [14.1, 22.7] },
  { max: Infinity, name: ['Obesitas (≥ 30)', 'Obese (≥ 30)'], total: [5, 9], rate: [0.17, 0.22, 0.27], twins: [11.3, 19.1] },
]
export function band(g: (typeof GROUPS)[number], w: number): [number, number] {
  if (w <= 13) return [(0.5 * w) / 13, (2 * w) / 13]
  return [Math.min(g.total[1], 0.5 + g.rate[0] * (w - 13)), Math.min(g.total[1] + 2, 2 + g.rate[2] * (w - 13))]
}
interface Weigh { week: number; kg: number }

export default function BbHamil() {
  const t = useT()
  const [s, setS] = useSaved('kenaikan-bb-hamil', () => ({ h: '155', pre: '52', log: [] as Weigh[], twins: false }))
  const [week, setWeek] = useState('24')
  const [now, setNow] = useState('58')
  const h = dec(s.h) / 100
  const pre = dec(s.pre)
  const bmi = h > 0 ? pre / (h * h) : 0
  const ok = bmi > 10 && bmi < 70
  const g = GROUPS.find((x) => bmi < x.max)!
  const w = dec(week)
  const gain = dec(now) - pre
  const [lo, hi] = band(g, w)
  const total = s.twins ? g.twins : g.total
  const status = !now ? null : gain < lo - 0.05 ? 'low' : gain > hi + 0.05 ? 'high' : 'ok'
  const add = () => {
    if (!(w > 0 && w <= 42 && dec(now) > 0)) return
    setS({ ...s, log: [...s.log.filter((x) => x.week !== w), { week: w, kg: dec(now) }].sort((a, b) => a.week - b.week) })
  }
  // chart 0–40 weeks, 0–(max+2) kg gain
  const W = 560, Hh = 260, L = 36, B = 28
  const ymax = Math.max(g.total[1] + 4, ...s.log.map((x) => x.kg - pre + 2), gain + 2)
  const X = (wk: number) => L + (wk / 40) * (W - L - 8)
  const Y = (kg: number) => Hh - B - ((kg + 2) / (ymax + 2)) * (Hh - B - 8)
  const weeks = Array.from({ length: 41 }, (_, i) => i)
  const poly = [...weeks.map((k) => `${X(k)},${Y(band(g, k)[1])}`), ...[...weeks].reverse().map((k) => `${X(k)},${Y(band(g, k)[0])}`)].join(' ')

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-4">
        <Field label={t('Tinggi badan (cm)', 'Height (cm)')} value={s.h} onChange={(v) => setS({ ...s, h: v })} />
        <Field label={t('BB sebelum hamil (kg)', 'Pre-pregnancy weight (kg)')} value={s.pre} onChange={(v) => setS({ ...s, pre: v })} />
        <Field label={t('Usia kehamilan (minggu)', 'Gestational age (weeks)')} value={week} onChange={setWeek} />
        <Field label={t('BB sekarang (kg)', 'Current weight (kg)')} value={now} onChange={setNow} />
      </div>
      <Segmented label={t('Kehamilan', 'Pregnancy')} value={s.twins ? 'twin' : 'single'} onChange={(v) => setS({ ...s, twins: v === 'twin' })} options={[{ value: 'single', label: t('Tunggal', 'Singleton') }, { value: 'twin', label: t('Kembar dua', 'Twins') }]} />
      {!ok ? <Warn>{t('Isi tinggi dan berat sebelum hamil.', 'Enter height and pre-pregnancy weight.')}</Warn> : (
        <>
          <Stats cols={3}>
            <Stat label={t('IMT sebelum hamil', 'Pre-pregnancy BMI')} value={fmt(bmi, 1)} sub={t(...g.name)} />
            <Stat label={t('Target kenaikan total', 'Total gain target')} value={total ? `${fmt(total[0], 1)}–${fmt(total[1], 1)} kg` : '—'} sub={s.twins ? t('Kembar (IOM, sementara)', 'Twins (IOM, provisional)') : t(`Trimester 2–3: ${fmt(g.rate[1], 2)} kg/minggu (${fmt(g.rate[0], 2)}–${fmt(g.rate[2], 2)})`, `Trimester 2–3: ${fmt(g.rate[1], 2)} kg/week (${fmt(g.rate[0], 2)}–${fmt(g.rate[2], 2)})`)} />
            {w > 0 && w <= 42 && !s.twins ? <Stat label={t(`Kenaikan minggu ke-${fmt(w, 0)}`, `Gain at week ${fmt(w, 0)}`)} value={now ? `${gain >= 0 ? '+' : ''}${fmt(gain, 1)} kg` : '—'} sub={t(`Seharusnya ${fmt(lo, 1)}–${fmt(hi, 1)} kg`, `Expected ${fmt(lo, 1)}–${fmt(hi, 1)} kg`)} tone={status === 'ok' ? 'good' : status ? 'bad' : undefined} /> : <Stat label={t('Kenaikan sekarang', 'Gain so far')} value={`${fmt(gain, 1)} kg`} />}
          </Stats>
          {s.twins && !g.twins && <Warn>{t('IOM belum punya angka untuk ibu kurus dengan kehamilan kembar; konsultasikan target dengan dokter/ahli gizi.', 'IOM gives no figure for underweight mothers with twins; agree a target with a doctor or dietitian.')}</Warn>}
          {status && !s.twins && <p className={`text-sm font-medium ${status === 'ok' ? 'text-emerald-600' : 'text-red-500'}`}>{status === 'ok' ? t('Kenaikan sesuai anjuran.', 'Gain is on track.') : status === 'low' ? t('Kenaikan di bawah anjuran: evaluasi asupan makan, mual-muntah, dan pertumbuhan janin.', 'Gain is below the range: review diet, nausea/vomiting and fetal growth.') : t('Kenaikan di atas anjuran: evaluasi pola makan, aktivitas, dan skrining diabetes gestasional / preeklampsia (bengkak mendadak).', 'Gain is above the range: review diet, activity, and screen for gestational diabetes / pre-eclampsia (sudden swelling).')}</p>}
          <div className="rounded-xl border p-3">
            <div className="mb-2 flex items-center justify-between"><p className="text-sm font-medium">{t('Grafik kenaikan BB', 'Weight-gain chart')}</p><button type="button" onClick={add} className="inline-flex h-8 items-center gap-1 rounded-lg bg-brand-fill px-3 text-xs font-medium text-brand-ink"><Plus className="size-3.5" />{t('Catat timbangan ini', 'Log this weigh-in')}</button></div>
            <svg viewBox={`0 0 ${W} ${Hh}`} className="w-full" role="img" aria-label={t('Grafik kenaikan berat badan', 'Weight-gain chart')}>
              {[0, 5, 10, 15, 20, 25].filter((k) => k < ymax).map((k) => <g key={k}><line x1={L} x2={W - 8} y1={Y(k)} y2={Y(k)} stroke="currentColor" strokeOpacity={0.12} /><text x={L - 4} y={Y(k) + 3} fontSize={10} textAnchor="end" fill="currentColor" opacity={0.6}>{k}</text></g>)}
              {[0, 13, 20, 28, 36, 40].map((k) => <text key={k} x={X(k)} y={Hh - 10} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.6}>{k}</text>)}
              <text x={W - 8} y={Hh - 10} fontSize={10} textAnchor="end" fill="currentColor" opacity={0.6}>{t('mgg', 'wk')}</text>
              {!s.twins && <polygon points={poly} fill="var(--brand-2)" fillOpacity={0.18} stroke="var(--brand-2)" strokeOpacity={0.5} />}
              {s.log.length > 1 && <polyline points={s.log.map((x) => `${X(x.week)},${Y(x.kg - pre)}`).join(' ')} fill="none" stroke="currentColor" strokeWidth={1.5} />}
              {s.log.map((x) => <circle key={x.week} cx={X(x.week)} cy={Y(x.kg - pre)} r={4} fill="currentColor" />)}
              {now && w > 0 && <circle cx={X(w)} cy={Y(gain)} r={5} fill="none" stroke="var(--brand-2)" strokeWidth={2} />}
            </svg>
            {s.log.length > 0 && <ul className="mt-2 flex flex-wrap gap-1.5 text-xs">{s.log.map((x) => <li key={x.week} className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5">{t(`mgg ${x.week}`, `wk ${x.week}`)}: {fmt(x.kg, 1)} kg<button type="button" onClick={() => setS({ ...s, log: s.log.filter((y) => y.week !== x.week) })} aria-label={t('Hapus', 'Delete')}><Trash2 className="size-3" /></button></li>)}</ul>}
          </div>
          <Note>{t('Kategori IMT memakai batas WHO seperti dalam pedoman IOM. Catatan timbangan tersimpan hanya di browser ini.', 'BMI groups use the WHO cut-offs as in the IOM guideline. Weigh-ins stay only in this browser.')}</Note>
        </>
      )}
      <MedDisclaimer source="Institute of Medicine & National Research Council. Weight Gain During Pregnancy: Reexamining the Guidelines. 2009 (Tabel S-1); ACOG Committee Opinion 548 (2013, ditegaskan ulang). Kenaikan trimester pertama 0,5–2 kg." />
    </div>
  )
}
