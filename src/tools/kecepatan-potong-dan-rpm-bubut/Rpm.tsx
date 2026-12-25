import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'

// Lathe, drill and mill speeds: material and tool (HSS or carbide) give a
// cutting speed Vc; with the work (or cutter) diameter → spindle RPM
// N = 1000·Vc / (π·D), feed per revolution for roughing or finishing,
// table feed in mm/min, machining time for a length, and the nearest
// lower speed on the machine's gearbox.

const MATS: [string, string, number, number, number][] = [
  // id, en, Vc HSS, Vc carbide (m/min), rough feed mm/rev
  ['Baja lunak (ST37/S45C)', 'Mild steel', 28, 150, 0.25],
  ['Baja karbon sedang/keras', 'Medium/hard carbon steel', 18, 110, 0.2],
  ['Baja tahan karat (SUS304)', 'Stainless steel (304)', 14, 90, 0.15],
  ['Besi tuang', 'Cast iron', 20, 90, 0.25],
  ['Kuningan / perunggu', 'Brass / bronze', 60, 200, 0.2],
  ['Aluminium', 'Aluminium', 120, 400, 0.3],
  ['Plastik (nilon, POM)', 'Plastics (nylon, POM)', 100, 250, 0.2],
]

interface S { mat: string; tool: 'hss' | 'carbide'; op: 'bubut' | 'bor' | 'frais'; d: string; vc: string; finish: boolean; len: string; teeth: string; speeds: string }

export default function Rpm() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('kecepatan-potong-dan-rpm-bubut', () => ({ mat: '0', tool: 'hss', op: 'bubut', d: '40', vc: '', finish: false, len: '120', teeth: '4', speeds: '45, 70, 110, 180, 280, 450, 710, 1120, 1800' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const m = MATS[+s.mat]
  const baseVc = s.tool === 'hss' ? m[2] : m[3]
  const vc = dec(s.vc) || (s.op === 'bor' ? baseVc * 0.8 : baseVc)
  const D = dec(s.d)
  const rpm = D > 0 ? (1000 * vc) / (Math.PI * D) : 0
  const feedRev = s.op === 'bor' ? Math.min(0.4, 0.012 * D + 0.02) : s.finish ? Math.max(0.05, m[4] * 0.3) : m[4]
  const fz = s.op === 'frais' ? (s.finish ? 0.04 : 0.08) * (s.tool === 'hss' ? 1 : 1.5) : 0
  const feedMin = s.op === 'frais' ? fz * Math.max(1, dec(s.teeth)) * rpm : feedRev * rpm
  const time = feedMin > 0 ? dec(s.len) / feedMin : 0
  const gears = s.speeds.split(/[,;\s]+/).map(Number).filter((x) => x > 0).sort((a, b) => a - b)
  const gear = gears.filter((g) => g <= rpm).pop() ?? gears[0]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Pekerjaan', 'Operation')} value={s.op} options={[{ value: 'bubut', label: t('Bubut', 'Turning') }, { value: 'bor', label: t('Bor', 'Drilling') }, { value: 'frais', label: t('Frais', 'Milling') }]} onChange={set('op')} />
        <Segmented label={t('Pahat', 'Tool')} value={s.tool} options={[{ value: 'hss', label: 'HSS' }, { value: 'carbide', label: t('Karbida', 'Carbide') }]} onChange={set('tool')} />
        <Segmented label={t('Tahap', 'Pass')} value={s.finish ? 'f' : 'r'} options={[{ value: 'r', label: t('Kasar', 'Roughing') }, { value: 'f', label: t('Halus', 'Finishing') }]} onChange={(v) => setS({ ...s, finish: v === 'f' })} />
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Material benda kerja', 'Workpiece material')}</span>
        <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.mat} onChange={(e) => setS({ ...s, mat: e.target.value, vc: '' })}>
          {MATS.map(([id, e2, h, c], i) => <option key={i} value={i}>{en ? e2 : id} · HSS {h} / {t('karbida', 'carbide')} {c} m/min</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={s.op === 'bubut' ? t('Diameter benda (mm)', 'Work diameter (mm)') : s.op === 'bor' ? t('Diameter mata bor (mm)', 'Drill diameter (mm)') : t('Diameter pisau frais (mm)', 'Cutter diameter (mm)')} value={s.d} onChange={set('d')} />
        <Field label={t('Kecepatan potong Vc (m/menit)', 'Cutting speed Vc (m/min)')} value={s.vc} onChange={set('vc')} placeholder={fmt(s.op === 'bor' ? baseVc * 0.8 : baseVc, 0)} />
        <Field label={t('Panjang pemakanan (mm)', 'Cut length (mm)')} value={s.len} onChange={set('len')} />
        {s.op === 'frais' && <Field label={t('Jumlah mata pisau', 'Cutter teeth')} value={s.teeth} onChange={set('teeth')} />}
      </div>
      <Field label={t('Pilihan putaran mesin (rpm, pisah koma)', 'Machine speeds (rpm, comma separated)')} numeric={false} value={s.speeds} onChange={set('speeds')} />
      <Stats cols={4}>
        <Stat label={t('Putaran spindel', 'Spindle speed')} value={`${fmt(rpm, 0)} rpm`} tone="good" sub={gear ? t(`pakai ${gear} rpm di mesin`, `use ${gear} rpm on the machine`) : undefined} />
        <Stat label={s.op === 'frais' ? t('Pemakanan per gigi', 'Feed per tooth') : t('Pemakanan per putaran', 'Feed per rev')} value={s.op === 'frais' ? `${fmt(fz, 3)} mm` : `${fmt(feedRev, 3)} mm`} />
        <Stat label={t('Kecepatan makan', 'Feed rate')} value={`${fmt(feedMin, 0)} mm/${t('menit', 'min')}`} />
        <Stat label={t('Waktu pemakanan', 'Cutting time')} value={time >= 1 ? `${fmt(time, 1)} ${t('menit', 'min')}` : `${fmt(time * 60, 0)} ${t('detik', 's')}`} sub={t('satu lintasan', 'one pass')} />
      </Stats>
      <Note>{t('Vc adalah nilai awal yang umum; mulai dari angka lebih rendah untuk mesin tua atau benda panjang yang bergetar, dan naikkan bila hasil baik. Pakai cairan pendingin untuk baja dan stainless. Pada mesin tanpa inverter, pilih putaran terdekat di bawah hasil hitung.', 'Vc is a common starting value; begin lower on old machines or long work that chatters, and raise it if the finish is good. Use coolant on steel and stainless. On a geared machine pick the nearest speed below the result.')}</Note>
    </div>
  )
}
