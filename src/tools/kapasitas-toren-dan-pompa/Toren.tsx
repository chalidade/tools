import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Water tank and pump sizing for a house, boarding house or small
// building: occupants × daily use (by building type) → daily demand, roof
// tank (toren) size for the chosen hours of reserve, rounded up to sizes
// sold, a ground tank for days of storage, the peak flow and the pump's
// head and power (lifting to the roof tank, with pipe losses).

const USE: Record<string, [string, string, number]> = {
  rumah: ['Rumah tinggal', 'House', 120],
  rumahMewah: ['Rumah mewah', 'Large house', 250],
  kos: ['Kos / asrama', 'Boarding house', 100],
  kantor: ['Kantor (per pegawai)', 'Office (per worker)', 50],
  sekolah: ['Sekolah (per murid)', 'School (per pupil)', 40],
  masjid: ['Masjid (per jemaah, wudu)', 'Mosque (per worshipper, ablution)', 5],
}
const SIZES = [300, 500, 550, 700, 1000, 1050, 1200, 1550, 2000, 2250, 3000, 4000, 5000, 6000, 8000, 10000]

interface S { type: string; people: string; lpp: string; reserve: string; ground: '0' | '1'; days: string; height: string; len: string }

export default function Toren() {
  const t = useT()
  const [s, setS] = useSaved<S>('kapasitas-toren-dan-pompa', () => ({ type: 'rumah', people: '5', lpp: '120', reserve: '100', ground: '0', days: '1', height: '9', len: '20' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const daily = dec(s.people) * dec(s.lpp)
  // Roof tank holds a share of the day's use; peak hour ≈ 1.5 × average over 12 active hours.
  const roof = (daily * dec(s.reserve)) / 100
  const roofSize = SIZES.find((x) => x >= roof) ?? Math.ceil(roof / 1000) * 1000
  const ground = s.ground === '1' ? daily * Math.max(dec(s.days), 0) : 0
  const groundSize = ground ? (SIZES.find((x) => x >= ground) ?? Math.ceil(ground / 1000) * 1000) : 0
  // Pump refills the roof tank in about 1 hour, never less than the peak flow.
  const peak = (daily / 12) * 1.5
  const q = Math.max(peak, roofSize) / 60 // L/min
  const head = dec(s.height) + dec(s.len) * 0.1 + 2
  const watt = (1000 * 9.81 * (q / 60000) * head) / 0.45
  const PUMPS = [125, 200, 250, 350, 500, 750, 1100]
  const pump = PUMPS.find((p) => p >= watt) ?? Math.ceil(watt / 100) * 100

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-sm"><span>{t('Jenis bangunan', 'Building type')}</span>
          <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.type} onChange={(e) => setS({ ...s, type: e.target.value, lpp: String(USE[e.target.value][2]) })}>
            {Object.entries(USE).map(([k, [id, en]]) => <option key={k} value={k}>{t(id, en)}</option>)}
          </select>
        </label>
        <Segmented label={t('Pakai tandon bawah?', 'Ground tank?')} value={s.ground} options={[{ value: '0', label: t('Tidak (PDAM/sumur langsung)', 'No (mains/well direct)') }, { value: '1', label: t('Ya', 'Yes') }]} onChange={set('ground')} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Jumlah penghuni', 'Occupants')} value={s.people} onChange={set('people')} />
        <Field label={t('Pemakaian (L/orang/hari)', 'Use (L/person/day)')} value={s.lpp} onChange={set('lpp')} />
        <Field label={t('Cadangan toren (% harian)', 'Roof tank (% of daily)')} value={s.reserve} onChange={set('reserve')} hint={t('umum 50–100%', 'typically 50–100%')} />
        {s.ground === '1' && <Field label={t('Simpanan tandon bawah (hari)', 'Ground storage (days)')} value={s.days} onChange={set('days')} />}
        <Field label={t('Tinggi pompa ke toren (m)', 'Pump to tank height (m)')} value={s.height} onChange={set('height')} hint={t('2 lantai + menara ±9 m', '2 floors + stand ≈ 9 m')} />
        <Field label={t('Panjang pipa dorong (m)', 'Delivery pipe length (m)')} value={s.len} onChange={set('len')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Kebutuhan harian', 'Daily demand')} value={`${fmt(daily, 0)} L`} sub={`${fmt(daily / 1000, 2)} m³`} />
        <Stat label={t('Toren atas', 'Roof tank')} value={`${fmt(roofSize, 0)} L`} tone="good" sub={t(`hitungan ${fmt(roof, 0)} L`, `computed ${fmt(roof, 0)} L`)} />
        {s.ground === '1' && <Stat label={t('Tandon bawah', 'Ground tank')} value={`${fmt(groundSize, 0)} L`} sub={t(`hitungan ${fmt(ground, 0)} L`, `computed ${fmt(ground, 0)} L`)} />}
        <Stat label={t('Debit pompa', 'Pump flow')} value={`${fmt(q, 0)} L/${t('menit', 'min')}`} sub={t(`isi toren ±1 jam`, `fills the tank in ≈ 1 h`)} />
        <Stat label={t('Head total', 'Total head')} value={`${fmt(head, 1)} m`} sub={t('tinggi + gesek pipa + 2 m', 'height + friction + 2 m')} />
        <Stat label={t('Daya pompa', 'Pump power')} value={`${pump} W`} tone="good" sub={t(`hitungan ${fmt(watt, 0)} W (efisiensi 45%)`, `computed ${fmt(watt, 0)} W (45% efficiency)`)} />
      </Stats>
      <Note>{t('Pemakaian per orang mengikuti angka umum perencanaan plambing (rumah ±120 L/hari). Pilih pompa yang kurvanya masih memberi debit di head total ini, bukan hanya dari watt; pompa sumur dangkal hanya sanggup menghisap ±9 m. Pompa pendorong (booster) dipakai bila toren tidak bisa diletakkan tinggi.', 'Per-person use follows common plumbing design figures (house ≈ 120 L/day). Pick a pump whose curve still gives this flow at the total head, not by watts alone; shallow-well pumps lift at most ≈ 9 m on suction. Use a booster pump when the tank cannot sit high.')}</Note>
    </div>
  )
}
