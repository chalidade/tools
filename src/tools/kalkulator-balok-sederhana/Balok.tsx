import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, dec } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { solve } from './beam'

// Simply supported beam for learning: span, point loads and uniform loads
// (optionally with self-weight), material E and a rectangular section or a
// given I → reactions, shear and moment diagrams, largest moment, bending
// stress, and deflection against L/240 and L/360.

interface Load { id: string; kind: 'p' | 'w'; v: string; a: string; b: string }
interface S { L: string; mat: string; E: string; sec: 'rect' | 'I'; b: string; h: string; I: string; self: boolean; loads: Load[] }

const MATS: [string, string, number, number][] = [
  ['Beton fc\u2032 25 MPa', 'Concrete fc\u2032 25 MPa', 23500, 24],
  ['Baja', 'Steel', 200000, 78.5],
  ['Kayu kelas II', 'Timber (class II)', 10000, 7],
  ['Aluminium', 'Aluminium', 70000, 27],
]

function Diagram({ xs, vals, color, unit, L, flip = false }: { xs: number[]; vals: number[]; color: string; unit: string; L: number; flip?: boolean }) {
  const W = 600, H = 120, pad = 30
  const m = Math.max(1e-9, ...vals.map(Math.abs))
  const X = (x: number) => pad + ((W - 2 * pad) * x) / (L || 1)
  const Y = (v: number) => H / 2 - ((flip ? -v : v) / m) * (H / 2 - 14)
  const d = `M${X(0)},${Y(0)} ` + xs.map((x, i) => `L${X(x).toFixed(1)},${Y(vals[i]).toFixed(1)}`).join(' ') + ` L${X(L)},${Y(0)} Z`
  const iMax = vals.reduce((bi, v, i) => (Math.abs(v) > Math.abs(vals[bi]) ? i : bi), 0)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg border bg-card">
      <line x1={X(0)} x2={X(L)} y1={H / 2} y2={H / 2} stroke="currentColor" strokeOpacity={0.4} />
      <path d={d} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={1.5} />
      <text x={X(xs[iMax])} y={Y(vals[iMax]) + ((flip ? -vals[iMax] : vals[iMax]) >= 0 ? -4 : 12)} fontSize={11} textAnchor="middle" fill="currentColor">{fmt(vals[iMax], 2)} {unit}</text>
    </svg>
  )
}

export default function Balok() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-balok-sederhana', () => ({
    L: '5', mat: '0', E: '23500', sec: 'rect', b: '25', h: '40', I: '8000', self: true,
    loads: [
      { id: 'a', kind: 'w', v: '12', a: '0', b: '5' },
      { id: 'b', kind: 'p', v: '20', a: '2', b: '' },
    ],
  }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const L = dec(s.L)
  const E = dec(s.E) * 1000 // MPa → kN/m²
  const bm = dec(s.b) / 100, hm = dec(s.h) / 100
  const I = s.sec === 'rect' ? (bm * hm ** 3) / 12 : dec(s.I) / 1e8 // cm⁴ → m⁴
  const c = s.sec === 'rect' ? hm / 2 : 0
  const selfW = s.self && s.sec === 'rect' ? bm * hm * MATS[+s.mat][3] : 0
  const points = s.loads.filter((l) => l.kind === 'p').map((l) => ({ p: dec(l.v), a: dec(l.a) }))
  const udls = [...s.loads.filter((l) => l.kind === 'w').map((l) => ({ w: dec(l.v), a: dec(l.a), b: l.b === '' ? L : dec(l.b) })), ...(selfW ? [{ w: selfW, a: 0, b: L }] : [])]
  const ok = L > 0 && E > 0 && I > 0
  const r = ok ? solve(L, points, udls, E * I) : null
  const stress = r && c ? (Math.abs(r.Mmax) * c) / I / 1000 : 0 // MPa
  const upd = (id: string, p: Partial<Load>) => setS({ ...s, loads: s.loads.map((l) => (l.id === id ? { ...l, ...p } : l)) })

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Bentang L (m)', 'Span L (m)')} value={s.L} onChange={set('L')} />
        <label className="block space-y-1 text-sm"><span>{t('Material', 'Material')}</span>
          <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.mat} onChange={(e) => setS({ ...s, mat: e.target.value, E: String(MATS[+e.target.value][2]) })}>
            {MATS.map(([id, en], i) => <option key={i} value={i}>{t(id, en)}</option>)}
          </select>
        </label>
        <Field label={t('Modulus E (MPa)', 'Modulus E (MPa)')} value={s.E} onChange={set('E')} />
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Penampang', 'Section')} value={s.sec} options={[{ value: 'rect', label: t('Persegi b × h', 'Rectangle b × h') }, { value: 'I', label: t('Isi I (cm⁴)', 'Enter I (cm⁴)') }]} onChange={set('sec')} />
        {s.sec === 'rect' ? (
          <>
            <div className="w-28"><Field label="b (cm)" value={s.b} onChange={set('b')} /></div>
            <div className="w-28"><Field label="h (cm)" value={s.h} onChange={set('h')} /></div>
            <label className="inline-flex h-10 items-center gap-2 text-sm"><input type="checkbox" checked={s.self} onChange={(e) => setS({ ...s, self: e.target.checked })} />{t(`Berat sendiri (${fmt(bm * hm * MATS[+s.mat][3], 2)} kN/m)`, `Self-weight (${fmt(bm * hm * MATS[+s.mat][3], 2)} kN/m)`)}</label>
          </>
        ) : (
          <div className="w-40"><Field label="I (cm⁴)" value={s.I} onChange={set('I')} /></div>
        )}
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Beban', 'Loads')}</p>
        {s.loads.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center gap-2 text-sm">
            <select className="h-9 rounded-lg border bg-background px-2" value={l.kind} onChange={(e) => upd(l.id, { kind: e.target.value as Load['kind'] })} aria-label={t('Jenis beban', 'Load type')}>
              <option value="p">{t('Terpusat P (kN)', 'Point P (kN)')}</option>
              <option value="w">{t('Merata w (kN/m)', 'Uniform w (kN/m)')}</option>
            </select>
            <input className={`${inputCls} h-9 max-w-24 py-1 text-right`} inputMode="decimal" value={l.v} onChange={(e) => upd(l.id, { v: e.target.value })} aria-label={t('Besar beban', 'Load value')} />
            <span>{l.kind === 'p' ? t('di x =', 'at x =') : t('dari', 'from')}</span>
            <input className={`${inputCls} h-9 max-w-20 py-1 text-right`} inputMode="decimal" value={l.a} onChange={(e) => upd(l.id, { a: e.target.value })} aria-label="a" />
            {l.kind === 'w' && <><span>{t('sampai', 'to')}</span><input className={`${inputCls} h-9 max-w-20 py-1 text-right`} inputMode="decimal" value={l.b} placeholder={s.L} onChange={(e) => upd(l.id, { b: e.target.value })} aria-label="b" /></>}
            <span>m</span>
            <button type="button" onClick={() => setS({ ...s, loads: s.loads.filter((x) => x.id !== l.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, loads: [...s.loads, { id: Math.random().toString(36).slice(2), kind: 'p', v: '10', a: String(L / 2), b: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah beban', 'Add load')}</button>
      </div>
      {r && (
        <>
          <Stats cols={4}>
            <Stat label={t('Reaksi A / B', 'Reactions A / B')} value={`${fmt(r.RA, 2)} / ${fmt(r.RB, 2)} kN`} />
            <Stat label={t('Momen maksimum', 'Max moment')} value={`${fmt(r.Mmax, 2)} kN·m`} sub={t(`di x = ${fmt(r.xM, 2)} m`, `at x = ${fmt(r.xM, 2)} m`)} tone="good" />
            <Stat label={t('Geser maksimum', 'Max shear')} value={`${fmt(r.Vmax, 2)} kN`} />
            <Stat label={t('Tegangan lentur', 'Bending stress')} value={c ? `${fmt(stress, 2)} MPa` : '–'} sub={c ? 'σ = M·c / I' : t('isi penampang persegi', 'use a rectangular section')} />
            <Stat label={t('Lendutan maksimum', 'Max deflection')} value={`${fmt(r.ymax * 1000, 2)} mm`} sub={t(`di x = ${fmt(r.xY, 2)} m`, `at x = ${fmt(r.xY, 2)} m`)} />
            <Stat label="L/240" value={`${fmt((L * 1000) / 240, 1)} mm`} tone={r.ymax * 1000 <= (L * 1000) / 240 ? 'good' : 'bad'} />
            <Stat label="L/360" value={`${fmt((L * 1000) / 360, 1)} mm`} tone={r.ymax * 1000 <= (L * 1000) / 360 ? 'good' : 'bad'} />
            <Stat label={t('Momen inersia', 'Moment of inertia')} value={`${fmt(I * 1e8, 0)} cm⁴`} />
          </Stats>
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">{t('Gaya geser V (kN)', 'Shear V (kN)')}</p>
            <Diagram xs={r.xs} vals={r.V} color="#3b82f6" unit="kN" L={L} />
            <p className="text-xs text-muted-foreground">{t('Momen M (kN·m), positif = melentur ke bawah', 'Moment M (kN·m), positive = sagging')}</p>
            <Diagram xs={r.xs} vals={r.M} flip color="#ef4444" unit="kN·m" L={L} />
            <p className="text-xs text-muted-foreground">{t('Lendutan (mm), ke bawah', 'Deflection (mm), downward')}</p>
            <Diagram xs={r.xs} vals={r.y.map((v) => v * 1000)} flip color="#a3e635" unit="mm" L={L} />
          </div>
        </>
      )}
      <Note>{t('Alat ini untuk belajar dan cek cepat: elastis linear, tanpa faktor beban, tanpa retak beton atau tekuk. Desain struktur yang dibangun wajib dihitung dan ditandatangani insinyur sipil sesuai SNI.', 'For learning and quick checks: linear elastic, no load factors, no concrete cracking or buckling. A structure that will be built must be designed and signed off by a licensed civil engineer to the applicable codes.')}</Note>
    </div>
  )
}
