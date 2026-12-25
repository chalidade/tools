import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Small mains transformer (EI core) winding: power, primary and secondary
// voltage → core area (≈ 1.1·√VA cm², or measured tongue × stack), turns
// per volt from E = 4.44·f·N·B·A, primary and secondary turns (secondary
// +5% for load regulation), currents and enamelled wire sizes at a current
// density, with the nearest standard diameter.

const WIRES = [0.1, 0.12, 0.15, 0.18, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2, 2.2, 2.5, 3]
const wire = (amp: number, J: number) => {
  const d = Math.sqrt((4 * (amp / J)) / Math.PI)
  return { d, std: WIRES.find((w) => w >= d) ?? Math.ceil(d * 10) / 10 }
}

interface S { va: string; vp: string; vs: string; f: string; b: string; core: 'auto' | 'ukur'; tongue: string; stack: string; j: string; ct: boolean }

export default function Trafo() {
  const t = useT()
  const [s, setS] = useSaved<S>('hitung-lilitan-trafo', () => ({ va: '60', vp: '220', vs: '12', f: '50', b: '1.1', core: 'auto', tongue: '3.2', stack: '3', j: '3', ct: false }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const VA = dec(s.va), Vp = dec(s.vp), Vs = dec(s.vs), f = dec(s.f) || 50, B = dec(s.b) || 1.1, J = dec(s.j) || 3
  const area = s.core === 'auto' ? 1.1 * Math.sqrt(VA) : dec(s.tongue) * dec(s.stack) * 0.9 // cm², 0.9 stacking factor
  const tpv = area > 0 ? 1e4 / (4.44 * f * B * area) : 0
  const Np = Math.round(Vp * tpv)
  const Ns = Math.round(Vs * tpv * 1.05)
  const Ip = Vp ? VA / Vp / 0.9 : 0
  const Is = Vs ? VA / Vs : 0
  const wp = wire(Ip, J), ws = wire(Is, J)
  const tongueAuto = Math.sqrt(area / 0.9)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Daya (VA)', 'Power (VA)')} value={s.va} onChange={set('va')} />
        <Field label={t('Tegangan primer (V)', 'Primary voltage (V)')} value={s.vp} onChange={set('vp')} />
        <Field label={t('Tegangan sekunder (V)', 'Secondary voltage (V)')} value={s.vs} onChange={set('vs')} hint={s.ct ? t('per sisi CT', 'each side of the CT') : undefined} />
        <Field label={t('Frekuensi (Hz)', 'Frequency (Hz)')} value={s.f} onChange={set('f')} />
        <Field label={t('Kerapatan fluks B (tesla)', 'Flux density B (tesla)')} value={s.b} onChange={set('b')} hint={t('plat EI biasa 1,0–1,2', 'common EI steel 1.0–1.2')} />
        <Field label={t('Rapat arus kawat (A/mm²)', 'Current density (A/mm²)')} value={s.j} onChange={set('j')} hint={t('2,5–3,5', '2.5–3.5')} />
        <label className="inline-flex h-10 items-center gap-2 self-end text-sm"><input type="checkbox" checked={s.ct} onChange={(e) => setS({ ...s, ct: e.target.checked })} />{t('Sekunder center tap (CT)', 'Centre-tapped secondary')}</label>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Luas inti', 'Core area')} value={s.core} options={[{ value: 'auto', label: t('Dari daya', 'From power') }, { value: 'ukur', label: t('Ukur inti', 'Measure core') }]} onChange={set('core')} />
        {s.core === 'ukur' && <>
          <div className="w-36"><Field label={t('Lebar lidah tengah (cm)', 'Centre tongue (cm)')} value={s.tongue} onChange={set('tongue')} /></div>
          <div className="w-36"><Field label={t('Tebal tumpukan (cm)', 'Stack height (cm)')} value={s.stack} onChange={set('stack')} /></div>
        </>}
      </div>
      <Stats cols={4}>
        <Stat label={t('Luas inti', 'Core area')} value={`${fmt(area, 2)} cm²`} sub={s.core === 'auto' ? t(`lidah ±${fmt(tongueAuto, 1)} × ${fmt(tongueAuto, 1)} cm`, `tongue ≈ ${fmt(tongueAuto, 1)} × ${fmt(tongueAuto, 1)} cm`) : t(`maks. ±${fmt((area / 1.1) ** 2, 0)} VA`, `max ≈ ${fmt((area / 1.1) ** 2, 0)} VA`)} />
        <Stat label={t('Lilit per volt', 'Turns per volt')} value={fmt(tpv, 3)} />
        <Stat label={t('Lilitan primer', 'Primary turns')} value={fmt(Np, 0)} tone="good" sub={`${fmt(Ip, 3)} A · ⌀ ${fmt(wp.std, 2)} mm`} />
        <Stat label={t('Lilitan sekunder', 'Secondary turns')} value={s.ct ? `${fmt(Ns, 0)} + ${fmt(Ns, 0)}` : fmt(Ns, 0)} tone="good" sub={`${fmt(s.ct ? Is / 2 : Is, 2)} A · ⌀ ${fmt(s.ct ? wire(Is / 2, J).std : ws.std, 2)} mm`} />
      </Stats>
      <p className="text-sm text-muted-foreground">{t(`Diameter hitung: primer ${fmt(wp.d, 3)} mm, sekunder ${fmt(s.ct ? wire(Is / 2, J).d : ws.d, 3)} mm. Dibulatkan ke ukuran kawat email yang umum dijual.`, `Computed diameter: primary ${fmt(wp.d, 3)} mm, secondary ${fmt(s.ct ? wire(Is / 2, J).d : ws.d, 3)} mm, rounded up to a common enamelled wire size.`)}</p>
      <Note>{t('Rumus praktis untuk trafo daya kecil (sampai ±500 VA) dengan efisiensi ±90%. Pastikan kawat muat di jendela inti dan beri isolasi antar lapis serta antara primer–sekunder. Bekerja dengan tegangan jala-jala berbahaya: uji dengan sekring dan lampu seri dulu.', 'Rule-of-thumb design for small power transformers (up to about 500 VA) at roughly 90% efficiency. Check the wire fits the core window and insulate between layers and between primary and secondary. Mains voltage is dangerous: test first with a fuse and a series lamp.')}</Note>
    </div>
  )
}
