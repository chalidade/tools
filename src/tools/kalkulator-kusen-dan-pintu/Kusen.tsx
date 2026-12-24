import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { rowId } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Door and window frames: a list of openings (door, window, door with a
// fanlight, fanlight) with size, leaves and count → frame length and timber
// volume (or aluminium lengths), glass area, and the hardware to buy:
// hinges, locks/handles, window stays and bolts.

type Kind = 'pintu' | 'jendela' | 'pintuBv' | 'bv'
interface Opening {
  id: string
  kind: Kind
  w: string
  h: string
  leaves: string
  count: string
}
const KINDS: { value: Kind; label: [string, string] }[] = [
  { value: 'pintu', label: ['Pintu', 'Door'] },
  { value: 'pintuBv', label: ['Pintu + bovenlicht', 'Door + fanlight'] },
  { value: 'jendela', label: ['Jendela', 'Window'] },
  { value: 'bv', label: ['Bovenlicht / ventilasi', 'Fanlight / vent'] },
]

export default function Kusen() {
  const t = useT()
  const [mat, setMat] = useState<'kayu' | 'alu'>('kayu')
  const [section, setSection] = useState({ a: '6', b: '15' })
  const [bvH, setBvH] = useState('0,4')
  const [stock, setStock] = useState('6')
  const [waste, setWaste] = useState('10')
  const [list, setList] = useState<Opening[]>([
    { id: rowId(), kind: 'pintuBv', w: '0,9', h: '2,1', leaves: '1', count: '3' },
    { id: rowId(), kind: 'pintu', w: '0,8', h: '2,1', leaves: '1', count: '2' },
    { id: rowId(), kind: 'jendela', w: '1,2', h: '1,2', leaves: '2', count: '4' },
  ])
  const res = 1 + num(waste) / 100
  const upd = (id: string, p: Partial<Opening>) => setList(list.map((o) => (o.id === id ? { ...o, ...p } : o)))

  let frameM = 0
  let glass = 0
  let hinges = 0
  let locks = 0
  let stays = 0
  let bolts = 0
  let doorLeaves = 0
  for (const o of list) {
    const n = Math.max(0, Math.round(num(o.count)))
    const w = num(o.w)
    const h = num(o.h)
    const lv = Math.max(1, Math.round(num(o.leaves)))
    const bv = o.kind === 'pintuBv' ? num(bvH) : 0
    const frame = o.kind === 'pintu' ? 2 * h + w : o.kind === 'pintuBv' ? 2 * (h + bv) + 2 * w + (lv > 1 ? bv : 0) : 2 * (h + w) + (lv - 1) * h
    frameM += frame * n
    if (o.kind === 'jendela' || o.kind === 'bv') glass += Math.max(0, w - 0.12) * Math.max(0, h - 0.12) * n
    if (o.kind === 'pintuBv') glass += Math.max(0, w - 0.12) * Math.max(0, bv - 0.08) * n
    if (o.kind === 'pintu' || o.kind === 'pintuBv') {
      hinges += 3 * lv * n
      locks += n
      doorLeaves += lv * n
      if (lv > 1) bolts += 2 * n
    }
    if (o.kind === 'jendela') {
      hinges += 2 * lv * n
      stays += lv * n
      bolts += lv * n
    }
  }
  const frameBuy = frameM * res
  const timber = (num(section.a) / 100) * (num(section.b) / 100) * frameBuy
  const aluBars = Math.ceil(frameBuy / (num(stock) || 6))

  return (
    <div className="space-y-5">
      <Segmented label={t('Bahan kusen', 'Frame material')} value={mat} onChange={setMat} options={[{ value: 'kayu', label: t('Kayu', 'Timber') }, { value: 'alu', label: t('Aluminium', 'Aluminium') }]} />
      <div className="space-y-2">
        {list.map((o) => (
          <div key={o.id} className="grid grid-cols-2 gap-2 rounded-xl border p-3 sm:grid-cols-[11rem_repeat(4,minmax(0,1fr))_auto]">
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Jenis', 'Type')}<select className={inputCls} value={o.kind} onChange={(e) => upd(o.id, { kind: e.target.value as Kind })}>{KINDS.map((k) => <option key={k.value} value={k.value}>{t(k.label[0], k.label[1])}</option>)}</select></label>
            <Field label={t('Lebar (m)', 'Width (m)')} value={o.w} onChange={(v) => upd(o.id, { w: v })} />
            <Field label={t('Tinggi (m)', 'Height (m)')} value={o.h} onChange={(v) => upd(o.id, { h: v })} />
            <Field label={t('Daun', 'Leaves')} value={o.leaves} onChange={(v) => upd(o.id, { leaves: v })} />
            <Field label={t('Jumlah', 'Count')} value={o.count} onChange={(v) => upd(o.id, { count: v })} />
            <button type="button" onClick={() => setList(list.filter((x) => x.id !== o.id))} aria-label={t('Hapus', 'Delete')} className="self-end pb-2 text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setList([...list, { id: rowId(), kind: 'jendela', w: '', h: '', leaves: '1', count: '1' }])} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah bukaan', 'Add opening')}</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {mat === 'kayu' ? (
          <>
            <Field label={t('Tebal kusen (cm)', 'Frame thickness (cm)')} value={section.a} onChange={(v) => setSection({ ...section, a: v })} />
            <Field label={t('Lebar kusen (cm)', 'Frame depth (cm)')} value={section.b} onChange={(v) => setSection({ ...section, b: v })} hint="6/12, 6/15" />
          </>
        ) : (
          <Field label={t('Panjang batang aluminium (m)', 'Aluminium length (m)')} value={stock} onChange={setStock} />
        )}
        <Field label={t('Tinggi bovenlicht (m)', 'Fanlight height (m)')} value={bvH} onChange={setBvH} />
        <Field label={t('Cadangan potong (%)', 'Cutting spare (%)')} value={waste} onChange={setWaste} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Panjang kusen', 'Frame length')} value={`${fmt(frameBuy, 1)} m`} sub={t(`bersih ${fmt(frameM, 1)} m`, `net ${fmt(frameM, 1)} m`)} />
        {mat === 'kayu' ? <Stat label={t('Volume kayu', 'Timber volume')} value={`${fmt(timber, 3)} m³`} sub={t(`kusen ${section.a}/${section.b}`, `${section.a}/${section.b} frame`)} /> : <Stat label={t('Batang aluminium 4"', '4" aluminium lengths')} value={String(aluBars)} />}
        <Stat label={t('Kaca', 'Glass')} value={`${fmt(glass * res, 2)} m²`} />
        <Stat label={t('Daun pintu', 'Door leaves')} value={String(doorLeaves)} />
        <Stat label={t('Engsel', 'Hinges')} value={String(hinges)} sub={t('pintu 3, jendela 2 per daun', 'door 3, window 2 per leaf')} />
        <Stat label={t('Kunci + handel pintu', 'Door locks + handles')} value={String(locks)} />
        <Stat label={t('Hak angin jendela', 'Window stays')} value={String(stays)} />
        <Stat label={t('Grendel', 'Bolts')} value={String(bolts)} />
      </Stats>
      <Note>{t('Panjang kusen: pintu = 2 tiang + ambang atas; jendela = keliling plus tiang tengah untuk tiap daun tambahan. Kaca dihitung dari ukuran bukaan dikurangi kusen ±6 cm tiap sisi. Kusen kayu jati/kamper umumnya 6/12 atau 6/15 cm.', 'Frame length: door = 2 jambs + head; window = perimeter plus a mullion per extra leaf. Glass is the opening less about 6 cm of frame each side. Timber frames are usually 6/12 or 6/15 cm.')}</Note>
    </div>
  )
}
