import { FileSpreadsheet, Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Hour-meter logbook for one unit: daily start and end hour meter, operator
// and note → hours per day and in total, average hours per day, and the
// next periodic services (250/500/1000/2000 h by default) with hours left
// and the expected date; Excel export.

interface Row { id: string; date: string; start: string; end: string; op: string; note: string }
interface S { unit: string; intervals: string; rows: Row[] }

export default function LogbookHm() {
  const t = useT()
  const [s, setS] = useSaved<S>('logbook-hour-meter', () => {
    const d = (n: number) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10)
    return { unit: 'Excavator PC200 #3', intervals: '250, 500, 1000, 2000', rows: [
      { id: rowId(), date: d(3), start: '4832.0', end: '4842.5', op: 'Joko', note: '' },
      { id: rowId(), date: d(2), start: '4842.5', end: '4851.0', op: 'Joko', note: 'Ganti kuku bucket' },
      { id: rowId(), date: d(1), start: '4851.0', end: '4861.5', op: 'Slamet', note: '' },
    ] }
  })
  const rows = [...s.rows].sort((a, b) => a.date.localeCompare(b.date))
  const hrs = rows.map((r) => Math.max(0, dec(r.end) - dec(r.start)))
  const total = hrs.reduce((a, b) => a + b, 0)
  const days = rows.filter((_, i) => hrs[i] > 0).length
  const avg = days ? total / days : 0
  const hm = Math.max(0, ...rows.map((r) => dec(r.end)))
  const ivs = s.intervals.split(/[,;\s]+/).map(Number).filter((x) => x > 0).sort((a, b) => a - b)
  const next = ivs.map((iv) => { const at = (Math.floor(hm / iv + 1e-9) + 1) * iv; const left = at - hm; return { iv, at, left, date: avg ? new Date(Date.now() + (left / avg) * 86400000) : null } })
  // A service at a bigger interval also covers the smaller ones due at the same hour.
  const upcoming = next.filter((n) => !next.some((m) => m.iv > n.iv && m.at === n.at)).sort((a, b) => a.at - b.at)
  const upd = (id: string, k: keyof Row, v: string) => setS({ ...s, rows: s.rows.map((r) => (r.id === id ? { ...r, [k]: v } : r)) })
  const add = () => { const last = rows[rows.length - 1]; setS({ ...s, rows: [...s.rows, { id: rowId(), date: todayIso(), start: last?.end ?? '', end: '', op: last?.op ?? '', note: '' }] }) }
  const xlsx = () => saveXlsx(`logbook-hm-${s.unit.replace(/\W+/g, '-')}.xlsx`, [{ name: 'Logbook HM', rows: [[`Logbook hour meter ${s.unit}`], [], ['Tanggal', 'HM awal', 'HM akhir', 'Jam', 'Operator', 'Catatan'], ...rows.map((r, i) => [r.date, dec(r.start), dec(r.end), hrs[i], r.op, r.note]), ['Total', '', '', total]] }])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label="Unit" numeric={false} value={s.unit} onChange={(v) => setS({ ...s, unit: v })} />
        <Field label={t('Interval servis (jam)', 'Service intervals (h)')} numeric={false} value={s.intervals} onChange={(v) => setS({ ...s, intervals: v })} />
      </div>
      <Stats cols={4}>
        <Stat label={t('HM terakhir', 'Latest HM')} value={fmt(hm, 1)} />
        <Stat label={t('Total jam tercatat', 'Hours logged')} value={fmt(total, 1)} sub={t(`${days} hari`, `${days} days`)} />
        <Stat label={t('Rata-rata per hari', 'Average per day')} value={`${fmt(avg, 1)} ${t('jam', 'h')}`} />
        <Stat label={t('Servis berikutnya', 'Next service')} value={upcoming[0] ? `${fmt(upcoming[0].iv, 0)} ${t('jam', 'h')}` : '–'} sub={upcoming[0] ? t(`di HM ${fmt(upcoming[0].at, 0)}, ${fmt(upcoming[0].left, 1)} jam lagi`, `at HM ${fmt(upcoming[0].at, 0)}, ${fmt(upcoming[0].left, 1)} h to go`) : undefined} tone={upcoming[0] && upcoming[0].left <= avg * 2 ? 'bad' : 'good'} />
      </Stats>
      {upcoming.length > 0 && <div className="flex flex-wrap gap-2 text-sm">{upcoming.map((n) => <div key={n.iv} className="rounded-lg border px-3 py-2"><b>PS {n.iv}</b> · HM {fmt(n.at, 0)} · {fmt(n.left, 0)} {t('jam lagi', 'h to go')}{n.date && ` · ±${n.date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}`}</div>)}</div>}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-2 py-1.5 text-left">{t('Tanggal', 'Date')}</th><th>{t('HM awal', 'Start HM')}</th><th>{t('HM akhir', 'End HM')}</th><th className="text-right">{t('Jam', 'Hours')}</th><th className="pl-2 text-left">Operator</th><th className="text-left">{t('Catatan', 'Note')}</th><th /></tr></thead>
          <tbody className="divide-y">{rows.map((r, i) => (
            <tr key={r.id}>
              <td className="px-2 py-1"><input type="date" className={`${inputCls} h-8 w-36 max-w-36 py-1`} value={r.date} onChange={(e) => upd(r.id, 'date', e.target.value)} aria-label={t('Tanggal', 'Date')} /></td>
              <td className="px-1"><input className={`${inputCls} h-8 w-24 max-w-24 py-1 text-right`} inputMode="decimal" value={r.start} onChange={(e) => upd(r.id, 'start', e.target.value)} aria-label={t('HM awal', 'Start HM')} /></td>
              <td className="px-1"><input className={`${inputCls} h-8 w-24 max-w-24 py-1 text-right`} inputMode="decimal" value={r.end} onChange={(e) => upd(r.id, 'end', e.target.value)} aria-label={t('HM akhir', 'End HM')} /></td>
              <td className={`text-right tabular-nums ${dec(r.end) && dec(r.end) < dec(r.start) ? 'text-red-500' : ''}`}>{fmt(hrs[i], 1)}</td>
              <td className="pl-2"><input className={`${inputCls} h-8 w-28 max-w-28 py-1`} value={r.op} onChange={(e) => upd(r.id, 'op', e.target.value)} aria-label="Operator" /></td>
              <td><input className={`${inputCls} h-8 min-w-32 py-1`} value={r.note} onChange={(e) => upd(r.id, 'note', e.target.value)} aria-label={t('Catatan', 'Note')} /></td>
              <td className="px-2"><button type="button" onClick={() => setS({ ...s, rows: s.rows.filter((x) => x.id !== r.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button></td>
            </tr>))}</tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={add} className="inline-flex h-10 items-center gap-1 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Catat hari ini', 'Log today')}</button>
        <button type="button" onClick={() => void xlsx()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Note>{t('HM awal baris baru diisi otomatis dari HM akhir sebelumnya. Servis berkala (PS) memakai kelipatan interval: servis 500 jam juga mencakup pekerjaan 250 jam. Isi interval sesuai buku manual unit. Data tersimpan di perangkat ini.', 'A new row’s start HM is taken from the previous end HM. Periodic services use multiples of each interval: the 500 h service also covers the 250 h work. Set the intervals from the unit’s manual. Data is saved on this device.')}</Note>
    </div>
  )
}
