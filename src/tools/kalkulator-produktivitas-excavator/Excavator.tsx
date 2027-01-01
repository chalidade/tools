import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Excavator production: bucket capacity, bucket fill factor for the
// material, cycle time (or digging depth and swing angle corrections) and
// job efficiency → loose and bank m³ per hour, per shift and per month, and
// the hours needed for a target volume.

interface S { q: string; fill: string; ct: string; eff: string; swell: string; hours: string; days: string; target: string }
const FILL: [string, string, string][] = [['1.1', 'Tanah lunak / pasir basah', 'Soft soil / wet sand'], ['1.0', 'Tanah biasa', 'Common earth'], ['0.85', 'Tanah liat keras / kerikil', 'Hard clay / gravel'], ['0.7', 'Batu hasil ledakan', 'Blasted rock']]
const EFF: [string, string, string][] = [['0.83', 'Baik (50 menit/jam)', 'Good (50 min/h)'], ['0.75', 'Sedang (45 menit/jam)', 'Average (45 min/h)'], ['0.67', 'Kurang (40 menit/jam)', 'Poor (40 min/h)']]

export default function Excavator() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-produktivitas-excavator', () => ({ q: '0.93', fill: '1.0', ct: '18', eff: '0.75', swell: '25', hours: '10', days: '25', target: '50000' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const ct = dec(s.ct)
  const perBucket = dec(s.q) * dec(s.fill)
  const loose = ct ? (perBucket * 3600 * dec(s.eff)) / ct : 0
  const sw = dec(s.swell) / 100
  const bank = loose / (1 + sw)
  const shift = bank * dec(s.hours)
  const month = shift * dec(s.days)
  const need = bank ? dec(s.target) / bank : 0

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Kapasitas bucket (m³)', 'Bucket capacity (m³)')} value={s.q} onChange={set('q')} hint={t('heaped, dari spesifikasi', 'heaped, from the spec')} />
        <Field label={t('Waktu siklus (detik)', 'Cycle time (s)')} value={s.ct} onChange={set('ct')} hint={t('gali, ayun, buang, kembali', 'dig, swing, dump, return')} />
        <Field label={t('Faktor pengembangan (%)', 'Swell (%)')} value={s.swell} onChange={set('swell')} hint={t('tanah 20–30%, batu 40–60%', 'earth 20–30%, rock 40–60%')} />
        <Field label={t('Jam kerja per hari', 'Working hours per day')} value={s.hours} onChange={set('hours')} />
      </div>
      <Segmented label={t('Faktor isi bucket', 'Bucket fill factor')} value={s.fill} options={FILL.map(([v, id, en]) => ({ value: v, label: `${t(id, en)} · ${v}` }))} onChange={set('fill')} />
      <Segmented label={t('Efisiensi kerja', 'Job efficiency')} value={s.eff} options={EFF.map(([v, id, en]) => ({ value: v, label: t(id, en) }))} onChange={set('eff')} />
      <Stats cols={4}>
        <Stat label={t('Produksi per jam (lepas)', 'Hourly output (loose)')} value={`${fmt(loose, 1)} LCM`} sub={t(`${fmt(perBucket, 2)} m³ per bucket × ${fmt(ct ? 3600 / ct : 0, 0)} siklus/jam`, `${fmt(perBucket, 2)} m³ per bucket × ${fmt(ct ? 3600 / ct : 0, 0)} cycles/h`)} />
        <Stat label={t('Produksi per jam (asli)', 'Hourly output (bank)')} value={`${fmt(bank, 1)} BCM`} tone="good" />
        <Stat label={t('Per hari', 'Per day')} value={`${fmt(shift, 0)} BCM`} />
        <Stat label={t('Per bulan', 'Per month')} value={`${fmt(month, 0)} BCM`} sub={t(`${s.days} hari kerja`, `${s.days} working days`)} />
      </Stats>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Hari kerja per bulan', 'Working days per month')} value={s.days} onChange={set('days')} />
        <Field label={t('Target volume (BCM)', 'Target volume (BCM)')} value={s.target} onChange={set('target')} />
      </div>
      <Stats cols={2}>
        <Stat label={t('Jam alat yang dibutuhkan', 'Machine hours needed')} value={`${fmt(need, 0)} ${t('jam', 'h')}`} />
        <Stat label={t('Lama pekerjaan', 'Job duration')} value={`${fmt(dec(s.hours) ? need / dec(s.hours) : 0, 1)} ${t('hari', 'days')}`} sub={t('dengan 1 unit', 'with one unit')} />
      </Stats>
      <Note>{t('Q = q × faktor isi × 3600 ÷ waktu siklus × efisiensi (dalam m³ lepas/LCM); dibagi (1 + faktor pengembangan) untuk m³ asli/BCM. Ukur waktu siklus di lapangan dengan stopwatch, rata-rata 10 siklus. Kedalaman gali dan sudut ayun yang besar memperlama siklus.', 'Q = q × fill factor × 3600 ÷ cycle time × efficiency (loose m³, LCM); divide by (1 + swell) for bank m³ (BCM). Time the cycle on site, averaging 10 cycles. Deep digging and wide swings lengthen it.')}</Note>
    </div>
  )
}
