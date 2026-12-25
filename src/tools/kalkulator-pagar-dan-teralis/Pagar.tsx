import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { pieceKg } from '@/tools/kalkulator-berat-plat-dan-pipa-besi/weight'

// Steel fences and window grilles: length/height (or window size and count),
// posts, rails and infill bars → metres of each hollow section, 6 m lengths
// to buy, steel weight, primer and paint, and a rough cost from the price
// per kg and the welder’s rate per m².

interface Profile {
  a: number
  b: number
  t: number
}
const parse = (s: string): Profile => {
  const [a, b, t] = s.toLowerCase().replace(/,/g, '.').split(/[x×*]/).map((x) => Number(x.trim()))
  return { a: a || 0, b: b || a || 0, t: t || 1.2 }
}
const PROFILES = ['20x20x1', '20x40x1', '30x30x1.2', '40x40x1.2', '40x40x1.6', '40x60x1.6', '50x50x1.6', '50x100x2']

export default function Pagar() {
  const t = useT()
  const [mode, setMode] = useState<'fence' | 'grille'>('fence')
  const [L, setL] = useState('12')
  const [H, setH] = useState('1,8')
  const [span, setSpan] = useState('2')
  const [rails, setRails] = useState('2')
  const [infill, setInfill] = useState<'v' | 'h'>('v')
  const [gap, setGap] = useState('12')
  const [win, setWin] = useState({ w: '1,2', h: '1,5', count: '6' })
  const [pPost, setPPost] = useState('50x50x1.6')
  const [pRail, setPRail] = useState('40x40x1.2')
  const [pFill, setPFill] = useState('20x40x1')
  const [barLen, setBarLen] = useState('6')
  const [coats, setCoats] = useState('2')
  const [kgPrice, setKgPrice] = useState('18.000')
  const [labor, setLabor] = useState('150.000')
  const [waste, setWaste] = useState('5')
  const res = 1 + num(waste) / 100
  const g = Math.max(0.03, num(gap) / 100)

  let postM = 0
  let railM = 0
  let fillM = 0
  let face = 0
  if (mode === 'fence') {
    const len = num(L)
    const h = num(H)
    const bays = Math.max(1, Math.ceil(len / Math.max(0.5, num(span))))
    postM = (bays + 1) * (h + 0.3)
    railM = Math.max(0, num(rails)) * len
    fillM = infill === 'v' ? Math.floor(len / g) * h : Math.floor(h / g) * len
    face = len * h
  } else {
    const w = num(win.w)
    const h = num(win.h)
    const n = Math.max(1, Math.round(num(win.count)))
    railM = 2 * (w + h) * n
    fillM = (infill === 'v' ? Math.floor(w / g) * h : Math.floor(h / g) * w) * n
    face = w * h * n
  }
  const rows = [
    ...(mode === 'fence' ? [{ name: t('Tiang', 'Posts'), spec: pPost, m: postM }] : []),
    { name: mode === 'fence' ? t('Rangka / rel', 'Rails') : t('Rangka keliling', 'Frame'), spec: pRail, m: railM },
    { name: infill === 'v' ? t('Isian tegak', 'Vertical bars') : t('Isian mendatar', 'Horizontal slats'), spec: pFill, m: fillM },
  ].map((r) => {
    const p = parse(r.spec)
    const m = r.m * res
    return { ...r, total: m, bars: Math.ceil(m / (num(barLen) || 6)), kg: pieceKg('box', p.a, p.b, p.t, m, 7850), paint: ((2 * (p.a + p.b)) / 1000) * m }
  })
  const kg = rows.reduce((a, r) => a + r.kg, 0)
  const paintM2 = rows.reduce((a, r) => a + r.paint, 0)
  const paintL = (paintM2 * num(coats)) / 10
  const primerL = paintM2 / 10
  const cost = kg * num(kgPrice) + face * num(labor)
  const prof = (v: string, set: (x: string) => void, label: string) => (
    <label className="space-y-1 text-xs font-medium text-muted-foreground">{label}
      <input className={inputCls} list="toowl-hollow" value={v} onChange={(e) => set(e.target.value)} />
    </label>
  )

  return (
    <div className="space-y-5">
      <Segmented label={t('Pekerjaan', 'Job')} value={mode} onChange={setMode} options={[{ value: 'fence', label: t('Pagar', 'Fence') }, { value: 'grille', label: t('Teralis jendela', 'Window grille') }]} />
      <datalist id="toowl-hollow">{PROFILES.map((p) => <option key={p} value={p} />)}</datalist>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {mode === 'fence' ? (
          <>
            <Field label={t('Panjang pagar (m)', 'Fence length (m)')} value={L} onChange={setL} />
            <Field label={t('Tinggi pagar (m)', 'Fence height (m)')} value={H} onChange={setH} />
            <Field label={t('Jarak tiang (m)', 'Post spacing (m)')} value={span} onChange={setSpan} />
            <Field label={t('Jumlah rel mendatar', 'Horizontal rails')} value={rails} onChange={setRails} />
          </>
        ) : (
          <>
            <Field label={t('Lebar jendela (m)', 'Window width (m)')} value={win.w} onChange={(v) => setWin({ ...win, w: v })} />
            <Field label={t('Tinggi jendela (m)', 'Window height (m)')} value={win.h} onChange={(v) => setWin({ ...win, h: v })} />
            <Field label={t('Jumlah jendela', 'Windows')} value={win.count} onChange={(v) => setWin({ ...win, count: v })} />
          </>
        )}
        <Segmented label={t('Isian', 'Infill')} value={infill} onChange={setInfill} options={[{ value: 'v', label: t('Tegak', 'Vertical') }, { value: 'h', label: t('Mendatar', 'Horizontal') }]} />
        <Field label={t('Jarak isian (cm, as ke as)', 'Infill spacing (cm, centres)')} value={gap} onChange={setGap} hint={t('≤ 12 cm aman untuk anak', '≤ 12 cm is child-safe')} />
        {mode === 'fence' && prof(pPost, setPPost, t('Profil tiang (mm)', 'Post section (mm)'))}
        {prof(pRail, setPRail, mode === 'fence' ? t('Profil rel (mm)', 'Rail section (mm)') : t('Profil rangka (mm)', 'Frame section (mm)'))}
        {prof(pFill, setPFill, t('Profil isian (mm)', 'Infill section (mm)'))}
        <Field label={t('Panjang batang (m)', 'Stock length (m)')} value={barLen} onChange={setBarLen} />
        <Field label={t('Cadangan potong (%)', 'Cutting spare (%)')} value={waste} onChange={setWaste} />
      </div>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[520px] text-sm">
          <thead className="bg-muted/40 text-left text-xs text-muted-foreground"><tr><th className="p-2">{t('Bagian', 'Part')}</th><th className="p-2">{t('Profil', 'Section')}</th><th className="p-2 text-right">{t('Panjang', 'Length')}</th><th className="p-2 text-right">{t('Batang', 'Lengths')}</th><th className="p-2 text-right">{t('Berat', 'Weight')}</th></tr></thead>
          <tbody className="divide-y tabular-nums">
            {rows.map((r) => <tr key={r.name}><td className="p-2">{r.name}</td><td className="p-2">{r.spec}</td><td className="p-2 text-right">{fmt(r.total, 1)} m</td><td className="p-2 text-right font-semibold">{r.bars}</td><td className="p-2 text-right">{fmt(r.kg, 1)} kg</td></tr>)}
          </tbody>
        </table>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Lapis cat', 'Paint coats')} value={coats} onChange={setCoats} />
        <Field label={t('Harga besi per kg (Rp)', 'Steel price per kg (Rp)')} value={kgPrice} onChange={setKgPrice} />
        <Field label={t('Ongkos las per m² (Rp)', 'Welding per m² (Rp)')} value={labor} onChange={setLabor} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Berat besi', 'Steel weight')} value={`${fmt(kg, 1)} kg`} />
        <Stat label={t('Luas bidang', 'Face area')} value={`${fmt(face, 2)} m²`} />
        <Stat label={t('Cat besi', 'Metal paint')} value={`${fmt(paintL, 1)} L`} sub={t(`+ meni/primer ${fmt(primerL, 1)} L`, `+ primer ${fmt(primerL, 1)} L`)} />
        <Stat label={t('Perkiraan biaya', 'Rough cost')} value={rp(cost)} sub={t('besi + ongkos las, belum cat', 'steel + welding, paint extra')} />
      </Stats>
      <Note>{t('Berat dihitung dari ukuran profil (luar × dalam) dengan massa jenis baja 7.850 kg/m³. Luas cat = keliling profil × panjang; daya sebar cat besi ±10 m²/liter per lapis. Harga per kg dan ongkos las berbeda tiap daerah.', 'Weight comes from the section size (outer minus inner) at 7,850 kg/m³. Paint area = section perimeter × length; metal paint covers about 10 m² per litre per coat. Steel prices and welding rates vary by area.')}</Note>
    </div>
  )
}
