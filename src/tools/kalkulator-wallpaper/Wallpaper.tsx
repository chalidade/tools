import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Wallpaper rolls: walls by width, room height, openings, roll size and
// pattern repeat (straight or half-drop) → length of each drop rounded to
// the repeat, drops per roll, drops needed, rolls to buy with a spare, glue
// and cost.

interface Wall { id: string; w: string }
interface S { walls: Wall[]; h: string; openings: string; roll: string; rep: string; match: 'lurus' | 'half'; spare: string; price: string }
const ROLLS: Record<string, [string, number, number]> = {
  std: ['53 cm × 10 m (standar)', 0.53, 10],
  wide: ['106 cm × 15,6 m (lebar)', 1.06, 15.6],
  korea: ['106 cm × 15,5 m (Korea)', 1.06, 15.5],
  custom70: ['70 cm × 10 m', 0.7, 10],
}

export default function Wallpaper() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-wallpaper', () => ({ walls: [{ id: rowId(), w: '4' }, { id: rowId(), w: '3' }], h: '2.8', openings: '1.8', roll: 'std', rep: '53', match: 'lurus', spare: '1', price: '185000' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const [, rw, rl] = ROLLS[s.roll]
  const H = dec(s.h)
  const rep = dec(s.rep) / 100
  const trim = 0.1
  // Each drop is the wall height plus trim, rounded up to whole repeats; half-drop wastes half a repeat on average.
  const drop = rep > 0 ? Math.ceil((H + trim) / rep) * rep + (s.match === 'half' ? rep / 2 : 0) : H + trim
  const perRoll = drop > 0 ? Math.floor(rl / drop) : 0
  const width = s.walls.reduce((a, w) => a + dec(w.w), 0)
  // Openings counted as width of wall they remove (area ÷ height), only half, since drops above/below still need paper.
  const net = Math.max(0, width - (dec(s.openings) / Math.max(H, 0.1)) * 0.5)
  const drops = Math.ceil(net / rw)
  const rolls = perRoll ? Math.ceil(drops / perRoll) + Math.max(0, Math.round(num(s.spare))) : 0
  const area = width * H - dec(s.openings)
  const glue = Math.ceil(area / 25)

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Lebar tiap dinding (m)', 'Width of each wall (m)')}</p>
        <div className="flex flex-wrap gap-2">
          {s.walls.map((w, i) => (
            <div key={w.id} className="flex items-center gap-1">
              <input className={`${inputCls} h-9 w-20 py-1 text-right text-sm`} inputMode="decimal" value={w.w} onChange={(e) => setS({ ...s, walls: s.walls.map((x) => (x.id === w.id ? { ...x, w: e.target.value } : x)) })} aria-label={t(`Dinding ${i + 1}`, `Wall ${i + 1}`)} />
              <button type="button" onClick={() => setS({ ...s, walls: s.walls.filter((x) => x.id !== w.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
            </div>
          ))}
          <button type="button" onClick={() => setS({ ...s, walls: [...s.walls, { id: rowId(), w: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Dinding', 'Wall')}</button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Tinggi dinding (m)', 'Wall height (m)')} value={s.h} onChange={set('h')} />
        <Field label={t('Luas pintu & jendela (m²)', 'Doors & windows (m²)')} value={s.openings} onChange={set('openings')} />
        <label className="block space-y-1 text-sm"><span>{t('Ukuran roll', 'Roll size')}</span>
          <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.roll} onChange={(e) => setS({ ...s, roll: e.target.value })}>
            {Object.entries(ROLLS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
        <Field label={t('Pengulangan motif (cm)', 'Pattern repeat (cm)')} value={s.rep} onChange={set('rep')} hint={t('0 bila polos', '0 for plain')} />
        <Field label={t('Cadangan (roll)', 'Spare (rolls)')} value={s.spare} onChange={set('spare')} />
        <Field label={t('Harga per roll', 'Price per roll')} value={s.price} onChange={set('price')} />
      </div>
      <Segmented label={t('Sambungan motif', 'Pattern match')} value={s.match} options={[{ value: 'lurus', label: t('Lurus (straight)', 'Straight') }, { value: 'half', label: 'Half-drop' }]} onChange={set('match')} />
      <Stats cols={4}>
        <Stat label={t('Panjang per lembar', 'Drop length')} value={`${fmt(drop, 2)} m`} sub={t(`${perRoll} lembar per roll`, `${perRoll} drops per roll`)} />
        <Stat label={t('Lembar dibutuhkan', 'Drops needed')} value={String(drops)} sub={t(`lebar bersih ±${fmt(net, 2)} m`, `net width ≈ ${fmt(net, 2)} m`)} />
        <Stat label={t('Roll dibeli', 'Rolls to buy')} value={String(rolls)} tone="good" sub={t('termasuk cadangan, satu nomor produksi', 'with spare, one batch number')} />
        <Stat label={t('Biaya', 'Cost')} value={rp(rolls * num(s.price))} sub={t(`lem ±${glue} pak, luas ${fmt(area, 1)} m²`, `≈ ${glue} packs of paste, ${fmt(area, 1)} m²`)} />
      </Stats>
      <Note>{t('Panjang lembar = tinggi + 10 cm sisa potong, dibulatkan ke kelipatan motif. Beli semua roll dari nomor produksi (batch) yang sama agar warnanya sama, dan simpan satu roll untuk perbaikan.', 'Drop length = height + 10 cm trim, rounded up to the repeat. Buy every roll from one batch number so the colour matches, and keep a roll for repairs.')}</Note>
    </div>
  )
}
