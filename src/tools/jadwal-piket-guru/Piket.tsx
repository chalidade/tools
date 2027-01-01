import { FileSpreadsheet, Printer, Shuffle } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, htmlTable, printHtml, saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { randomInt } from '@/tools/undian/draw'

// Teacher duty rota and exam invigilators. Duty: teachers (with days they
// cannot do, "Name: Sen, Jum") spread over the school days, k per day, the
// lightest load first. Invigilation: exam sessions × rooms × invigilators
// per room, nobody twice in one session, loads balanced, a room repeated
// only when it cannot be helped. Ties are broken randomly; reshuffle.

type Mode = 'piket' | 'ujian'
interface S { mode: Mode; teachers: string; six: boolean; perDay: string; sessions: string; rooms: string; perRoom: string; title: string; seed: number }
const DAYS: [string, string][] = [['Senin', 'Monday'], ['Selasa', 'Tuesday'], ['Rabu', 'Wednesday'], ['Kamis', 'Thursday'], ['Jumat', 'Friday'], ['Sabtu', 'Saturday']]
const SAMPLE = `Bu Ani: Sab
Pak Budi
Bu Citra: Jum
Pak Dedi
Bu Eva
Pak Fajar: Sen
Bu Gina
Pak Hari
Bu Ika
Pak Joko: Sab
Bu Kartika
Pak Lukman`

interface T { name: string; off: number[] }
function parseTeachers(text: string): T[] {
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const [name, rest = ''] = l.split(':')
    const off = rest.split(/[,\s]+/).map((x) => x.trim().toLowerCase()).filter(Boolean).map((x) => DAYS.findIndex(([id, en]) => id.toLowerCase().startsWith(x.slice(0, 3)) || en.toLowerCase().startsWith(x.slice(0, 3)))).filter((i) => i >= 0)
    return { name: name.trim(), off }
  })
}

/** Picks `n` of `pool` with the lowest load, ties broken by `rnd`, skipping `skip`. */
function pickLow(pool: string[], load: Map<string, number>, n: number, skip: Set<string>, rnd: Map<string, number>, prefer?: (x: string) => number) {
  return pool.filter((x) => !skip.has(x)).sort((a, b) => (load.get(a) ?? 0) - (load.get(b) ?? 0) || (prefer ? prefer(a) - prefer(b) : 0) || (rnd.get(a) ?? 0) - (rnd.get(b) ?? 0)).slice(0, n)
}

export default function Piket() {
  const t = useT()
  const [s, setS] = useSaved<S>('jadwal-piket-guru', () => ({ mode: 'piket', teachers: SAMPLE, six: true, perDay: '2', sessions: 'Senin 1 Des · Sesi 1\nSenin 1 Des · Sesi 2\nSelasa 2 Des · Sesi 1\nSelasa 2 Des · Sesi 2', rooms: '6', perRoom: '1', title: 'Sumatif Akhir Semester Ganjil 2026/2027', seed: 1 }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const teachers = parseTeachers(s.teachers)
  const names = teachers.map((x) => x.name)
  // Random tie-breaks that stay put until "reshuffle" (seeded by s.seed).
  const rnd = new Map<string, number>()
  let x = s.seed * 9301 + 49297
  for (const n of names) { x = (x * 9301 + 49297) % 233280; rnd.set(n, x) }
  const load = new Map<string, number>()
  const days = DAYS.slice(0, s.six ? 6 : 5)
  const perDay = Math.max(1, Math.floor(Number(s.perDay) || 1))
  const piket = days.map((_, d) => { const got = pickLow(teachers.filter((tt) => !tt.off.includes(d)).map((tt) => tt.name), load, perDay, new Set(), rnd); for (const g of got) load.set(g, (load.get(g) ?? 0) + 1); return got })
  const sessions = s.sessions.split('\n').map((l) => l.trim()).filter(Boolean)
  const rooms = Math.max(1, Math.floor(Number(s.rooms) || 1))
  const perRoom = Math.max(1, Math.floor(Number(s.perRoom) || 1))
  const uload = new Map<string, number>()
  const seen = new Map<string, Set<number>>()
  const short = rooms * perRoom > names.length
  const ujian = sessions.map(() => {
    const used = new Set<string>()
    return Array.from({ length: rooms }, (_, r) => {
      const got = pickLow(names, uload, perRoom, used, rnd, (n) => (seen.get(n)?.has(r) ? 1 : 0))
      for (const g of got) { used.add(g); uload.set(g, (uload.get(g) ?? 0) + 1); seen.set(g, new Set([...(seen.get(g) ?? []), r])) }
      return got
    })
  })
  const counts = s.mode === 'piket' ? load : uload
  const e = escapeHtml
  const piketRows = days.map((d, i) => [t(...d), piket[i].join(', ')])
  const ujianHead = [t('Sesi', 'Session'), ...Array.from({ length: rooms }, (_, r) => `${t('Ruang', 'Room')} ${r + 1}`)]
  const ujianRows = sessions.map((ss, i) => [ss, ...ujian[i].map((g) => g.join(', ') || '—')])
  const loadRows = names.map((n) => [n, counts.get(n) ?? 0])
  const print = () => printHtml(s.title, s.mode === 'piket'
    ? `<h1>${t('Jadwal Piket Guru', 'Teacher Duty Rota')}</h1><p>${e(s.title)}</p>${htmlTable([t('Hari', 'Day'), t('Guru piket', 'On duty')], piketRows)}`
    : `<style>@page{size:A4 landscape}td,th{border:1px solid #999}</style><h1>${t('Jadwal Pengawas Ujian', 'Invigilation Schedule')}</h1><p>${e(s.title)}</p>${htmlTable(ujianHead, ujianRows)}<h2>${t('Jumlah tugas', 'Duties')}</h2>${htmlTable([t('Guru', 'Teacher'), t('Tugas', 'Duties')], loadRows)}`)
  const excel = () => saveXlsx(s.mode === 'piket' ? 'jadwal-piket.xlsx' : 'jadwal-pengawas.xlsx', s.mode === 'piket' ? [{ name: t('Piket', 'Duty'), rows: [[t('Hari', 'Day'), t('Guru piket', 'On duty')], ...piketRows] }, { name: t('Beban', 'Load'), rows: [[t('Guru', 'Teacher'), t('Hari', 'Days')], ...loadRows] }] : [{ name: t('Pengawas', 'Invigilators'), rows: [ujianHead, ...ujianRows] }, { name: t('Beban', 'Load'), rows: [[t('Guru', 'Teacher'), t('Tugas', 'Duties')], ...loadRows] }])
  const max = Math.max(1, ...loadRows.map((r) => r[1] as number))

  return (
    <div className="space-y-5">
      <Segmented label={t('Jenis jadwal', 'Schedule')} value={s.mode} options={[{ value: 'piket', label: t('piket harian', 'daily duty') }, { value: 'ujian', label: t('pengawas ujian', 'exam invigilators') }]} onChange={(v) => setS({ ...s, mode: v as Mode })} />
      <Field label={t('Judul', 'Title')} numeric={false} value={s.title} onChange={set('title')} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm"><span>{t(`Guru (${names.length}), satu per baris; hari berhalangan setelah titik dua, mis. "Bu Ani: Sab"`, `Teachers (${names.length}), one per line; unavailable days after a colon, e.g. "Ms Ani: Sat"`)}</span><textarea rows={8} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={s.teachers} onChange={(ev) => set('teachers')(ev.target.value)} /></label>
        {s.mode === 'piket' ? (
          <div className="space-y-3">
            <Field label={t('Guru piket per hari', 'Teachers on duty per day')} value={s.perDay} onChange={set('perDay')} />
            <Segmented label={t('Hari sekolah', 'School days')} value={s.six ? '6' : '5'} options={[{ value: '5', label: t('5 hari', '5 days') }, { value: '6', label: t('6 hari', '6 days') }]} onChange={(v) => setS({ ...s, six: v === '6' })} />
          </div>
        ) : (
          <div className="space-y-3">
            <label className="block space-y-1 text-sm"><span>{t(`Sesi ujian (${sessions.length}), satu per baris`, `Exam sessions (${sessions.length}), one per line`)}</span><textarea rows={4} className={`${inputCls} h-auto py-2 text-xs`} value={s.sessions} onChange={(ev) => set('sessions')(ev.target.value)} /></label>
            <div className="grid grid-cols-2 gap-3"><Field label={t('Jumlah ruang', 'Rooms')} value={s.rooms} onChange={set('rooms')} /><Field label={t('Pengawas per ruang', 'Invigilators per room')} value={s.perRoom} onChange={set('perRoom')} /></div>
          </div>
        )}
      </div>
      {s.mode === 'ujian' && short && <p className="text-sm text-red-500">{t(`Butuh ${rooms * perRoom} pengawas per sesi, tetapi hanya ada ${names.length} guru.`, `${rooms * perRoom} invigilators are needed per session, but there are only ${names.length} teachers.`)}</p>}
      <div className="overflow-x-auto rounded-xl border"><table className="w-full text-sm">
        {s.mode === 'piket' ? <tbody>{days.map((d, i) => <tr key={i} className="border-t first:border-0"><td className="w-32 p-2 font-medium">{t(...d)}</td><td className="p-2">{piket[i].map((g) => <span key={g} className="mr-1.5 inline-block rounded-md border px-2 py-0.5">{g}</span>)}{piket[i].length < perDay && <span className="text-xs text-red-500">{t('kurang guru', 'not enough teachers')}</span>}</td></tr>)}</tbody>
          : <><thead><tr className="bg-muted/50 text-xs">{ujianHead.map((h) => <th key={h} className="p-2 text-left font-medium">{h}</th>)}</tr></thead><tbody>{ujianRows.map((r, i) => <tr key={i} className="border-t">{r.map((c, j) => <td key={j} className={`p-2 ${j ? '' : 'text-xs font-medium'}`}>{c}</td>)}</tr>)}</tbody></>}
      </table></div>
      <div className="space-y-1">
        <p className="text-sm font-medium">{t('Beban tugas per guru', 'Duties per teacher')}</p>
        {loadRows.map(([n, c]) => <div key={n as string} className="flex items-center gap-2 text-xs"><span className="w-28 truncate">{n}</span><div className="h-3 rounded bg-brand-fill" style={{ width: `${((c as number) / max) * 60}%` }} /><span className="tabular-nums">{c}</span></div>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak jadwal', 'Print schedule')}</button>
        <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
        <button type="button" onClick={() => setS({ ...s, seed: randomInt(100000) + 1 })} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Shuffle className="size-4" />{t('Acak ulang', 'Reshuffle')}</button>
      </div>
      <Note>{t('Guru dengan tugas paling sedikit selalu didahulukan, jadi beban merata (selisih paling banyak satu bila hari berhalangan tidak menghalangi). Untuk pengawas, guru yang sama tidak dipasang dua kali dalam satu sesi dan sebisa mungkin tidak mengawasi ruang yang sama lagi.', 'The teacher with the fewest duties always goes first, so loads stay even (at most one apart unless unavailable days get in the way). For invigilation, nobody is placed twice in one session and, where possible, not in the same room again.')}</Note>
    </div>
  )
}
