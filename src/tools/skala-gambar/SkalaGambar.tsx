import { useState } from 'react'
import { Field, Note, fmt, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'

const SCALES = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000]
const UNITS = { mm: 1, cm: 10, m: 1000, km: 1_000_000 } as const
type Unit = keyof typeof UNITS

// Paper sizes in mm (ISO A series), portrait.
const PAPERS: [string, number, number][] = [
  ['A4', 210, 297],
  ['A3', 297, 420],
  ['A2', 420, 594],
  ['A1', 594, 841],
  ['A0', 841, 1189],
]

export default function SkalaGambar() {
  const t = useT()
  const [mode, setMode] = useState<'toPaper' | 'toReal' | 'find'>('toPaper')
  const [scale, setScale] = useState('100')
  const [real, setReal] = useState('4.5')
  const [realUnit, setRealUnit] = useState<Unit>('m')
  const [paper, setPaper] = useState('4.5')
  const [paperUnit, setPaperUnit] = useState<Unit>('cm')
  const [margin, setMargin] = useState('10')

  const N = num(scale)
  const unitSelect = (v: Unit, set: (u: Unit) => void, label: string) => (
    <label className="space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <select value={v} onChange={(e) => set(e.target.value as Unit)} className={inputCls}>
        {Object.keys(UNITS).map((u) => (
          <option key={u}>{u}</option>
        ))}
      </select>
    </label>
  )

  const realMm = num(real) * UNITS[realUnit]
  const paperMm = num(paper) * UNITS[paperUnit]
  const show = (mm: number) => {
    if (!Number.isFinite(mm)) return '—'
    if (mm >= 1_000_000) return `${fmt(mm / 1_000_000, 4)} km`
    if (mm >= 1000) return `${fmt(mm / 1000, 4)} m`
    if (mm >= 10) return `${fmt(mm / 10, 3)} cm`
    return `${fmt(mm, 3)} mm`
  }

  // Largest standard scale whose drawing still fits a sheet.
  const fit = (w: number, h: number) => {
    const m = num(margin) * 2
    return SCALES.find((s) => (realMm / s <= Math.max(w, h) - m && realMm / s > 0) || false)
  }

  return (
    <div className="space-y-6">
      <Segmented
        label={t('Hitung', 'Work out')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'toPaper', label: t('Nyata → di kertas', 'Real → on paper') },
          { value: 'toReal', label: t('Di kertas → nyata', 'On paper → real') },
          { value: 'find', label: t('Cari skala', 'Find the scale') },
        ]}
      />

      {mode !== 'find' && (
        <label className="block max-w-xs space-y-1 text-xs font-medium text-muted-foreground">
          {t('Skala 1 :', 'Scale 1 :')}
          <input list="skala-list" inputMode="decimal" value={scale} onChange={(e) => setScale(e.target.value)} className={inputCls} />
          <datalist id="skala-list">
            {SCALES.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </label>
      )}

      {mode === 'toPaper' && (
        <div className="space-y-3">
          <div className="grid max-w-md grid-cols-[1fr_6rem] gap-3">
            <Field label={t('Ukuran nyata', 'Real size')} value={real} onChange={setReal} />
            {unitSelect(realUnit, setRealUnit, t('Satuan', 'Unit'))}
          </div>
          <p className="rounded-xl border bg-muted/40 p-4 text-lg tabular-nums">
            {t('Di kertas', 'On paper')}: <b>{N > 0 ? show(realMm / N) : '—'}</b>
          </p>
        </div>
      )}

      {mode === 'toReal' && (
        <div className="space-y-3">
          <div className="grid max-w-md grid-cols-[1fr_6rem] gap-3">
            <Field label={t('Diukur di gambar', 'Measured on the drawing')} value={paper} onChange={setPaper} />
            {unitSelect(paperUnit, setPaperUnit, t('Satuan', 'Unit'))}
          </div>
          <p className="rounded-xl border bg-muted/40 p-4 text-lg tabular-nums">
            {t('Ukuran nyata', 'Real size')}: <b>{N > 0 ? show(paperMm * N) : '—'}</b>
          </p>
        </div>
      )}

      {mode === 'find' && (
        <div className="space-y-3">
          <div className="grid max-w-xl grid-cols-[1fr_6rem] gap-3 sm:grid-cols-[1fr_6rem_1fr_6rem]">
            <Field label={t('Ukuran nyata', 'Real size')} value={real} onChange={setReal} />
            {unitSelect(realUnit, setRealUnit, t('Satuan', 'Unit'))}
            <Field label={t('Di gambar', 'On the drawing')} value={paper} onChange={setPaper} />
            {unitSelect(paperUnit, setPaperUnit, t('Satuan', 'Unit'))}
          </div>
          <p className="rounded-xl border bg-muted/40 p-4 text-lg tabular-nums">
            {t('Skala', 'Scale')}: <b>{paperMm > 0 ? `1 : ${fmt(realMm / paperMm, 2)}` : '—'}</b>
            {paperMm > 0 && <span className="block text-sm text-muted-foreground">{t('Skala standar terdekat', 'Nearest standard scale')}: 1 : {SCALES.reduce((a, b) => (Math.abs(Math.log(b / (realMm / paperMm))) < Math.abs(Math.log(a / (realMm / paperMm))) ? b : a))}</span>}
          </p>
        </div>
      )}

      {mode === 'toPaper' && realMm > 0 && (
        <section className="space-y-2">
          <h3 className="font-semibold">{t('Muat di kertas apa?', 'Which sheet fits?')}</h3>
          <Field className="max-w-[10rem]" label={t('Margin tiap sisi (mm)', 'Margin per side (mm)')} value={margin} onChange={setMargin} />
          <ul className="grid gap-1 text-sm tabular-nums sm:grid-cols-2">
            {PAPERS.map(([name, w, h]) => {
              const f = fit(w, h)
              return (
                <li key={name} className="flex justify-between rounded-lg bg-muted/40 px-3 py-1.5">
                  <span>
                    {name} <span className="text-muted-foreground">({w}×{h} mm)</span>
                  </span>
                  <b>{f ? `1 : ${f}` : '—'}</b>
                </li>
              )
            })}
          </ul>
          <p className="text-xs text-muted-foreground">{t('Skala standar terbesar yang membuat ukuran nyata di atas muat di sisi panjang kertas.', 'The largest standard scale at which the real size above fits the long side of the sheet.')}</p>
        </section>
      )}

      <section className="space-y-2">
        <h3 className="font-semibold">{t('Tabel cepat: 1 cm di kertas =', 'Quick table: 1 cm on paper =')}</h3>
        <ul className="grid grid-cols-2 gap-1 text-sm tabular-nums sm:grid-cols-4">
          {[20, 50, 100, 200, 500, 1000, 5000, 25000].map((s) => (
            <li key={s} className="flex justify-between rounded-lg bg-muted/40 px-3 py-1.5">
              <span className="text-muted-foreground">1:{s}</span>
              <b>{show(10 * s)}</b>
            </li>
          ))}
        </ul>
      </section>

      <Note>
        {t(
          'Skala 1:100 berarti 1 cm di gambar = 100 cm (1 m) di lapangan. Denah rumah biasanya 1:100 atau 1:50, detail 1:20 sampai 1:5, situasi 1:200 sampai 1:1000.',
          'A 1:100 scale means 1 cm on the drawing is 100 cm (1 m) on site. House plans are usually 1:100 or 1:50, details 1:20 to 1:5, site plans 1:200 to 1:1000.',
        )}
      </Note>
    </div>
  )
}
