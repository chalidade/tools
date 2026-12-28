import { useState } from 'react'
import { FileSpreadsheet, MessageCircle, Plus, Trash2 } from 'lucide-react'
import { Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { DAYS, blank, iso, monthSummary, remaining, scheduled, setMark, type LesData, type Status, type Student } from './les'

const STATUS: { v: Status; label: [string, string]; cls: string }[] = [
  { v: 'hadir', label: ['Hadir', 'Present'], cls: 'bg-brand-fill text-brand-ink border-transparent' },
  { v: 'izin', label: ['Izin', 'Excused'], cls: 'bg-sky-500/20 border-sky-500/40' },
  { v: 'alpa', label: ['Alpa', 'Absent'], cls: 'bg-red-500/20 border-red-500/40' },
  { v: 'libur', label: ['Libur', 'Off'], cls: 'bg-muted' },
]

export default function MuridLes() {
  const t = useT()
  const [d, setD] = useSaved<LesData>('jadwal-dan-absen-murid-les', blank)
  const [tab, setTab] = useState<'today' | 'students' | 'week' | 'month'>('today')
  const [date, setDate] = useState(iso(new Date()))
  const [month, setMonth] = useState(iso(new Date()).slice(0, 7))

  const upd = (id: string, p: Partial<Student>) => setD({ ...d, students: d.students.map((s) => (s.id === id ? { ...s, ...p } : s)) })
  const markOf = (s: string, dt: string) => d.marks.find((m) => m.student === s && m.date === dt)?.status
  const low = d.students.filter((s) => remaining(d, s) <= 1)

  const waText = (s: Student) =>
    encodeURIComponent(
      t(
        `Halo, sisa pertemuan les ${s.subject} untuk ${s.name} tinggal ${Math.max(0, remaining(d, s))} kali. Apakah mau diperpanjang? Terima kasih.`,
        `Hi, ${s.name} has ${Math.max(0, remaining(d, s))} ${s.subject} lesson(s) left. Would you like to renew? Thank you.`,
      ),
    )
  const waNum = (p: string) => p.replace(/\D/g, '').replace(/^0/, '62')

  const sum = monthSummary(d, month)
  const excel = () =>
    saveXlsx(`${t('rekap-les', 'lessons')}-${month}.xlsx`, [
      {
        name: t('Rekap', 'Summary'),
        rows: [
          [t('Murid', 'Student'), t('Mapel', 'Subject'), t('Hadir', 'Present'), t('Izin', 'Excused'), t('Alpa', 'Absent'), t('Libur', 'Off'), t('Ditagih', 'Billable'), t('Tarif', 'Fee'), t('Jumlah', 'Amount'), t('Sisa pertemuan', 'Sessions left')],
          ...sum.map((r) => [r.s.name, r.s.subject, r.hadir, r.izin, r.alpa, r.libur, r.billable, r.s.fee, r.amount, remaining(d, r.s)]),
        ],
        money: [7, 8],
      },
      {
        name: t('Absensi', 'Attendance'),
        rows: [[t('Tanggal', 'Date'), t('Murid', 'Student'), 'Status'], ...d.marks.filter((m) => m.date.startsWith(month)).sort((a, b) => a.date.localeCompare(b.date)).map((m) => [m.date, d.students.find((s) => s.id === m.student)?.name ?? '?', t(...STATUS.find((x) => x.v === m.status)!.label)])],
      },
    ])

  return (
    <div className="space-y-5">
      <Segmented
        label=""
        value={tab}
        onChange={setTab}
        options={[
          { value: 'today', label: t('Absen', 'Attendance') },
          { value: 'students', label: t('Murid & paket', 'Students') },
          { value: 'week', label: t('Jadwal minggu', 'Week') },
          { value: 'month', label: t('Rekap bulan', 'Month') },
        ]}
      />
      {low.length > 0 && tab !== 'students' && (
        <Note>
          {t('Paket hampir habis', 'Package almost used up')}: {low.map((s) => `${s.name} (${remaining(d, s)})`).join(', ')}
        </Note>
      )}

      {tab === 'today' && (
        <div className="space-y-3">
          <input type="date" className={`${inputCls} max-w-48`} value={date} onChange={(e) => setDate(e.target.value)} />
          <p className="text-sm text-muted-foreground">{new Date(`${date}T12:00:00`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          {(() => {
            const today = scheduled(d, date)
            const others = d.students.filter((s) => !today.some((x) => x.s.id === s.id))
            const row = (s: Student, time?: string) => (
              <div key={s.id + (time ?? '')} className="flex flex-wrap items-center gap-2 rounded-xl border p-3">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{time && <span className="mr-2 font-mono text-sm text-muted-foreground">{time}</span>}{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.subject} · {t('sisa', 'left')} {remaining(d, s)}</p>
                </div>
                <div className="flex gap-1">
                  {STATUS.map((st) => (
                    <button key={st.v} type="button" onClick={() => setD(setMark(d, s.id, date, markOf(s.id, date) === st.v ? null : st.v))} className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${markOf(s.id, date) === st.v ? st.cls : 'hover:bg-muted'}`}>
                      {t(...st.label)}
                    </button>
                  ))}
                </div>
              </div>
            )
            return (
              <>
                {today.length ? today.map(({ s, time }) => row(s, time)) : <Note>{t('Tidak ada jadwal hari ini.', 'Nothing scheduled on this day.')}</Note>}
                {others.length > 0 && (
                  <details className="rounded-xl border p-3">
                    <summary className="cursor-pointer text-sm">{t('Murid lain (les pengganti)', 'Other students (make-up lesson)')}</summary>
                    <div className="mt-3 space-y-2">{others.map((s) => row(s))}</div>
                  </details>
                )}
              </>
            )
          })()}
        </div>
      )}

      {tab === 'students' && (
        <div className="space-y-3">
          {d.students.map((s) => (
            <div key={s.id} className="space-y-3 rounded-xl border p-3">
              <div className="grid gap-2 sm:grid-cols-[1fr_1fr_10rem_9rem_auto]">
                <input className={inputCls} value={s.name} onChange={(e) => upd(s.id, { name: e.target.value })} placeholder={t('Nama murid', 'Student name')} />
                <input className={inputCls} value={s.subject} onChange={(e) => upd(s.id, { subject: e.target.value })} placeholder={t('Mapel', 'Subject')} />
                <input className={inputCls} inputMode="tel" value={s.phone} onChange={(e) => upd(s.id, { phone: e.target.value })} placeholder={t('WA orang tua', 'Parent’s phone')} />
                <input className={inputCls} inputMode="numeric" value={s.fee || ''} onChange={(e) => upd(s.id, { fee: num(e.target.value) })} placeholder={t('Tarif/sesi', 'Fee/session')} />
                <button type="button" onClick={() => confirm(t(`Hapus ${s.name}?`, `Delete ${s.name}?`)) && setD({ ...d, students: d.students.filter((x) => x.id !== s.id), marks: d.marks.filter((m) => m.student !== s.id) })} className="p-2 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Delete')}>
                  <Trash2 className="size-4" />
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {s.slots.map((sl, i) => (
                  <span key={i} className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-sm">
                    <select className="bg-transparent" value={sl.day} onChange={(e) => upd(s.id, { slots: s.slots.map((x, j) => (j === i ? { ...x, day: Number(e.target.value) } : x)) })}>
                      {DAYS.map((dn, k) => <option key={k} value={k}>{t(...dn)}</option>)}
                    </select>
                    <input type="time" className="bg-transparent" value={sl.time} onChange={(e) => upd(s.id, { slots: s.slots.map((x, j) => (j === i ? { ...x, time: e.target.value } : x)) })} />
                    <button type="button" onClick={() => upd(s.id, { slots: s.slots.filter((_, j) => j !== i) })} className="text-muted-foreground" aria-label={t('Hapus jadwal', 'Remove slot')}>×</button>
                  </span>
                ))}
                <button type="button" onClick={() => upd(s.id, { slots: [...s.slots, { day: 1, time: '16:00' }] })} className="text-sm text-brand-2">+ {t('jadwal', 'slot')}</button>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span>
                  {t('Dibayar', 'Paid')} <b>{s.paid}</b> · {t('terpakai', 'used')} <b>{s.paid - remaining(d, s)}</b> · {t('sisa', 'left')}{' '}
                  <b className={remaining(d, s) <= 1 ? 'text-red-500' : 'text-brand-2'}>{remaining(d, s)}</b>
                </span>
                {[4, 8, 12].map((n) => (
                  <button key={n} type="button" onClick={() => upd(s.id, { paid: s.paid + n })} className="rounded-lg border px-2 py-1 text-xs hover:bg-muted">
                    +{n} {t('sesi', 'sessions')}
                  </button>
                ))}
                {s.phone && (
                  <a href={`https://wa.me/${waNum(s.phone)}?text=${waText(s)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-brand-2">
                    <MessageCircle className="size-3.5" /> {t('Ingatkan via WA', 'Remind on WhatsApp')}
                  </a>
                )}
              </div>
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" onClick={() => setD({ ...d, students: [...d.students, { id: rowId(), name: '', subject: '', phone: '', fee: 0, slots: [], paid: 0 }] })} className="inline-flex items-center gap-1 text-sm text-brand-2">
              <Plus className="size-4" /> {t('Tambah murid', 'Add student')}
            </button>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={d.alpaCounts} onChange={(e) => setD({ ...d, alpaCounts: e.target.checked })} />
              {t('Alpa tetap memotong paket', 'Unexcused absence uses a session')}
            </label>
          </div>
        </div>
      )}

      {tab === 'week' && (
        <div className="grid gap-2 sm:grid-cols-7">
          {[1, 2, 3, 4, 5, 6, 0].map((day) => {
            const list = d.students.flatMap((s) => s.slots.filter((x) => x.day === day).map((x) => ({ s, time: x.time }))).sort((a, b) => a.time.localeCompare(b.time))
            return (
              <div key={day} className="rounded-xl border p-2">
                <p className="mb-2 text-xs font-semibold">{t(...DAYS[day])}</p>
                {list.map(({ s, time }, i) => (
                  <div key={i} className="mb-1 rounded-lg bg-muted/60 px-2 py-1 text-xs">
                    <span className="font-mono text-muted-foreground">{time}</span> {s.name}
                    <span className="block truncate text-muted-foreground">{s.subject}</span>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}

      {tab === 'month' && (
        <div className="space-y-3">
          <input type="month" className={`${inputCls} max-w-48`} value={month} onChange={(e) => setMonth(e.target.value)} />
          <Stats cols={3}>
            <Stat label={t('Pertemuan hadir', 'Lessons held')} value={sum.reduce((a, r) => a + r.hadir, 0)} />
            <Stat label={t('Izin / alpa', 'Excused / absent')} value={`${sum.reduce((a, r) => a + r.izin, 0)} / ${sum.reduce((a, r) => a + r.alpa, 0)}`} />
            <Stat label={t('Nilai les bulan ini', 'Value this month')} value={rp(sum.reduce((a, r) => a + r.amount, 0))} />
          </Stats>
          <table className="w-full text-sm tabular-nums">
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th className="py-1 text-left font-medium">{t('Murid', 'Student')}</th>
                <th className="text-right font-medium">{t('H', 'P')}</th>
                <th className="text-right font-medium">{t('I', 'E')}</th>
                <th className="text-right font-medium">A</th>
                <th className="text-right font-medium">{t('Jumlah', 'Amount')}</th>
                <th className="text-right font-medium">{t('Sisa', 'Left')}</th>
              </tr>
            </thead>
            <tbody>
              {sum.map((r) => (
                <tr key={r.s.id} className="border-t">
                  <td className="py-1.5">{r.s.name}<span className="block text-xs text-muted-foreground">{r.s.subject}</span></td>
                  <td className="text-right">{r.hadir}</td>
                  <td className="text-right">{r.izin}</td>
                  <td className="text-right">{r.alpa}</td>
                  <td className="text-right">{rp(r.amount)}</td>
                  <td className="text-right font-medium">{remaining(d, r.s)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">
            <FileSpreadsheet className="size-4" /> Excel
          </button>
        </div>
      )}
      <p className="text-xs text-muted-foreground">{t('Data tersimpan di perangkat ini saja.', 'Data is stored on this device only.')}</p>
    </div>
  )
}
