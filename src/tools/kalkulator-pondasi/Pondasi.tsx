import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { MIXES, materials } from '@/tools/kalkulator-cor-beton/mix'

// Foundations: a rubble-stone strip footing (trapezoid section × length) with
// its dry-stone base (aanstamping) and sand bed, priced out by the SNI
// unit-price coefficients for the chosen mortar mix; or concrete pad
// footings (footplat) with their column stubs, using the concrete mixes
// from the concrete calculator.

// SNI 2836:2008, per m³ of rubble-stone masonry: stone, cement (kg), sand (m³).
const STONE_MIX: Record<string, { cement: number; sand: number }> = {
  '1:3': { cement: 202, sand: 0.485 },
  '1:4': { cement: 163, sand: 0.52 },
  '1:5': { cement: 136, sand: 0.544 },
  '1:6': { cement: 117, sand: 0.561 },
}
const STONE_PER_M3 = 1.2

export default function Pondasi() {
  const t = useT()
  const [kind, setKind] = useState<'batu' | 'footplat'>('batu')
  const [top, setTop] = useState('0,3')
  const [bottom, setBottom] = useState('0,6')
  const [height, setHeight] = useState('0,7')
  const [len, setLen] = useState('42')
  const [stamp, setStamp] = useState('0,15')
  const [sandBed, setSandBed] = useState('0,05')
  const [mix, setMix] = useState('1:4')
  const [bag, setBag] = useState('50')
  const [waste, setWaste] = useState('5')
  const [fp, setFp] = useState({ a: '1', b: '1', th: '25', count: '12', col: '30', colH: '1' })
  const [grade, setGrade] = useState('K-225')
  const w = 1 + num(waste) / 100

  const stone = ((num(top) + num(bottom)) / 2) * num(height) * num(len)
  const stampV = num(bottom) * num(stamp) * num(len)
  const sandV = num(bottom) * num(sandBed) * num(len)
  const m = STONE_MIX[mix]
  const cementKg = stone * m.cement * w
  const stoneM3 = (stone * STONE_PER_M3 + stampV * STONE_PER_M3) * w
  const sandM3 = stone * m.sand * w + sandV * w

  const padV = num(fp.a) * num(fp.b) * (num(fp.th) / 100) * num(fp.count)
  const colV = (num(fp.col) / 100) ** 2 * num(fp.colH) * num(fp.count)
  const conc = materials(padV + colV, MIXES.find((x) => x.grade === grade)!, num(bag) || 50, num(waste))

  return (
    <div className="space-y-5">
      <Segmented label={t('Jenis pondasi', 'Foundation type')} value={kind} onChange={setKind} options={[{ value: 'batu', label: t('Batu kali (menerus)', 'Rubble stone (strip)') }, { value: 'footplat', label: t('Footplat (cakar ayam)', 'Pad footing') }]} />
      {kind === 'batu' ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label={t('Lebar atas (m)', 'Top width (m)')} value={top} onChange={setTop} />
            <Field label={t('Lebar bawah (m)', 'Bottom width (m)')} value={bottom} onChange={setBottom} />
            <Field label={t('Tinggi (m)', 'Height (m)')} value={height} onChange={setHeight} />
            <Field label={t('Panjang total (m)', 'Total length (m)')} value={len} onChange={setLen} hint={t('jumlah semua as dinding', 'sum of all wall lines')} />
            <Field label={t('Tebal aanstamping (m)', 'Dry-stone base (m)')} value={stamp} onChange={setStamp} />
            <Field label={t('Tebal pasir urug (m)', 'Sand bed (m)')} value={sandBed} onChange={setSandBed} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Campuran (semen : pasir)', 'Mix (cement : sand)')}<select className={inputCls} value={mix} onChange={(e) => setMix(e.target.value)}>{Object.keys(STONE_MIX).map((k) => <option key={k}>{k}</option>)}</select></label>
            <Field label={t('Sisa / susut (%)', 'Waste (%)')} value={waste} onChange={setWaste} />
          </div>
          <Stats cols={4}>
            <Stat label={t('Volume pasangan batu', 'Masonry volume')} value={`${fmt(stone, 2)} m³`} sub={t(`+ aanstamping ${fmt(stampV, 2)} m³`, `+ base ${fmt(stampV, 2)} m³`)} />
            <Stat label={t('Batu kali / batu belah', 'Rubble stone')} value={`${fmt(stoneM3, 2)} m³`} />
            <Stat label={t('Semen', 'Cement')} value={t(`${Math.ceil(cementKg / (num(bag) || 50))} sak`, `${Math.ceil(cementKg / (num(bag) || 50))} bags`)} sub={`${fmt(cementKg, 0)} kg`} />
            <Stat label={t('Pasir pasang + urug', 'Sand (mortar + bed)')} value={`${fmt(sandM3, 2)} m³`} />
          </Stats>
          <div className="w-32"><Field label={t('Isi sak semen (kg)', 'Cement bag (kg)')} value={bag} onChange={setBag} /></div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label={t('Panjang pelat (m)', 'Pad length (m)')} value={fp.a} onChange={(v) => setFp({ ...fp, a: v })} />
            <Field label={t('Lebar pelat (m)', 'Pad width (m)')} value={fp.b} onChange={(v) => setFp({ ...fp, b: v })} />
            <Field label={t('Tebal pelat (cm)', 'Pad thickness (cm)')} value={fp.th} onChange={(v) => setFp({ ...fp, th: v })} />
            <Field label={t('Jumlah titik', 'Number of pads')} value={fp.count} onChange={(v) => setFp({ ...fp, count: v })} />
            <Field label={t('Sisi kolom pedestal (cm)', 'Pedestal side (cm)')} value={fp.col} onChange={(v) => setFp({ ...fp, col: v })} />
            <Field label={t('Tinggi pedestal (m)', 'Pedestal height (m)')} value={fp.colH} onChange={(v) => setFp({ ...fp, colH: v })} />
            <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Mutu beton', 'Concrete grade')}<select className={inputCls} value={grade} onChange={(e) => setGrade(e.target.value)}>{MIXES.map((x) => <option key={x.grade}>{x.grade}</option>)}</select></label>
            <Field label={t('Isi sak semen (kg)', 'Cement bag (kg)')} value={bag} onChange={setBag} />
            <Field label={t('Sisa / susut (%)', 'Waste (%)')} value={waste} onChange={setWaste} />
          </div>
          <Stats cols={4}>
            <Stat label={t('Volume beton', 'Concrete volume')} value={`${fmt(conc.volume, 2)} m³`} sub={t(`pelat ${fmt(padV, 2)} + pedestal ${fmt(colV, 2)}`, `pads ${fmt(padV, 2)} + pedestals ${fmt(colV, 2)}`)} />
            <Stat label={t('Semen', 'Cement')} value={t(`${conc.bags} sak`, `${conc.bags} bags`)} sub={`${fmt(conc.cementKg, 0)} kg`} />
            <Stat label={t('Pasir', 'Sand')} value={`${fmt(conc.sandM3, 2)} m³`} />
            <Stat label={t('Kerikil / split', 'Gravel')} value={`${fmt(conc.gravelM3, 2)} m³`} />
          </Stats>
          <p className="text-sm text-muted-foreground">{t('Besi tulangan pelat dan pedestal hitung di Kalkulator Besi Beton.', 'Work out the pad and pedestal rebar in the Rebar calculator.')}</p>
        </>
      )}
      <Note>{t('Koefisien pasangan batu kali dari SNI 2836:2008 (per m³: batu belah 1,2 m³; campuran 1:4 = semen 163 kg dan pasir 0,52 m³). Ukuran pondasi ditentukan oleh beban dan daya dukung tanah; untuk rumah bertingkat atau tanah lunak, minta perhitungan ahli struktur.', 'Rubble masonry coefficients from SNI 2836:2008 (per m³: 1.2 m³ stone; 1:4 mix = 163 kg cement and 0.52 m³ sand). Footing size depends on loads and soil bearing; for multi-storey houses or soft ground, get a structural engineer’s design.')}</Note>
    </div>
  )
}
