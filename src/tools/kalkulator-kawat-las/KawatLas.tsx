import { Field, Note, Stat, Stats, dec, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Welding electrode estimate: joint type and size → weld cross-section,
// weld metal per metre (steel 7.85 g/cm³) with reinforcement, then stick
// electrodes by deposition efficiency (stub and spatter losses) → kg,
// pieces and boxes for the joint length, with the usual current range for
// the chosen diameter and arc time at a deposition rate.

const ROD: Record<string, { g: number; amp: string; kgh: number }> = {
  '2.0': { g: 10, amp: '40–70 A', kgh: 0.5 },
  '2.6': { g: 18, amp: '60–90 A', kgh: 0.7 },
  '3.2': { g: 29, amp: '90–130 A', kgh: 1 },
  '4.0': { g: 45, amp: '120–180 A', kgh: 1.4 },
}

interface S { joint: 'fillet' | 'v' | 'butt'; leg: string; t: string; gap: string; angle: string; len: string; passes: string; rod: string; eff: string; box: string; price: string }

export default function KawatLas() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-kawat-las', () => ({ joint: 'fillet', leg: '6', t: '10', gap: '2', angle: '60', len: '20', passes: '1', rod: '2.6', eff: '60', box: '5', price: '38000' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const leg = dec(s.leg), th = dec(s.t), gap = dec(s.gap), ang = dec(s.angle)
  // Cross-section in mm²; +15% for reinforcement/convexity.
  const area = (s.joint === 'fillet' ? (leg * leg) / 2 : s.joint === 'v' ? th * gap + th * th * Math.tan(((ang / 2) * Math.PI) / 180) : th * gap + th * 1.5) * 1.15
  const kgPerM = (area * 1000 * 7.85) / 1e6 // mm² × 1000 mm × g/cm³ → kg
  const metal = kgPerM * dec(s.len) * (s.joint === 'fillet' ? Math.max(1, num(s.passes) || 1) : 1)
  const rod = ROD[s.rod]
  const kgRod = dec(s.eff) > 0 ? metal / (dec(s.eff) / 100) : 0
  const pcs = Math.ceil((kgRod * 1000) / rod.g)
  const boxes = num(s.box) > 0 ? Math.ceil(kgRod / num(s.box)) : 0
  const arc = metal / rod.kgh

  return (
    <div className="space-y-5">
      <Segmented label={t('Jenis sambungan', 'Joint type')} value={s.joint} options={[{ value: 'fillet', label: t('Sudut (fillet)', 'Fillet') }, { value: 'v', label: t('Kampuh V', 'Single V butt') }, { value: 'butt', label: t('Tumpul tanpa kampuh', 'Square butt') }]} onChange={set('joint')} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {s.joint === 'fillet' ? <Field label={t('Ukuran kaki las (mm)', 'Leg size (mm)')} value={s.leg} onChange={set('leg')} hint={t('±0,7 × tebal plat tertipis', '≈ 0.7 × thinner plate')} /> : <>
          <Field label={t('Tebal plat (mm)', 'Plate thickness (mm)')} value={s.t} onChange={set('t')} />
          <Field label={t('Celah akar (mm)', 'Root gap (mm)')} value={s.gap} onChange={set('gap')} />
          {s.joint === 'v' && <Field label={t('Sudut kampuh (°)', 'Groove angle (°)')} value={s.angle} onChange={set('angle')} />}
        </>}
        <Field label={t('Panjang las total (m)', 'Total weld length (m)')} value={s.len} onChange={set('len')} />
        {s.joint === 'fillet' && <Field label={t('Jumlah sisi/lapis', 'Sides/runs')} value={s.passes} onChange={set('passes')} hint={t('2 bila dilas kiri-kanan', '2 if welded both sides')} />}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Segmented label={t('Diameter elektroda', 'Electrode diameter')} value={s.rod} options={Object.keys(ROD).map((k) => ({ value: k, label: `${k.replace('.', ',')} mm` }))} onChange={set('rod')} />
        <Field label={t('Efisiensi deposit (%)', 'Deposition efficiency (%)')} value={s.eff} onChange={set('eff')} hint={t('las listrik 55–65%', 'stick welding 55–65%')} />
        <Field label={t('Isi per kotak (kg)', 'Box weight (kg)')} value={s.box} onChange={set('box')} />
        <Field label={t('Harga per kg (Rp)', 'Price per kg (Rp)')} value={s.price} onChange={set('price')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Luas penampang las', 'Weld cross-section')} value={`${fmt(area, 1)} mm²`} sub={t(`${fmt(kgPerM * 1000, 0)} g logam per meter`, `${fmt(kgPerM * 1000, 0)} g weld metal per metre`)} />
        <Stat label={t('Logam las', 'Weld metal')} value={`${fmt(metal, 2)} kg`} />
        <Stat label={t('Elektroda dibutuhkan', 'Electrodes needed')} value={`${fmt(kgRod, 2)} kg`} tone="good" sub={t(`±${pcs} batang · ${boxes} kotak`, `≈ ${pcs} rods · ${boxes} boxes`)} />
        <Stat label={t('Arus & waktu nyala', 'Current & arc time')} value={rod.amp} sub={t(`±${fmt(arc, 1)} jam busur`, `≈ ${fmt(arc, 1)} h of arc`)} />
        <Stat label={t('Biaya elektroda', 'Electrode cost')} value={rp(kgRod * num(s.price))} />
      </Stats>
      <Note>{t('Berat per batang memakai elektroda 350 mm umum (mis. E6013/E7018). Efisiensi deposit sudah memperhitungkan puntung, terak dan percikan. Untuk las MIG pakai efisiensi ±90–95%. Kampuh V tebal biasanya butuh beberapa lapis; hitungan luas sudah mencakup semua lapis.', 'Rod weight assumes common 350 mm electrodes (e.g. E6013/E7018). Deposition efficiency covers stubs, slag and spatter. For MIG use about 90–95%. A thick V groove takes several runs; the area already covers all of them.')}</Note>
    </div>
  )
}
