import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { tr, useT } from '@/lib/i18n'
import { rowId, useSaved } from '@/lib/use-saved'
import { MIXES, materials, volume, type Member, type Shape } from './mix'

interface State {
  members: Member[]
  grade: string
  bag: 40 | 50
  waste: string
}

const blank = (): State => ({
  members: [
    { id: rowId(), shape: 'kolom', name: 'K1', a: '15', b: '15', c: tr('3,5', '3.5'), count: '12' },
    { id: rowId(), shape: 'balok', name: tr('Ring balok', 'Ring beam'), a: '15', b: '20', c: '40', count: '1' },
    { id: rowId(), shape: 'plat', name: tr('Dak teras', 'Porch slab'), a: '3', b: '2', c: '12', count: '1' },
  ],
  grade: 'K-225',
  bag: 50,
  waste: '5',
})

export default function CorBeton() {
  const t = useT()
  const [s, setS] = useSaved<State>('kalkulator-cor-beton', blank)
  const SHAPES: { v: Shape; label: string; dims: [string, string, string] }[] = [
    { v: 'kolom', label: t('Kolom', 'Column'), dims: [t('Sisi (cm)', 'Side (cm)'), t('Sisi (cm)', 'Side (cm)'), t('Tinggi (m)', 'Height (m)')] },
    { v: 'balok', label: t('Balok / sloof', 'Beam / tie beam'), dims: [t('Lebar (cm)', 'Width (cm)'), t('Tinggi (cm)', 'Depth (cm)'), t('Panjang (m)', 'Length (m)')] },
    { v: 'plat', label: t('Plat / dak / lantai', 'Slab / floor'), dims: [t('Panjang (m)', 'Length (m)'), t('Lebar (m)', 'Width (m)'), t('Tebal (cm)', 'Thickness (cm)')] },
    { v: 'footplat', label: t('Footplat', 'Pad footing'), dims: [t('Panjang (m)', 'Length (m)'), t('Lebar (m)', 'Width (m)'), t('Tebal (cm)', 'Thickness (cm)')] },
    { v: 'silinder', label: t('Bore pile / sumuran', 'Bored pile'), dims: [t('Diameter (cm)', 'Diameter (cm)'), '', t('Dalam (m)', 'Depth (m)')] },
  ]
  const setM = (id: string, p: Partial<Member>) => setS({ ...s, members: s.members.map((m) => (m.id === id ? { ...m, ...p } : m)) })
  const mix = MIXES.find((m) => m.grade === s.grade) ?? MIXES[5]
  const vols = s.members.map((m) => volume(m.shape, num(m.a), num(m.b), num(m.c)) * Math.floor(num(m.count)))
  const total = vols.reduce((a, b) => a + b, 0)
  const r = materials(total, mix, s.bag, num(s.waste))

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        {s.members.map((m, i) => {
          const shape = SHAPES.find((x) => x.v === m.shape)!
          return (
            <div key={m.id} className="grid grid-cols-2 items-end gap-2 rounded-xl border p-3 sm:grid-cols-[10rem_7rem_1fr_1fr_1fr_5rem_auto]">
              <label className="space-y-1 text-xs font-medium text-muted-foreground">
                {t('Bagian', 'Member')}
                <select value={m.shape} onChange={(e) => setM(m.id, { shape: e.target.value as Shape })} className={inputCls}>
                  {SHAPES.map((x) => (
                    <option key={x.v} value={x.v}>
                      {x.label}
                    </option>
                  ))}
                </select>
              </label>
              <Field numeric={false} label={t('Nama', 'Name')} value={m.name} onChange={(v) => setM(m.id, { name: v })} />
              <Field label={shape.dims[0]} value={m.a} onChange={(v) => setM(m.id, { a: v })} />
              {shape.dims[1] ? <Field label={shape.dims[1]} value={m.b} onChange={(v) => setM(m.id, { b: v })} /> : <span className="hidden sm:block" />}
              <Field label={shape.dims[2]} value={m.c} onChange={(v) => setM(m.id, { c: v })} />
              <Field label={t('Jumlah', 'Count')} value={m.count} onChange={(v) => setM(m.id, { count: v })} />
              <div className="col-span-2 flex items-center justify-between gap-2 pb-2 sm:col-span-1">
                <span className="text-sm font-semibold tabular-nums">{fmt(vols[i], 3)} m³</span>
                <button type="button" onClick={() => setS({ ...s, members: s.members.filter((x) => x.id !== m.id) })} className="rounded-lg p-1 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Remove')}>
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          )
        })}
        <button type="button" onClick={() => setS({ ...s, members: [...s.members, { id: rowId(), shape: 'kolom', name: '', a: '', b: '', c: '', count: '1' }] })} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
          <Plus className="size-4" /> {t('Bagian', 'Member')}
        </button>
      </section>

      <div className="flex flex-wrap items-end gap-4">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Mutu beton', 'Concrete grade')}
          <select value={s.grade} onChange={(e) => setS({ ...s, grade: e.target.value })} className={inputCls}>
            {MIXES.map((m) => (
              <option key={m.grade} value={m.grade}>
                {m.grade} (fc′ {fmt(m.fc, 1)} MPa)
              </option>
            ))}
          </select>
        </label>
        <Segmented label={t('Semen per sak', 'Cement bag')} value={s.bag} onChange={(v) => setS({ ...s, bag: v })} options={[{ value: 40, label: '40 kg' }, { value: 50, label: '50 kg' }]} />
        <Field className="w-32" label={t('Cadangan (%)', 'Waste (%)')} value={s.waste} onChange={(v) => setS({ ...s, waste: v })} />
      </div>

      <Stats cols={4}>
        <Stat label={t('Volume cor', 'Concrete volume')} value={`${fmt(r.volume, 2)} m³`} sub={t(`bersih ${fmt(total, 2)} m³`, `net ${fmt(total, 2)} m³`)} />
        <Stat label={t('Semen', 'Cement')} value={`${r.bags} ${t('sak', 'bags')}`} sub={`${fmt(r.cementKg, 0)} kg`} />
        <Stat label={t('Pasir', 'Sand')} value={`${fmt(r.sandM3, 2)} m³`} />
        <Stat label={t('Split / kerikil', 'Gravel')} value={`${fmt(r.gravelM3, 2)} m³`} sub={t(`air ±${fmt(r.waterL, 0)} L`, `water ≈${fmt(r.waterL, 0)} L`)} />
      </Stats>

      <Note>
        {t(
          `Komposisi per m³ dari SNI 7394:2008: ${mix.grade} = ${mix.cement} kg semen, ${mix.sand} kg pasir, ${mix.gravel} kg kerikil, ${mix.water} L air. Pasir dihitung 1.400 kg/m³ dan kerikil 1.350 kg/m³ (gembur). Untuk mutu K-250 ke atas pertimbangkan beton ready mix dengan uji slump dan kubus. Perkiraan belanja, bukan perhitungan struktur.`,
          `Mix per m³ from SNI 7394:2008: ${mix.grade} = ${mix.cement} kg cement, ${mix.sand} kg sand, ${mix.gravel} kg gravel, ${mix.water} L water. Sand taken as 1,400 kg/m³ and gravel 1,350 kg/m³ (loose). For K-250 and above consider ready-mix with slump and cube tests. A shopping estimate, not a structural design.`,
        )}
      </Note>
    </div>
  )
}
