import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { DIMS, bore, decode, l10, suffixNotes } from './bearing'

// Deep groove ball bearing helper: a code such as 6205-2RS C3 → bore,
// outer diameter and width plus what the suffix means; the bearings that
// fit a shaft size; and the basic rating life L10 (hours) from the dynamic
// load rating in the maker's catalogue, the equivalent load and the speed.

interface S { code: string; shaft: string; C: string; P: string; rpm: string; kind: 'ball' | 'roller' }
const SERIES: [string, string, string][] = [['68', 'sangat tipis', 'ultra thin'], ['69', 'tipis', 'thin'], ['60', 'ringan', 'light'], ['62', 'sedang (paling umum)', 'medium (most common)'], ['63', 'berat', 'heavy']]

export default function Bearing() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-bearing', () => ({ code: '6205-2RS C3', shaft: '25', C: '14.8', P: '1.5', rpm: '1450', kind: 'ball' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const b = decode(s.code)
  const notes = b ? suffixNotes(b.suffix) : []
  const shaft = dec(s.shaft)
  const fits = SERIES.flatMap(([se, id, en]) => DIMS[se].map(([D, B], code) => ({ name: `${se}${String(code).padStart(2, '0')}`, d: bore(code), D, B, id, en })).filter((x) => x.d === shaft))
  const L = l10(dec(s.C), dec(s.P), s.kind === 'roller')
  const n = dec(s.rpm)
  const hours = n ? (L * 1e6) / (60 * n) : 0

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Kode bearing', 'Bearing code')} numeric={false} value={s.code} onChange={set('code')} placeholder="6205-2RS C3" />
      </div>
      {b ? <>
        <Stats cols={4}>
          <Stat label={t('Diameter dalam (as)', 'Bore (shaft)')} value={`${b.d} mm`} />
          <Stat label={t('Diameter luar', 'Outer diameter')} value={`${b.D} mm`} />
          <Stat label={t('Lebar', 'Width')} value={`${b.B} mm`} />
          <Stat label={t('Seri', 'Series')} value={b.series} sub={(() => { const r = SERIES.find((x) => x[0] === b.series); return r ? t(r[1], r[2]) : '' })()} />
        </Stats>
        <div className="rounded-lg border p-3 text-sm">
          <p><b>{s.code.trim().toUpperCase()}</b> = {t('bearing bola alur dalam (deep groove)', 'deep groove ball bearing')}, {b.d} × {b.D} × {b.B} mm.</p>
          <ul className="mt-1 list-disc pl-5 text-muted-foreground">
            <li>{t(`Angka 6 = jenis bola alur dalam; ${b.series[1]} = seri ukuran; ${String(b.code).padStart(2, '0')} = kode lubang`, `6 = deep groove ball type; ${b.series[1]} = size series; ${String(b.code).padStart(2, '0')} = bore code`)} {b.code >= 4 ? `(${b.code} × 5 = ${b.d} mm)` : `(00 = 10, 01 = 12, 02 = 15, 03 = 17 mm)`}</li>
            {notes.map(([id, en]) => <li key={id}>{t(id, en)}</li>)}
            {!b.suffix && <li>{t('Tanpa akhiran: terbuka di kedua sisi, celah normal', 'No suffix: open on both sides, normal clearance')}</li>}
          </ul>
        </div>
      </> : <p className="text-sm text-amber-500">{t('Kode belum dikenali. Alat ini membaca bearing bola alur dalam seri 60, 62, 63, 68 dan 69 (misalnya 6004, 6205ZZ, 6308-2RS).', 'Code not recognised. This reads deep groove ball bearings of series 60, 62, 63, 68 and 69 (e.g. 6004, 6205ZZ, 6308-2RS).')}</p>}

      <div className="space-y-2 rounded-lg border p-3">
        <div className="max-w-48"><Field label={t('Cari bearing untuk as (mm)', 'Find bearings for a shaft (mm)')} value={s.shaft} onChange={set('shaft')} /></div>
        {fits.length ? <table className="w-full text-sm"><thead className="text-xs text-muted-foreground"><tr><th className="text-left">{t('Kode', 'Code')}</th><th className="text-left">d × D × B (mm)</th><th className="text-left">{t('Seri', 'Series')}</th></tr></thead><tbody>{fits.map((x) => <tr key={x.name} className="border-t"><td className="py-1 font-medium"><button type="button" className="underline" onClick={() => setS({ ...s, code: x.name })}>{x.name}</button></td><td className="tabular-nums">{x.d} × {x.D} × {x.B}</td><td>{t(x.id, x.en)}</td></tr>)}</tbody></table> : <p className="text-sm text-muted-foreground">{t('Ukuran as standar: 10, 12, 15, 17, lalu kelipatan 5 sampai 100 mm.', 'Standard shaft sizes: 10, 12, 15, 17, then steps of 5 up to 100 mm.')}</p>}
      </div>

      <div className="space-y-3 rounded-lg border p-3">
        <p className="text-sm font-medium">{t('Umur bearing L10', 'Bearing life L10')}</p>
        <Segmented label={t('Jenis', 'Type')} value={s.kind} options={[{ value: 'ball', label: t('bola (p = 3)', 'ball (p = 3)') }, { value: 'roller', label: t('rol (p = 10/3)', 'roller (p = 10/3)') }]} onChange={(v) => setS({ ...s, kind: v as S['kind'] })} />
        <div className="grid grid-cols-3 gap-3">
          <Field label={t('Beban dinamis C (kN)', 'Dynamic rating C (kN)')} value={s.C} onChange={set('C')} hint={t('dari katalog pabrik', 'from the maker’s catalogue')} />
          <Field label={t('Beban ekuivalen P (kN)', 'Equivalent load P (kN)')} value={s.P} onChange={set('P')} hint={t('beban radial bila tanpa beban aksial', 'radial load if no axial load')} />
          <Field label="RPM" value={s.rpm} onChange={set('rpm')} />
        </div>
        <Stats cols={3}>
          <Stat label="L10" value={`${fmt(L, 1)} ${t('juta putaran', 'million revs')}`} sub="(C/P)^p" />
          <Stat label="L10h" value={`${fmt(hours, 0)} ${t('jam', 'h')}`} tone={hours >= 20000 ? 'good' : 'bad'} />
          <Stat label={t('Setara', 'Equals')} value={`${fmt(hours / (8 * 300), 1)} ${t('tahun', 'years')}`} sub={t('8 jam × 300 hari setahun', '8 h × 300 days a year')} />
        </Stats>
      </div>
      <Note>{t('Ukuran mengikuti seri dimensi ISO 15 dan sama di semua merek; nilai beban C berbeda tiap pabrik, jadi ambil dari katalognya. L10 = umur yang dicapai 90% bearing pada beban itu; pelumasan buruk, kotoran dan pemasangan miring memperpendeknya. Patokan umum: mesin industri 8 jam/hari 20.000–30.000 jam.', 'Dimensions follow the ISO 15 dimension series and are the same for every brand; the C rating differs by maker, so take it from their catalogue. L10 is the life 90% of bearings reach at that load; poor lubrication, dirt and misalignment shorten it. Rule of thumb: industrial machines running 8 h/day 20,000–30,000 h.')}</Note>
    </div>
  )
}
