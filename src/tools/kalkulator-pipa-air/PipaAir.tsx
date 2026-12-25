import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Clean-water pipe sizing for houses and small buildings: flow from the
// number of taps (or typed), pipe material and length → velocity and
// Hazen–Williams friction loss for every common PVC/PPR/GI size, the
// recommended size (0.6–2 m/s), and the pump head needed to lift water
// to a roof tank or a top-floor tap with fittings allowance.

type Mat = 'pvc' | 'ppr' | 'gi'
// nominal label, inner diameter mm (PVC AW, PPR PN10, GI medium)
const SIZES: Record<Mat, [string, number][]> = {
  pvc: [['½″', 18.4], ['¾″', 24], ['1″', 30.4], ['1¼″', 38.4], ['1½″', 44], ['2″', 55.6], ['2½″', 69.4], ['3″', 82]],
  ppr: [['20 mm (½″)', 16.2], ['25 mm (¾″)', 20.4], ['32 mm (1″)', 26.2], ['40 mm (1¼″)', 32.6], ['50 mm (1½″)', 40.8], ['63 mm (2″)', 51.4], ['75 mm (2½″)', 61.4], ['90 mm (3″)', 73.6]],
  gi: [['½″', 16.1], ['¾″', 21.6], ['1″', 27.3], ['1¼″', 35.9], ['1½″', 41.8], ['2″', 53], ['2½″', 68.8], ['3″', 80.8]],
}
const C: Record<Mat, number> = { pvc: 150, ppr: 150, gi: 120 }

/** Head loss in metres per Hazen–Williams (Q m³/s, D m, L m). */
export const hazen = (q: number, d: number, l: number, c: number) => (10.67 * l * q ** 1.852) / (c ** 1.852 * d ** 4.87)

interface S { mode: 'keran' | 'debit'; taps: string; lpm: string; mat: Mat; len: string; fit: string; lift: string; press: string }

export default function PipaAir() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-pipa-air', () => ({ mode: 'keran', taps: '8', lpm: '40', mat: 'pvc', len: '25', fit: '30', lift: '8', press: '10' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  // Taps in use at once ≈ √n (a common simultaneity rule), 12 L/min each.
  const n = Math.max(0, Math.round(dec(s.taps)))
  const simul = n ? Math.max(1, Math.round(Math.sqrt(n))) : 0
  const lpm = s.mode === 'keran' ? simul * 12 : dec(s.lpm)
  const q = lpm / 60000
  const L = dec(s.len) * (1 + dec(s.fit) / 100)
  const rows = SIZES[s.mat].map(([label, mm]) => {
    const d = mm / 1000
    const v = q / ((Math.PI * d * d) / 4)
    const hf = hazen(q, d, L, C[s.mat])
    return { label, mm, v, hf }
  })
  const pick = rows.find((r) => r.v <= 2 && r.hf / Math.max(L, 1) <= 0.08) ?? rows[rows.length - 1]
  const head = dec(s.lift) + pick.hf + dec(s.press)
  const kw = (1000 * 9.81 * q * head) / 0.5 / 1000

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Debit dari', 'Flow from')} value={s.mode} options={[{ value: 'keran', label: t('Jumlah keran', 'Number of taps') }, { value: 'debit', label: t('Debit (L/menit)', 'Flow (L/min)') }]} onChange={set('mode')} />
        <Segmented label={t('Bahan pipa', 'Pipe material')} value={s.mat} options={[{ value: 'pvc', label: 'PVC AW' }, { value: 'ppr', label: 'PPR PN10' }, { value: 'gi', label: t('Besi galvanis', 'Galvanised') }]} onChange={(v) => setS({ ...s, mat: v as Mat })} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {s.mode === 'keran' ? <Field label={t('Jumlah titik air (keran, shower, kloset)', 'Water points (taps, showers, WCs)')} value={s.taps} onChange={set('taps')} hint={t(`±${simul} dipakai bersamaan`, `≈ ${simul} used at once`)} /> : <Field label={t('Debit (L/menit)', 'Flow (L/min)')} value={s.lpm} onChange={set('lpm')} />}
        <Field label={t('Panjang pipa (m)', 'Pipe length (m)')} value={s.len} onChange={set('len')} />
        <Field label={t('Tambahan fitting (%)', 'Fittings allowance (%)')} value={s.fit} onChange={set('fit')} hint={t('elbow, tee, kran: 20–50%', 'elbows, tees, valves: 20–50%')} />
        <Field label={t('Beda tinggi (m)', 'Height difference (m)')} value={s.lift} onChange={set('lift')} hint={t('pompa ke toren/titik tertinggi', 'pump to tank/highest point')} />
        <Field label={t('Tekanan sisa di ujung (m)', 'Residual pressure at end (m)')} value={s.press} onChange={set('press')} hint={t('shower nyaman ±10 m (1 bar)', 'comfortable shower ≈ 10 m (1 bar)')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Debit rencana', 'Design flow')} value={`${fmt(lpm, 1)} L/${t('menit', 'min')}`} sub={`${fmt(q * 1000, 2)} L/s`} />
        <Stat label={t('Ukuran pipa disarankan', 'Recommended size')} value={pick.label} tone="good" sub={t(`kecepatan ${fmt(pick.v, 2)} m/s`, `velocity ${fmt(pick.v, 2)} m/s`)} />
        <Stat label={t('Kehilangan tekanan', 'Friction loss')} value={`${fmt(pick.hf, 2)} m`} sub={t(`panjang ekuivalen ${fmt(L, 1)} m`, `equivalent length ${fmt(L, 1)} m`)} />
        <Stat label={t('Head pompa', 'Pump head')} value={`${fmt(head, 1)} m`} sub={t(`daya ±${fmt(kw * 1000, 0)} W (efisiensi 50%)`, `≈ ${fmt(kw * 1000, 0)} W (50% efficiency)`)} />
      </Stats>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm tabular-nums">
          <thead className="bg-muted/50 text-left text-xs"><tr><th className="px-2 py-1.5">{t('Ukuran', 'Size')}</th><th className="text-right">{t('Diameter dalam', 'Inner dia.')}</th><th className="text-right">{t('Kecepatan', 'Velocity')}</th><th className="px-2 text-right">{t('Kehilangan', 'Loss')}</th></tr></thead>
          <tbody className="divide-y">{rows.map((r) => (
            <tr key={r.label} className={r === pick ? 'bg-brand-fill/20 font-medium' : ''}>
              <td className="px-2 py-1">{r.label}</td><td className="text-right">{fmt(r.mm, 1)} mm</td>
              <td className={`text-right ${r.v > 2 ? 'text-red-500' : r.v < 0.6 ? 'text-muted-foreground' : ''}`}>{fmt(r.v, 2)} m/s</td>
              <td className="px-2 text-right">{fmt(r.hf, 2)} m</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <Note>{t('Rumus Hazen–Williams (C = 150 untuk PVC/PPR, 120 untuk besi galvanis). Kecepatan di atas 2 m/s berisik dan memicu water hammer; di bawah 0,6 m/s pipa kebesaran. Jumlah keran yang dipakai bersamaan diperkirakan akar jumlah titik × 12 L/menit; untuk gedung besar pakai metode unit beban (fixture unit) SNI 8153.', 'Hazen–Williams (C = 150 for PVC/PPR, 120 for galvanised steel). Above 2 m/s pipes are noisy and prone to water hammer; below 0.6 m/s the pipe is oversized. Taps open at once are estimated as the square root of the points × 12 L/min; for large buildings use fixture units (SNI 8153).')}</Note>
    </div>
  )
}
