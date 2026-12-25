import { useMemo, useRef, useState } from 'react'
import { FileSpreadsheet, Plus, Printer, Shuffle, Trash2, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { downloadBlob } from '@/lib/download'
import { useLang, useT } from '@/lib/i18n'
import { printElement } from '@/lib/print'
import { cn } from '@/lib/utils'
import { DEFAULT_SHIFTS, generate, monthDays, shiftHours, totals, violations, type Grid, type Shift } from './shift'

const field = 'block w-full rounded-lg border bg-background px-3 py-2 text-sm'
const cell = 'rounded-md border bg-background px-1 py-1 text-xs'
const DOW_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const DOW_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const uid = () => Math.random().toString(36).slice(2, 9)

interface Person {
  id: string
  name: string
  /** Day numbers of the month, "3, 14, 25". */
  off: string
}

const month0 = () => new Date().toLocaleDateString('en-CA').slice(0, 7)

export default function JadwalShift() {
  const t = useT()
  const lang = useLang()
  const dow = lang === 'en' ? DOW_EN : DOW_ID
  const [month, setMonth] = useState(month0)
  const [people, setPeople] = useState<Person[]>(() => ['Ani', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fajar', 'Gita', 'Hadi'].map((name) => ({ id: uid(), name, off: '' })))
  const [shifts, setShifts] = useState<Shift[]>(() =>
    DEFAULT_SHIFTS.map((s) => ({ id: s.id, name: lang === 'en' ? s.name[1] : s.name[0], code: s.code, start: s.start, end: s.end, need: [2, 2, 2, 2, 2, 2, 1].map((n) => (s.id === 'm' ? 1 : n)) })),
  )
  const [offPerWeek, setOffPerWeek] = useState(1)
  const [restHours, setRestHours] = useState(8)
  const [grid, setGrid] = useState<Grid | null>(null)
  const [error, setError] = useState('')
  const printRef = useRef<HTMLDivElement>(null)

  const [year, mon] = month.split('-').map(Number)
  const days = useMemo(() => (year && mon ? monthDays(year, mon) : []), [year, mon])
  const emps = useMemo(
    () =>
      people.map((p) => ({
        id: p.id,
        name: p.name.trim() || '–',
        off: p.off
          .split(/[,\s]+/)
          .map((x) => parseInt(x, 10))
          .filter((d) => d >= 1 && d <= days.length)
          .map((d) => days[d - 1].iso),
      })),
    [people, days],
  )
  const rules = { offPerWeek, restHours }
  const bad = useMemo(() => (grid && grid.length === emps.length ? violations(grid, emps, shifts, rules, days) : []), [grid, emps, shifts, offPerWeek, restHours, days]) // eslint-disable-line react-hooks/exhaustive-deps
  const sums = useMemo(() => (grid && grid.length === emps.length ? totals(grid, shifts) : []), [grid, emps.length, shifts])
  const flagged = useMemo(() => new Set(bad.filter((v) => v.kind !== 'short' && v.kind !== 'weeklyOff').map((v) => `${(v as { emp: number }).emp}:${v.kind === 'rest' || v.kind === 'requestOff' ? v.day : 0}`)), [bad])

  const msg = (v: (typeof bad)[number]) => {
    const d = (i: number) => days[i]?.day
    if (v.kind === 'short') return t(`Tanggal ${d(v.day)}: shift ${shifts.find((s) => s.id === v.shift)?.name} kurang ${v.missing} orang`, `Day ${d(v.day)}: ${shifts.find((s) => s.id === v.shift)?.name} is short by ${v.missing}`)
    if (v.kind === 'rest') return t(`${emps[v.emp].name}, tanggal ${d(v.day)}: istirahat dari shift kemarin kurang dari ${restHours} jam`, `${emps[v.emp].name}, day ${d(v.day)}: less than ${restHours} h rest after yesterday's shift`)
    if (v.kind === 'requestOff') return t(`${emps[v.emp].name}, tanggal ${d(v.day)}: dijadwalkan padahal minta libur`, `${emps[v.emp].name}, day ${d(v.day)}: scheduled on a requested day off`)
    return t(`${emps[v.emp].name}: minggu mulai tanggal ${d(v.day)} hanya ${v.off} hari libur (minimal ${offPerWeek})`, `${emps[v.emp].name}: week from day ${d(v.day)} has ${v.off} day(s) off (minimum ${offPerWeek})`)
  }

  function make() {
    setError('')
    if (!days.length) return setError(t('Pilih bulan dulu.', 'Pick a month first.'))
    if (!emps.length || !shifts.length) return setError(t('Isi karyawan dan shift dulu.', 'Add employees and shifts first.'))
    setGrid(generate(emps, shifts, rules, days))
  }
  const setCell = (ei: number, di: number, v: string) => setGrid((g) => g && g.map((row, i) => (i === ei ? row.map((x, j) => (j === di ? v : x)) : row)))
  const patchShift = (id: string, p: Partial<Shift>) => setShifts((c) => c.map((s) => (s.id === id ? { ...s, ...p } : s)))
  const codeOf = (id: string) => shifts.find((s) => s.id === id)?.code ?? ''

  async function excel() {
    if (!grid) return
    const { buildWorkbook } = await import('../merge-excel/io')
    const head = [t('Nama', 'Name'), ...days.map((d) => `${d.day} ${dow[d.dow]}`), t('Jam', 'Hours'), t('Hari kerja', 'Work days'), t('Libur', 'Off')]
    const rows = grid.map((row, i) => [emps[i].name, ...row.map(codeOf), sums[i].hours, sums[i].work, sums[i].off])
    const legend = shifts.map((s) => [s.code, s.name, s.start, s.end])
    const blob = await buildWorkbook([
      { name: t('Jadwal', 'Roster'), headers: head, rows },
      { name: t('Keterangan', 'Legend'), headers: [t('Kode', 'Code'), t('Shift', 'Shift'), t('Mulai', 'Start'), t('Selesai', 'End')], rows: legend },
    ])
    downloadBlob(blob, `jadwal-shift-${month}.xlsx`)
  }

  return (
    <div className="space-y-5">
      <section className="grid gap-3 rounded-2xl border p-4 sm:grid-cols-3">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Bulan', 'Month')}
          <input type="month" className={field} value={month} onChange={(e) => setMonth(e.target.value)} />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Libur minimal per minggu (hari)', 'Days off per week (min)')}
          <input type="number" min={0} max={3} className={field} value={offPerWeek} onChange={(e) => setOffPerWeek(Math.max(0, Math.min(3, +e.target.value || 0)))} />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Istirahat minimal antar shift (jam)', 'Rest between shifts (h)')}
          <input type="number" min={0} max={16} className={field} value={restHours} onChange={(e) => setRestHours(Math.max(0, Math.min(16, +e.target.value || 0)))} />
        </label>
        <p className="text-xs text-muted-foreground sm:col-span-3">
          {t(
            'Istirahat 8 jam berarti shift malam (23.00–07.00) tidak bisa disusul shift siang atau pagi di hari berikutnya.',
            'An 8 h rest means a night shift (23:00–07:00) cannot be followed by an afternoon or morning shift the next day.',
          )}
        </p>
      </section>

      <section className="space-y-3 rounded-2xl border p-4">
        <h2 className="text-sm font-semibold">{t('Shift dan kebutuhan orang per hari', 'Shifts and staff needed per day')}</h2>
        {shifts.map((s) => (
          <div key={s.id} className="space-y-2 rounded-xl bg-muted/40 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <input className={cn(field, 'w-28')} aria-label={t('Nama shift', 'Shift name')} value={s.name} onChange={(e) => patchShift(s.id, { name: e.target.value })} />
              <input className={cn(field, 'w-16')} aria-label={t('Kode', 'Code')} maxLength={2} value={s.code} onChange={(e) => patchShift(s.id, { code: e.target.value.toUpperCase() })} />
              <input type="time" className={cn(field, 'w-28')} aria-label={t('Mulai', 'Start')} value={s.start} onChange={(e) => patchShift(s.id, { start: e.target.value })} />
              <input type="time" className={cn(field, 'w-28')} aria-label={t('Selesai', 'End')} value={s.end} onChange={(e) => patchShift(s.id, { end: e.target.value })} />
              <span className="text-xs text-muted-foreground">{shiftHours(s)} {t('jam', 'h')}</span>
              <Button variant="ghost" size="icon" aria-label={t('Hapus shift', 'Remove shift')} onClick={() => setShifts((c) => c.filter((x) => x.id !== s.id))}>
                <Trash2 />
              </Button>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {dow.map((d, i) => (
                <label key={d} className="text-center text-[11px] text-muted-foreground">
                  {d}
                  <input type="number" min={0} max={50} className={cn(field, 'px-1 text-center')} value={s.need[i]} onChange={(e) => patchShift(s.id, { need: s.need.map((n, k) => (k === i ? Math.max(0, +e.target.value || 0) : n)) })} />
                </label>
              ))}
            </div>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => setShifts((c) => [...c, { id: uid(), name: t('Shift baru', 'New shift'), code: String.fromCharCode(65 + (c.length % 26)), start: '09:00', end: '17:00', need: [1, 1, 1, 1, 1, 1, 1] }])}>
          <Plus /> {t('Tambah shift', 'Add shift')}
        </Button>
      </section>

      <section className="space-y-3 rounded-2xl border p-4">
        <h2 className="text-sm font-semibold">{t('Karyawan dan permintaan libur', 'Employees and requested days off')}</h2>
        {people.map((p) => (
          <div key={p.id} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input className={field} aria-label={t('Nama', 'Name')} placeholder={t('Nama', 'Name')} value={p.name} onChange={(e) => setPeople((c) => c.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)))} />
            <input className={field} aria-label={t('Tanggal libur', 'Days off')} placeholder={t('Minta libur tanggal: 3, 14, 25', 'Days off (dates): 3, 14, 25')} value={p.off} onChange={(e) => setPeople((c) => c.map((x) => (x.id === p.id ? { ...x, off: e.target.value } : x)))} />
            <Button variant="ghost" size="icon" aria-label={t('Hapus', 'Remove')} onClick={() => setPeople((c) => c.filter((x) => x.id !== p.id))}>
              <Trash2 />
            </Button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={() => setPeople((c) => [...c, { id: uid(), name: '', off: '' }])}>
          <Plus /> {t('Tambah karyawan', 'Add employee')}
        </Button>
      </section>

      {error && <ErrorNote message={error} />}
      <Button onClick={make}>
        <Shuffle /> {grid ? t('Susun ulang jadwal', 'Regenerate roster') : t('Susun jadwal', 'Build roster')}
      </Button>

      {grid && grid.length === emps.length && (
        <section className="space-y-3">
          <div className={cn('rounded-xl border p-3 text-sm', bad.length ? 'border-amber-500/50 bg-amber-500/5' : 'border-emerald-500/40 bg-emerald-500/5')}>
            {bad.length === 0 ? (
              <p>{t('Semua aturan terpenuhi.', 'Every rule is met.')}</p>
            ) : (
              <>
                <p className="flex items-center gap-2 font-medium">
                  <TriangleAlert className="size-4" /> {t(`${bad.length} pelanggaran aturan`, `${bad.length} rule violation(s)`)}
                </p>
                <ul className="mt-2 max-h-40 list-disc space-y-0.5 overflow-auto pl-5 text-xs">
                  {bad.slice(0, 40).map((v, i) => (
                    <li key={i}>{msg(v)}</li>
                  ))}
                  {bad.length > 40 && <li>…</li>}
                </ul>
              </>
            )}
          </div>
          <div ref={printRef} className="overflow-auto rounded-xl border bg-background p-2">
            <h3 className="mb-2 px-1 text-sm font-semibold">{t('Jadwal shift', 'Shift roster')} {month}</h3>
            <table className="w-max border-collapse text-xs">
              <thead>
                <tr>
                  <th className="sticky left-0 bg-background px-2 py-1 text-left">{t('Nama', 'Name')}</th>
                  {days.map((d) => (
                    <th key={d.iso} className={cn('px-0.5 py-1 text-center font-normal', d.dow >= 5 && 'text-muted-foreground')}>
                      {d.day}
                      <br />
                      {dow[d.dow]}
                    </th>
                  ))}
                  <th className="px-2 py-1">{t('Jam', 'Hrs')}</th>
                  <th className="px-2 py-1">{t('Libur', 'Off')}</th>
                </tr>
              </thead>
              <tbody>
                {grid.map((row, ei) => (
                  <tr key={emps[ei].id}>
                    <td className="sticky left-0 whitespace-nowrap bg-background px-2 py-0.5 font-medium">{emps[ei].name}</td>
                    {row.map((sid, di) => (
                      <td key={di} className="p-0.5">
                        <select
                          aria-label={`${emps[ei].name} ${days[di].day}`}
                          value={sid}
                          onChange={(e) => setCell(ei, di, e.target.value)}
                          className={cn(cell, 'w-9 appearance-none text-center', flagged.has(`${ei}:${di}`) && 'border-destructive bg-destructive/10', !sid && 'text-muted-foreground')}
                        >
                          <option value="">·</option>
                          {shifts.map((s) => (
                            <option key={s.id} value={s.id} title={s.name}>
                              {s.code}
                            </option>
                          ))}
                        </select>
                      </td>
                    ))}
                    <td className="px-2 text-center">{sums[ei]?.hours}</td>
                    <td className="px-2 text-center">{sums[ei]?.off}</td>
                  </tr>
                ))}
                <tr>
                  <td className="sticky left-0 bg-background px-2 pt-1 text-muted-foreground" colSpan={1}>
                    {t('Kode', 'Key')}
                  </td>
                  <td className="px-1 pt-1 text-muted-foreground" colSpan={days.length + 2}>
                    {shifts.map((s) => `${s.code} = ${s.name} ${s.start}–${s.end}`).join('   ')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => printRef.current && printElement(printRef.current, 'landscape')}>
              <Printer /> {t('Cetak', 'Print')}
            </Button>
            <Button onClick={excel}>
              <FileSpreadsheet /> Excel
            </Button>
          </div>
        </section>
      )}
    </div>
  )
}
