import { useState } from 'react'
import { Printer } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { assignSeats, defaultSetup, roomCount, type ExamSetup, type Seat } from '@/tools/kartu-peserta-ujian/peserta'

// Exam seating plan: the participants and rooms from "Kartu Peserta Ujian"
// laid out on a grid of desks per room (one or two per desk, filled row by
// row or snaking), seat numbers matching the cards, classes told apart by
// colour; prints one page per room for the door plus the room list.

interface S { exam: string; cols: string; perDesk: '1' | '2'; order: 'row' | 'snake' }
const PALETTE = ['#dbeafe', '#fde68a', '#bbf7d0', '#fbcfe8', '#ddd6fe', '#fed7aa']

function layout(seats: Seat[], cols: number, perDesk: number, order: 'row' | 'snake') {
  const desks = Math.ceil(seats.length / perDesk)
  const rows = Math.ceil(desks / cols)
  const grid: (Seat[] | null)[][] = Array.from({ length: rows }, () => Array(cols).fill(null))
  for (let d = 0; d < desks; d++) {
    const r = Math.floor(d / cols)
    const c0 = d % cols
    const c = order === 'snake' && r % 2 ? cols - 1 - c0 : c0
    grid[r][c] = seats.slice(d * perDesk, d * perDesk + perDesk)
  }
  return grid
}

export default function DenahUjian() {
  const t = useT()
  const [setup, setSetup] = useSaved<ExamSetup>('ujian-peserta', defaultSetup)
  const [s, setS] = useSaved<S>('denah-ruang-ujian', () => ({ exam: 'Sumatif Akhir Semester Ganjil 2026/2027', cols: '4', perDesk: '1', order: 'row' }))
  const [room, setRoom] = useState(1)
  const seats = assignSeats(setup)
  const rooms = roomCount(seats)
  const classes = [...new Set(seats.map((x) => x.kelas))]
  const color = (k: string) => PALETTE[classes.indexOf(k) % PALETTE.length]
  const cols = Math.max(1, Math.min(8, Math.floor(Number(s.cols) || 4)))
  const per = Number(s.perDesk)
  const r = Math.min(room, Math.max(1, rooms))
  const grid = layout(seats.filter((x) => x.room === r), cols, per, s.order)

  const roomHtml = (n: number) => {
    const e = escapeHtml
    const g = layout(seats.filter((x) => x.room === n), cols, per, s.order)
    const list = seats.filter((x) => x.room === n)
    return `<section style="break-after:page"><h1 style="text-align:center">${t('DENAH RUANG', 'SEATING PLAN · ROOM')} ${n}</h1><p style="text-align:center">${e(s.exam)} · ${list.length} ${t('peserta', 'candidates')} · ${list[0] ? `${e(list[0].no)} – ${e(list[list.length - 1].no)}` : ''}</p><div style="display:flex;justify-content:space-between;margin:8px 0"><div style="border:1px solid #000;padding:4px 12px">${t('Meja pengawas', 'Invigilator')}</div><div style="border:1px solid #000;padding:4px 30px">${t('Papan tulis', 'Board')}</div><div style="border:1px solid #000;padding:4px 12px">${t('Pintu', 'Door')}</div></div><table style="table-layout:fixed">${g.map((row) => `<tr>${row.map((d) => `<td style="border:1px solid #444;padding:3px;vertical-align:top;height:${per === 2 ? 64 : 52}px">${d ? d.map((x) => `<div style="background:${color(x.kelas)};padding:2px 4px;margin:1px 0;border-radius:3px"><b>${x.seat}</b> · ${e(x.no)}<br><span style="font-size:10px">${e(x.name)} (${e(x.kelas)})</span></div>`).join('') : ''}</td>`).join('')}</tr>`).join('')}</table><p style="margin-top:6px">${classes.map((k) => `<span style="background:${color(k)};padding:1px 6px;margin-right:6px">${e(k)}</span>`).join('')}</p></section>`
  }
  const print = (all: boolean) => printHtml(t('Denah ruang ujian', 'Exam seating plan'), (all ? Array.from({ length: rooms }, (_, i) => roomHtml(i + 1)) : [roomHtml(r)]).join(''))

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2"><Field label={t('Nama ujian', 'Exam')} numeric={false} value={s.exam} onChange={(v) => setS({ ...s, exam: v })} /></div>
        <Field label={t('Meja per baris', 'Desks per row')} value={s.cols} onChange={(v) => setS({ ...s, cols: v })} />
        <Field label={t('Peserta per ruang', 'Candidates per room')} value={setup.capacity} onChange={(v) => setSetup({ ...setup, capacity: v })} />
      </div>
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Per meja', 'Per desk')} value={s.perDesk} options={[{ value: '1', label: t('1 siswa', '1 student') }, { value: '2', label: t('2 siswa', '2 students') }]} onChange={(v) => setS({ ...s, perDesk: v as S['perDesk'] })} />
        <Segmented label={t('Urutan duduk', 'Seating order')} value={s.order} options={[{ value: 'row', label: t('baris demi baris', 'row by row') }, { value: 'snake', label: t('zig-zag', 'snaking') }]} onChange={(v) => setS({ ...s, order: v as S['order'] })} />
        <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={setup.mix} onChange={(ev) => setSetup({ ...setup, mix: ev.target.checked })} />{t('Selang-seling kelas', 'Interleave classes')}</label>
      </div>
      <div className="flex flex-wrap gap-1.5">{Array.from({ length: rooms }, (_, i) => <button key={i} type="button" onClick={() => setRoom(i + 1)} className={`h-9 rounded-lg border px-3 text-sm ${r === i + 1 ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{t('Ruang', 'Room')} {i + 1}</button>)}</div>
      <div className="overflow-x-auto rounded-xl border bg-white p-4 text-black">
        <div className="mb-3 flex justify-between text-xs"><span className="rounded border border-black px-2 py-1">{t('Meja pengawas', 'Invigilator')}</span><span className="rounded border border-black px-6 py-1">{t('Papan tulis', 'Board')}</span><span className="rounded border border-black px-2 py-1">{t('Pintu', 'Door')}</span></div>
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(110px, 1fr))` }}>
          {grid.flat().map((d, i) => (
            <div key={i} className="min-h-14 rounded-lg border border-neutral-400 p-1">
              {d?.map((x) => <div key={x.no} className="my-0.5 rounded px-1.5 py-0.5 text-xs" style={{ background: color(x.kelas) }}><b>{x.seat}</b> · {x.no}<br /><span className="text-[11px]">{x.name}</span></div>)}
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">{classes.map((k) => <span key={k} className="rounded px-2 py-0.5" style={{ background: color(k) }}>{k}</span>)}</div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => print(true)} disabled={!rooms} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><Printer className="size-4" />{t(`Cetak semua ruang (${rooms})`, `Print all rooms (${rooms})`)}</button>
        <button type="button" onClick={() => print(false)} disabled={!rooms} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t(`Cetak ruang ${r}`, `Print room ${r}`)}</button>
      </div>
      <label className="block space-y-1 text-sm"><span>{t(`Peserta (${seats.length}): nama; NIS; kelas — daftar yang sama dengan Kartu Peserta Ujian`, `Candidates (${seats.length}): name; ID; class — the same list as the exam cards`)}</span>
        <textarea rows={5} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={setup.text} onChange={(ev) => setSetup({ ...setup, text: ev.target.value })} /></label>
      <Note>{t('Denah dilihat dari belakang kelas menghadap papan tulis; kursi 1 di depan kiri. Dengan selang-seling kelas, siswa yang duduk bersebelahan berasal dari kelas berbeda.', 'The plan is seen from the back of the room facing the board; seat 1 is front left. With classes interleaved, neighbours come from different classes.')}</Note>
    </div>
  )
}
