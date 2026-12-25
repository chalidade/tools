import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Lumen method: N = E·A / (Φ·CU·MF). The room index k = L·W / (h·(L+W)),
// h = lamp height above the working plane, sets the utilisation factor (a
// typical curve for light walls and ceiling); MF from how clean the room
// stays. Then a near-square grid layout, the lux it gives, the power density
// and the monthly electricity cost.

const ROOMS: [string, string, number][] = [
  ['Teras, garasi', 'Porch, garage', 60],
  ['Kamar tidur', 'Bedroom', 150],
  ['Ruang tamu / keluarga', 'Living / family room', 150],
  ['Ruang makan', 'Dining room', 200],
  ['Dapur', 'Kitchen', 250],
  ['Kamar mandi', 'Bathroom', 250],
  ['Kantor / ruang kerja', 'Office / workroom', 350],
  ['Ruang rapat', 'Meeting room', 300],
  ['Ruang kelas', 'Classroom', 350],
  ['Toko / ritel', 'Shop / retail', 300],
  ['Gudang', 'Warehouse', 150],
  ['Ruang gambar / jahit detail', 'Drawing / fine sewing', 750],
]
const LAMPS: [string, number, number][] = [
  ['LED bulb 5 W', 5, 500],
  ['LED bulb 9 W', 9, 900],
  ['LED bulb 12 W', 12, 1200],
  ['LED bulb 15 W', 15, 1500],
  ['Downlight LED 9 W', 9, 800],
  ['Downlight LED 12 W', 12, 1100],
  ['TL LED 18 W (120 cm)', 18, 1800],
  ['Panel LED 36 W 60×60', 36, 3600],
]
// Utilisation factor by room index, light ceiling and walls, direct luminaire.
const CU: [number, number][] = [[0.6, 0.33], [0.8, 0.4], [1, 0.45], [1.25, 0.5], [1.5, 0.54], [2, 0.6], [2.5, 0.63], [3, 0.66], [4, 0.7], [5, 0.72]]
function utilisation(k: number) {
  if (k <= CU[0][0]) return CU[0][1]
  for (let i = 1; i < CU.length; i++)
    if (k <= CU[i][0]) {
      const [k0, u0] = CU[i - 1], [k1, u1] = CU[i]
      return u0 + ((u1 - u0) * (k - k0)) / (k1 - k0)
    }
  return CU[CU.length - 1][1]
}
const MF: Record<string, number> = { bersih: 0.8, normal: 0.7, kotor: 0.6 }

interface S { room: string; lux: string; l: string; w: string; h: string; plane: string; lamp: string; lm: string; watt: string; mf: string; hours: string; tariff: string }

export default function Lux() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-pencahayaan-ruang', () => ({ room: '6', lux: '350', l: '6', w: '4', h: '3', plane: '0.75', lamp: '6', lm: '1800', watt: '18', mf: 'normal', hours: '10', tariff: '1444.70' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const L = num(s.l), Wd = num(s.w)
  const A = L * Wd
  const hm = Math.max(0.1, num(s.h) - num(s.plane))
  const k = L > 0 && Wd > 0 ? (L * Wd) / (hm * (L + Wd)) : 0
  const cu = utilisation(k)
  const mf = MF[s.mf]
  const lm = num(s.lm)
  const exact = lm > 0 ? (num(s.lux) * A) / (lm * cu * mf) : 0
  // Grid: columns along the length, rows along the width, at least N lamps.
  const valid = A > 0 && lm > 0
  const n = Math.max(1, Math.ceil(exact - 1e-9))
  const cols = valid ? Math.max(1, Math.round(Math.sqrt((n * L) / Wd))) : 0
  const rows = valid ? Math.ceil(n / cols) : 0
  const gridN = cols * rows
  const achieved = A > 0 ? (gridN * lm * cu * mf) / A : 0
  const watts = gridN * num(s.watt)
  const kwh = (watts * num(s.hours) * 30) / 1000

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm">
        <span>{t('Fungsi ruang', 'Room use')}</span>
        <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.room} onChange={(e) => setS({ ...s, room: e.target.value, lux: String(ROOMS[+e.target.value][2]) })}>
          {ROOMS.map(([id, en, lx], i) => <option key={i} value={i}>{t(id, en)} · {lx} lux</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Field label={t('Target kuat cahaya (lux)', 'Target illuminance (lux)')} value={s.lux} onChange={set('lux')} />
        <Field label={t('Panjang ruang (m)', 'Room length (m)')} value={s.l} onChange={set('l')} />
        <Field label={t('Lebar ruang (m)', 'Room width (m)')} value={s.w} onChange={set('w')} />
        <Field label={t('Tinggi lampu (m)', 'Lamp height (m)')} value={s.h} onChange={set('h')} />
        <Field label={t('Bidang kerja (m)', 'Working plane (m)')} value={s.plane} onChange={set('plane')} hint={t('meja 0,75; lantai 0', 'desk 0.75; floor 0')} />
      </div>
      <label className="block space-y-1 text-sm">
        <span>{t('Lampu', 'Lamp')}</span>
        <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.lamp} onChange={(e) => { const [, w, l] = LAMPS[+e.target.value]; setS({ ...s, lamp: e.target.value, watt: String(w), lm: String(l) }) }}>
          {LAMPS.map(([name, , l], i) => <option key={i} value={i}>{name} · {l} lm</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Lumen per titik', 'Lumens per fitting')} value={s.lm} onChange={set('lm')} hint={t('lihat kemasan lampu', 'see the lamp box')} />
        <Field label={t('Daya per titik (W)', 'Watts per fitting')} value={s.watt} onChange={set('watt')} />
        <Field label={t('Nyala per hari (jam)', 'Hours per day')} value={s.hours} onChange={set('hours')} />
        <Field label={t('Tarif listrik (Rp/kWh)', 'Tariff (Rp/kWh)')} value={s.tariff} onChange={set('tariff')} />
      </div>
      <Segmented label={t('Kebersihan ruang (faktor perawatan)', 'Room cleanliness (maintenance factor)')} value={s.mf} options={[{ value: 'bersih', label: t('Bersih 0,8', 'Clean 0.8') }, { value: 'normal', label: 'Normal 0,7' }, { value: 'kotor', label: t('Berdebu 0,6', 'Dusty 0.6') }]} onChange={set('mf')} />
      <Stats cols={4}>
        <Stat label={t('Jumlah titik lampu', 'Fittings needed')} value={fmt(gridN, 0)} tone="good" sub={t(`hitungan ${fmt(exact, 2)}`, `exact ${fmt(exact, 2)}`)} />
        <Stat label={t('Susunan', 'Layout')} value={`${cols} × ${rows}`} sub={cols && rows ? t(`jarak ${fmt(L / cols, 2)} × ${fmt(Wd / rows, 2)} m`, `spacing ${fmt(L / cols, 2)} × ${fmt(Wd / rows, 2)} m`) : undefined} />
        <Stat label={t('Kuat cahaya tercapai', 'Illuminance achieved')} value={`${fmt(achieved, 0)} lux`} tone={achieved >= num(s.lux) ? 'good' : 'bad'} />
        <Stat label={t('Indeks ruang k / CU', 'Room index k / CU')} value={`${fmt(k, 2)} / ${fmt(cu, 2)}`} />
        <Stat label={t('Daya total', 'Total power')} value={`${fmt(watts, 0)} W`} sub={A ? `${fmt(watts / A, 1)} W/m²` : undefined} />
        <Stat label={t('Energi per bulan', 'Energy per month')} value={`${fmt(kwh, 1)} kWh`} />
        <Stat label={t('Biaya per bulan', 'Cost per month')} value={rp(kwh * num(s.tariff))} />
        <Stat label={t('Luas ruang', 'Room area')} value={`${fmt(A, 2)} m²`} />
      </Stats>
      {cols > 0 && rows > 0 && L > 0 && Wd > 0 && (
        <svg viewBox={`-0.3 -0.3 ${L + 0.6} ${Wd + 0.6}`} className="max-h-72 w-full rounded-lg border bg-card" role="img" aria-label={t('Denah titik lampu', 'Lamp layout')}>
          <rect x={0} y={0} width={L} height={Wd} fill="none" stroke="currentColor" strokeWidth={0.04} />
          {Array.from({ length: cols * rows }, (_, i) => {
            const cx = (L / cols) * ((i % cols) + 0.5), cy = (Wd / rows) * (Math.floor(i / cols) + 0.5)
            return <circle key={i} cx={cx} cy={cy} r={Math.min(L, Wd) * 0.035} fill="var(--brand-2)" />
          })}
        </svg>
      )}
      <Note>{t('Target lux adalah acuan umum yang sejalan dengan SNI 6197 tentang konservasi energi pencahayaan; cek tabel terbaru untuk proyek resmi. Faktor utilisasi memakai kurva tipikal untuk plafon dan dinding terang; dinding gelap butuh lebih banyak lampu. Titik pinggir sebaiknya berjarak setengah jarak antar lampu dari dinding, seperti pada denah.', 'Target lux values are a general guide in line with Indonesia’s SNI 6197 lighting energy standard; check the latest table for formal projects. The utilisation factor uses a typical curve for a light ceiling and walls; dark walls need more lamps. Edge fittings sit half a spacing from the wall, as in the layout.')}</Note>
    </div>
  )
}
