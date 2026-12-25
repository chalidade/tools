import { useState } from 'react'
import { Download, FileSpreadsheet, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { loadRab, rabSections } from '@/tools/opname-pekerjaan/rab'
import { plan } from './curve'

// Time schedule with an S-curve: work items with value, start week and
// duration → bar chart per week, weights, planned weekly and cumulative
// progress, and the actual cumulative progress typed in week by week, with
// the deviation at the latest reported week.

interface Row {
  id: string
  name: string
  value: string
  start: string
  weeks: string
}
interface State {
  project: string
  rows: Row[]
  actual: string[]
}

const W = 720
const H = 260
const PAD = 34

function Chart({ planned, actual, t }: { planned: number[]; actual: (number | null)[]; t: ReturnType<typeof useT> }) {
  const n = planned.length
  if (!n) return null
  const x = (i: number) => PAD + ((W - PAD - 10) * i) / n
  const y = (v: number) => H - 24 - ((H - 40) * v) / 100
  const path = (vals: (number | null)[]) => {
    let d = `M${x(0)},${y(0)}`
    vals.forEach((v, i) => v !== null && (d += ` L${x(i + 1)},${y(v)}`))
    return d
  }
  const lastActual = actual.reduce<number>((a, v, i) => (v !== null ? i : a), -1)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg border bg-card" role="img" aria-label={t('Grafik kurva S', 'S-curve chart')}>
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={PAD} x2={W - 10} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity={0.12} />
          <text x={PAD - 6} y={y(v) + 4} fontSize={10} textAnchor="end" fill="currentColor" opacity={0.6}>{v}%</text>
        </g>
      ))}
      {Array.from({ length: n }, (_, i) => (
        <text key={i} x={x(i + 1)} y={H - 8} fontSize={9} textAnchor="middle" fill="currentColor" opacity={0.6}>{n > 26 && i % 2 ? '' : i + 1}</text>
      ))}
      <path d={path(planned)} fill="none" stroke="var(--brand-2)" strokeWidth={2.5} />
      {lastActual >= 0 && <path d={path(actual.slice(0, lastActual + 1))} fill="none" stroke="#f97316" strokeWidth={2.5} strokeDasharray="6 4" />}
      <g fontSize={11} fill="currentColor">
        <rect x={PAD + 8} y={10} width={14} height={3} fill="var(--brand-2)" /><text x={PAD + 26} y={15}>{t('Rencana', 'Planned')}</text>
        <rect x={PAD + 96} y={10} width={14} height={3} fill="#f97316" /><text x={PAD + 114} y={15}>{t('Realisasi', 'Actual')}</text>
      </g>
    </svg>
  )
}

export default function KurvaS() {
  const t = useT()
  const [s, setS] = useSaved<State>('jadwal-proyek-kurva-s', () => ({
    project: '',
    rows: [
      { id: rowId(), name: 'Pekerjaan persiapan', value: '8500000', start: '1', weeks: '1' },
      { id: rowId(), name: 'Tanah & pondasi', value: '42000000', start: '1', weeks: '3' },
      { id: rowId(), name: 'Struktur beton', value: '96000000', start: '3', weeks: '5' },
      { id: rowId(), name: 'Dinding & plester', value: '58000000', start: '6', weeks: '4' },
      { id: rowId(), name: 'Atap', value: '45000000', start: '8', weeks: '3' },
      { id: rowId(), name: 'Lantai & finishing', value: '50000000', start: '10', weeks: '3' },
    ],
    actual: ['3', '10', '18'],
  }))
  const [msg, setMsg] = useState('')
  const p = plan(s.rows.map((r) => ({ value: num(r.value), start: Math.round(num(r.start)), weeks: Math.round(num(r.weeks)) })))
  const actual = Array.from({ length: p.span }, (_, i) => (s.actual[i] !== undefined && s.actual[i].trim() !== '' ? Math.min(100, num(s.actual[i])) : null))
  const lastIdx = actual.reduce<number>((a, v, i) => (v !== null ? i : a), -1)
  const dev = lastIdx >= 0 ? (actual[lastIdx] as number) - p.cumulative[lastIdx] : null
  const upd = (id: string, patch: Partial<Row>) => setS({ ...s, rows: s.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)) })
  const setActual = (i: number, v: string) => {
    const a = [...s.actual]
    while (a.length <= i) a.push('')
    a[i] = v
    setS({ ...s, actual: a })
  }
  const fromRab = () => {
    const r = loadRab()
    if (!r) return setMsg(t('Belum ada RAB tersimpan di perangkat ini.', 'No saved RAB on this device yet.'))
    let wk = 1
    setS({ ...s, project: s.project || r.project, rows: rabSections(r).map((x) => ({ id: rowId(), name: x.name, value: String(Math.round(x.value)), start: String(wk++), weeks: '2' })) })
    setMsg(t('Bagian RAB dimuat. Atur minggu mulai dan durasinya.', 'RAB sections loaded. Set their start week and duration.'))
  }
  const weeks = Array.from({ length: p.span }, (_, i) => i + 1)
  const pctCell = (v: number) => (v ? fmt(v, 2) : '')

  const print = () => {
    const head = `<tr><th>No</th><th>Uraian</th><th class="n">Nilai</th><th class="n">Bobot</th>${weeks.map((w) => `<th class="n">${w}</th>`).join('')}</tr>`
    const body = s.rows.map((r, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(r.name)}</td><td class="n">${rp(num(r.value))}</td><td class="n">${fmt(p.weights[i], 2)}</td>${p.cells[i].map((v) => `<td class="n" style="${v ? 'background:#dfe9c4' : ''}">${pctCell(v)}</td>`).join('')}</tr>`).join('')
    const foot = [
      ['Rencana mingguan (%)', p.weekly],
      ['Rencana kumulatif (%)', p.cumulative],
      ['Realisasi kumulatif (%)', actual.map((v) => v ?? 0)],
    ].map(([k, vals]) => `<tr><td></td><td colspan="3"><b>${k}</b></td>${(vals as number[]).map((v, i) => `<td class="n">${k === 'Realisasi kumulatif (%)' && actual[i] === null ? '' : fmt(v, 2)}</td>`).join('')}</tr>`).join('')
    printHtml(`Kurva S ${s.project}`, `<style>@page{size:A4 landscape}td,th{font-size:9px;padding:2px 3px}</style><h1>Time Schedule &amp; Kurva S</h1><p>${escapeHtml(s.project)} · Nilai total ${rp(p.total)}</p><table><thead>${head}</thead><tbody>${body}${foot}</tbody></table><div style="margin-top:12px">${document.getElementById('kurva-s-svg')?.innerHTML ?? ''}</div>`)
  }
  const xlsx = () =>
    saveXlsx('kurva-s.xlsx', [{ name: 'Kurva S', money: [2], rows: [[`Kurva S ${s.project}`], [], ['No', t('Uraian', 'Item'), t('Nilai', 'Value'), t('Bobot %', 'Weight %'), ...weeks.map((w) => `M${w}`)], ...s.rows.map((r, i) => [i + 1, r.name, num(r.value), +p.weights[i].toFixed(2), ...p.cells[i].map((v) => (v ? +v.toFixed(2) : null))]), [], [null, t('Rencana mingguan %', 'Planned weekly %'), null, null, ...p.weekly.map((v) => +v.toFixed(2))], [null, t('Rencana kumulatif %', 'Planned cumulative %'), null, null, ...p.cumulative.map((v) => +v.toFixed(2))], [null, t('Realisasi kumulatif %', 'Actual cumulative %'), null, null, ...actual]] }])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1"><Field label={t('Nama proyek', 'Project name')} numeric={false} value={s.project} onChange={(v) => setS({ ...s, project: v })} /></div>
        <button type="button" onClick={fromRab} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />{t('Ambil dari RAB tersimpan', 'Load from saved RAB')}</button>
      </div>
      {msg && <p className="text-xs text-muted-foreground">{msg}</p>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Uraian pekerjaan', 'Work item')}</th><th className="text-right">{t('Nilai (Rp)', 'Value (Rp)')}</th><th className="text-right">{t('Bobot', 'Weight')}</th><th className="text-right">{t('Minggu mulai', 'Start week')}</th><th className="text-right">{t('Durasi (mgg)', 'Weeks')}</th><th /></tr></thead>
          <tbody className="divide-y tabular-nums">
            {s.rows.map((r, i) => (
              <tr key={r.id}>
                <td className="py-1 pr-2"><input className={`${inputCls} h-8 py-1`} value={r.name} onChange={(e) => upd(r.id, { name: e.target.value })} aria-label={t('Uraian', 'Item')} /></td>
                <td className="pr-2"><input className={`${inputCls} h-8 w-36 py-1 text-right`} inputMode="numeric" value={r.value} onChange={(e) => upd(r.id, { value: e.target.value })} aria-label={t('Nilai', 'Value')} /></td>
                <td className="pr-2 text-right text-muted-foreground">{fmt(p.weights[i], 2)}%</td>
                <td className="pr-2"><input className={`${inputCls} h-8 w-20 py-1 text-right`} inputMode="numeric" value={r.start} onChange={(e) => upd(r.id, { start: e.target.value })} aria-label={t('Minggu mulai', 'Start week')} /></td>
                <td className="pr-2"><input className={`${inputCls} h-8 w-20 py-1 text-right`} inputMode="numeric" value={r.weeks} onChange={(e) => upd(r.id, { weeks: e.target.value })} aria-label={t('Durasi', 'Duration')} /></td>
                <td><button type="button" onClick={() => setS({ ...s, rows: s.rows.filter((x) => x.id !== r.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={() => setS({ ...s, rows: [...s.rows, { id: rowId(), name: '', value: '', start: String(p.span || 1), weeks: '1' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah pekerjaan', 'Add item')}</button>

      {p.span > 0 && (
        <>
          <div className="overflow-x-auto rounded-lg border">
            <table className="text-xs tabular-nums">
              <thead><tr className="bg-muted/50"><th className="sticky left-0 bg-muted px-2 py-1 text-left">{t('Minggu', 'Week')}</th>{weeks.map((w) => <th key={w} className="min-w-12 px-1 text-center">{w}</th>)}</tr></thead>
              <tbody>
                {s.rows.map((r, i) => (
                  <tr key={r.id} className="border-t"><td className="sticky left-0 max-w-40 truncate bg-card px-2 py-1">{r.name || '-'}</td>{p.cells[i].map((v, k) => <td key={k} className={`px-1 text-center ${v ? 'bg-brand-fill text-brand-ink' : ''}`}>{pctCell(v)}</td>)}</tr>
                ))}
                <tr className="border-t font-medium"><td className="sticky left-0 bg-card px-2 py-1">{t('Rencana/mgg %', 'Plan/wk %')}</td>{p.weekly.map((v, k) => <td key={k} className="px-1 text-center">{fmt(v, 2)}</td>)}</tr>
                <tr className="border-t font-medium"><td className="sticky left-0 bg-card px-2 py-1">{t('Rencana kum. %', 'Plan cum. %')}</td>{p.cumulative.map((v, k) => <td key={k} className="px-1 text-center">{fmt(v, 2)}</td>)}</tr>
                <tr className="border-t"><td className="sticky left-0 bg-card px-2 py-1">{t('Realisasi kum. %', 'Actual cum. %')}</td>{weeks.map((w, k) => <td key={w} className="p-0.5"><input className="h-7 w-12 rounded border bg-background text-center" inputMode="decimal" value={s.actual[k] ?? ''} onChange={(e) => setActual(k, e.target.value)} aria-label={t(`Realisasi minggu ${w}`, `Actual week ${w}`)} /></td>)}</tr>
              </tbody>
            </table>
          </div>
          <div id="kurva-s-svg"><Chart planned={p.cumulative} actual={actual} t={t} /></div>
          <Stats cols={4}>
            <Stat label={t('Nilai total', 'Total value')} value={rp(p.total)} />
            <Stat label={t('Durasi', 'Duration')} value={t(`${p.span} minggu`, `${p.span} weeks`)} />
            <Stat label={t('Rencana s.d. minggu laporan', 'Planned to report week')} value={lastIdx >= 0 ? `${fmt(p.cumulative[lastIdx], 2)}%` : '–'} sub={lastIdx >= 0 ? t(`minggu ${lastIdx + 1}`, `week ${lastIdx + 1}`) : undefined} />
            <Stat label={t('Deviasi', 'Deviation')} value={dev === null ? '–' : `${dev >= 0 ? '+' : ''}${fmt(dev, 2)}%`} tone={dev === null ? undefined : dev >= 0 ? 'good' : 'bad'} sub={dev === null ? t('isi realisasi', 'enter actuals') : dev >= 0 ? t('lebih cepat', 'ahead') : t('terlambat', 'behind')} />
          </Stats>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / PDF', 'Print / PDF')}</button>
            <button type="button" onClick={xlsx} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
          </div>
        </>
      )}
      <Note>{t('Bobot tiap pekerjaan dibagi rata ke minggu-minggunya. Isi realisasi kumulatif dari laporan mingguan atau opname; deviasi negatif berarti proyek terlambat dari rencana.', 'Each item’s weight is spread evenly over its weeks. Enter the cumulative actual progress from weekly reports or progress claims; a negative deviation means the project is behind plan.')}</Note>
    </div>
  )
}
