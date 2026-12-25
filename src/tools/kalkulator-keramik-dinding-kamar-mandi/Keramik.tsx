import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { tiles } from '@/tools/bahan-bangunan/calc'

// Bathroom tiling: walls (to a chosen height, less the door and window) and
// floor, each with its own tile size and box. Laying pattern sets the cutting
// waste; grout per m² from the joint size (kg/m² = (A+B)/(A·B) · w · d · 1.6,
// sizes in mm); bed either cement-sand mortar (bahan-bangunan coefficients)
// or tile adhesive at about 4 kg/m².

const PATTERNS: Record<string, [string, string, number]> = {
  lurus: ['Lurus', 'Straight', 5],
  selang: ['Selang-seling', 'Brick bond', 8],
  diagonal: ['Diagonal', 'Diagonal', 15],
  herringbone: ['Herringbone', 'Herringbone', 15],
}
interface S {
  l: string; w: string; h: string; door: string; window: string
  wallA: string; wallB: string; wallBox: string; wallPrice: string
  floorA: string; floorB: string; floorBox: string; floorPrice: string
  pattern: string; floorPattern: string; joint: string; bed: 'semen' | 'perekat'; bag: string
}
const grout = (aCm: number, bCm: number, jointMm: number, depthMm: number) => {
  const a = aCm * 10, b = bCm * 10
  return a > 0 && b > 0 ? ((a + b) / (a * b)) * jointMm * depthMm * 1.6 : 0
}

export default function Keramik() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-keramik-dinding-kamar-mandi', () => ({
    l: '2', w: '1.5', h: '2', door: '1.6', window: '0.24',
    wallA: '25', wallB: '40', wallBox: '11', wallPrice: '65000',
    floorA: '20', floorB: '20', floorBox: '25', floorPrice: '60000',
    pattern: 'lurus', floorPattern: 'lurus', joint: '2', bed: 'semen', bag: '50',
  }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const L = num(s.l), Wd = num(s.w), Hh = num(s.h)
  const wallArea = Math.max(0, 2 * (L + Wd) * Hh - num(s.door) - num(s.window))
  const floorArea = L * Wd
  const wallT = tiles(wallArea, num(s.wallA), num(s.wallB), num(s.wallBox), PATTERNS[s.pattern][2], num(s.bag) || 50)
  const floorT = tiles(floorArea, num(s.floorA), num(s.floorB), num(s.floorBox), PATTERNS[s.floorPattern][2], num(s.bag) || 50)
  const depth = (cm: number) => Math.min(8, Math.max(5, cm >= 40 ? 8 : 6))
  const groutKg = wallArea * grout(num(s.wallA), num(s.wallB), num(s.joint), depth(Math.max(num(s.wallA), num(s.wallB)))) + floorArea * grout(num(s.floorA), num(s.floorB), num(s.joint), depth(Math.max(num(s.floorA), num(s.floorB))))
  const groutKgUp = Math.ceil(groutKg * 1.1 * 10) / 10
  const adhesiveBags = Math.ceil(((wallArea + floorArea) * 4 * 1.1) / 25)
  const cost = (wallT ? wallT.boxes * num(s.wallPrice) : 0) + (floorT ? floorT.boxes * num(s.floorPrice) : 0)
  const patOpts = Object.entries(PATTERNS).map(([v, [id, en, w]]) => ({ value: v, label: `${t(id, en)} +${w}%` }))

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Field label={t('Panjang ruang (m)', 'Room length (m)')} value={s.l} onChange={set('l')} />
        <Field label={t('Lebar ruang (m)', 'Room width (m)')} value={s.w} onChange={set('w')} />
        <Field label={t('Tinggi keramik dinding (m)', 'Wall tiling height (m)')} value={s.h} onChange={set('h')} hint={t('umumnya 1,5–2,4 m', 'usually 1.5–2.4 m')} />
        <Field label={t('Luas pintu (m²)', 'Door area (m²)')} value={s.door} onChange={set('door')} />
        <Field label={t('Luas jendela/roster (m²)', 'Window area (m²)')} value={s.window} onChange={set('window')} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <fieldset className="space-y-3 rounded-lg border p-3">
          <legend className="px-1 text-sm font-medium">{t('Keramik dinding', 'Wall tiles')}</legend>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('Ukuran A (cm)', 'Size A (cm)')} value={s.wallA} onChange={set('wallA')} />
            <Field label={t('Ukuran B (cm)', 'Size B (cm)')} value={s.wallB} onChange={set('wallB')} />
            <Field label={t('Isi per dus', 'Per box')} value={s.wallBox} onChange={set('wallBox')} />
            <Field label={t('Harga per dus (Rp)', 'Price per box (Rp)')} value={s.wallPrice} onChange={set('wallPrice')} />
          </div>
          <Segmented label={t('Pola pasang', 'Pattern')} value={s.pattern} options={patOpts} onChange={set('pattern')} />
        </fieldset>
        <fieldset className="space-y-3 rounded-lg border p-3">
          <legend className="px-1 text-sm font-medium">{t('Keramik lantai', 'Floor tiles')}</legend>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('Ukuran A (cm)', 'Size A (cm)')} value={s.floorA} onChange={set('floorA')} />
            <Field label={t('Ukuran B (cm)', 'Size B (cm)')} value={s.floorB} onChange={set('floorB')} />
            <Field label={t('Isi per dus', 'Per box')} value={s.floorBox} onChange={set('floorBox')} />
            <Field label={t('Harga per dus (Rp)', 'Price per box (Rp)')} value={s.floorPrice} onChange={set('floorPrice')} />
          </div>
          <Segmented label={t('Pola pasang', 'Pattern')} value={s.floorPattern} options={patOpts} onChange={set('floorPattern')} />
        </fieldset>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Lebar nat (mm)', 'Joint width (mm)')} value={s.joint} onChange={set('joint')} />
        <Field label={t('Berat semen per sak (kg)', 'Cement bag (kg)')} value={s.bag} onChange={set('bag')} />
        <Segmented label={t('Alas pasang', 'Bed')} value={s.bed} options={[{ value: 'semen', label: t('Adukan semen-pasir', 'Cement-sand mortar') }, { value: 'perekat', label: t('Semen instan/perekat', 'Tile adhesive') }]} onChange={(v) => setS({ ...s, bed: v as S['bed'] })} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Luas dinding', 'Wall area')} value={`${fmt(wallArea, 2)} m²`} />
        <Stat label={t('Keramik dinding', 'Wall tiles')} value={wallT ? t(`${wallT.boxes} dus`, `${wallT.boxes} boxes`) : '–'} sub={wallT ? t(`${wallT.tiles} keping`, `${wallT.tiles} tiles`) : undefined} />
        <Stat label={t('Luas lantai', 'Floor area')} value={`${fmt(floorArea, 2)} m²`} />
        <Stat label={t('Keramik lantai', 'Floor tiles')} value={floorT ? t(`${floorT.boxes} dus`, `${floorT.boxes} boxes`) : '–'} sub={floorT ? t(`${floorT.tiles} keping`, `${floorT.tiles} tiles`) : undefined} />
        {s.bed === 'semen' ? (
          <>
            <Stat label={t('Semen alas', 'Bed cement')} value={t(`${(wallT?.cementBags ?? 0) + (floorT?.cementBags ?? 0)} sak`, `${(wallT?.cementBags ?? 0) + (floorT?.cementBags ?? 0)} bags`)} />
            <Stat label={t('Pasir alas', 'Bed sand')} value={`${fmt((wallT?.sandM3 ?? 0) + (floorT?.sandM3 ?? 0), 2)} m³`} />
          </>
        ) : (
          <Stat label={t('Perekat keramik', 'Tile adhesive')} value={t(`${adhesiveBags} sak 25 kg`, `${adhesiveBags} × 25 kg bags`)} sub={t('±4 kg/m² + 10%', '≈4 kg/m² + 10%')} />
        )}
        <Stat label={t('Nat (grout)', 'Grout')} value={`${fmt(groutKgUp, 1)} kg`} sub={t(`≈ ${Math.ceil(groutKgUp)} bungkus 1 kg`, `≈ ${Math.ceil(groutKgUp)} × 1 kg packs`)} />
        <Stat label={t('Biaya keramik', 'Tile cost')} value={rp(cost)} tone="good" />
      </Stats>
      <Note>{t('Sisa potong ditambahkan sesuai pola: lurus 5%, selang-seling 8%, diagonal dan herringbone 15%. Untuk lantai kamar mandi pilih keramik bertekstur (anti licin) dan buat kemiringan 1–2% ke arah floor drain. Beli sedikit lebih dari satu kode produksi yang sama agar warnanya seragam.', 'Cutting waste follows the pattern: straight 5%, brick bond 8%, diagonal and herringbone 15%. Use textured (non-slip) floor tiles and a 1–2% fall towards the floor drain. Buy everything from one production batch so the shade matches.')}</Note>
    </div>
  )
}
