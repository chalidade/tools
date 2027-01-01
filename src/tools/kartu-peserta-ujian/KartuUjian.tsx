import { FileSpreadsheet, Printer } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { assignSeats, defaultSetup, roomCount, type ExamSetup } from './peserta'

// Exam cards in bulk: participants numbered and spread over rooms of a set
// capacity (classes interleaved if wanted), each card with the exam, the
// participant number, room and seat, a photo box and the principal's
// signature line, 8 per A4; plus the room lists as Excel. The same list
// feeds "Denah Ruang Ujian".

interface S { exam: string; school: string; year: string; kepala: string; nip: string; place: string; date: string; color: string }

export default function KartuUjian() {
  const t = useT()
  const [setup, setSetup] = useSaved<ExamSetup>('ujian-peserta', defaultSetup)
  const [s, setS] = useSaved<S>('kartu-peserta-ujian', () => ({ exam: 'Sumatif Akhir Semester Ganjil', school: 'SMP Negeri 1 Harapan', year: '2026/2027', kepala: 'Drs. Ahmad Fauzi, M.Pd.', nip: '19700101 199503 1 001', place: 'Kota Harapan', date: '', color: '#0f766e' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const setU = (k: keyof ExamSetup) => (v: string) => setSetup({ ...setup, [k]: v })
  const seats = assignSeats(setup)
  const rooms = roomCount(seats)
  const e = escapeHtml
  const card = (x: (typeof seats)[number]) => `<div class="c"><div class="h" style="border-color:${s.color}"><b>${t('KARTU PESERTA', 'EXAM CARD')}</b><span>${e(s.exam)}</span><span>${e(s.school)} · ${e(s.year)}</span></div><div class="b"><div class="f">${t('Foto', 'Photo')}<br>3×4</div><table>${[[t('No. peserta', 'Candidate no.'), `<b style="font-size:13px">${e(x.no)}</b>`], [t('Nama', 'Name'), `<b>${e(x.name)}</b>`], [t('NIS', 'ID'), e(x.nis)], [t('Kelas', 'Class'), e(x.kelas)], [t('Ruang / kursi', 'Room / seat'), `<b>${x.room}</b> / ${x.seat}`]].map(([a, b]) => `<tr><td>${a}</td><td>: ${b}</td></tr>`).join('')}</table></div><div class="s">${e(s.place)}${s.date ? `, ${e(new Date(s.date + 'T00:00').toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' }))}` : ''}<br>${t('Kepala Sekolah', 'Principal')}<br><br><br><u>${e(s.kepala)}</u><br>${s.nip ? `NIP ${e(s.nip)}` : ''}</div></div>`
  const css = '.g{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.c{border:1px dashed #888;padding:3mm;height:64mm;box-sizing:border-box;break-inside:avoid;display:flex;flex-direction:column;font:10px system-ui,sans-serif;color:#000}.h{border-bottom:2px solid;padding-bottom:1.5mm;display:flex;flex-direction:column;text-align:center}.h b{font-size:12px;letter-spacing:.1em}.b{display:flex;gap:3mm;margin-top:2mm;flex:1}.f{width:20mm;height:27mm;border:1px solid #aaa;display:grid;place-items:center;text-align:center;color:#999;flex:none}.b table{border:0;margin:0;width:auto}.b td{border:0;padding:.4mm 1mm;font-size:10px;vertical-align:top}.s{text-align:right;font-size:9px;line-height:1.25}'
  const print = () => printHtml(t('Kartu peserta ujian', 'Exam cards'), `<style>@page{margin:10mm}.foot{display:none}${css}</style><div class="g">${seats.map(card).join('')}</div>`)
  const excel = () => saveXlsx(`peserta-${s.exam || 'ujian'}.xlsx`, [
    { name: t('Semua peserta', 'All candidates'), rows: [[t('No. peserta', 'Candidate no.'), t('Nama', 'Name'), 'NIS', t('Kelas', 'Class'), t('Ruang', 'Room'), t('Kursi', 'Seat')], ...seats.map((x) => [x.no, x.name, x.nis, x.kelas, x.room, x.seat])] },
    ...Array.from({ length: rooms }, (_, r) => ({ name: `${t('Ruang', 'Room')} ${r + 1}`, rows: [[t('Kursi', 'Seat'), t('No. peserta', 'Candidate no.'), t('Nama', 'Name'), t('Kelas', 'Class'), t('Tanda tangan', 'Signature')], ...seats.filter((x) => x.room === r + 1).map((x) => [x.seat, x.no, x.name, x.kelas, ''])] })),
  ])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nama ujian', 'Exam')} numeric={false} value={s.exam} onChange={set('exam')} />
        <Field label={t('Sekolah', 'School')} numeric={false} value={s.school} onChange={set('school')} />
        <Field label={t('Tahun pelajaran', 'School year')} numeric={false} value={s.year} onChange={set('year')} />
        <label className="space-y-1 text-sm"><span>{t('Warna', 'Colour')}</span><input type="color" className={`${inputCls} p-1`} value={s.color} onChange={(ev) => set('color')(ev.target.value)} /></label>
        <Field label={t('Kepala sekolah', 'Principal')} numeric={false} value={s.kepala} onChange={set('kepala')} />
        <Field label="NIP" numeric={false} value={s.nip} onChange={set('nip')} />
        <Field label={t('Tempat', 'Place')} numeric={false} value={s.place} onChange={set('place')} />
        <Field label={t('Tanggal kartu', 'Card date')} type="date" numeric={false} value={s.date} onChange={set('date')} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Awalan nomor peserta', 'Number prefix')} numeric={false} value={setup.prefix} onChange={setU('prefix')} hint={t('mis. kode ujian-sekolah-', 'e.g. exam-school code-')} />
        <Field label={t('Mulai dari nomor', 'Start at')} value={setup.start} onChange={setU('start')} />
        <Field label={t('Peserta per ruang', 'Candidates per room')} value={setup.capacity} onChange={setU('capacity')} />
        <label className="flex h-full items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={setup.mix} onChange={(ev) => setSetup({ ...setup, mix: ev.target.checked })} />{t('Selang-seling kelas', 'Interleave classes')}</label>
      </div>
      <label className="block space-y-1 text-sm"><span>{t(`Peserta (${seats.length}): nama; NIS; kelas — satu per baris atau tempel tiga kolom dari Excel`, `Candidates (${seats.length}): name; ID; class — one per line or three columns pasted from Excel`)}</span>
        <textarea rows={6} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={setup.text} onChange={(ev) => setU('text')(ev.target.value)} /></label>
      <Stats cols={3}>
        <Stat label={t('Peserta', 'Candidates')} value={seats.length} />
        <Stat label={t('Ruang', 'Rooms')} value={rooms} sub={t(`maks. ${setup.capacity} per ruang`, `max ${setup.capacity} per room`)} />
        <Stat label={t('Nomor', 'Numbers')} value={seats.length ? `${seats[0].no.slice(-6)} … ${seats[seats.length - 1].no.slice(-6)}` : '–'} />
      </Stats>
      {seats[0] && <div className="flex justify-center overflow-x-auto rounded-xl border bg-neutral-200 p-4"><style>{css}</style><div className="w-[92mm] bg-white" dangerouslySetInnerHTML={{ __html: card(seats[0]) }} /></div>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} disabled={!seats.length} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><Printer className="size-4" />{t(`Cetak ${seats.length} kartu`, `Print ${seats.length} cards`)}</button>
        <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />{t('Daftar peserta per ruang (Excel)', 'Room lists (Excel)')}</button>
      </div>
      <Note>{t('8 kartu per A4, cetak skala 100% lalu potong di garis putus-putus. Daftar dan pembagian ruang yang sama dipakai Denah Ruang Ujian, jadi nomor meja cocok dengan kartu.', '8 cards per A4; print at 100% and cut along the dashed lines. The same list and rooms feed the exam seating plan, so desk numbers match the cards.')}</Note>
    </div>
  )
}
