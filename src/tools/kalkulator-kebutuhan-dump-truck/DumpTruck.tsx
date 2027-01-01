import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Truck fleet for one excavator: bucket size and fill, excavator cycle,
// truck capacity, haul distance and speeds loaded and empty, dump and
// spotting times → passes per truck, loading time, truck cycle, the number
// of trucks to keep the excavator busy, match factor, and hourly output.

interface S { q: string; fill: string; ctx: string; cap: string; dist: string; vFull: string; vEmpty: string; dump: string; spot: string; eff: string }

export default function DumpTruck() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-kebutuhan-dump-truck', () => ({ q: '0.93', fill: '1.0', ctx: '18', cap: '10', dist: '2', vFull: '20', vEmpty: '30', dump: '1', spot: '0.5', eff: '0.75' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const perBucket = dec(s.q) * dec(s.fill)
  const passes = perBucket ? Math.max(1, Math.round(dec(s.cap) / perBucket)) : 0
  const load = (passes * dec(s.ctx)) / 60 // minutes
  const haul = dec(s.vFull) ? (dec(s.dist) / dec(s.vFull)) * 60 : 0
  const back = dec(s.vEmpty) ? (dec(s.dist) / dec(s.vEmpty)) * 60 : 0
  const cycle = load + haul + dec(s.dump) + back + dec(s.spot)
  const exact = load ? cycle / load : 0
  const trucks = Math.ceil(exact - 1e-9)
  const mf = trucks && cycle ? (trucks * load) / cycle : 0
  const payload = passes * perBucket
  const perTruckHour = cycle ? (60 / cycle) * payload * dec(s.eff) : 0
  const fleet = Math.min(trucks * perTruckHour, (60 / (load || 1)) * payload * dec(s.eff))

  return (
    <div className="space-y-5">
      <p className="text-sm font-medium">{t('Excavator', 'Excavator')}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Kapasitas bucket (m³)', 'Bucket capacity (m³)')} value={s.q} onChange={set('q')} />
        <Field label={t('Faktor isi bucket', 'Bucket fill factor')} value={s.fill} onChange={set('fill')} />
        <Field label={t('Waktu siklus (detik)', 'Cycle time (s)')} value={s.ctx} onChange={set('ctx')} />
        <Field label={t('Efisiensi kerja', 'Job efficiency')} value={s.eff} onChange={set('eff')} hint="0,67–0,83" />
      </div>
      <p className="text-sm font-medium">{t('Dump truck', 'Dump truck')}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Kapasitas bak (m³ lepas)', 'Body capacity (loose m³)')} value={s.cap} onChange={set('cap')} />
        <Field label={t('Jarak angkut sekali jalan (km)', 'One-way haul (km)')} value={s.dist} onChange={set('dist')} />
        <Field label={t('Kecepatan isi (km/jam)', 'Loaded speed (km/h)')} value={s.vFull} onChange={set('vFull')} />
        <Field label={t('Kecepatan kosong (km/jam)', 'Empty speed (km/h)')} value={s.vEmpty} onChange={set('vEmpty')} />
        <Field label={t('Waktu buang (menit)', 'Dump time (min)')} value={s.dump} onChange={set('dump')} />
        <Field label={t('Waktu manuver/antre (menit)', 'Spot & queue time (min)')} value={s.spot} onChange={set('spot')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Jumlah truk', 'Trucks needed')} value={String(trucks)} tone="good" sub={t(`hitungan pas ${fmt(exact, 2)}`, `exact ${fmt(exact, 2)}`)} />
        <Stat label={t('Bucket per truk', 'Passes per truck')} value={String(passes)} sub={t(`muatan ${fmt(payload, 1)} m³`, `payload ${fmt(payload, 1)} m³`)} />
        <Stat label={t('Waktu muat', 'Loading time')} value={`${fmt(load, 1)} ${t('menit', 'min')}`} />
        <Stat label={t('Siklus truk', 'Truck cycle')} value={`${fmt(cycle, 1)} ${t('menit', 'min')}`} sub={t(`angkut ${fmt(haul, 1)} + kembali ${fmt(back, 1)}`, `haul ${fmt(haul, 1)} + return ${fmt(back, 1)}`)} />
        <Stat label="Match factor" value={fmt(mf, 2)} tone={mf >= 0.9 && mf <= 1.1 ? 'good' : 'bad'} sub={mf < 1 ? t('excavator sesekali menunggu truk', 'excavator waits for trucks at times') : t('truk sesekali antre', 'trucks queue at times')} />
        <Stat label={t('Produksi armada', 'Fleet output')} value={`${fmt(fleet, 0)} m³/${t('jam', 'h')}`} sub={t('m³ lepas', 'loose m³')} />
        <Stat label={t('Dengan 1 truk lebih sedikit', 'With one truck fewer')} value={trucks > 1 ? `MF ${fmt(((trucks - 1) * load) / cycle, 2)}` : '–'} />
      </Stats>
      <Note>{t('Jumlah truk = siklus truk ÷ waktu muat, dibulatkan ke atas. Match factor = (jumlah truk × waktu muat) ÷ siklus truk; 1 berarti seimbang. Kecepatan rata-rata di jalan tambang biasanya 15–25 km/jam bermuatan dan 25–40 km/jam kosong, tergantung tanjakan dan kondisi jalan.', 'Trucks = truck cycle ÷ loading time, rounded up. Match factor = (trucks × loading time) ÷ truck cycle; 1 means balanced. Average haul road speeds are typically 15–25 km/h loaded and 25–40 km/h empty, depending on grades and road condition.')}</Note>
    </div>
  )
}
