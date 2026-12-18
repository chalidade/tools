import { FileSpreadsheet, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { locale, useT } from '@/lib/i18n'
import { escapeHtml, htmlTable, printHtml, saveXlsx, todayIso, type Cell } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { cn } from '@/lib/utils'

interface Worker {
  id: string
  name: string
  role: string
  wage: string
  otRate: string
}

/** 0 absent, 0.5 half day, 1 full day. */
type Mark = 0 | 0.5 | 1

interface State {
  project: string
  start: string
  days: number
  workers: Worker[]
  att: Record<string, Mark>
  ot: Record<string, string>
  kasbon: Record<string, string>
}

const monday = () => {
  const d = new Date()
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const blank = (): State => ({
  project: '',
  start: monday(),
  days: 6,
  workers: [
    { id: rowId(), name: 'Pak Darto', role: 'Tukang', wage: '150000', otRate: '20000' },
    { id: rowId(), name: 'Andi', role: 'Kenek', wage: '110000', otRate: '15000' },
  ],
  att: {},
  ot: {},
  kasbon: {},
})

const NEXT: Record<string, Mark> = { '0': 1, '1': 0.5, '0.5': 0 }

export default function AbsenTukang() {
  const t = useT()
  const [s, setS] = useSaved<State>('absen-dan-upah-tukang', blank)
  const dates = Array.from({ length: s.days }, (_, i) => {
    const d = new Date(`${s.start || todayIso()}T00:00:00`)
    d.setDate(d.getDate() + i)
    return d
  })
  const key = (w: string, i: number) => `${w}:${i}`
  const setW = (id: string, p: Partial<Worker>) => setS({ ...s, workers: s.workers.map((w) => (w.id === id ? { ...w, ...p } : w)) })

  const recap = s.workers.map((w) => {
    const days = dates.reduce((a, _, i) => a + (s.att[key(w.id, i)] ?? 0), 0)
    const otH = dates.reduce((a, _, i) => a + num(s.ot[key(w.id, i)] ?? ''), 0)
    const gross = days * num(w.wage) + otH * num(w.otRate)
    const kasbon = num(s.kasbon[w.id] ?? '')
    return { w, days, otH, gross, kasbon, net: gross - kasbon }
  })
  const totalNet = recap.reduce((a, r) => a + r.net, 0)
  const totalDays = recap.reduce((a, r) => a + r.days, 0)

  const dayLabel = (d: Date) => d.toLocaleDateString(locale(), { weekday: 'short', day: 'numeric' })
  const period = `${dates[0]?.toLocaleDateString(locale(), { day: 'numeric', month: 'short' })} – ${dates[dates.length - 1]?.toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })}`
  const markText = (m: Mark | undefined) => (m === 1 ? '✓' : m === 0.5 ? '½' : '–')

  const table = (): { head: string[]; rows: Cell[][]; foot: Cell[] } => ({
    head: [t('Nama', 'Name'), t('Jabatan', 'Role'), ...dates.map(dayLabel), t('Hari', 'Days'), t('Lembur (jam)', 'OT (h)'), t('Upah/hari', 'Day rate'), t('Kotor', 'Gross'), t('Kasbon', 'Advance'), t('Diterima', 'Net pay')],
    rows: recap.map((r) => [r.w.name, r.w.role, ...dates.map((_, i) => markText(s.att[key(r.w.id, i)])), r.days, r.otH, num(r.w.wage), r.gross, r.kasbon, r.net]),
    foot: [t('Total', 'Total'), '', ...dates.map(() => ''), totalDays, recap.reduce((a, r) => a + r.otH, 0), null, recap.reduce((a, r) => a + r.gross, 0), recap.reduce((a, r) => a + r.kasbon, 0), totalNet],
  })
  const moneyCols = (n: number) => [n + 4, n + 5, n + 6, n + 7]

  const title = `${t('Rekap upah tukang', 'Crew pay sheet')}${s.project ? ` — ${s.project}` : ''}`

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem_8rem]">
        <Field numeric={false} label={t('Proyek', 'Project')} value={s.project} onChange={(v) => setS({ ...s, project: v })} placeholder={t('Renovasi rumah Bu Sri', 'House renovation')} />
        <Field numeric={false} type="date" label={t('Mulai (hari pertama)', 'First day')} value={s.start} onChange={(v) => setS({ ...s, start: v })} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Jumlah hari', 'Days')}
          <select value={s.days} onChange={(e) => setS({ ...s, days: Number(e.target.value) })} className={inputCls}>
            {[5, 6, 7, 10, 12, 14].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[40rem] text-sm">
          <thead className="bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="p-2 text-left font-medium">{t('Tukang', 'Worker')}</th>
              {dates.map((d, i) => (
                <th key={i} className="p-2 font-medium">
                  {dayLabel(d)}
                </th>
              ))}
              <th className="p-2 font-medium">{t('Hari', 'Days')}</th>
            </tr>
          </thead>
          <tbody>
            {s.workers.map((w) => (
              <tr key={w.id} className="border-t align-top">
                <td className="p-2">
                  <p className="font-medium">{w.name || '—'}</p>
                  <p className="text-xs text-muted-foreground">{w.role}</p>
                </td>
                {dates.map((_, i) => {
                  const m = s.att[key(w.id, i)] ?? 0
                  return (
                    <td key={i} className="p-1 text-center">
                      <button
                        type="button"
                        onClick={() => setS({ ...s, att: { ...s.att, [key(w.id, i)]: NEXT[String(m)] } })}
                        className={cn('size-9 rounded-lg border text-base font-semibold', m === 1 && 'bg-brand-fill text-brand-ink', m === 0.5 && 'bg-muted')}
                        aria-label={`${w.name} ${dayLabel(dates[i])}: ${m === 1 ? t('masuk', 'present') : m === 0.5 ? t('setengah hari', 'half day') : t('tidak masuk', 'absent')}`}
                      >
                        {markText(m)}
                      </button>
                      <input
                        inputMode="decimal"
                        value={s.ot[key(w.id, i)] ?? ''}
                        onChange={(e) => setS({ ...s, ot: { ...s.ot, [key(w.id, i)]: e.target.value } })}
                        className="mt-1 w-9 rounded border bg-background px-1 text-center text-xs"
                        placeholder={t('lbr', 'OT')}
                        aria-label={t('Jam lembur', 'Overtime hours')}
                      />
                    </td>
                  )
                })}
                <td className="p-2 text-center font-semibold tabular-nums">{fmt(recap.find((r) => r.w.id === w.id)!.days, 1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">{t('Ketuk kotak: ✓ masuk → ½ setengah hari → – tidak masuk. Kotak kecil di bawahnya untuk jam lembur.', 'Tap a box: ✓ present → ½ half day → – absent. The small box below is overtime hours.')}</p>

      <section className="space-y-2">
        <h3 className="font-semibold">{t('Tukang & upah', 'Workers & rates')}</h3>
        {s.workers.map((w) => (
          <div key={w.id} className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[1fr_8rem_8rem_8rem_8rem_2rem]">
            <Field numeric={false} label={t('Nama', 'Name')} value={w.name} onChange={(v) => setW(w.id, { name: v })} />
            <Field numeric={false} label={t('Jabatan', 'Role')} value={w.role} onChange={(v) => setW(w.id, { role: v })} />
            <Field label={t('Upah/hari', 'Day rate')} value={w.wage} onChange={(v) => setW(w.id, { wage: v })} />
            <Field label={t('Lembur/jam', 'OT per hour')} value={w.otRate} onChange={(v) => setW(w.id, { otRate: v })} />
            <Field label={t('Kasbon', 'Advance')} value={s.kasbon[w.id] ?? ''} onChange={(v) => setS({ ...s, kasbon: { ...s.kasbon, [w.id]: v } })} />
            <button type="button" onClick={() => setS({ ...s, workers: s.workers.filter((x) => x.id !== w.id) })} className="rounded-lg p-2 pb-3 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Remove')}>
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, workers: [...s.workers, { id: rowId(), name: '', role: t('Tukang', 'Mason'), wage: '', otRate: '' }] })} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
          <Plus className="size-4" /> {t('Tukang', 'Worker')}
        </button>
      </section>

      <div className="space-y-2">
        {recap.map((r) => (
          <div key={r.w.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-muted/40 px-3 py-2 text-sm tabular-nums">
            <span>
              <b>{r.w.name || '—'}</b> · {fmt(r.days, 1)} {t('hari', 'days')}
              {r.otH > 0 && ` + ${fmt(r.otH, 1)} ${t('jam lembur', 'h OT')}`}
              {r.kasbon > 0 && ` − ${t('kasbon', 'advance')} ${rp(r.kasbon)}`}
            </span>
            <b>{rp(r.net)}</b>
          </div>
        ))}
      </div>
      <Stats cols={3}>
        <Stat label={t('Periode', 'Period')} value={<span className="text-base">{period}</span>} />
        <Stat label={t('Hari kerja (orang)', 'Worker-days')} value={fmt(totalDays, 1)} />
        <Stat label={t('Total gajian', 'Total payout')} value={rp(totalNet)} />
      </Stats>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            const tb = table()
            void saveXlsx(`upah-tukang-${s.start}.xlsx`, [{ name: t('Rekap', 'Pay'), rows: [tb.head, ...tb.rows, tb.foot], money: moneyCols(dates.length) }])
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <FileSpreadsheet className="size-4" /> Excel
        </button>
        <button
          type="button"
          onClick={() => {
            const tb = table()
            printHtml(title, `<h1>${escapeHtml(title)}</h1><p>${escapeHtml(period)}</p>${htmlTable(tb.head, tb.rows, moneyCols(dates.length), tb.foot)}`)
          }}
          className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          <Printer className="size-4" /> {t('Cetak / PDF', 'Print / PDF')}
        </button>
        <button
          type="button"
          onClick={() => {
            if (!window.confirm(t('Mulai minggu baru? Absen, lembur dan kasbon dikosongkan; daftar tukang tetap.', 'Start a new week? Attendance, overtime and advances are cleared; workers stay.'))) return
            const d = new Date(`${s.start}T00:00:00`)
            d.setDate(d.getDate() + 7)
            setS({ ...s, start: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, att: {}, ot: {}, kasbon: {} })
          }}
          className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm text-muted-foreground hover:bg-muted"
        >
          {t('Minggu baru', 'New week')}
        </button>
      </div>

      <Note>
        {t('Tersimpan di perangkat ini saja. Simpan Excel tiap gajian sebagai arsip sebelum mulai minggu baru.', 'Saved on this device only. Save the Excel file each payday as a record before starting a new week.')}
      </Note>
    </div>
  )
}
