import { useState } from 'react'
import { ClipboardPaste, FileSpreadsheet, Plus, X } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { tableFromText, toNumber } from '@/tools/pembuat-grafik-dari-csv/chart'

// Weighted final grades for a whole class: score columns grouped into
// formative, unit summative, end-of-semester summative and project; each
// group is averaged over the columns a student has, then weighted (groups a
// student has no score in are left out and the weights rescaled); rounding,
// the pass mark and a predicate; pasted from Excel and saved to Excel.

type G = 'f' | 'slm' | 'sas' | 'p'
interface Col { name: string; g: G }
interface S { kelas: string; mapel: string; w: Record<G, string>; kktp: string; cols: Col[]; names: string[]; scores: string[][] }
const GROUPS: Record<G, [string, string]> = { f: ['Formatif', 'Formative'], slm: ['Sumatif lingkup materi', 'Unit summative'], sas: ['Sumatif akhir semester', 'End-of-semester summative'], p: ['Proyek / praktik', 'Project / practical'] }
const SAMPLE: S = {
  kelas: 'VIII-B', mapel: 'Bahasa Indonesia', kktp: '75', w: { f: '20', slm: '40', sas: '30', p: '10' },
  cols: [{ name: 'F1', g: 'f' }, { name: 'F2', g: 'f' }, { name: 'F3', g: 'f' }, { name: 'SLM1', g: 'slm' }, { name: 'SLM2', g: 'slm' }, { name: 'SAS', g: 'sas' }, { name: 'Proyek', g: 'p' }],
  names: ['Adinda Putri', 'Bagas Pratama', 'Citra Lestari', 'Dimas Saputra', 'Eka Wulandari'],
  scores: [['85', '90', '88', '82', '86', '84', '90'], ['70', '65', '72', '68', '70', '66', '80'], ['95', '92', '96', '94', '90', '93', '95'], ['78', '', '74', '72', '70', '75', ''], ['88', '84', '90', '80', '85', '82', '88']],
}
const pred = (x: number) => (x >= 90 ? 'A' : x >= 80 ? 'B' : x >= 70 ? 'C' : 'D')

export default function NilaiAkhir() {
  const t = useT()
  const [s, setS] = useSaved<S>('hitung-nilai-akhir-berbobot', () => SAMPLE)
  const [paste, setPaste] = useState('')
  const [open, setOpen] = useState(false)
  const gs = (Object.keys(GROUPS) as G[]).filter((g) => s.cols.some((c) => c.g === g))
  const wsum = gs.reduce((a, g) => a + dec(s.w[g]), 0)
  const kktp = dec(s.kktp)
  const val = (i: number, j: number) => { const v = s.scores[i]?.[j] ?? ''; return v.trim() === '' ? null : dec(v) }
  const groupAvg = (i: number, g: G) => { const xs = s.cols.map((c, j) => (c.g === g ? val(i, j) : null)).filter((v): v is number => v !== null); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null }
  const final = (i: number) => { let num = 0, den = 0; for (const g of gs) { const a = groupAvg(i, g); if (a !== null) { num += a * dec(s.w[g]); den += dec(s.w[g]) } } return den ? num / den : null }
  const finals = s.names.map((_, i) => final(i))
  const done = finals.filter((x): x is number => x !== null)
  const setCell = (i: number, j: number, v: string) => setS({ ...s, scores: s.names.map((_, r) => (r === i ? s.cols.map((_c, c) => (c === j ? v : s.scores[r]?.[c] ?? '')) : s.scores[r] ?? [])) })
  const loadPaste = () => {
    const tb = tableFromText(paste)
    if (!tb || tb.header.length < 2) return
    const cols = tb.header.slice(1).map((name) => { const n = name.trim(); const u = n.toUpperCase(); return { name: n, g: (u.startsWith('SAS') || u.includes('AKHIR') ? 'sas' : u.startsWith('S') ? 'slm' : u.startsWith('P') ? 'p' : 'f') as G } })
    setS({ ...s, cols, names: tb.rows.map((r) => r[0]), scores: tb.rows.map((r) => cols.map((_, j) => { const x = toNumber(r[j + 1] ?? ''); return Number.isFinite(x) ? String(x) : '' })) })
    setPaste(''); setOpen(false)
  }
  const excel = () => saveXlsx(`nilai-akhir-${s.kelas}-${s.mapel}.xlsx`, [{ name: t('Nilai akhir', 'Final grades'), rows: [
    [t('Nama', 'Name'), ...s.cols.map((c) => c.name), ...gs.map((g) => `${t('Rata²', 'Avg')} ${t(...GROUPS[g])}`), t('Nilai akhir', 'Final'), t('Predikat', 'Grade'), t('Ketuntasan', 'Status')],
    ['', ...s.cols.map((c) => t(...GROUPS[c.g])), ...gs.map((g) => `${s.w[g]}%`), '', '', `KKTP ${s.kktp}`],
    ...s.names.map((n, i) => { const f = finals[i]; return [n, ...s.cols.map((_, j) => val(i, j)), ...gs.map((g) => { const a = groupAvg(i, g); return a === null ? null : Math.round(a * 100) / 100 }), f === null ? null : Math.round(f), f === null ? '' : pred(Math.round(f)), f === null ? '' : Math.round(f) >= kktp ? t('Tuntas', 'Passed') : t('Belum tuntas', 'Not yet')] }),
  ] }])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <Field label={t('Kelas', 'Class')} numeric={false} value={s.kelas} onChange={(v) => setS({ ...s, kelas: v })} />
        <Field label={t('Mapel', 'Subject')} numeric={false} value={s.mapel} onChange={(v) => setS({ ...s, mapel: v })} />
        <Field label="KKTP / KKM" value={s.kktp} onChange={(v) => setS({ ...s, kktp: v })} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(Object.keys(GROUPS) as G[]).map((g) => <Field key={g} label={t(`Bobot ${GROUPS[g][0].toLowerCase()} (%)`, `${GROUPS[g][1]} weight (%)`)} value={s.w[g]} onChange={(v) => setS({ ...s, w: { ...s.w, [g]: v } })} />)}
      </div>
      {Math.abs(wsum - 100) > 0.01 && <p className="text-sm text-amber-500">{t(`Bobot kelompok yang dipakai berjumlah ${fmt(wsum, 1)}%, bukan 100%; nilai tetap dihitung dengan bobot dibagi rata ke jumlahnya.`, `The weights in use add up to ${fmt(wsum, 1)}%, not 100%; scores are still computed relative to that total.`)}</p>}
      <button type="button" onClick={() => setOpen(!open)} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><ClipboardPaste className="size-4" />{t('Tempel dari Excel', 'Paste from Excel')}</button>
      {open && <div className="space-y-2 rounded-xl border p-3">
        <textarea rows={5} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={t('Kolom pertama nama, baris pertama judul kolom. Judul berawalan F = formatif, S = sumatif lingkup materi, SAS = akhir semester, P = proyek (bisa diubah setelahnya).', 'First column names, first row column titles. Titles starting with F = formative, S = unit summative, SAS = end of semester, P = project (changeable later).')} />
        <button type="button" onClick={loadPaste} className="inline-flex h-9 items-center rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink">{t('Ganti tabel', 'Replace table')}</button>
      </div>}
      <div className="overflow-x-auto rounded-xl border"><table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/50 text-xs"><th className="p-1.5 text-left">{t('Nama', 'Name')}</th>
            {s.cols.map((c, j) => <th key={j} className="p-1"><div className="flex items-center gap-0.5"><input className="w-14 rounded border bg-transparent px-1 py-0.5 text-center text-xs font-medium" value={c.name} onChange={(e) => setS({ ...s, cols: s.cols.map((x, k) => (k === j ? { ...x, name: e.target.value } : x)) })} aria-label={t('Nama kolom', 'Column name')} /><button type="button" onClick={() => setS({ ...s, cols: s.cols.filter((_, k) => k !== j), scores: s.scores.map((r) => r.filter((_, k) => k !== j)) })} aria-label={t('Hapus kolom', 'Delete column')} className="text-muted-foreground"><X className="size-3" /></button></div>
              <select className="mt-0.5 w-16 rounded border bg-transparent text-[10px]" value={c.g} onChange={(e) => setS({ ...s, cols: s.cols.map((x, k) => (k === j ? { ...x, g: e.target.value as G } : x)) })} aria-label={t('Kelompok', 'Group')}>{(Object.keys(GROUPS) as G[]).map((g) => <option key={g} value={g}>{t(...GROUPS[g])}</option>)}</select></th>)}
            <th className="p-1"><button type="button" onClick={() => setS({ ...s, cols: [...s.cols, { name: `F${s.cols.filter((c) => c.g === 'f').length + 1}`, g: 'f' }] })} aria-label={t('Tambah kolom', 'Add column')} className="rounded border p-0.5"><Plus className="size-3.5" /></button></th>
            <th className="p-1.5">{t('Akhir', 'Final')}</th><th className="p-1.5">{t('Pred.', 'Grade')}</th>
          </tr>
        </thead>
        <tbody>{s.names.map((n, i) => { const f = finals[i]; const r = f === null ? null : Math.round(f); return (
          <tr key={i} className="border-t">
            <td className="p-1"><input className="w-36 rounded border-0 bg-transparent px-1" value={n} onChange={(e) => setS({ ...s, names: s.names.map((x, k) => (k === i ? e.target.value : x)) })} aria-label={t('Nama siswa', 'Student name')} /></td>
            {s.cols.map((_c, j) => <td key={j} className="p-1"><input className="w-14 rounded border bg-transparent px-1 py-0.5 text-center" inputMode="decimal" value={s.scores[i]?.[j] ?? ''} onChange={(e) => setCell(i, j, e.target.value)} aria-label={`${n} ${s.cols[j].name}`} /></td>)}
            <td className="p-1"><button type="button" onClick={() => setS({ ...s, names: s.names.filter((_, k) => k !== i), scores: s.scores.filter((_, k) => k !== i) })} aria-label={t('Hapus siswa', 'Remove student')} className="text-muted-foreground"><X className="size-3.5" /></button></td>
            <td className={`p-1.5 text-center font-bold tabular-nums ${r !== null && r < kktp ? 'text-red-500' : ''}`}>{r ?? '–'}</td>
            <td className="p-1.5 text-center">{r === null ? '' : pred(r)}</td>
          </tr>) })}</tbody>
      </table></div>
      <button type="button" onClick={() => setS({ ...s, names: [...s.names, ''], scores: [...s.scores, s.cols.map(() => '')] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah siswa', 'Add student')}</button>
      <Stats cols={3}>
        <Stat label={t('Rata-rata nilai akhir', 'Average final grade')} value={done.length ? fmt(done.reduce((a, b) => a + b, 0) / done.length, 1) : '–'} />
        <Stat label={t('Tuntas', 'Passed')} value={`${done.filter((x) => Math.round(x) >= kktp).length} / ${done.length}`} tone="good" />
        <Stat label={t('Belum tuntas', 'Not yet passed')} value={done.filter((x) => Math.round(x) < kktp).length} tone={done.some((x) => Math.round(x) < kktp) ? 'bad' : undefined} sub={s.names.filter((_, i) => finals[i] !== null && Math.round(finals[i]!) < kktp).join(', ')} />
      </Stats>
      <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><FileSpreadsheet className="size-4" />{t('Simpan Excel', 'Save Excel')}</button>
      <Note>{t('Nilai akhir = Σ (bobot kelompok × rata-rata kelompok) ÷ Σ bobot kelompok yang terisi, dibulatkan. Kolom kosong tidak dihitung sebagai nol; isi 0 bila memang nol. Predikat A ≥ 90, B ≥ 80, C ≥ 70, selain itu D.', 'Final = Σ (group weight × group average) ÷ Σ weights of filled groups, rounded. Empty cells do not count as zero; type 0 for a real zero. Grade A ≥ 90, B ≥ 80, C ≥ 70, otherwise D.')}</Note>
    </div>
  )
}
