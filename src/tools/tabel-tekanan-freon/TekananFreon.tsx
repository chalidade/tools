import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useLang, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { PRESSURES, T_MIN } from './data'
import { GASES, fromAbs, pressureAt, tempAt, toAbs, type Unit } from './pt'

const UNIT_LABEL: Record<Unit, string> = { psig: 'psig', barg: 'bar g', kpa: 'kPa abs' }

export default function TekananFreon() {
  const t = useT()
  const lang = useLang()
  const [gas, setGas] = useState('R32')
  const [unit, setUnit] = useState<Unit>('psig')
  const [temp, setTemp] = useState('5')
  const [press, setPress] = useState('130')
  const [pipe, setPipe] = useState('12')
  const [step, setStep] = useState(5)

  const glide = PRESSURES[gas].some(([b, d]) => Math.abs(b - d) > 0.01)
  const tt = Number(temp.replace(',', '.'))
  const pBub = Number.isFinite(tt) ? pressureAt(gas, tt, 0) : null
  const pDew = Number.isFinite(tt) ? pressureAt(gas, tt, 1) : null
  const pv = Number(press.replace(',', '.'))
  const abs = Number.isFinite(pv) ? toAbs(pv, unit) : NaN
  const tDew = tempAt(gas, abs, 1)
  const tBub = tempAt(gas, abs, 0)
  const pipeT = Number(pipe.replace(',', '.'))
  const superheat = tDew !== null && Number.isFinite(pipeT) ? pipeT - tDew : null
  const subcool = tBub !== null && Number.isFinite(pipeT) ? tBub - pipeT : null
  const show = (bar: number | null) => (bar === null ? '—' : `${fmt(fromAbs(bar, unit), unit === 'kpa' ? 0 : 1)} ${UNIT_LABEL[unit]}`)

  const rows = PRESSURES[gas]
    .map((r, i) => ({ t: T_MIN + i, r }))
    .filter((x) => x.t % step === 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Freon', 'Refrigerant')}
          <select value={gas} onChange={(e) => setGas(e.target.value)} className={inputCls}>
            {GASES.map((g) => (
              <option key={g.key} value={g.key}>
                {g.key} — {lang === 'en' ? g.note[1] : g.note[0]}
              </option>
            ))}
          </select>
        </label>
        <Segmented label={t('Satuan', 'Unit')} value={unit} onChange={setUnit} options={(Object.keys(UNIT_LABEL) as Unit[]).map((u) => ({ value: u, label: UNIT_LABEL[u] }))} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="space-y-3 rounded-xl border p-4">
          <h3 className="font-semibold">{t('Suhu → tekanan', 'Temperature → pressure')}</h3>
          <Field className="max-w-[10rem]" label={t('Suhu jenuh (°C)', 'Saturation temp (°C)')} value={temp} onChange={setTemp} />
          <Stats cols={2}>
            <Stat label={glide ? t('Tekanan cair (bubble)', 'Liquid (bubble)') : t('Tekanan', 'Pressure')} value={show(pBub)} />
            {glide && <Stat label={t('Tekanan uap (dew)', 'Vapour (dew)')} value={show(pDew)} />}
          </Stats>
        </section>
        <section className="space-y-3 rounded-xl border p-4">
          <h3 className="font-semibold">{t('Tekanan manifold → suhu, superheat & subcool', 'Gauge → temperature, superheat & subcool')}</h3>
          <div className="grid grid-cols-2 gap-3">
            <Field label={`${t('Tekanan', 'Pressure')} (${UNIT_LABEL[unit]})`} value={press} onChange={setPress} />
            <Field label={t('Suhu pipa (°C)', 'Pipe temp (°C)')} value={pipe} onChange={setPipe} hint={t('Diukur termometer di pipa', 'Clamp thermometer on the line')} />
          </div>
          <Stats cols={3}>
            <Stat label={t('Suhu jenuh', 'Saturation temp')} value={tDew === null ? '—' : `${fmt(tDew, 1)} °C`} sub={glide && tBub !== null ? t(`cair ${fmt(tBub, 1)} °C`, `liquid ${fmt(tBub, 1)} °C`) : undefined} />
            <Stat label={t('Superheat (bila ini pipa hisap)', 'Superheat (if suction line)')} value={superheat === null || superheat < 0 ? '—' : `${fmt(superheat, 1)} K`} sub={t('AC split biasanya 5–12 K', 'Split ACs: usually 5–12 K')} />
            <Stat label={t('Subcool (bila ini pipa cair)', 'Subcooling (if liquid line)')} value={subcool === null || subcool < 0 ? '—' : `${fmt(subcool, 1)} K`} sub={t('Biasanya 4–10 K', 'Usually 4–10 K')} />
          </Stats>
        </section>
      </div>

      <section className="space-y-2">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h3 className="font-semibold">
            {t('Tabel', 'Table')} {gas}
          </h3>
          <Segmented label={t('Langkah', 'Step')} value={step} onChange={setStep} options={[1, 2, 5].map((v) => ({ value: v, label: `${v} °C` }))} />
        </div>
        <div className="max-h-[28rem] overflow-auto rounded-xl border">
          <table className="w-full text-sm tabular-nums">
            <thead className="sticky top-0 bg-muted text-xs text-muted-foreground">
              <tr>
                <th className="p-2 text-left font-medium">°C</th>
                <th className="p-2 text-right font-medium">{glide ? t('Cair', 'Liquid') : UNIT_LABEL[unit]}</th>
                {glide && <th className="p-2 text-right font-medium">{t('Uap', 'Vapour')}</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ t: c, r }) => (
                <tr key={c} className={cn('border-t', Math.round(tt) === c && 'bg-brand-fill text-brand-ink')}>
                  <td className="p-2">{c}</td>
                  <td className="p-2 text-right">{fmt(fromAbs(r[0], unit), unit === 'kpa' ? 0 : 1)}</td>
                  {glide && <td className="p-2 text-right">{fmt(fromAbs(r[1], unit), unit === 'kpa' ? 0 : 1)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Note>
        {t(
          `Tekanan jenuh dihitung dengan CoolProp (persamaan keadaan NIST/REFPROP). psig dan bar g relatif terhadap 1 atm di permukaan laut. ${glide ? 'Campuran ini punya glide: pakai kolom uap untuk pipa hisap (superheat) dan kolom cair untuk pipa cair (subcool). ' : ''}Tekanan kerja nyata bergantung beban, suhu ruang dan luar; cek juga petunjuk pabrik.`,
          `Saturation pressures computed with CoolProp (NIST/REFPROP equations of state). psig and bar g are relative to 1 atm at sea level. ${glide ? 'This blend glides: use the vapour column for the suction line (superheat) and the liquid column for the liquid line (subcool). ' : ''}Real working pressures depend on load and indoor/outdoor temperature; check the maker's data too.`,
        )}
      </Note>
    </div>
  )
}
