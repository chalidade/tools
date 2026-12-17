import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

// Injury rates. FR, SR and LTIFR per 1,000,000 hours worked (ANSI Z16.1, the
// basis Indonesian SMK3 reports and Kemnaker use); TRIR per 200,000 hours
// (US OSHA, 100 full-time workers for a year) and per 1,000,000. A fatality
// or permanent total disability is charged 6,000 days.

export const FATAL_DAYS = 6000

export function rates(hours: number, lti: number, fac: number, rwc: number, mtc: number, fatal: number, days: number) {
  if (!(hours > 0)) return null
  const lostTime = lti + fatal
  const recordable = lostTime + rwc + mtc
  const charged = days + fatal * FATAL_DAYS
  return {
    fr: (lostTime * 1e6) / hours,
    sr: (charged * 1e6) / hours,
    asr: lostTime ? charged / lostTime : 0,
    trir: (recordable * 2e5) / hours,
    trifr: (recordable * 1e6) / hours,
    aifr: ((recordable + fac) * 1e6) / hours,
    recordable,
    charged,
  }
}

export default function StatistikKecelakaan() {
  const t = useT()
  const [mode, setMode] = useState<'direct' | 'workers'>('workers')
  const [hours, setHours] = useState('1250000')
  const [workers, setWorkers] = useState('250')
  const [hpd, setHpd] = useState('8')
  const [dpy, setDpy] = useState('300')
  const [lti, setLti] = useState('2')
  const [fatal, setFatal] = useState('0')
  const [rwc, setRwc] = useState('1')
  const [mtc, setMtc] = useState('4')
  const [fac, setFac] = useState('12')
  const [days, setDays] = useState('37')

  const H = mode === 'direct' ? num(hours) : num(workers) * num(hpd) * num(dpy)
  const r = rates(H, num(lti), num(fac), num(rwc), num(mtc), num(fatal), num(days))

  return (
    <div className="space-y-6">
      <Segmented label={t('Jam kerja orang', 'Hours worked')} value={mode} onChange={setMode} options={[{ value: 'workers', label: t('Dari jumlah pekerja', 'From headcount') }, { value: 'direct', label: t('Isi langsung', 'Enter directly') }]} />
      {mode === 'direct' ? (
        <Field className="max-w-xs" label={t('Total jam kerja orang', 'Total hours worked')} value={hours} onChange={setHours} />
      ) : (
        <div className="grid max-w-xl grid-cols-3 gap-3">
          <Field label={t('Pekerja', 'Workers')} value={workers} onChange={setWorkers} />
          <Field label={t('Jam per hari', 'Hours per day')} value={hpd} onChange={setHpd} />
          <Field label={t('Hari kerja (periode)', 'Days in period')} value={dpy} onChange={setDpy} />
        </div>
      )}
      <p className="text-sm text-muted-foreground tabular-nums">
        {t('Jam kerja orang', 'Hours worked')}: <b className="text-foreground">{fmt(H, 0)}</b>
      </p>
      <div className="grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Kecelakaan hilang waktu (LTI)', 'Lost-time injuries (LTI)')} value={lti} onChange={setLti} />
        <Field label={t('Fatal / cacat total', 'Fatalities / total disability')} value={fatal} onChange={setFatal} />
        <Field label={t('Hari kerja hilang', 'Days lost')} value={days} onChange={setDays} hint={t('Tanpa kasus fatal (dihitung 6.000 hari)', 'Excl. fatalities (charged 6,000 days)')} />
        <Field label={t('Kerja terbatas (RWC)', 'Restricted work (RWC)')} value={rwc} onChange={setRwc} />
        <Field label={t('Perawatan medis (MTC)', 'Medical treatment (MTC)')} value={mtc} onChange={setMtc} />
        <Field label={t('P3K saja (FAC)', 'First aid only (FAC)')} value={fac} onChange={setFac} />
      </div>
      {r ? (
        <>
          <Stats cols={3}>
            <Stat label="Frequency Rate (FR / LTIFR)" value={fmt(r.fr, 2)} sub={t('LTI per 1 juta jam', 'LTI per million hours')} />
            <Stat label="Severity Rate (SR)" value={fmt(r.sr, 1)} sub={t(`hari hilang per 1 juta jam (${fmt(r.charged, 0)} hari)`, `days lost per million hours (${fmt(r.charged, 0)} days)`)} />
            <Stat label={t('Rata-rata hari hilang', 'Average days charged')} value={fmt(r.asr, 1)} sub="SR ÷ FR" />
          </Stats>
          <Stats cols={3}>
            <Stat label="TRIR (OSHA)" value={fmt(r.trir, 2)} sub={t(`${r.recordable} kasus tercatat per 200.000 jam`, `${r.recordable} recordables per 200,000 h`)} />
            <Stat label="TRIFR" value={fmt(r.trifr, 2)} sub={t('kasus tercatat per 1 juta jam', 'recordables per million hours')} />
            <Stat label="AIFR" value={fmt(r.aifr, 2)} sub={t('semua cedera termasuk P3K, per 1 juta jam', 'all injuries incl. first aid, per million h')} />
          </Stats>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{t('Isi jam kerja orang lebih dari nol.', 'Enter hours worked above zero.')}</p>
      )}
      <Note>
        {t(
          'FR = LTI × 1.000.000 ÷ jam kerja orang; SR = hari hilang × 1.000.000 ÷ jam kerja orang (ANSI Z16.1, dipakai di laporan SMK3). Kematian atau cacat total tetap dihitung 6.000 hari. TRIR = (LTI + RWC + MTC + fatal) × 200.000 ÷ jam kerja orang, standar OSHA yang sering diminta klien migas dan tambang. Kasus P3K tidak masuk TRIR.',
          'FR = LTI × 1,000,000 ÷ hours worked; SR = days lost × 1,000,000 ÷ hours worked (ANSI Z16.1). Fatalities or total disability are charged 6,000 days. TRIR = (LTI + RWC + MTC + fatalities) × 200,000 ÷ hours worked (OSHA). First-aid cases are not recordable.',
        )}
      </Note>
    </div>
  )
}
