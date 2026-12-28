import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { PACKAGED } from '@/lib/packaged'
import { solveAc, solveDc, type Phase, type Q } from './ohm'

/** 1234 W → "1,23 kW" etc. */
function si(v: number, unit: string) {
  if (!Number.isFinite(v)) return '—'
  const steps: [number, string][] = [[1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ']]
  const a = Math.abs(v)
  const [f, p] = steps.find(([f]) => a >= f) ?? steps[steps.length - 1]
  return `${fmt(v / f, 3)} ${p}${unit}`
}

export default function HukumOhm() {
  const t = useT()
  const [mode, setMode] = useState<'dc' | 'ac'>('dc')
  const [vals, setVals] = useState<Record<Q, string>>({ V: '220', I: '', R: '', P: '1000' })
  const [phase, setPhase] = useState<Phase>(1)
  const [acV, setAcV] = useState('220')
  const [pf, setPf] = useState('0.85')
  const [by, setBy] = useState<'I' | 'P'>('P')
  const [acVal, setAcVal] = useState('2200')

  const filled = (Object.keys(vals) as Q[]).filter((k) => num(vals[k]) > 0)
  const dc = solveDc(Object.fromEntries(filled.slice(0, 2).map((k) => [k, num(vals[k])])))
  const ac = solveAc(phase, num(acV), num(pf), by, num(acVal))

  const LABEL: Record<Q, [string, string, string]> = {
    V: [t('Tegangan V', 'Voltage V'), 'V', 'V'],
    I: [t('Arus I', 'Current I'), 'A', 'A'],
    R: [t('Hambatan R', 'Resistance R'), 'Ω', 'Ω'],
    P: [t('Daya P', 'Power P'), 'W', 'W'],
  }

  return (
    <div className="space-y-6">
      <Segmented
        label={t('Jenis', 'Kind')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'dc', label: t('DC / beban resistif', 'DC / resistive') },
          { value: 'ac', label: t('AC dengan cos φ', 'AC with power factor') },
        ]}
      />

      {mode === 'dc' ? (
        <>
          <p className="text-sm text-muted-foreground">{t('Isi dua nilai mana saja, dua lainnya dihitung. Kosongkan yang ingin dicari.', 'Fill in any two values; the other two are worked out. Leave the rest empty.')}</p>
          <div className="grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {(Object.keys(vals) as Q[]).map((k) => (
              <Field key={k} label={`${LABEL[k][0]} (${LABEL[k][1]})`} value={vals[k]} onChange={(v) => setVals({ ...vals, [k]: v })} />
            ))}
          </div>
          {filled.length > 2 && <p className="text-xs text-amber-600">{t(`Lebih dari dua terisi: dipakai ${filled.slice(0, 2).join(' dan ')}.`, `More than two filled: using ${filled.slice(0, 2).join(' and ')}.`)}</p>}
          {dc ? (
            <Stats cols={4}>
              <Stat label={LABEL.V[0]} value={si(dc.V, 'V')} />
              <Stat label={LABEL.I[0]} value={si(dc.I, 'A')} />
              <Stat label={LABEL.R[0]} value={si(dc.R, 'Ω')} />
              <Stat label={LABEL.P[0]} value={si(dc.P, 'W')} />
            </Stats>
          ) : (
            <p className="text-sm text-muted-foreground">{t('Butuh dua angka lebih dari nol.', 'Needs two numbers above zero.')}</p>
          )}
          <p className="font-mono text-xs text-muted-foreground">V = I × R · P = V × I = I² × R = V² / R</p>
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-end gap-4">
            <Segmented label={t('Fasa', 'Phase')} value={phase} onChange={(v) => (setPhase(v), setAcV(v === 3 ? '380' : '220'))} options={[{ value: 1, label: t('1 fasa', 'Single') }, { value: 3, label: t('3 fasa', 'Three') }]} />
            <Segmented label={t('Yang diketahui', 'Known')} value={by} onChange={setBy} options={[{ value: 'P', label: t('Daya (W)', 'Power (W)') }, { value: 'I', label: t('Arus (A)', 'Current (A)') }]} />
          </div>
          <div className="grid max-w-xl grid-cols-3 gap-3">
            <Field label={phase === 3 ? t('Tegangan antar fasa (V)', 'Line voltage (V)') : t('Tegangan (V)', 'Voltage (V)')} value={acV} onChange={setAcV} />
            <Field label="cos φ" value={pf} onChange={setPf} hint={t('Motor ±0,8; lampu LED ±0,9', 'Motors ≈0.8; LED ≈0.9')} />
            <Field label={by === 'P' ? t('Daya (W)', 'Power (W)') : t('Arus (A)', 'Current (A)')} value={acVal} onChange={setAcVal} />
          </div>
          {ac ? (
            <Stats cols={4}>
              <Stat label={t('Arus per fasa', 'Current per phase')} value={si(ac.I, 'A')} />
              <Stat label={t('Daya nyata P', 'Real power P')} value={si(ac.P, 'W')} />
              <Stat label={t('Daya semu S', 'Apparent power S')} value={si(ac.S, 'VA')} sub={t('dipakai untuk daya PLN/genset', 'what the PLN/genset rating counts')} />
              <Stat label={t('Daya reaktif Q', 'Reactive power Q')} value={si(ac.Q, 'VAR')} />
            </Stats>
          ) : (
            <p className="text-sm text-muted-foreground">{t('cos φ antara 0 dan 1, nilai lain lebih dari nol.', 'Power factor between 0 and 1, other values above zero.')}</p>
          )}
          <p className="font-mono text-xs text-muted-foreground">{phase === 3 ? 'P = √3 × V × I × cos φ · S = √3 × V × I' : 'P = V × I × cos φ · S = V × I'}</p>
        </>
      )}

      <Note>
        {t(
          'Daya langganan PLN dihitung dalam VA (daya semu), jadi beban 900 W dengan cos φ 0,8 memakan 1.125 VA.',
          'Utility (PLN) subscriptions are in VA (apparent power): a 900 W load at power factor 0.8 takes 1,125 VA.',
        )}
        {!PACKAGED && t(' Untuk memilih kabel dan MCB, pakai tool Ukuran Kabel & MCB.', ' To choose cable and breaker size, use the Cable & Breaker Size tool.')}
      </Note>
    </div>
  )
}
