import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Floor coverings: rooms (length × width) and a material — vinyl/SPC
// planks or laminate in boxes, carpet tiles, roll vinyl or carpet from a
// roll — → area, boxes or roll metres (choosing the cheaper direction for
// rolls), underlay, skirting and cost.

interface Room { id: string; name: string; l: string; w: string }
type Kind = 'box' | 'tile' | 'roll'
interface S { rooms: Room[]; kind: Kind; box: string; waste: string; tile: string; rollW: string; price: string; skirt: '0' | '1'; pSkirt: string; doors: string }

export default function Lantai() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-karpet-dan-vinyl', () => ({ rooms: [{ id: rowId(), name: 'Kamar utama', l: '4', w: '3.5' }, { id: rowId(), name: 'Ruang keluarga', l: '5', w: '4.2' }], kind: 'box', box: '2.23', waste: '8', tile: '50', rollW: '4', price: '420000', skirt: '1', pSkirt: '35000', doors: '2' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const area = s.rooms.reduce((a, r) => a + dec(r.l) * dec(r.w), 0)
  const perim = s.rooms.reduce((a, r) => a + 2 * (dec(r.l) + dec(r.w)), 0)
  const skirt = Math.max(0, perim - dec(s.doors) * 0.9)
  const w = 1 + dec(s.waste) / 100
  let qty = 0, unit = '', detail = ''
  if (s.kind === 'box') { qty = Math.ceil((area * w) / (dec(s.box) || 1)); unit = t('box', 'boxes'); detail = t(`${fmt(area * w, 2)} m² termasuk sisa`, `${fmt(area * w, 2)} m² with waste`) }
  else if (s.kind === 'tile') { const a = (dec(s.tile) / 100) ** 2; qty = Math.ceil((area * w) / (a || 1)); unit = t('keping', 'tiles'); detail = t(`${fmt(dec(s.tile), 0)} × ${fmt(dec(s.tile), 0)} cm`, `${fmt(dec(s.tile), 0)} × ${fmt(dec(s.tile), 0)} cm`) }
  else {
    const rw = dec(s.rollW) || 4
    // For each room try strips along the length and along the width; keep the shorter total.
    qty = s.rooms.reduce((a, r) => {
      const L = dec(r.l), W = dec(r.w)
      const along = Math.ceil(W / rw) * (L + 0.1), across = Math.ceil(L / rw) * (W + 0.1)
      return a + Math.min(along, across)
    }, 0)
    qty = Math.ceil(qty * 10) / 10; unit = t('m dari roll', 'm off the roll'); detail = t(`lebar roll ${fmt(rw, 2)} m = ${fmt(qty * rw, 1)} m²`, `roll width ${fmt(rw, 2)} m = ${fmt(qty * rw, 1)} m²`)
  }
  const cost = qty * num(s.price) + (s.skirt === '1' ? Math.ceil(skirt) * num(s.pSkirt) : 0)

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        {s.rooms.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center gap-2">
            <input className={`${inputCls} h-9 min-w-0 flex-1 basis-32 py-1 text-sm`} value={r.name} onChange={(e) => setS({ ...s, rooms: s.rooms.map((x) => (x.id === r.id ? { ...x, name: e.target.value } : x)) })} aria-label={t('Ruang', 'Room')} />
            <input className={`${inputCls} h-9 max-w-20 py-1 text-right text-sm`} inputMode="decimal" value={r.l} onChange={(e) => setS({ ...s, rooms: s.rooms.map((x) => (x.id === r.id ? { ...x, l: e.target.value } : x)) })} aria-label={t('Panjang (m)', 'Length (m)')} />
            <span className="text-sm text-muted-foreground">×</span>
            <input className={`${inputCls} h-9 max-w-20 py-1 text-right text-sm`} inputMode="decimal" value={r.w} onChange={(e) => setS({ ...s, rooms: s.rooms.map((x) => (x.id === r.id ? { ...x, w: e.target.value } : x)) })} aria-label={t('Lebar (m)', 'Width (m)')} />
            <span className="w-16 text-right text-sm tabular-nums text-muted-foreground">{fmt(dec(r.l) * dec(r.w), 1)} m²</span>
            <button type="button" onClick={() => setS({ ...s, rooms: s.rooms.filter((x) => x.id !== r.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, rooms: [...s.rooms, { id: rowId(), name: '', l: '', w: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah ruang', 'Add room')}</button>
      </div>
      <Segmented label={t('Bahan', 'Material')} value={s.kind} options={[{ value: 'box', label: t('Vinyl/SPC/laminate (box)', 'Vinyl/SPC/laminate (box)') }, { value: 'tile', label: t('Karpet tile', 'Carpet tiles') }, { value: 'roll', label: t('Karpet/vinyl roll', 'Carpet/vinyl roll') }]} onChange={(v) => setS({ ...s, kind: v as Kind, price: v === 'box' ? '420000' : v === 'tile' ? '45000' : '150000' })} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {s.kind === 'box' && <Field label={t('Isi per box (m²)', 'm² per box')} value={s.box} onChange={set('box')} />}
        {s.kind === 'tile' && <Field label={t('Ukuran tile (cm)', 'Tile size (cm)')} value={s.tile} onChange={set('tile')} />}
        {s.kind === 'roll' && <Field label={t('Lebar roll (m)', 'Roll width (m)')} value={s.rollW} onChange={set('rollW')} hint={t('karpet 3,66 / 4 m; vinyl 2 m', 'carpet 3.66 / 4 m; vinyl 2 m')} />}
        {s.kind !== 'roll' && <Field label={t('Sisa potong (%)', 'Waste (%)')} value={s.waste} onChange={set('waste')} hint={t('lurus 5–8%, diagonal/herringbone 12–15%', 'straight 5–8%, diagonal/herringbone 12–15%')} />}
        <Field label={s.kind === 'box' ? t('Harga per box', 'Price per box') : s.kind === 'tile' ? t('Harga per keping', 'Price per tile') : t('Harga per meter', 'Price per metre')} value={s.price} onChange={set('price')} />
        <Field label={t('Jumlah pintu', 'Doorways')} value={s.doors} onChange={set('doors')} />
      </div>
      <Segmented label={t('Plint (skirting)', 'Skirting')} value={s.skirt} options={[{ value: '0', label: t('Tidak', 'No') }, { value: '1', label: t('Ya', 'Yes') }]} onChange={set('skirt')} />
      {s.skirt === '1' && <div className="w-48"><Field label={t('Harga plint per m', 'Skirting per m')} value={s.pSkirt} onChange={set('pSkirt')} /></div>}
      <Stats cols={4}>
        <Stat label={t('Luas lantai', 'Floor area')} value={`${fmt(area, 2)} m²`} sub={t(`keliling ${fmt(perim, 1)} m`, `perimeter ${fmt(perim, 1)} m`)} />
        <Stat label={t('Dibeli', 'To buy')} value={`${fmt(qty, s.kind === 'roll' ? 1 : 0)} ${unit}`} tone="good" sub={detail} />
        <Stat label={t('Plint', 'Skirting')} value={`${fmt(skirt, 1)} m`} sub={s.kind === 'box' ? t(`underlay ${fmt(area, 1)} m²`, `underlay ${fmt(area, 1)} m²`) : undefined} />
        <Stat label={t('Biaya bahan', 'Material cost')} value={rp(cost)} />
      </Stats>
      <Note>{t('Untuk roll, tiap ruang dicoba dua arah bentangan dan dipilih yang lebih pendek, dengan 10 cm lebih per lembar. Sambungan karpet sebaiknya searah cahaya masuk. Biarkan celah muai 8–10 mm di tepi untuk SPC dan laminate.', 'For rolls each room is tried both ways and the shorter is kept, with 10 cm extra per strip. Run carpet seams toward the light. Leave an 8–10 mm expansion gap at the edges for SPC and laminate.')}</Note>
    </div>
  )
}
