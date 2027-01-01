import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Overall Equipment Effectiveness for one machine and shift: shift length,
// planned breaks, unplanned stops, ideal cycle time (or rate), total and
// rejected count → availability × performance × quality = OEE, against the
// 85% world-class mark, with the time lost to each of the three losses.

interface S { shift: string; breaks: string; down: string; cycle: string; unit: 'sec' | 'rate'; total: string; reject: string }

export default function Oee() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-oee', () => ({ shift: '480', breaks: '60', down: '47', cycle: '60', unit: 'rate', total: '19271', reject: '423' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const planned = Math.max(0, dec(s.shift) - dec(s.breaks))
  const run = Math.max(0, planned - dec(s.down))
  // Ideal minutes per unit, from seconds per unit or units per minute.
  const idealMin = s.unit === 'sec' ? dec(s.cycle) / 60 : dec(s.cycle) > 0 ? 1 / dec(s.cycle) : 0
  const total = dec(s.total), good = Math.max(0, total - dec(s.reject))
  const A = planned ? run / planned : 0
  const P = run ? (idealMin * total) / run : 0
  const Q = total ? good / total : 0
  const oee = A * P * Q
  const lossA = planned - run, lossP = run - idealMin * total, lossQ = idealMin * (total - good)
  const pct = (x: number) => `${fmt(x * 100, 1)}%`
  const bars: [string, number, string][] = [[t('Waktu produktif penuh', 'Fully productive time'), idealMin * good, 'bg-brand-fill'], [t('Rugi kualitas', 'Quality loss'), lossQ, 'bg-amber-400'], [t('Rugi kecepatan', 'Speed loss'), Math.max(0, lossP), 'bg-orange-500'], [t('Rugi ketersediaan', 'Availability loss'), lossA, 'bg-red-500']]

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Lama shift (menit)', 'Shift length (min)')} value={s.shift} onChange={set('shift')} />
        <Field label={t('Istirahat terencana (menit)', 'Planned breaks (min)')} value={s.breaks} onChange={set('breaks')} />
        <Field label={t('Downtime / mesin berhenti (menit)', 'Downtime / stops (min)')} value={s.down} onChange={set('down')} hint={t('rusak, setup, tunggu bahan', 'breakdowns, setup, waiting')} />
      </div>
      <Segmented label={t('Kecepatan ideal', 'Ideal speed')} value={s.unit} options={[{ value: 'rate', label: t('unit per menit', 'units per minute') }, { value: 'sec', label: t('detik per unit', 'seconds per unit') }]} onChange={(v) => setS({ ...s, unit: v as S['unit'] })} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={s.unit === 'rate' ? t('Unit per menit (ideal)', 'Units per minute (ideal)') : t('Detik per unit (ideal)', 'Seconds per unit (ideal)')} value={s.cycle} onChange={set('cycle')} />
        <Field label={t('Total produksi (unit)', 'Total count (units)')} value={s.total} onChange={set('total')} />
        <Field label={t('Reject / rework (unit)', 'Rejects / rework (units)')} value={s.reject} onChange={set('reject')} />
      </div>
      <Stats cols={4}>
        <Stat label="OEE" value={pct(oee)} tone={oee >= 0.85 ? 'good' : 'bad'} sub={oee >= 0.85 ? t('kelas dunia (≥ 85%)', 'world class (≥ 85%)') : oee >= 0.6 ? t('rata-rata industri (~60%)', 'typical (~60%)') : t('banyak ruang perbaikan', 'lots of room to improve')} />
        <Stat label={t('Ketersediaan', 'Availability')} value={pct(A)} sub={t(`${fmt(run, 0)} dari ${fmt(planned, 0)} menit jalan`, `${fmt(run, 0)} of ${fmt(planned, 0)} min running`)} tone={A >= 0.9 ? 'good' : 'bad'} />
        <Stat label={t('Performa', 'Performance')} value={pct(P)} sub={P > 1 ? t('di atas 100%: cek kecepatan ideal', 'over 100%: check the ideal speed') : t(`ideal ${fmt(idealMin * total, 0)} menit`, `ideal ${fmt(idealMin * total, 0)} min`)} tone={P >= 0.95 && P <= 1 ? 'good' : 'bad'} />
        <Stat label={t('Kualitas', 'Quality')} value={pct(Q)} sub={t(`${fmt(good, 0)} unit baik`, `${fmt(good, 0)} good units`)} tone={Q >= 0.99 ? 'good' : 'bad'} />
      </Stats>
      {planned > 0 && <div className="space-y-2">
        <p className="text-sm font-medium">{t('Ke mana waktu terencana habis', 'Where the planned time went')}</p>
        <div className="flex h-8 overflow-hidden rounded-lg border">{bars.map(([k, v, c]) => v > 0 && <div key={k} className={c} style={{ width: `${(v / planned) * 100}%` }} title={`${k}: ${fmt(v, 0)}`} />)}</div>
        <div className="grid gap-1 text-sm sm:grid-cols-2">{bars.map(([k, v, c]) => <div key={k} className="flex items-center gap-2"><span className={`size-3 rounded-sm ${c}`} /><span className="flex-1">{k}</span><span className="tabular-nums">{fmt(v, 0)} {t('menit', 'min')} · {fmt((v / planned) * 100, 1)}%</span></div>)}</div>
      </div>}
      <Note>{t('OEE = ketersediaan × performa × kualitas. Waktu terencana = shift − istirahat terencana; performa = (waktu siklus ideal × total produksi) ÷ waktu jalan; kualitas = unit baik ÷ total. Patokan kelas dunia 85% (90% × 95% × 99,9%).', 'OEE = availability × performance × quality. Planned time = shift − planned breaks; performance = (ideal cycle time × total count) ÷ run time; quality = good ÷ total. World class is 85% (90% × 95% × 99.9%).')}</Note>
    </div>
  )
}
