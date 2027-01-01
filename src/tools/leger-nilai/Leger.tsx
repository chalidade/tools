import { useState } from 'react'
import { ClipboardPaste, FileSpreadsheet, Plus, Printer, X } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { tableFromText, toNumber } from '@/tools/pembuat-grafik-dari-csv/chart'

// Grade ledger (leger): students × subjects, pasted straight from Excel or
// typed; each student's total, average, rank (ties share a rank) and
// subjects under the pass mark (KKM/KKTP, one per subject); each subject's
// average, highest, lowest and how many are under; Excel and a landscape
// print with the homeroom teacher's signature.

interface S { kelas: string; semester: string; wali: string; subjects: string[]; kkm: string[]; names: string[]; scores: string[][]; sort: 'absen' | 'rank' }

const SAMPLE: S = {
  kelas: 'IX-A', semester: 'Ganjil 2026/2027', wali: '', sort: 'absen',
  subjects: ['PAI', 'PPKn', 'B. Indo', 'MTK', 'IPA', 'IPS', 'B. Ing'],
  kkm: ['75', '75', '75', '70', '72', '75', '72'],
  names: ['Adinda Putri', 'Bagas Pratama', 'Citra Lestari', 'Dimas Saputra', 'Eka Wulandari', 'Farhan Hidayat'],
  scores: [
    ['88', '85', '90', '82', '86', '84', '89'], ['80', '78', '76', '65', '70', '79', '74'], ['92', '90', '93', '95', '91', '88', '94'],
    ['78', '80', '74', '68', '73', '77', '66'], ['85', '88', '87', '80', '82', '86', '84'], ['86', '84', '82', '90', '88', '80', '83'],
  ],
}

function ranks(totals: number[]): number[] {
  return totals.map((x) => 1 + totals.filter((y) => y > x + 1e-9).length)
}

export default function Leger() {
  const t = useT()
  const [s, setS] = useSaved<S>('leger-nilai', () => SAMPLE)
  const [paste, setPaste] = useState('')
  const [open, setOpen] = useState(false)
  const n = s.subjects.length
  const val = (i: number, j: number) => { const v = s.scores[i]?.[j] ?? ''; return v.trim() === '' ? null : dec(v) }
  const totals = s.names.map((_, i) => s.subjects.reduce((a, _s, j) => a + (val(i, j) ?? 0), 0))
  const counts = s.names.map((_, i) => s.subjects.filter((_s, j) => val(i, j) !== null).length)
  const avgs = totals.map((x, i) => (counts[i] ? x / counts[i] : 0))
  const rank = ranks(totals)
  const under = s.names.map((_, i) => s.subjects.filter((_s, j) => { const v = val(i, j); return v !== null && v < dec(s.kkm[j] ?? '0') }))
  const col = (j: number) => s.names.map((_, i) => val(i, j)).filter((v): v is number => v !== null)
  const order = s.names.map((_, i) => i)
  if (s.sort === 'rank') order.sort((a, b) => rank[a] - rank[b] || a - b)
  const setCell = (i: number, j: number, v: string) => setS({ ...s, scores: s.names.map((_, r) => (r === i ? s.subjects.map((_s, c) => (c === j ? v : s.scores[r]?.[c] ?? '')) : s.scores[r] ?? [])) })
  const loadPaste = () => {
    const tb = tableFromText(paste)
    if (!tb || tb.header.length < 2) return
    const subj = tb.header.slice(1).map((h) => h.trim())
    setS({ ...s, subjects: subj, kkm: subj.map((_, j) => s.kkm[s.subjects.indexOf(subj[j])] ?? '75'), names: tb.rows.map((r) => r[0]), scores: tb.rows.map((r) => subj.map((_, j) => { const x = toNumber(r[j + 1] ?? ''); return Number.isFinite(x) ? String(x) : '' })) })
    setPaste(''); setOpen(false)
  }
  const head = ['No', t('Nama', 'Name'), ...s.subjects, t('Jumlah', 'Total'), t('Rata-rata', 'Average'), t('Peringkat', 'Rank'), t('Di bawah KKM', 'Below pass')]
  const rows = order.map((i, k) => [k + 1, s.names[i], ...s.subjects.map((_s, j) => val(i, j)), totals[i], Math.round(avgs[i] * 100) / 100, rank[i], under[i].join(', ')])
  const foot = (f: (xs: number[]) => number, label: string) => ['', label, ...s.subjects.map((_s, j) => { const c = col(j); return c.length ? Math.round(f(c) * 100) / 100 : null }), null, null, null, '']
  const stats = [foot((c) => c.reduce((a, b) => a + b, 0) / c.length, t('Rata-rata', 'Average')), foot((c) => Math.max(...c), t('Tertinggi', 'Highest')), foot((c) => Math.min(...c), t('Terendah', 'Lowest'))]
  const print = () => {
    const e = escapeHtml
    const tr = (r: (string | number | null)[], tag = 'td') => `<tr>${r.map((c, i) => `<${tag}${i > 1 ? ' style="text-align:center"' : ''}>${e(c === null ? '' : typeof c === 'number' ? fmt(c, 2) : c)}</${tag}>`).join('')}</tr>`
    printHtml(t('Leger nilai', 'Grade ledger'), `<style>@page{size:A4 landscape}td,th{border:1px solid #999;padding:3px 4px}th{text-align:center}</style><h1 style="text-align:center">${t('LEGER NILAI', 'GRADE LEDGER')} · ${e(s.kelas)}</h1><p style="text-align:center">${e(s.semester)}</p><table><thead>${tr(head, 'th')}${tr(['', 'KKM', ...s.kkm, '', '', '', ''], 'th')}</thead><tbody>${rows.map((r) => tr(r)).join('')}</tbody><tfoot>${stats.map((r) => tr(r)).join('')}</tfoot></table><table style="margin-top:24px;border:0"><tr><td style="border:0;width:65%"></td><td style="border:0;text-align:center">${t('Wali kelas', 'Homeroom teacher')}<br><br><br><br>${e(s.wali || '(.................................)')}</td></tr></table>`)
  }
  const excel = () => saveXlsx(`leger-${s.kelas || 'nilai'}.xlsx`, [{ name: t('Leger', 'Ledger'), rows: [head, ['', 'KKM', ...s.kkm.map((k) => dec(k)), '', '', '', ''], ...rows, ...stats] }])
  const best = order.length ? s.names[s.sort === 'rank' ? order[0] : rank.indexOf(1)] : ''
  const allAvg = avgs.length ? avgs.reduce((a, b) => a + b, 0) / avgs.length : 0

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Kelas', 'Class')} numeric={false} value={s.kelas} onChange={(v) => setS({ ...s, kelas: v })} />
        <Field label={t('Semester / tahun', 'Term / year')} numeric={false} value={s.semester} onChange={(v) => setS({ ...s, semester: v })} />
        <Field label={t('Wali kelas', 'Homeroom teacher')} numeric={false} value={s.wali} onChange={(v) => setS({ ...s, wali: v })} />
      </div>
      <div className="space-y-2">
        <button type="button" onClick={() => setOpen(!open)} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><ClipboardPaste className="size-4" />{t('Tempel dari Excel', 'Paste from Excel')}</button>
        {open && <div className="space-y-2 rounded-xl border p-3">
          <textarea rows={5} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={t('Salin tabel dari Excel/Sheets: kolom pertama nama, baris pertama nama mapel, lalu tempel di sini.', 'Copy a table from Excel/Sheets: first column names, first row subject names, then paste here.')} />
          <button type="button" onClick={loadPaste} className="inline-flex h-9 items-center rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink">{t('Ganti tabel dengan data ini', 'Replace the table with this')}</button>
        </div>}
      </div>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50 text-xs">
              <th className="p-1.5">No</th><th className="p-1.5 text-left">{t('Nama', 'Name')}</th>
              {s.subjects.map((x, j) => <th key={j} className="p-1"><div className="flex items-center gap-0.5"><input className="w-16 rounded border bg-transparent px-1 py-0.5 text-center text-xs font-medium" value={x} onChange={(e) => setS({ ...s, subjects: s.subjects.map((y, k) => (k === j ? e.target.value : y)) })} aria-label={t('Nama mapel', 'Subject name')} />
                <button type="button" onClick={() => setS({ ...s, subjects: s.subjects.filter((_, k) => k !== j), kkm: s.kkm.filter((_, k) => k !== j), scores: s.scores.map((r) => r.filter((_, k) => k !== j)) })} aria-label={t(`Hapus ${x}`, `Remove ${x}`)} className="text-muted-foreground"><X className="size-3" /></button></div></th>)}
              <th className="p-1"><button type="button" onClick={() => setS({ ...s, subjects: [...s.subjects, t('Mapel', 'Subject')], kkm: [...s.kkm, '75'] })} aria-label={t('Tambah mapel', 'Add subject')} className="rounded border p-0.5"><Plus className="size-3.5" /></button></th>
              <th className="p-1.5">{t('Jml', 'Total')}</th><th className="p-1.5">{t('Rata²', 'Avg')}</th><th className="p-1.5">{t('Rank', 'Rank')}</th>
            </tr>
            <tr className="text-xs text-muted-foreground"><td /><td className="px-1.5">KKM</td>{s.kkm.map((k, j) => <td key={j} className="p-1"><input className="w-16 rounded border bg-transparent px-1 py-0.5 text-center" inputMode="decimal" value={k} onChange={(e) => setS({ ...s, kkm: s.kkm.map((y, c) => (c === j ? e.target.value : y)) })} aria-label={`KKM ${s.subjects[j]}`} /></td>)}<td colSpan={4} /></tr>
          </thead>
          <tbody>
            {order.map((i, k) => (
              <tr key={i} className="border-t">
                <td className="p-1.5 text-center text-xs text-muted-foreground">{k + 1}</td>
                <td className="p-1"><input className="w-40 rounded border-0 bg-transparent px-1 py-0.5" value={s.names[i]} onChange={(e) => setS({ ...s, names: s.names.map((y, c) => (c === i ? e.target.value : y)) })} aria-label={t('Nama siswa', 'Student name')} /></td>
                {s.subjects.map((_x, j) => { const v = val(i, j); const low = v !== null && v < dec(s.kkm[j] ?? '0'); return <td key={j} className="p-1"><input className={`w-16 rounded border px-1 py-0.5 text-center ${low ? 'border-red-400 bg-red-500/10 text-red-500' : 'bg-transparent'}`} inputMode="decimal" value={s.scores[i]?.[j] ?? ''} onChange={(e) => setCell(i, j, e.target.value)} aria-label={`${s.names[i]} ${s.subjects[j]}`} /></td> })}
                <td className="p-1"><button type="button" onClick={() => setS({ ...s, names: s.names.filter((_, c) => c !== i), scores: s.scores.filter((_, c) => c !== i) })} aria-label={t('Hapus siswa', 'Remove student')} className="text-muted-foreground"><X className="size-3.5" /></button></td>
                <td className="p-1.5 text-center tabular-nums">{fmt(totals[i], 1)}</td>
                <td className="p-1.5 text-center tabular-nums">{fmt(avgs[i], 2)}</td>
                <td className={`p-1.5 text-center font-bold ${rank[i] <= 3 ? 'text-brand-2' : ''}`}>{rank[i]}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="text-xs text-muted-foreground">
            {stats.map((r, k) => <tr key={k} className={k === 0 ? 'border-t-2' : ''}><td /><td className="px-1.5 py-1">{r[1]}</td>{r.slice(2, 2 + n).map((c, j) => <td key={j} className="p-1 text-center tabular-nums">{c === null ? '' : fmt(c as number, 1)}</td>)}<td colSpan={4} /></tr>)}
          </tfoot>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setS({ ...s, names: [...s.names, ''], scores: [...s.scores, s.subjects.map(() => '')] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah siswa', 'Add student')}</button>
        <button type="button" onClick={() => setS({ ...s, sort: s.sort === 'rank' ? 'absen' : 'rank' })} className="inline-flex h-9 items-center rounded-lg border px-3 text-sm">{s.sort === 'rank' ? t('Urut nomor absen', 'Sort by roll number') : t('Urut peringkat', 'Sort by rank')}</button>
      </div>
      <Stats cols={4}>
        <Stat label={t('Siswa', 'Students')} value={s.names.length} sub={t(`${n} mapel`, `${n} subjects`)} />
        <Stat label={t('Rata-rata kelas', 'Class average')} value={fmt(allAvg, 2)} />
        <Stat label={t('Peringkat 1', 'Rank 1')} value={best || '–'} tone="good" />
        <Stat label={t('Siswa dengan nilai di bawah KKM', 'Students below the pass mark')} value={under.filter((u) => u.length).length} tone={under.some((u) => u.length) ? 'bad' : 'good'} sub={s.names.map((x, i) => (under[i].length ? `${x.split(' ')[0]}: ${under[i].join(', ')}` : '')).filter(Boolean).slice(0, 3).join(' · ')} />
      </Stats>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><FileSpreadsheet className="size-4" />{t('Simpan Excel', 'Save Excel')}</button>
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak leger', 'Print ledger')}</button>
      </div>
      <Note>{t('Peringkat dari jumlah nilai; siswa dengan jumlah sama mendapat peringkat yang sama. Kotak merah = di bawah KKM mapel itu. Data tersimpan di perangkat ini saja.', 'Rank comes from the total; equal totals share a rank. Red boxes are below that subject\u2019s pass mark. Data stays on this device.')}</Note>
    </div>
  )
}
