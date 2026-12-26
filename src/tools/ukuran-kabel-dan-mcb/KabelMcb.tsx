import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { AMBIENT, SIZES, ampacity, dropPercent, size, type Metal } from './cable'

export default function KabelMcb() {
  const t = useT()
  const [phase, setPhase] = useState<1 | 3>(1)
  const [load, setLoad] = useState('2200')
  const [volts, setVolts] = useState('220')
  const [pf, setPf] = useState('0.85')
  const [length, setLength] = useState('25')
  const [metal, setMetal] = useState<Metal>('cu')
  const [maxDrop, setMaxDrop] = useState('5')
  const [margin, setMargin] = useState('25')
  const [ambient, setAmbient] = useState(40)

  const input = { phase, load: num(load), volts: num(volts), pf: num(pf), length: num(length), metal, maxDrop: num(maxDrop), margin: num(margin), ambient }
  const r = size(input)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Fasa', 'Phase')} value={phase} onChange={(v) => (setPhase(v), setVolts(v === 3 ? '380' : '220'))} options={[{ value: 1, label: t('1 fasa', 'Single') }, { value: 3, label: t('3 fasa', 'Three') }]} />
        <Segmented label={t('Bahan kabel', 'Conductor')} value={metal} onChange={setMetal} options={[{ value: 'cu', label: t('Tembaga (NYM/NYA/NYY)', 'Copper') }, { value: 'al', label: t('Aluminium (NFA2X)', 'Aluminium') }]} />
      </div>
      <div className="grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Total beban (W)', 'Total load (W)')} value={load} onChange={setLoad} />
        <Field label={phase === 3 ? t('Tegangan antar fasa (V)', 'Line voltage (V)') : t('Tegangan (V)', 'Voltage (V)')} value={volts} onChange={setVolts} />
        <Field label="cos φ" value={pf} onChange={setPf} />
        <Field label={t('Panjang kabel (m, sekali jalan)', 'Cable length (m, one way)')} value={length} onChange={setLength} />
        <Field label={t('Susut tegangan maks (%)', 'Max voltage drop (%)')} value={maxDrop} onChange={setMaxDrop} hint={t('PUIL: umumnya ≤ 5%', 'Typically ≤ 5%')} />
        <Field label={t('Cadangan arus (%)', 'Current margin (%)')} value={margin} onChange={setMargin} hint={t('Beban tambahan, start motor', 'Future load, motor start')} />
      </div>
      <Segmented
        label={t('Suhu sekitar kabel', 'Ambient temperature')}
        value={ambient}
        onChange={setAmbient}
        options={Object.keys(AMBIENT).map((k) => ({ value: Number(k), label: `${k} °C${k === '40' ? t(' (plafon/atap)', ' (ceiling/roof)') : ''}` }))}
      />

      {r ? (
        <>
          <Stats cols={4}>
            <Stat label={t('Arus beban', 'Load current')} value={`${fmt(r.ib, 1)} A`} sub={t(`dengan cadangan ${fmt(r.design, 1)} A`, `${fmt(r.design, 1)} A with margin`)} />
            <Stat label="MCB" value={r.breaker ? `${r.breaker} A` : '—'} sub={r.breaker ? t('kurva C untuk umum', 'curve C for general use') : t('di atas 125 A: pakai MCCB', 'above 125 A: use an MCCB')} />
            <Stat label={t('Kabel', 'Cable')} value={r.cable ? `${fmt(r.cable, 1)} mm²` : '—'} sub={r.cable && r.byAmp && r.cable > r.byAmp ? t(`dinaikkan dari ${fmt(r.byAmp, 1)} mm² karena susut tegangan`, `up from ${fmt(r.byAmp, 1)} mm² for voltage drop`) : r.cable ? t(`KHA ${fmt(ampacity(metal, r.cable, phase, ambient) ?? 0, 1)} A`, `rated ${fmt(ampacity(metal, r.cable, phase, ambient) ?? 0, 1)} A`) : t('terlalu jauh/besar: bagi beban', 'too far/large: split the load')} tone={r.cable ? undefined : 'bad'} />
            <Stat label={t('Susut tegangan', 'Voltage drop')} value={r.byAmp ? `${fmt(r.drop, 2)}%` : '—'} sub={r.byAmp ? `${fmt((r.drop / 100) * input.volts, 1)} V` : undefined} tone={!r.byAmp ? undefined : r.drop > input.maxDrop ? 'bad' : 'good'} />
          </Stats>

          <section className="space-y-2">
            <h3 className="font-semibold">{t('Semua ukuran untuk beban ini', 'Every size for this load')}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead className="text-xs text-muted-foreground">
                  <tr>
                    <th className="p-1 text-left font-medium">mm²</th>
                    <th className="p-1 text-right font-medium">{t('KHA (A)', 'Rating (A)')}</th>
                    <th className="p-1 text-right font-medium">{t('Susut', 'Drop')}</th>
                    <th className="p-1 text-right font-medium">{t('Cocok?', 'OK?')}</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZES.filter((s) => ampacity(metal, s, phase, ambient)).map((s) => {
                    const iz = ampacity(metal, s, phase, ambient)!
                    const d = dropPercent(input, r.ib, s)
                    const ok = r.breaker !== null && iz >= r.breaker && d <= input.maxDrop
                    return (
                      <tr key={s} className={ok && s === r.cable ? 'bg-brand-fill text-brand-ink' : 'border-t'}>
                        <td className="p-1">{fmt(s, 1)}</td>
                        <td className="p-1 text-right">{fmt(iz, 1)}</td>
                        <td className="p-1 text-right">{fmt(d, 2)}%</td>
                        <td className="p-1 text-right">{ok ? '✓' : '—'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{t('Isi beban, tegangan dan cos φ (0–1).', 'Fill in load, voltage and power factor (0–1).')}</p>
      )}

      <Note>
        {t(
          'KHA dari IEC 60364-5-52 metode B1 (kabel dalam pipa di dinding, isolasi PVC), dikoreksi suhu sekitar (40 °C = ×0,87 untuk jalur di atas plafon). Kabel ditanam, digabung banyak dalam satu pipa, atau di ruang panas perlu diturunkan. Aturan: arus beban ≤ MCB ≤ KHA kabel. Perkiraan untuk perencanaan, bukan pengganti instalatir bersertifikat dan pemeriksaan SLO.',
          'Ratings from IEC 60364-5-52 method B1 (cable in conduit on a wall, PVC insulation), corrected for ambient temperature (40 °C = ×0.87 for runs above a ceiling). Buried, bunched or hot runs need derating. Rule: load current ≤ breaker ≤ cable rating. An estimate for planning, not a substitute for a licensed electrician and inspection.',
        )}
      </Note>
    </div>
  )
}
