import { Field, Note, Stat, Stats, fmt, num } from '@/components/tool/Form'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Building coverage (KDB), floor area ratio (KLB) and green area (KDH) from
// the local zoning plan: land area → largest ground floor, largest total
// floor area, the number of floors that fits, minimum green area; plus a
// setback-limited buildable footprint, and a check of a planned design.

interface S { land: string; front: string; depth: string; kdb: string; klb: string; kdh: string; gsb: string; side: string; back: string; planGround: string; planTotal: string; planGreen: string }

export default function Kdb() {
  const t = useT()
  const [s, setS] = useSaved<S>('hitung-kdb-dan-klb', () => ({ land: '', front: '10', depth: '20', kdb: '60', klb: '1.2', kdh: '20', gsb: '4', side: '0', back: '2', planGround: '110', planTotal: '200', planGreen: '45' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const land = num(s.land) || num(s.front) * num(s.depth)
  const maxGround = (land * num(s.kdb)) / 100
  const maxTotal = land * num(s.klb)
  const minGreen = (land * num(s.kdh)) / 100
  const floors = maxGround > 0 ? maxTotal / maxGround : 0
  const setbackFoot = Math.max(0, num(s.front) - 2 * num(s.side)) * Math.max(0, num(s.depth) - num(s.gsb) - num(s.back))
  const footprint = num(s.front) > 0 && num(s.depth) > 0 ? Math.min(maxGround, setbackFoot) : maxGround
  const pg = num(s.planGround), pt = num(s.planTotal), pgr = num(s.planGreen)
  const ok = (v: number, lim: number, more = false) => (v <= 0 ? undefined : (more ? v >= lim : v <= lim) ? 'good' : 'bad') as 'good' | 'bad' | undefined

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Lebar muka kavling (m)', 'Plot frontage (m)')} value={s.front} onChange={set('front')} />
        <Field label={t('Panjang/kedalaman kavling (m)', 'Plot depth (m)')} value={s.depth} onChange={set('depth')} />
        <Field label={t('Atau luas tanah (m²)', 'Or land area (m²)')} value={s.land} onChange={set('land')} placeholder={fmt(num(s.front) * num(s.depth), 0)} hint={t('kosongkan untuk lebar × panjang', 'blank = frontage × depth')} />
        <Field label="KDB (%)" value={s.kdb} onChange={set('kdb')} hint={t('Koefisien Dasar Bangunan', 'Building coverage ratio')} />
        <Field label="KLB" value={s.klb} onChange={set('klb')} hint={t('Koefisien Lantai Bangunan, mis. 1,2', 'Floor area ratio, e.g. 1.2')} />
        <Field label="KDH (%)" value={s.kdh} onChange={set('kdh')} hint={t('Koefisien Dasar Hijau', 'Green area ratio')} />
        <Field label={t('GSB depan (m)', 'Front setback (m)')} value={s.gsb} onChange={set('gsb')} />
        <Field label={t('Jarak samping tiap sisi (m)', 'Side setback each (m)')} value={s.side} onChange={set('side')} />
        <Field label={t('Jarak belakang (m)', 'Rear setback (m)')} value={s.back} onChange={set('back')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Luas tanah', 'Land area')} value={`${fmt(land, 2)} m²`} />
        <Stat label={t('Lantai dasar maks. (KDB)', 'Max ground floor (KDB)')} value={`${fmt(maxGround, 2)} m²`} />
        <Stat label={t('Total lantai maks. (KLB)', 'Max total floor area (KLB)')} value={`${fmt(maxTotal, 2)} m²`} />
        <Stat label={t('Ruang hijau min. (KDH)', 'Min green area (KDH)')} value={`${fmt(minGreen, 2)} m²`} />
        <Stat label={t('Jumlah lantai bila dasar penuh', 'Floors at full coverage')} value={fmt(floors, 2)} sub={t(`≈ ${Math.floor(floors + 1e-9)} lantai penuh`, `≈ ${Math.floor(floors + 1e-9)} full floors`)} />
        <Stat label={t('Tapak dalam garis sempadan', 'Footprint within setbacks')} value={`${fmt(setbackFoot, 2)} m²`} />
        <Stat label={t('Tapak yang boleh dibangun', 'Buildable footprint')} value={`${fmt(footprint, 2)} m²`} sub={t('terkecil dari KDB dan sempadan', 'smaller of KDB and setbacks')} tone="good" />
        <Stat label={t('Sisa tanah tak terbangun', 'Unbuilt land')} value={`${fmt(land - footprint, 2)} m²`} />
      </Stats>
      <fieldset className="space-y-3 rounded-lg border p-3">
        <legend className="px-1 text-sm font-medium">{t('Cek rancangan', 'Check a design')}</legend>
        <div className="grid grid-cols-3 gap-3">
          <Field label={t('Luas lantai dasar (m²)', 'Ground floor (m²)')} value={s.planGround} onChange={set('planGround')} />
          <Field label={t('Total luas semua lantai (m²)', 'Total floor area (m²)')} value={s.planTotal} onChange={set('planTotal')} />
          <Field label={t('Luas taman/resapan (m²)', 'Green area (m²)')} value={s.planGreen} onChange={set('planGreen')} />
        </div>
        <Stats cols={3}>
          <Stat label={t('KDB rancangan', 'Design coverage')} value={land ? `${fmt((pg / land) * 100, 1)}%` : '–'} tone={ok(pg, footprint)} sub={pg > footprint ? t(`lebih ${fmt(pg - footprint, 1)} m²`, `${fmt(pg - footprint, 1)} m² over`) : t('memenuhi', 'complies')} />
          <Stat label={t('KLB rancangan', 'Design FAR')} value={land ? fmt(pt / land, 2) : '–'} tone={ok(pt, maxTotal)} sub={pt > maxTotal ? t(`lebih ${fmt(pt - maxTotal, 1)} m²`, `${fmt(pt - maxTotal, 1)} m² over`) : t('memenuhi', 'complies')} />
          <Stat label={t('KDH rancangan', 'Design green ratio')} value={land ? `${fmt((pgr / land) * 100, 1)}%` : '–'} tone={ok(pgr, minGreen, true)} sub={pgr < minGreen ? t(`kurang ${fmt(minGreen - pgr, 1)} m²`, `${fmt(minGreen - pgr, 1)} m² short`) : t('memenuhi', 'complies')} />
        </Stats>
      </fieldset>
      <Note>{t('Angka KDB, KLB, KDH dan GSB berbeda per zona dan per daerah. Cek di Rencana Detail Tata Ruang (RDTR) setempat, Keterangan Rencana Kota (KRK/KKPR) atau portal tata ruang daerahmu sebelum mengajukan PBG. Total luas lantai untuk KLB umumnya tidak menghitung ruang terbuka seperti carport tanpa dinding; aturan persisnya ikut perda.', 'KDB, KLB, KDH and setback values differ by zone and region. Check the local detailed spatial plan (RDTR), the city planning statement (KRK/KKPR) or your region’s spatial-planning portal before applying for a building approval (PBG). Open areas such as a wall-less carport are often not counted in the floor area; the exact rule follows local regulation.')}</Note>
    </div>
  )
}
