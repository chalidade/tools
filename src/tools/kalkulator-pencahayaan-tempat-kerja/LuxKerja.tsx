import { Field, Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'

// Workplace lighting check: kind of work → minimum illuminance under
// Permenaker 5/2018, the number of measuring points for the room size
// (SNI 7062:2019 grid), and the lux readings typed in → average, minimum,
// uniformity and points below the standard.

const STD: [number, string, string][] = [
  [5, 'Penerangan darurat', 'Emergency lighting'],
  [20, 'Halaman dan jalan di lingkungan kerja', 'Yards and roads on site'],
  [50, 'Membedakan barang kasar: bahan kasar, gudang barang besar, pembakaran', 'Coarse objects: rough materials, bulk storage, furnaces'],
  [100, 'Membedakan barang kecil sepintas: mesin kasar, gudang barang kecil, perakitan kasar', 'Small objects at a glance: rough machining, small-parts storage, rough assembly'],
  [200, 'Membedakan barang kecil agak teliti: perakitan sedang, pekerjaan mesin biasa, pemeriksaan kasar', 'Small objects, some care: medium assembly, ordinary machining, rough inspection'],
  [300, 'Membedakan dengan teliti: kantor, membaca, menulis, perakitan halus, mesin halus', 'Careful work: offices, reading, writing, fine assembly, fine machining'],
  [500, 'Barang halus, kontras sedang, waktu lama: pemilihan warna, tekstil, perakitan sangat halus', 'Fine objects, medium contrast, long periods: colour matching, textiles, very fine assembly'],
  [1000, 'Barang sangat halus, kontras kurang, waktu lama: pekerjaan mikro, jam tangan, perhiasan', 'Very fine, low contrast, long periods: micro work, watchmaking, jewellery'],
]

interface S { std: string; l: string; w: string; readings: string }

export default function LuxKerja() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('kalkulator-pencahayaan-tempat-kerja', () => ({ std: '300', l: '12', w: '8', readings: '320 285 410 360 240 305 330 298 350' }))
  const need = Number(s.std)
  const area = dec(s.l) * dec(s.w)
  // SNI 7062:2019: points every 1 m (< 10 m²), 3 m (10–100 m²) or 6 m (> 100 m²).
  const step = area < 10 ? 1 : area <= 100 ? 3 : 6
  const nx = Math.max(1, Math.ceil(dec(s.l) / step)), ny = Math.max(1, Math.ceil(dec(s.w) / step))
  const vals = s.readings.split(/[\s;]+/).map((x) => parseFloat(x.replace(',', '.'))).filter((v) => Number.isFinite(v) && v >= 0)
  const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
  const min = vals.length ? Math.min(...vals) : 0
  const below = vals.filter((v) => v < need).length
  const ok = vals.length > 0 && avg >= need

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm"><span>{t('Jenis pekerjaan', 'Kind of work')}</span>
        <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.std} onChange={(e) => setS({ ...s, std: e.target.value })}>
          {STD.map(([lx, id, enT]) => <option key={lx} value={lx}>{lx} lux · {en ? enT : id}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Panjang ruang (m)', 'Room length (m)')} value={s.l} onChange={(v) => setS({ ...s, l: v })} />
        <Field label={t('Lebar ruang (m)', 'Room width (m)')} value={s.w} onChange={(v) => setS({ ...s, w: v })} />
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Hasil ukur lux meter (pisahkan dengan spasi atau baris)', 'Lux meter readings (separate with spaces or lines)')}</span>
        <textarea className={`${inputCls} min-h-20 tabular-nums`} value={s.readings} onChange={(e) => setS({ ...s, readings: e.target.value })} />
      </label>
      <Stats cols={4}>
        <Stat label={t('Standar minimum', 'Minimum standard')} value={`${need} lux`} />
        <Stat label={t('Rata-rata terukur', 'Measured average')} value={vals.length ? `${fmt(avg, 0)} lux` : '–'} tone={vals.length ? (ok ? 'good' : 'bad') : undefined} sub={vals.length ? (ok ? t('memenuhi', 'meets the standard') : t(`kurang ${fmt(need - avg, 0)} lux`, `${fmt(need - avg, 0)} lux short`)) : undefined} />
        <Stat label={t('Minimum / keseragaman', 'Minimum / uniformity')} value={vals.length ? `${fmt(min, 0)} lux` : '–'} sub={vals.length && avg ? t(`min/rata-rata ${fmt(min / avg, 2)} (baik ≥ 0,7)`, `min/avg ${fmt(min / avg, 2)} (good ≥ 0.7)`) : undefined} tone={vals.length && avg && min / avg < 0.7 ? 'bad' : undefined} />
        <Stat label={t('Titik di bawah standar', 'Points below standard')} value={`${below} / ${vals.length}`} tone={below ? 'bad' : 'good'} />
      </Stats>
      <div className="space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">{t(`Titik ukur untuk ${fmt(area, 1)} m²: ${nx * ny} titik, jarak ±${step} m`, `Measuring points for ${fmt(area, 1)} m²: ${nx * ny} points, ≈ ${step} m apart`)}</p>
        <div className="grid max-w-md gap-1" style={{ gridTemplateColumns: `repeat(${Math.min(nx, 12)}, minmax(0, 1fr))` }}>
          {Array.from({ length: Math.min(nx, 12) * Math.min(ny, 8) }, (_, i) => { const v = vals[i]; return <div key={i} className={`grid aspect-square place-items-center rounded border text-[10px] tabular-nums ${v === undefined ? 'text-muted-foreground' : v < need ? 'border-red-500 text-red-500' : 'border-brand-2 text-brand-2'}`}>{v === undefined ? i + 1 : fmt(v, 0)}</div> })}
        </div>
        <p className="text-xs text-muted-foreground">{t('Ukur di tengah tiap kotak, setinggi bidang kerja (±0,8 m dari lantai) atau di permukaan kerja; urutkan hasil sesuai nomor kotak.', 'Measure at the centre of each square, at work-plane height (≈ 0.8 m) or on the work surface; enter readings in square order.')}</p>
      </div>
      <Note>{t('Standar mengikuti tabel intensitas penerangan Permenaker No. 5 Tahun 2018 (nilai minimum). Jumlah titik ukur mengikuti SNI 7062:2019. Untuk penerangan setempat (meja kerja), ukur di permukaan kerja itu sendiri.', 'Standards follow the illuminance table of Permenaker No. 5 of 2018 (minimum values). Measuring points follow SNI 7062:2019. For local task lighting, measure on the work surface itself.')}</Note>
    </div>
  )
}
