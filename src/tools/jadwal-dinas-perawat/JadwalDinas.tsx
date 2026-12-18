import { FileSpreadsheet, Plus, Printer, Shuffle, Trash2 } from 'lucide-react'
import { Field, Note, inputCls, num } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { CYCLE, PATTERNS, coverage, generate, violations, type Shift } from './roster'

const CLS: Record<Shift, string> = {
  P: 'bg-sky-500/20',
  S: 'bg-amber-500/25',
  M: 'bg-indigo-500/30',
  L: 'bg-muted text-muted-foreground',
  C: 'bg-rose-500/20',
}
const NAMES: Record<Shift, [string, string]> = { P: ['Pagi', 'Day'], S: ['Sore', 'Evening'], M: ['Malam', 'Night'], L: ['Libur', 'Off'], C: ['Cuti', 'Leave'] }

interface State {
  unit: string
  month: string
  pattern: string
  times: Record<'P' | 'S' | 'M', string>
  min: Record<'P' | 'S' | 'M', string>
  nurses: { id: string; name: string }[]
  grids: Record<string, Shift[][]>
}

const blank = (): State => ({
  unit: 'Ruang Melati',
  month: new Date().toISOString().slice(0, 7),
  pattern: 'ppssmmll',
  times: { P: '07.00–14.00', S: '14.00–21.00', M: '21.00–07.00' },
  min: { P: '2', S: '2', M: '1' },
  nurses: ['Ns. Ani', 'Ns. Budi', 'Ns. Citra', 'Ns. Dedi', 'Ns. Eka', 'Ns. Fitri', 'Ns. Gilang', 'Ns. Hesti'].map((name) => ({ id: rowId(), name })),
  grids: {},
})

export default function JadwalDinas() {
  const t = useT()
  const [s, setS] = useSaved<State>('jadwal-dinas-perawat', blank)
  const [y, m] = s.month.split('-').map(Number)
  const days = new Date(y, m, 0).getDate()
  const key = `${s.month}:${s.nurses.length}`
  const grid: Shift[][] = s.grids[key] ?? generate(s.nurses.length, days, PATTERNS[s.pattern].seq)
  const setGrid = (g: Shift[][]) => setS({ ...s, grids: { [key]: g } })
  const cov = coverage(grid, days)
  const dow = (d: number) => new Date(y, m - 1, d + 1).getDay()
  const short = (d: number) => new Date(y, m - 1, d + 1).toLocaleDateString(locale(), { weekday: 'narrow' })
  const cycle = (n: number, d: number) => setGrid(grid.map((row, i) => (i === n ? row.map((c, j) => (j === d ? CYCLE[(CYCLE.indexOf(c) + 1) % CYCLE.length] : c)) : row)))
  const under = (d: number, sh: 'P' | 'S' | 'M') => cov[d][sh] < num(s.min[sh])
  const monthName = new Date(y, m - 1, 1).toLocaleDateString(locale(), { month: 'long', year: 'numeric' })

  const print = () => {
    const head = `<tr><th>${t('Nama', 'Name')}</th>${Array.from({ length: days }, (_, d) => `<th style="text-align:center;${dow(d) === 0 ? 'color:#c00' : ''}">${d + 1}</th>`).join('')}<th>P</th><th>S</th><th>M</th><th>L</th></tr>`
    const body = s.nurses
      .map((n, i) => `<tr><td>${escapeHtml(n.name)}</td>${grid[i].map((c) => `<td style="text-align:center;${c === 'M' ? 'background:#e0e7ff' : c === 'L' || c === 'C' ? 'color:#999' : ''}">${c}</td>`).join('')}${(['P', 'S', 'M', 'L'] as Shift[]).map((c) => `<td class="n">${grid[i].filter((x) => x === c).length}</td>`).join('')}</tr>`)
      .join('')
    printHtml(`${t('Jadwal dinas', 'Duty roster')} ${s.unit} ${monthName}`, `<style>@page{size:A4 landscape}td,th{padding:2px 3px;font-size:10px}</style><h1>${t('Jadwal Dinas', 'Duty Roster')} ${escapeHtml(s.unit)} — ${monthName}</h1><p>P ${s.times.P} · S ${s.times.S} · M ${s.times.M} · L ${t('libur', 'off')} · C ${t('cuti', 'leave')}</p><table>${head}${body}</table><p>${t('Kepala ruangan', 'Head nurse')}: ____________________</p>`)
  }
  const excel = () =>
    saveXlsx(`jadwal-dinas-${s.month}.xlsx`, [
      { name: s.month, rows: [[t('Nama', 'Name'), ...Array.from({ length: days }, (_, d) => d + 1), 'P', 'S', 'M', 'L', 'C'], ...s.nurses.map((n, i) => [n.name, ...grid[i], ...(['P', 'S', 'M', 'L', 'C'] as Shift[]).map((c) => grid[i].filter((x) => x === c).length)])] },
    ])

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-4">
        <Field label={t('Ruangan / unit', 'Ward / unit')} value={s.unit} onChange={(v) => setS({ ...s, unit: v })} numeric={false} />
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">{t('Bulan', 'Month')}<input type="month" className={inputCls} value={s.month} onChange={(e) => setS({ ...s, month: e.target.value })} /></label>
        <label className="block space-y-1 text-xs font-medium text-muted-foreground sm:col-span-2">
          {t('Pola rotasi', 'Rotation pattern')}
          <select className={inputCls} value={s.pattern} onChange={(e) => setS({ ...s, pattern: e.target.value, grids: {} })}>
            {Object.entries(PATTERNS).map(([k, p]) => <option key={k} value={k}>{t(...p.label)}</option>)}
          </select>
        </label>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {(['P', 'S', 'M'] as const).map((sh) => (
          <div key={sh} className="grid grid-cols-2 gap-2">
            <Field label={`${t(...NAMES[sh])} (${sh})`} value={s.times[sh]} onChange={(v) => setS({ ...s, times: { ...s.times, [sh]: v } })} numeric={false} />
            <Field label={t('Min. perawat', 'Min. nurses')} value={s.min[sh]} onChange={(v) => setS({ ...s, min: { ...s.min, [sh]: v } })} />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setGrid(generate(s.nurses.length, days, PATTERNS[s.pattern].seq, Math.floor(Math.random() * PATTERNS[s.pattern].seq.length)))} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm hover:bg-muted"><Shuffle className="size-4" /> {t('Susun ulang', 'Regenerate')}</button>
        <button type="button" onClick={print} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink"><Printer className="size-4" /> {t('Cetak', 'Print')}</button>
        <button type="button" onClick={excel} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm hover:bg-muted"><FileSpreadsheet className="size-4" /> Excel</button>
      </div>
      <div className="overflow-x-auto rounded-xl border">
        <table className="text-xs tabular-nums">
          <thead>
            <tr>
              <th className="sticky left-0 bg-background px-2 py-1 text-left font-medium">{monthName}</th>
              {Array.from({ length: days }, (_, d) => (
                <th key={d} className={`w-7 px-0.5 text-center font-medium ${dow(d) === 0 ? 'text-red-500' : ''}`}>{d + 1}<span className="block text-[9px] font-normal text-muted-foreground">{short(d)}</span></th>
              ))}
              {(['P', 'S', 'M', 'L'] as Shift[]).map((c) => <th key={c} className="px-1.5 text-center font-medium">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {s.nurses.map((n, i) => {
              const bad = violations(grid[i] ?? [])
              return (
                <tr key={n.id} className="border-t">
                  <td className="sticky left-0 bg-background px-1 py-0.5">
                    <div className="flex items-center gap-1">
                      <input className="w-28 rounded border-0 bg-transparent px-1 py-0.5" value={n.name} onChange={(e) => setS({ ...s, nurses: s.nurses.map((x) => (x.id === n.id ? { ...x, name: e.target.value } : x)) })} />
                      <button type="button" onClick={() => setS({ ...s, nurses: s.nurses.filter((x) => x.id !== n.id), grids: {} })} className="text-muted-foreground" aria-label={t('Hapus', 'Remove')}><Trash2 className="size-3" /></button>
                    </div>
                  </td>
                  {(grid[i] ?? []).map((c, d) => (
                    <td key={d} className="p-0.5">
                      <button type="button" onClick={() => cycle(i, d)} className={`h-6 w-6 rounded text-[11px] font-semibold ${CLS[c]} ${bad.includes(d) ? 'ring-2 ring-red-500' : ''}`} title={t(...NAMES[c])}>{c}</button>
                    </td>
                  ))}
                  {(['P', 'S', 'M', 'L'] as Shift[]).map((c) => <td key={c} className="px-1.5 text-center">{(grid[i] ?? []).filter((x) => x === c).length}</td>)}
                </tr>
              )
            })}
            {(['P', 'S', 'M'] as const).map((sh) => (
              <tr key={sh} className="border-t bg-muted/30">
                <td className="sticky left-0 bg-muted px-2 py-0.5 text-muted-foreground">Σ {t(...NAMES[sh])}</td>
                {cov.map((c, d) => <td key={d} className={`text-center ${under(d, sh) ? 'font-bold text-red-500' : 'text-muted-foreground'}`}>{c[sh]}</td>)}
                <td colSpan={4} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={() => setS({ ...s, nurses: [...s.nurses, { id: rowId(), name: `${t('Perawat', 'Nurse')} ${s.nurses.length + 1}` }], grids: {} })} className="inline-flex items-center gap-1 text-sm text-brand-2"><Plus className="size-4" /> {t('Tambah perawat', 'Add nurse')}</button>
      <Note>{t('Ketuk sel untuk mengganti P → S → M → L → C. Angka merah di baris Σ = kurang dari jumlah minimal; kotak bergaris merah = dinas pagi/sore langsung setelah malam. Menambah/menghapus perawat atau mengganti pola menyusun ulang bulan ini.', 'Tap a cell to cycle D → E → N → O → leave. Red numbers in the Σ rows = below the minimum; a red ring = a day/evening shift right after a night. Adding/removing nurses or changing the pattern rebuilds the month.')}</Note>
    </div>
  )
}
