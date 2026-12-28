import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { tr, useT } from '@/lib/i18n'
import { rowId, useSaved } from '@/lib/use-saved'
import { DIAMETERS, STOCK_LENGTH, cutPlan, kgPerM, type CutRow } from './rebar'

interface State {
  rows: CutRow[]
  price: string
  kerf: string
}

const blank = (): State => ({
  rows: [
    { id: rowId(), d: 10, len: '4', count: '16' },
    { id: rowId(), d: 8, len: tr('0,9', '0.9'), count: '60' },
  ],
  price: '15000',
  kerf: '0',
})

export default function BesiBeton() {
  const t = useT()
  const [s, setS] = useSaved<State>('kalkulator-besi-beton', blank)
  const setRow = (id: string, p: Partial<CutRow>) => setS({ ...s, rows: s.rows.map((r) => (r.id === id ? { ...r, ...p } : r)) })
  const kerf = num(s.kerf) / 1000

  const byD = DIAMETERS.map((d) => {
    const rows = s.rows.filter((r) => r.d === d)
    const pieces = rows.flatMap((r) => Array.from({ length: Math.min(5000, Math.floor(num(r.count))) }, () => num(r.len)))
    if (!pieces.length) return null
    const plan = cutPlan(pieces, STOCK_LENGTH, kerf)
    const length = pieces.reduce((a, b) => a + b, 0)
    return { d, pieces: pieces.length, length, plan, weight: plan.bars.length * STOCK_LENGTH * kgPerM(d), netWeight: length * kgPerM(d) }
  }).filter((x) => x !== null)

  const totalBars = byD.reduce((a, x) => a + x.plan.bars.length, 0)
  const totalKg = byD.reduce((a, x) => a + x.weight, 0)

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h3 className="font-semibold">{t('Daftar potongan', 'Cut list')}</h3>
        {s.rows.map((r) => (
          <div key={r.id} className="grid grid-cols-[6rem_1fr_1fr_2rem] items-end gap-2">
            <label className="space-y-1 text-xs font-medium text-muted-foreground">
              {t('Diameter', 'Diameter')}
              <select value={r.d} onChange={(e) => setRow(r.id, { d: Number(e.target.value) })} className={inputCls}>
                {DIAMETERS.map((d) => (
                  <option key={d} value={d}>
                    Ø{d}
                  </option>
                ))}
              </select>
            </label>
            <Field label={t('Panjang potong (m)', 'Piece length (m)')} value={r.len} onChange={(v) => setRow(r.id, { len: v })} />
            <Field label={t('Jumlah potong', 'Pieces')} value={r.count} onChange={(v) => setRow(r.id, { count: v })} />
            <button type="button" onClick={() => setS({ ...s, rows: s.rows.filter((x) => x.id !== r.id) })} className="rounded-lg p-2 pb-3 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Remove')}>
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, rows: [...s.rows, { id: rowId(), d: 10, len: '', count: '' }] })} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
          <Plus className="size-4" /> {t('Baris', 'Row')}
        </button>
        <div className="grid max-w-md grid-cols-2 gap-3 pt-2">
          <Field label={t('Harga per kg (Rp)', 'Price per kg (Rp)')} value={s.price} onChange={(v) => setS({ ...s, price: v })} />
          <Field label={t('Tebal potong (mm)', 'Saw cut (mm)')} value={s.kerf} onChange={(v) => setS({ ...s, kerf: v })} hint={t('0 bila dipotong bar cutter', '0 for a bar cutter')} />
        </div>
      </section>

      <Stats cols={3}>
        <Stat label={t('Besi 12 m dibeli', '12 m bars to buy')} value={`${totalBars} ${t('batang', 'bars')}`} />
        <Stat label={t('Berat', 'Weight')} value={`${fmt(totalKg, 1)} kg`} />
        <Stat label={t('Perkiraan harga', 'Estimated cost')} value={rp(totalKg * num(s.price))} />
      </Stats>

      {byD.map((x) => (
        <section key={x.d} className="space-y-2 rounded-xl border p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-semibold">Ø{x.d} mm</h3>
            <span className="text-xs text-muted-foreground tabular-nums">
              {fmt(kgPerM(x.d), 3)} kg/m · {fmt(kgPerM(x.d) * STOCK_LENGTH, 2)} kg/{t('batang', 'bar')}
            </span>
          </div>
          <p className="text-sm tabular-nums">
            {x.pieces} {t('potong', 'pieces')}, {fmt(x.length, 2)} m → <b>{x.plan.bars.length} {t('batang', 'bars')}</b> ({fmt(x.weight, 1)} kg), {t('sisa', 'offcuts')} {fmt(x.plan.bars.reduce((a, b) => a + b.waste, 0), 2)} m
          </p>
          {x.plan.tooLong > 0 && <p className="text-sm text-red-600 dark:text-red-400">{t(`${x.plan.tooLong} potong lebih dari 12 m perlu disambung (lewatkan dari hitungan).`, `${x.plan.tooLong} pieces longer than 12 m need a lap splice (left out).`)}</p>}
          <details>
            <summary className="cursor-pointer text-sm text-muted-foreground">{t('Pola potong tiap batang', 'Cutting pattern per bar')}</summary>
            <ol className="mt-2 space-y-1 text-xs tabular-nums">
              {groupPatterns(x.plan.bars).map(([key, n, waste]) => (
                <li key={key} className="flex justify-between gap-4 rounded bg-muted/40 px-2 py-1">
                  <span>
                    {n}× {key}
                  </span>
                  <span className="text-muted-foreground">
                    {t('sisa', 'left')} {fmt(waste, 2)} m
                  </span>
                </li>
              ))}
            </ol>
          </details>
        </section>
      ))}

      <Note>
        {t(
          'Berat per meter = d² × 0,00617 kg (massa jenis baja 7.850 kg/m³, sama dengan berat nominal SNI 2052:2017). Besi banci di toko bisa 5–15% lebih ringan dari berat nominal; timbang atau tanyakan berat per batang. Sambungan lewatan (sekitar 40d) belum dihitung: tambahkan sebagai potongan.',
          'Weight per metre = d² × 0.00617 kg (steel at 7,850 kg/m³, the nominal weights of SNI 2052:2017). Under-size bars sold as "besi banci" can be 5–15% lighter. Lap splices (about 40d) are not included: add them as pieces.',
        )}
      </Note>
    </div>
  )
}

function groupPatterns(bars: { pieces: number[]; waste: number }[]): [string, number, number][] {
  const m = new Map<string, [number, number]>()
  for (const b of bars) {
    const key = b.pieces.map((p) => `${+p.toFixed(3)}`).join(' + ') + ' m'
    const cur = m.get(key)
    m.set(key, [(cur?.[0] ?? 0) + 1, b.waste])
  }
  return [...m].map(([k, [n, w]]) => [k, n, w])
}
