import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'

// Ceiling calculator: room size → boards (gypsum, GRC/calcium silicate) or
// PVC planks, the steel hollow-section frame on a grid, hangers, screws,
// cornice along the walls and joint compound for gypsum.

const BOARDS: { id: string; name: [string, string]; w: number; l: number; pvc?: boolean; joints?: boolean }[] = [
  { id: 'gypsum', name: ['Gypsum 120 × 240 cm', 'Gypsum 120 × 240 cm'], w: 1.2, l: 2.4, joints: true },
  { id: 'grc', name: ['GRC / kalsiboard 120 × 240 cm', 'GRC / calcium silicate 120 × 240 cm'], w: 1.2, l: 2.4, joints: true },
  { id: 'pvc20', name: ['PVC lebar 20 cm × 4 m', 'PVC 20 cm × 4 m'], w: 0.2, l: 4, pvc: true },
  { id: 'pvc25', name: ['PVC lebar 25 cm × 4 m', 'PVC 25 cm × 4 m'], w: 0.25, l: 4, pvc: true },
  { id: 'pvc20x6', name: ['PVC lebar 20 cm × 6 m', 'PVC 20 cm × 6 m'], w: 0.2, l: 6, pvc: true },
]

export default function Plafon() {
  const t = useT()
  const [L, setL] = useState('5')
  const [W, setW] = useState('4')
  const [rooms, setRooms] = useState('1')
  const [board, setBoard] = useState('gypsum')
  const [grid, setGrid] = useState('60')
  const [hangGrid, setHangGrid] = useState('120')
  const [bar, setBar] = useState('4')
  const [waste, setWaste] = useState('10')
  const b = BOARDS.find((x) => x.id === board)!
  const n = Math.max(1, Math.round(num(rooms)))
  const l = num(L)
  const w = num(W)
  const area = l * w * n
  const res = 1 + num(waste) / 100
  const g = Math.max(0.2, num(grid) / 100)
  const boards = b.pvc ? Math.ceil(((Math.ceil(w / b.w) * l) / b.l) * n * res) : Math.ceil((area / (b.w * b.l)) * res)
  // Frame: lines both ways at the grid spacing; PVC runs across battens only.
  const linesA = Math.floor(w / g) + 1
  const linesB = Math.floor(l / g) + 1
  const frameM = (b.pvc ? (Math.floor(l / g) + 1) * w + 2 * l : linesA * l + linesB * w) * n
  const bars = Math.ceil((frameM * res) / (num(bar) || 4))
  const hg = Math.max(0.3, num(hangGrid) / 100)
  const hangers = (Math.floor(l / hg) + 1) * (Math.floor(w / hg) + 1) * n
  const boardScrews = b.pvc ? Math.ceil(boards * b.l / g) * 2 : boards * 28
  const frameScrews = (b.pvc ? (Math.floor(l / g) + 1) * 2 : linesA * linesB * 2) * n + hangers * 2
  const perim = 2 * (l + w) * n
  const compound = b.joints ? area * 0.35 : 0

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Panjang ruangan (m)', 'Room length (m)')} value={L} onChange={setL} />
        <Field label={t('Lebar ruangan (m)', 'Room width (m)')} value={W} onChange={setW} />
        <Field label={t('Jumlah ruangan sama', 'Identical rooms')} value={rooms} onChange={setRooms} />
        <Field label={t('Cadangan (%)', 'Spare (%)')} value={waste} onChange={setWaste} />
        <label className="col-span-2 space-y-1 text-xs font-medium text-muted-foreground">{t('Penutup plafon', 'Ceiling board')}<select className={inputCls} value={board} onChange={(e) => { setBoard(e.target.value); setGrid('60') }}>{BOARDS.map((x) => <option key={x.id} value={x.id}>{t(x.name[0], x.name[1])}</option>)}</select></label>
        <Field label={b.pvc ? t('Jarak rangka melintang (cm)', 'Batten spacing (cm)') : t('Modul rangka (cm)', 'Frame grid (cm)')} value={grid} onChange={setGrid} hint={b.pvc ? '50–60' : '60 × 60'} />
        <Field label={t('Jarak penggantung (cm)', 'Hanger spacing (cm)')} value={hangGrid} onChange={setHangGrid} />
        <Field label={t('Panjang batang hollow (m)', 'Hollow length (m)')} value={bar} onChange={setBar} />
      </div>
      <Stats cols={3}>
        <Stat label={t('Luas plafon', 'Ceiling area')} value={`${fmt(area)} m²`} />
        <Stat label={b.pvc ? t('Papan PVC', 'PVC planks') : t('Lembar papan', 'Boards')} value={t(`${boards} ${b.pvc ? 'batang' : 'lembar'}`, `${boards} ${b.pvc ? 'planks' : 'sheets'}`)} />
        <Stat label={t('Rangka hollow', 'Hollow frame')} value={t(`${bars} batang`, `${bars} lengths`)} sub={t(`${fmt(frameM, 1)} m, batang ${bar} m`, `${fmt(frameM, 1)} m, ${bar} m lengths`)} />
        <Stat label={t('Penggantung', 'Hangers')} value={String(hangers)} sub={t('titik ke rangka atap/pelat', 'points to roof/slab')} />
        <Stat label={t('Sekrup', 'Screws')} value={fmt(Math.ceil((boardScrews + frameScrews) * res), 0)} sub={t(`papan ${fmt(boardScrews, 0)} · rangka ${fmt(frameScrews, 0)}`, `board ${fmt(boardScrews, 0)} · frame ${fmt(frameScrews, 0)}`)} />
        <Stat label={t('List plafon / profil', 'Cornice / trim')} value={`${fmt(perim * res, 1)} m`} />
        {b.joints && <Stat label={t('Kompon sambungan', 'Joint compound')} value={`${fmt(compound * res, 1)} kg`} sub={t(`+ kertas tape ±${fmt(area * 1.5, 0)} m`, `+ tape ±${fmt(area * 1.5, 0)} m`)} />}
      </Stats>
      <Note>{t('Rangka gypsum umumnya hollow 4×4 dan 2×4 dengan modul 60 × 60 cm; PVC cukup rangka melintang tiap 50–60 cm. Jumlah sekrup dan kompon adalah perkiraan lapangan untuk belanja; sesuaikan dengan cara kerja tukangmu.', 'Gypsum frames are usually 40×40 and 20×40 hollow on a 60 × 60 cm grid; PVC only needs cross battens every 50–60 cm. Screw and compound counts are field estimates for shopping; adjust to how your crew works.')}</Note>
    </div>
  )
}
