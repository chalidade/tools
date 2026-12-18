import { useState } from 'react'
import { Field, Stat, Stats, fmt, num } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { locale, useT } from '@/lib/i18n'

// Gravity drip rate: drops/min = volume (mL) × drop factor (gtt/mL) ÷ time (min).
// Macro sets are 20 gtt/mL (some 15 or 10), micro (pediatric) sets 60 gtt/mL,
// where drops/min equals mL/hour.

export function dropsPerMin(ml: number, hours: number, factor: number) {
  return hours > 0 ? (ml * factor) / (hours * 60) : NaN
}
export function hoursFor(ml: number, tpm: number, factor: number) {
  return tpm > 0 ? (ml * factor) / tpm / 60 : NaN
}

export default function TetesanInfus() {
  const t = useT()
  const [mode, setMode] = useState<'tpm' | 'time'>('tpm')
  const [vol, setVol] = useState('500')
  const [hours, setHours] = useState('8')
  const [mins, setMins] = useState('0')
  const [factor, setFactor] = useState(20)
  const [tpm, setTpm] = useState('20')
  const [start, setStart] = useState(() => new Date().toTimeString().slice(0, 5))

  const ml = num(vol)
  const h = num(hours) + num(mins) / 60
  const rate = mode === 'tpm' ? dropsPerMin(ml, h, factor) : num(tpm)
  const dur = mode === 'tpm' ? h : hoursFor(ml, num(tpm), factor)
  const mlh = dur > 0 ? ml / dur : NaN
  const end = (() => {
    const [hh, mm] = start.split(':').map(Number)
    if (!Number.isFinite(dur) || Number.isNaN(hh)) return null
    const d = new Date()
    d.setHours(hh, mm, 0, 0)
    d.setTime(d.getTime() + dur * 3600_000)
    return d
  })()
  const sameDay = end && end.getDate() === new Date().getDate()
  const hm = (x: number) => (Number.isFinite(x) ? `${Math.floor(x)} ${t('jam', 'h')} ${Math.round((x % 1) * 60)} ${t('menit', 'min')}` : '—')
  const secPerDrop = rate > 0 ? 60 / rate : NaN

  return (
    <div className="space-y-5">
      <Segmented
        label={t('Cari', 'Find')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'tpm', label: t('Tetes per menit', 'Drops per minute') },
          { value: 'time', label: t('Lama infus habis', 'Time to empty') },
        ]}
      />
      <Segmented
        label={t('Faktor tetes set infus', 'Giving set drop factor')}
        value={factor}
        onChange={setFactor}
        options={[
          { value: 20, label: t('Makro 20', 'Macro 20') },
          { value: 15, label: t('Makro 15', 'Macro 15') },
          { value: 10, label: '10' },
          { value: 60, label: t('Mikro 60', 'Micro 60') },
        ]}
      />
      <div className="grid gap-3 sm:grid-cols-4">
        <Field label={t('Volume cairan (mL)', 'Fluid volume (mL)')} value={vol} onChange={setVol} />
        {mode === 'tpm' ? (
          <>
            <Field label={t('Lama (jam)', 'Duration (hours)')} value={hours} onChange={setHours} />
            <Field label={t('+ menit', '+ minutes')} value={mins} onChange={setMins} />
          </>
        ) : (
          <Field label={t('Tetesan (tpm)', 'Rate (drops/min)')} value={tpm} onChange={setTpm} />
        )}
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Mulai jam', 'Started at')}
          <input type="time" value={start} onChange={(e) => setStart(e.target.value)} className="w-full rounded-xl border bg-background px-3 py-2 text-base text-foreground" />
        </label>
      </div>
      <Stats cols={4}>
        <Stat label={t('Tetes per menit', 'Drops per minute')} value={Number.isFinite(rate) ? fmt(Math.round(rate), 0) : '—'} sub={Number.isFinite(rate) ? `${fmt(rate, 1)} tpm` : undefined} />
        <Stat label={t('1 tetes setiap', 'One drop every')} value={Number.isFinite(secPerDrop) ? `${fmt(secPerDrop, 1)} ${t('detik', 's')}` : '—'} sub={Number.isFinite(rate) ? `${fmt(rate / 4, 1)} ${t('tetes / 15 detik', 'drops / 15 s')}` : undefined} />
        <Stat label={t('Kecepatan pompa', 'Pump rate')} value={Number.isFinite(mlh) ? `${fmt(mlh, 1)} mL/${t('jam', 'h')}` : '—'} />
        <Stat label={t('Habis', 'Ends')} value={end ? end.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }) : '—'} sub={end ? `${hm(dur)}${sameDay ? '' : ` · ${end.toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' })}`}` : undefined} />
      </Stats>
      <p className="rounded-xl border bg-muted/40 p-3 font-mono text-sm">
        {mode === 'tpm'
          ? `tpm = ${fmt(ml, 0)} mL × ${factor} ÷ (${fmt(h, 2)} × 60) = ${fmt(rate, 1)}`
          : `${t('waktu', 'time')} = ${fmt(ml, 0)} mL × ${factor} ÷ ${fmt(num(tpm), 0)} tpm = ${fmt(dur * 60, 0)} ${t('menit', 'min')}`}
      </p>
      <MedDisclaimer source={t('Rumus tetesan gravitasi standar: tpm = volume × faktor tetes ÷ waktu (menit). Faktor tetes tertera di kemasan set infus.', 'Standard gravity drip formula: drops/min = volume × drop factor ÷ time (min). The drop factor is printed on the giving set package.')} />
    </div>
  )
}
