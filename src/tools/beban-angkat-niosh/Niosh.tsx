import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { multipliers, type Coupling, type Duration, type Task } from './niosh'

// NIOSH lifting equation: load, hand positions at origin and destination
// (horizontal reach, height, twist), frequency, duration and grip → the
// six multipliers, the recommended weight limit at each end and the
// lifting index, with which factor costs the most.

interface S { load: string; h1: string; v1: string; a1: string; h2: string; v2: string; a2: string; freq: string; dur: string; coupling: Coupling }

export default function Niosh() {
  const t = useT()
  const [s, setS] = useSaved<S>('beban-angkat-niosh', () => ({ load: '15', h1: '40', v1: '20', a1: '0', h2: '35', v2: '110', a2: '45', freq: '2', dur: '2', coupling: 'fair' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const task: Task = { origin: { h: dec(s.h1), v: dec(s.v1), a: dec(s.a1) }, dest: { h: dec(s.h2), v: dec(s.v2), a: dec(s.a2) }, freq: dec(s.freq), dur: Number(s.dur) as Duration, coupling: s.coupling, load: dec(s.load) }
  const d = Math.abs(task.dest.v - task.origin.v)
  const o = multipliers(task.origin, d, task)
  const de = multipliers(task.dest, d, task)
  const worst = o.rwl <= de.rwl ? o : de
  const li = worst.li
  const level = li <= 1 ? 'good' : li <= 3 ? 'mid' : 'bad'
  const names: [keyof typeof o, string, string][] = [['hm', 'HM jarak horizontal', 'HM horizontal'], ['vm', 'VM tinggi awal', 'VM vertical'], ['dm', 'DM jarak angkat', 'DM distance'], ['am', 'AM putaran badan', 'AM asymmetry'], ['fm', 'FM frekuensi', 'FM frequency'], ['cm', 'CM pegangan', 'CM coupling']]
  const lowest = names.reduce((a, b) => ((worst[b[0]] as number) < (worst[a[0]] as number) ? b : a))

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Berat beban (kg)', 'Load (kg)')} value={s.load} onChange={set('load')} />
        <Field label={t('Frekuensi (angkat/menit)', 'Frequency (lifts/min)')} value={s.freq} onChange={set('freq')} hint={t('sekali per 5 menit = 0,2', 'once per 5 min = 0.2')} />
        <Segmented label={t('Lama kerja', 'Duration')} value={s.dur} options={[{ value: '1', label: '≤ 1 j' }, { value: '2', label: '1–2 j' }, { value: '8', label: '2–8 j' }]} onChange={set('dur')} />
        <Segmented label={t('Pegangan', 'Coupling')} value={s.coupling} options={[{ value: 'good', label: t('Baik', 'Good') }, { value: 'fair', label: t('Sedang', 'Fair') }, { value: 'poor', label: t('Buruk', 'Poor') }]} onChange={(v) => setS({ ...s, coupling: v as Coupling })} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {([['1', t('Posisi awal (origin)', 'Origin'), 'h1', 'v1', 'a1'], ['2', t('Posisi akhir (tujuan)', 'Destination'), 'h2', 'v2', 'a2']] as const).map(([k, title, h, v, a]) => (
          <div key={k} className="space-y-3 rounded-lg border p-3">
            <p className="text-sm font-medium">{title}</p>
            <div className="grid grid-cols-3 gap-2">
              <Field label={t('H, jarak tangan (cm)', 'H, reach (cm)')} value={s[h]} onChange={set(h)} hint={t('dari tengah mata kaki', 'from mid-ankles')} />
              <Field label={t('V, tinggi tangan (cm)', 'V, height (cm)')} value={s[v]} onChange={set(v)} hint={t('dari lantai', 'from floor')} />
              <Field label={t('A, putar badan (°)', 'A, twist (°)')} value={s[a]} onChange={set(a)} />
            </div>
          </div>
        ))}
      </div>
      <Stats cols={4}>
        <Stat label={t('Batas beban (RWL)', 'Limit (RWL)')} value={`${fmt(worst.rwl, 1)} kg`} tone="good" sub={t(`awal ${fmt(o.rwl, 1)} · akhir ${fmt(de.rwl, 1)} kg`, `origin ${fmt(o.rwl, 1)} · dest. ${fmt(de.rwl, 1)} kg`)} />
        <Stat label={t('Indeks angkat (LI)', 'Lifting index (LI)')} value={Number.isFinite(li) ? fmt(li, 2) : '∞'} tone={level === 'good' ? 'good' : 'bad'} sub={level === 'good' ? t('aman bagi hampir semua pekerja', 'safe for nearly all workers') : level === 'mid' ? t('risiko meningkat, perbaiki', 'increased risk, improve') : t('risiko tinggi, ubah segera', 'high risk, change now')} />
        <Stat label={t('Jarak angkat (D)', 'Lift distance (D)')} value={`${fmt(d, 0)} cm`} />
        <Stat label={t('Faktor paling berat', 'Worst factor')} value={t(lowest[1], lowest[2])} sub={`= ${fmt(worst[lowest[0]] as number, 2)}`} />
      </Stats>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm tabular-nums">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-2 py-1.5 text-left">{t('Pengali', 'Multiplier')}</th><th className="text-right">{t('Awal', 'Origin')}</th><th className="px-2 text-right">{t('Akhir', 'Destination')}</th></tr></thead>
          <tbody className="divide-y">
            <tr><td className="px-2 py-1">LC</td><td className="text-right">23 kg</td><td className="px-2 text-right">23 kg</td></tr>
            {names.map(([k, id, en]) => <tr key={k}><td className="px-2 py-1">{t(id, en)}</td><td className={`text-right ${(o[k] as number) < 0.7 ? 'text-red-500' : ''}`}>{fmt(o[k] as number, 3)}</td><td className={`px-2 text-right ${(de[k] as number) < 0.7 ? 'text-red-500' : ''}`}>{fmt(de[k] as number, 3)}</td></tr>)}
            <tr className="font-medium"><td className="px-2 py-1">RWL</td><td className="text-right">{fmt(o.rwl, 2)} kg</td><td className="px-2 text-right">{fmt(de.rwl, 2)} kg</td></tr>
          </tbody>
        </table>
      </div>
      <Note>{t('Persamaan angkat NIOSH revisi (1991) untuk mengangkat dengan dua tangan, berdiri, tanpa beban satu tangan atau mendorong. Pengali bernilai 0 berarti posisi itu di luar batas (H > 63 cm, V > 175 cm, D > 175 cm, A > 135°, atau frekuensi terlalu tinggi). Perbaiki faktor terberat lebih dulu: dekatkan beban ke badan, naikkan titik ambil ke 75 cm, hilangkan putaran badan.', 'Revised NIOSH lifting equation (1991), for two-handed standing lifts without one-handed carrying or pushing. A multiplier of 0 means that position is outside the limits (H > 63 cm, V > 175 cm, D > 175 cm, A > 135°, or the frequency is too high). Fix the worst factor first: bring the load closer, raise the pick-up to 75 cm, remove the twist.')}</Note>
    </div>
  )
}
