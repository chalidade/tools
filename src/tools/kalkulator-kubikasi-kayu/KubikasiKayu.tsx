import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'
import { rowId, useSaved } from '@/lib/use-saved'

interface Row {
  id: string
  name: string
  /** cm */
  t: string
  /** cm */
  w: string
  /** m */
  len: string
  count: string
}

interface State {
  rows: Row[]
  price: string
  waste: string
}

const blank = (): State => ({
  rows: [
    { id: rowId(), name: 'Usuk 5/7', t: '5', w: '7', len: '4', count: '40' },
    { id: rowId(), name: 'Reng 2/3', t: '2', w: '3', len: '4', count: '80' },
    { id: rowId(), name: 'Balok 6/12', t: '6', w: '12', len: '4', count: '10' },
  ],
  price: '4500000',
  waste: '5',
})

/** m³ of one piece: thickness and width in cm, length in m. */
export const pieceM3 = (t: number, w: number, len: number) => (t / 100) * (w / 100) * len

export default function KubikasiKayu() {
  const tr = useT()
  const [s, setS] = useSaved<State>('kalkulator-kubikasi-kayu', blank)
  const setRow = (id: string, p: Partial<Row>) => setS({ ...s, rows: s.rows.map((r) => (r.id === id ? { ...r, ...p } : r)) })
  const vols = s.rows.map((r) => pieceM3(num(r.t), num(r.w), num(r.len)) * Math.floor(num(r.count)))
  const net = vols.reduce((a, b) => a + b, 0)
  const gross = net * (1 + num(s.waste) / 100)

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        {s.rows.map((r, i) => {
          const one = pieceM3(num(r.t), num(r.w), num(r.len))
          return (
            <div key={r.id} className="grid grid-cols-3 items-end gap-2 rounded-xl border p-3 sm:grid-cols-[1fr_5rem_5rem_6rem_6rem_9rem_auto]">
              <Field numeric={false} className="col-span-3 sm:col-span-1" label={tr('Nama', 'Name')} value={r.name} onChange={(v) => setRow(r.id, { name: v })} />
              <Field label={tr('Tebal (cm)', 'Thick (cm)')} value={r.t} onChange={(v) => setRow(r.id, { t: v })} />
              <Field label={tr('Lebar (cm)', 'Width (cm)')} value={r.w} onChange={(v) => setRow(r.id, { w: v })} />
              <Field label={tr('Panjang (m)', 'Length (m)')} value={r.len} onChange={(v) => setRow(r.id, { len: v })} />
              <Field label={tr('Jumlah', 'Pieces')} value={r.count} onChange={(v) => setRow(r.id, { count: v })} />
              <div className="col-span-2 pb-2 text-xs tabular-nums sm:col-span-1">
                <b className="text-sm">{fmt(vols[i], 4)} m³</b>
                <br />
                <span className="text-muted-foreground">{one > 0 ? tr(`${fmt(1 / one, 1)} batang/m³`, `${fmt(1 / one, 1)} pcs/m³`) : ''}</span>
              </div>
              <button type="button" onClick={() => setS({ ...s, rows: s.rows.filter((x) => x.id !== r.id) })} className="justify-self-end rounded-lg p-2 pb-3 text-muted-foreground hover:text-foreground" aria-label={tr('Hapus', 'Remove')}>
                <Trash2 className="size-4" />
              </button>
            </div>
          )
        })}
        <button type="button" onClick={() => setS({ ...s, rows: [...s.rows, { id: rowId(), name: '', t: '', w: '', len: '4', count: '' }] })} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
          <Plus className="size-4" /> {tr('Baris', 'Row')}
        </button>
      </section>
      <div className="grid max-w-md grid-cols-2 gap-3">
        <Field label={tr('Harga per m³ (Rp)', 'Price per m³')} value={s.price} onChange={(v) => setS({ ...s, price: v })} />
        <Field label={tr('Cadangan (%)', 'Waste (%)')} value={s.waste} onChange={(v) => setS({ ...s, waste: v })} />
      </div>
      <Stats cols={3}>
        <Stat label={tr('Volume bersih', 'Net volume')} value={`${fmt(net, 3)} m³`} />
        <Stat label={tr('Dengan cadangan', 'With waste')} value={`${fmt(gross, 3)} m³`} />
        <Stat label={tr('Perkiraan harga', 'Estimated cost')} value={rp(gross * num(s.price))} />
      </Stats>
      <Note>
        {tr(
          'Kubikasi = tebal × lebar × panjang (dalam meter) × jumlah batang. Ukuran kayu di toko seperti "5/7" artinya 5 × 7 cm; ukuran nyata setelah diserut biasanya sedikit lebih kecil, tetapi harga tetap dihitung dari ukuran nominal.',
          'Volume = thickness × width × length (in metres) × pieces. Timber sold as "5/7" means 5 × 7 cm nominal; planed stock is slightly smaller but is still priced on the nominal size.',
        )}
      </Note>
    </div>
  )
}
