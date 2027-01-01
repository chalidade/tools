import { Field, Note, Stat, Stats, dec, fmt } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Two-pulley belt drive: driver and driven pulley diameters, driver RPM and
// centre distance → speed ratio, driven RPM, belt speed, belt length (open
// belt formula), wrap angle on the small pulley; or from a belt length the
// centre distance it gives; plus the pulley needed for a target RPM.

interface S { d1: string; d2: string; rpm: string; c: string; mode: 'len' | 'center'; belt: string; target: string }

export default function Belt() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-belt-dan-pulley', () => ({ d1: '100', d2: '250', rpm: '1450', c: '500', mode: 'len', belt: '1600', target: '700' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const d1 = dec(s.d1), d2 = dec(s.d2), n1 = dec(s.rpm)
  const ratio = d1 ? d2 / d1 : 0
  const n2 = d2 ? (n1 * d1) / d2 : 0
  const v = (Math.PI * d1 * n1) / 60000 // m/s
  const len = (C: number) => 2 * C + (Math.PI * (d1 + d2)) / 2 + (d2 - d1) ** 2 / (4 * C)
  // centre distance for a belt length L: C = (b + √(b² − 8(D−d)²)) / 8, b = 2L − π(D+d)
  const center = (L: number) => { const b = 2 * L - Math.PI * (d1 + d2); const disc = b * b - 8 * (d2 - d1) ** 2; return disc >= 0 ? (b + Math.sqrt(disc)) / 8 : NaN }
  const C = s.mode === 'len' ? dec(s.c) : center(dec(s.belt))
  const L = s.mode === 'len' ? len(dec(s.c)) : dec(s.belt)
  const small = Math.min(d1, d2), big = Math.max(d1, d2)
  const wrap = C > 0 ? 180 - 2 * (Math.asin(Math.min(1, (big - small) / (2 * C))) * 180) / Math.PI : NaN
  const tgt = dec(s.target)
  const needD2 = tgt ? (n1 * d1) / tgt : 0

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Diameter pulley penggerak (mm)', 'Driver pulley diameter (mm)')} value={s.d1} onChange={set('d1')} hint={t('di motor', 'on the motor')} />
        <Field label={t('Diameter pulley digerakkan (mm)', 'Driven pulley diameter (mm)')} value={s.d2} onChange={set('d2')} />
        <Field label={t('RPM penggerak', 'Driver RPM')} value={s.rpm} onChange={set('rpm')} hint={t('motor 4 kutub ±1450', '4-pole motor ≈1450')} />
      </div>
      <Segmented label={t('Hitung', 'Find')} value={s.mode} options={[{ value: 'len', label: t('panjang belt dari jarak sumbu', 'belt length from centre distance') }, { value: 'center', label: t('jarak sumbu dari panjang belt', 'centre distance from belt length') }]} onChange={(x) => setS({ ...s, mode: x as S['mode'] })} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {s.mode === 'len' ? <Field label={t('Jarak sumbu (mm)', 'Centre distance (mm)')} value={s.c} onChange={set('c')} /> : <Field label={t('Panjang belt (mm)', 'Belt length (mm)')} value={s.belt} onChange={set('belt')} hint={t('keliling luar / pitch', 'pitch length')} />}
      </div>
      <Stats cols={4}>
        <Stat label={t('RPM digerakkan', 'Driven RPM')} value={fmt(n2, 0)} />
        <Stat label={t('Rasio', 'Ratio')} value={`1 : ${fmt(ratio, 2)}`} sub={ratio > 1 ? t('menurunkan putaran', 'speed reduction') : ratio < 1 ? t('menaikkan putaran', 'speed increase') : ''} />
        <Stat label={t('Kecepatan belt', 'Belt speed')} value={`${fmt(v, 1)} m/s`} tone={v <= 30 ? 'good' : 'bad'} sub={v > 30 ? t('di atas 30 m/s, terlalu cepat untuk V-belt biasa', 'over 30 m/s, too fast for classic V-belts') : undefined} />
        <Stat label={t('Sudut lilit pulley kecil', 'Small pulley wrap')} value={Number.isFinite(wrap) ? `${fmt(wrap, 0)}°` : '–'} tone={wrap >= 120 ? 'good' : 'bad'} sub={wrap < 120 ? t('di bawah 120°, belt mudah slip', 'under 120°, belt may slip') : undefined} />
        {s.mode === 'len'
          ? <Stat label={t('Panjang belt', 'Belt length')} value={`${fmt(L, 0)} mm`} sub={`≈ ${fmt(L / 25.4, 1)} inci`} />
          : <Stat label={t('Jarak sumbu', 'Centre distance')} value={Number.isFinite(C) ? `${fmt(C, 0)} mm` : t('belt terlalu pendek', 'belt too short')} tone={Number.isFinite(C) ? undefined : 'bad'} />}
        <Stat label={t('Jarak sumbu disarankan', 'Suggested centre distance')} value={`${fmt(Math.max((d1 + d2) * 0.7, big), 0)}–${fmt(2 * (d1 + d2), 0)} mm`} sub={t('0,7–2 × (D + d)', '0.7–2 × (D + d)')} />
      </Stats>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('RPM yang diinginkan', 'Target driven RPM')} value={s.target} onChange={set('target')} />
      </div>
      {tgt > 0 && <Stats cols={2}><Stat label={t('Diameter pulley digerakkan yang perlu', 'Driven pulley needed')} value={`${fmt(needD2, 0)} mm`} sub={t(`dengan pulley penggerak ${fmt(d1, 0)} mm`, `with a ${fmt(d1, 0)} mm driver`)} /><Stat label={t('Atau pulley penggerak', 'Or a driver of')} value={`${fmt(d2 ? (tgt * d2) / n1 : 0, 0)} mm`} sub={t(`dengan pulley digerakkan ${fmt(d2, 0)} mm`, `with a ${fmt(d2, 0)} mm driven pulley`)} /></Stats>}
      <Note>{t('Rumus belt terbuka: L = 2C + π(D + d)/2 + (D − d)²/4C, memakai diameter pitch. Slip belt membuat RPM nyata sedikit lebih rendah (±1–3%). Pilih belt standar terdekat lalu sesuaikan jarak sumbu dengan setelan motor.', 'Open-belt formula: L = 2C + π(D + d)/2 + (D − d)²/4C, using pitch diameters. Belt slip makes the real RPM slightly lower (about 1–3%). Pick the nearest standard belt and adjust the centre distance with the motor base.')}</Note>
    </div>
  )
}
