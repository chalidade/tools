import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'

// Rough building cost per m²: building type and finish class give a base
// range (Java, late 2026, our own editable estimate), multiplied by a region
// factor and a storey factor (stairs, heavier structure), then the floor
// area → a low–high range and a split by work group.

const DATA_AS_OF = '2026-12'
const TYPES: [string, string, number, number][] = [
  ['Rumah sederhana', 'Simple house', 3_500_000, 4_500_000],
  ['Rumah menengah', 'Mid-range house', 4_500_000, 6_500_000],
  ['Rumah mewah', 'Luxury house', 7_000_000, 12_000_000],
  ['Ruko', 'Shophouse', 4_500_000, 6_000_000],
  ['Kantor kecil', 'Small office', 5_500_000, 8_000_000],
  ['Gudang baja', 'Steel warehouse', 2_500_000, 3_800_000],
  ['Renovasi ringan', 'Light renovation', 1_500_000, 2_500_000],
]
const REGIONS: [string, string, number][] = [
  ['Jawa', 'Java', 1],
  ['Bali & Nusa Tenggara Barat', 'Bali & West Nusa Tenggara', 1.08],
  ['Sumatra', 'Sumatra', 1.05],
  ['Kalimantan', 'Kalimantan', 1.12],
  ['Sulawesi', 'Sulawesi', 1.1],
  ['NTT & Maluku', 'East Nusa Tenggara & Maluku', 1.25],
  ['Papua', 'Papua', 1.6],
]
const SPLIT: [string, string, number][] = [
  ['Persiapan & tanah', 'Preparation & earthwork', 5],
  ['Struktur (pondasi, beton, atap)', 'Structure (footings, concrete, roof)', 32],
  ['Arsitektur (dinding, lantai, plafon, cat, kusen)', 'Architecture (walls, floors, ceilings, paint, frames)', 43],
  ['Mekanikal-elektrikal-plumbing', 'MEP (electrical, plumbing)', 15],
  ['Lain-lain & tak terduga', 'Other & contingency', 5],
]

interface S { type: string; region: string; area: string; floors: string; low: string; high: string; design: string }

export default function Biaya() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('estimasi-biaya-per-m', () => ({ type: '1', region: '0', area: '120', floors: '2', low: '', high: '', design: '0' }))
  const ty = TYPES[+s.type]
  const reg = REGIONS[+s.region][2]
  const floors = Math.max(1, Math.round(num(s.floors)))
  const storey = 1 + Math.min(0.15, (floors - 1) * 0.05)
  const lo = (num(s.low) || ty[2]) * reg * storey
  const hi = (num(s.high) || ty[3]) * reg * storey
  const A = num(s.area)
  const mid = ((lo + hi) / 2) * A
  const design = (mid * num(s.design)) / 100

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-sm"><span>{t('Tipe bangunan', 'Building type')}</span>
          <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.type} onChange={(e) => setS({ ...s, type: e.target.value, low: '', high: '' })}>
            {TYPES.map(([id, e], i) => <option key={i} value={i}>{en ? e : id}</option>)}
          </select>
        </label>
        <label className="block space-y-1 text-sm"><span>{t('Wilayah', 'Region')}</span>
          <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.region} onChange={(e) => setS({ ...s, region: e.target.value })}>
            {REGIONS.map(([id, e, f], i) => <option key={i} value={i}>{en ? e : id} · ×{f}</option>)}
          </select>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Total luas bangunan (m²)', 'Total floor area (m²)')} value={s.area} onChange={(v) => setS({ ...s, area: v })} />
        <Field label={t('Jumlah lantai', 'Storeys')} value={s.floors} onChange={(v) => setS({ ...s, floors: v })} />
        <Field label={t('Harga bawah per m² (Jawa)', 'Low price per m² (Java)')} value={s.low} onChange={(v) => setS({ ...s, low: v })} placeholder={String(ty[2])} />
        <Field label={t('Harga atas per m² (Jawa)', 'High price per m² (Java)')} value={s.high} onChange={(v) => setS({ ...s, high: v })} placeholder={String(ty[3])} />
      </div>
      <Segmented label={t('Jasa desain arsitek', 'Architect design fee')} value={s.design} options={[{ value: '0', label: t('Tanpa', 'None') }, { value: '3', label: '3%' }, { value: '5', label: '5%' }, { value: '7', label: '7%' }]} onChange={(v) => setS({ ...s, design: v })} />
      <Stats cols={4}>
        <Stat label={t('Biaya per m²', 'Cost per m²')} value={`${rp(lo)} – ${rp(hi)}`} sub={t(`wilayah ×${reg}, lantai ×${fmt(storey, 2)}`, `region ×${reg}, storeys ×${fmt(storey, 2)}`)} />
        <Stat label={t('Total kisaran', 'Total range')} value={`${rp(lo * A)} – ${rp(hi * A)}`} />
        <Stat label={t('Nilai tengah', 'Midpoint')} value={rp(mid)} tone="good" />
        <Stat label={t('Jasa desain', 'Design fee')} value={rp(design)} sub={t(`total ${rp(mid + design)}`, `total ${rp(mid + design)}`)} />
      </Stats>
      <div className="overflow-x-auto">
        <table className="w-full text-sm tabular-nums">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Kelompok pekerjaan', 'Work group')}</th><th className="text-right">%</th><th className="text-right">{t('Dari nilai tengah', 'Of the midpoint')}</th></tr></thead>
          <tbody className="divide-y">{SPLIT.map(([id, e, p]) => <tr key={id}><td className="py-1">{en ? e : id}</td><td className="text-right">{p}%</td><td className="text-right">{rp((mid * p) / 100)}</td></tr>)}</tbody>
        </table>
      </div>
      <Note>{t(`Kisaran harga adalah perkiraan kasar kami untuk Jawa per ${DATA_AS_OF}, bukan harga resmi. Isi harga bawah dan atas sendiri dari kontraktor setempat atau HSPK/harga satuan daerahmu untuk angka yang lebih tepat. Faktor wilayah mencerminkan ongkos angkut bahan; kota besar dan lokasi sulit dijangkau bisa jauh lebih mahal. Untuk anggaran rinci pakai RAB Sederhana.`, `The price ranges are our rough estimate for Java as of ${DATA_AS_OF}, not official prices. Type your own low and high prices from local contractors or your region’s unit price list for a closer figure. The region factor reflects material haulage; big cities and remote sites can cost much more. For a detailed budget use the Simple RAB tool.`)}</Note>
    </div>
  )
}
