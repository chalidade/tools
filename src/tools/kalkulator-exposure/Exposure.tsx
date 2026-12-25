import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { locale, useLang, useT } from '@/lib/i18n'
import { APERTURES, ISOS, SCENES, apertureFor, ev100, isoFor, nearest, parseShutter, shutterFor, shutterText } from './exposure'

// Exposure: a working combination of aperture, shutter and ISO (from the
// camera or a scene preset) gives an EV; change one setting and the tool finds
// the other that keeps the same exposure, lists every aperture with its
// shutter speed, and works out a long exposure behind an ND filter.

type Solve = 'shutter' | 'aperture' | 'iso'
const ND = [1, 2, 3, 4, 6, 8, 10, 13, 15]

export default function Exposure() {
  const t = useT()
  const en = useLang() === 'en'
  const [n, setN] = useState(8)
  const [tText, setTText] = useState('1/250')
  const [iso, setIso] = useState(100)
  const [solve, setSolve] = useState<Solve>('shutter')
  const [n2, setN2] = useState(2.8)
  const [t2Text, setT2Text] = useState('1/1000')
  const [iso2, setIso2] = useState(100)
  const [nd, setNd] = useState(10)
  const sec = parseShutter(tText)
  const ok = Number.isFinite(sec)
  const ev = ok ? ev100(n, sec, iso) : NaN
  const sec2 = parseShutter(t2Text)

  // The new combination: two settings chosen, the third solved.
  const out = !ok
    ? null
    : solve === 'shutter'
      ? { label: t('Shutter speed', 'Shutter speed'), value: shutterText(shutterFor(ev, n2, iso2)) }
      : solve === 'aperture'
        ? Number.isFinite(sec2) ? { label: t('Bukaan', 'Aperture'), value: `f/${fmt(apertureFor(ev, sec2, iso2), 1)}`, sub: `≈ f/${nearest(APERTURES, apertureFor(ev, sec2, iso2))}` } : null
        : Number.isFinite(sec2) ? { label: 'ISO', value: Math.round(isoFor(ev, n2, sec2)).toLocaleString(locale()), sub: `≈ ISO ${nearest(ISOS, isoFor(ev, n2, sec2))}` } : null

  const sel = (value: number, set: (v: number) => void, list: number[], label: string, pre = '') => (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <select className={inputCls} value={value} onChange={(e) => set(Number(e.target.value))}>
        {list.map((x) => <option key={x} value={x}>{pre}{x}</option>)}
      </select>
    </label>
  )
  const ndSec = ok ? sec * 2 ** nd : NaN

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Setelan yang pas (dari kamera atau light meter)', 'A correct exposure (from the camera or a meter)')}</p>
        <div className="grid grid-cols-3 gap-3">
          {sel(n, setN, APERTURES, t('Bukaan', 'Aperture'), 'f/')}
          <Field label={t('Shutter (mis. 1/250 atau 2)', 'Shutter (e.g. 1/250 or 2)')} numeric={false} value={tText} onChange={setTText} />
          {sel(iso, setIso, ISOS, 'ISO')}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SCENES.map((s) => (
            <button key={s.ev} type="button" title={`EV ${s.ev}`} onClick={() => setTText(shutterText(shutterFor(s.ev, n, iso)))} className="rounded-full border px-2.5 py-1 text-xs">{en ? s.name[1] : s.name[0]} · EV {s.ev}</button>
          ))}
        </div>
      </div>
      <Stats cols={3}>
        <Stat label="EV (ISO 100)" value={ok ? fmt(ev, 1) : '—'} />
        <Stat label={t('EV pada ISO ini', 'EV at this ISO')} value={ok ? fmt(ev + Math.log2(iso / 100), 1) : '—'} />
        <Stat label={t('Setara di f/16', 'Equivalent at f/16')} value={ok ? shutterText(shutterFor(ev, 16, iso)) : '—'} />
      </Stats>

      <div className="space-y-3 rounded-xl border p-4">
        <Segmented<Solve> label={t('Cari setelan setara: yang dihitung', 'Equivalent exposure: solve for')} value={solve} onChange={setSolve} options={[{ value: 'shutter', label: 'Shutter' }, { value: 'aperture', label: t('Bukaan', 'Aperture') }, { value: 'iso', label: 'ISO' }]} />
        <div className="grid grid-cols-2 gap-3">
          {solve !== 'aperture' && sel(n2, setN2, APERTURES, t('Bukaan baru', 'New aperture'), 'f/')}
          {solve !== 'shutter' && <Field label={t('Shutter baru', 'New shutter')} numeric={false} value={t2Text} onChange={setT2Text} />}
          {solve !== 'iso' && sel(iso2, setIso2, ISOS, t('ISO baru', 'New ISO'))}
        </div>
        {out && (
          <div>
            <p className="text-xs text-muted-foreground">{out.label}</p>
            <p className="text-2xl font-semibold tabular-nums">{out.value}</p>
            {'sub' in out && out.sub && <p className="text-xs text-muted-foreground">{out.sub}</p>}
          </div>
        )}
      </div>

      {ok && (
        <div className="space-y-2">
          <p className="text-sm font-medium">{t(`Semua bukaan pada ISO ${iso}`, `Every aperture at ISO ${iso}`)}</p>
          <div className="grid grid-cols-3 gap-1.5 text-sm sm:grid-cols-6">
            {[1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22].map((a) => (
              <div key={a} className={`rounded-lg border p-2 text-center ${a === n ? 'border-brand-2' : ''}`}>
                <p className="text-xs text-muted-foreground">f/{a}</p>
                <p className="font-medium tabular-nums">{shutterText(shutterFor(ev, a, iso))}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3 rounded-xl border p-4">
        <p className="text-sm font-medium">{t('Filter ND (long exposure)', 'ND filter (long exposure)')}</p>
        <Segmented label={t('Kekuatan filter', 'Filter strength')} value={nd} onChange={setNd} options={ND.map((s) => ({ value: s, label: `${s} stop` }))} />
        <p className="text-xs text-muted-foreground">ND{2 ** nd} · {t('optical density', 'optical density')} {fmt(nd * 0.3, 1)}</p>
        <Stat label={t('Shutter dengan filter', 'Shutter with the filter')} value={ok ? shutterText(ndSec) : '—'} sub={ok && ndSec > 30 ? t('Lebih dari 30 detik: pakai mode Bulb dan remote.', 'Over 30 seconds: use Bulb mode and a remote.') : undefined} />
      </div>
      <Note>{t('EV = log₂(N²/t) pada ISO 100. Setiap naik satu stop (bukaan lebih kecil, shutter dua kali lebih cepat, atau ISO separuh) cahaya berkurang separuh. Angka adegan hanya patokan kasar; percayai histogram kamera.', 'EV = log₂(N²/t) at ISO 100. Each stop (a smaller aperture, a shutter twice as fast, or half the ISO) halves the light. Scene values are rough guides; trust the camera’s histogram.')}</Note>
    </div>
  )
}
