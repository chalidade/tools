import { Download, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, Warn, fmt, inputCls } from '@/components/tool/Form'
import { escapeHtml, htmlTable, printHtml, saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { DEFAULT_SCALE, finalScore, letterOf, type Band, type Comp } from './grade'

// Lecturer's grade book: components with weights (attendance, assignments,
// quiz, mid-term, final…), students pasted from Excel (NIM, name, then one
// column per component), the weighted final score, letter and quality
// point from an editable scale, the letter distribution, Excel and print.

interface Stu { id: string; nim: string; name: string; scores: string[] }
interface S { course: string; klass: string; comps: Comp[]; scale: Band[]; pass: string; stus: Stu[] }

const SAMPLE: [string, string, number[]][] = [
  ['2301001', 'Ayu Lestari', [100, 88, 80, 84, 86]], ['2301002', 'Bima Saputra', [86, 75, 70, 62, 68]], ['2301003', 'Citra Dewi', [93, 92, 85, 90, 91]],
  ['2301004', 'Dimas Pratama', [71, 60, 55, 48, 52]], ['2301005', 'Eka Putri', [100, 80, 78, 76, 79]], ['2301006', 'Fajar Nugroho', [57, 40, 45, 35, 30]],
  ['2301007', 'Gita Ramadhani', [93, 85, 90, 81, 83]], ['2301008', 'Hendra Wijaya', [79, 70, 65, 70, 66]],
]

export default function Rekap() {
  const t = useT()
  const [s, setS] = useSaved<S>('rekap-nilai-kuliah', () => ({
    course: 'Statistika Pendidikan', klass: 'PGSD 3A · 2026/2027 Ganjil',
    comps: [['Kehadiran', '10'], ['Tugas', '20'], ['Kuis', '10'], ['UTS', '25'], ['UAS', '35']].map(([name, weight]) => ({ name, weight })),
    scale: DEFAULT_SCALE, pass: 'C',
    stus: SAMPLE.map(([nim, name, sc]) => ({ id: rowId(), nim, name, scores: sc.map(String) })),
  }))
  const tw = s.comps.reduce((a, c) => a + (Number(c.weight) || 0), 0)
  const rows = s.stus.map((st) => { const f = finalScore(st.scores, s.comps); return { st, ...f, band: letterOf(f.score, s.scale) } })
  const passMin = Number(s.scale.find((b) => b.letter === s.pass)?.min ?? 0)
  const done = rows.filter((r) => !Number.isNaN(r.score))
  const passed = done.filter((r) => r.score + 1e-9 >= passMin).length
  const dist = s.scale.map((b) => ({ b, c: done.filter((r) => r.band?.letter === b.letter).length }))
  const maxC = Math.max(1, ...dist.map((d) => d.c))
  const avg = done.length ? done.reduce((a, r) => a + r.score, 0) / done.length : NaN
  const ip = done.length ? done.reduce((a, r) => a + (Number(r.band?.point) || 0), 0) / done.length : NaN
  const paste = (text: string) => {
    const lines = text.split(/\r?\n/).map((l) => l.split('\t')).filter((c) => c.length >= 2 && c.join('').trim())
    if (!lines.length) return
    const body = /^\d/.test(lines[0][2] ?? lines[0][0]) || /^\d/.test(lines[0][0]) ? lines : lines.slice(1)
    setS({ ...s, stus: body.map((c) => ({ id: rowId(), nim: c[0].trim(), name: (c[1] ?? '').trim(), scores: s.comps.map((_, j) => (c[2 + j] ?? '').trim()) })) })
  }
  const setStu = (id: string, patch: Partial<Stu>) => setS({ ...s, stus: s.stus.map((x) => (x.id === id ? { ...x, ...patch } : x)) })
  const head = ['No', 'NIM', t('Nama', 'Name'), ...s.comps.map((c) => `${c.name} (${c.weight}%)`), t('Nilai akhir', 'Final'), t('Huruf', 'Letter'), t('Bobot', 'Point')]
  const table = rows.map((r, i) => [i + 1, r.st.nim, r.st.name, ...s.comps.map((_, j) => r.st.scores[j] ?? ''), Number.isNaN(r.score) ? '' : Math.round(r.score * 100) / 100, r.band?.letter ?? '', r.band ? Number(r.band.point) : ''])
  const excel = () => saveXlsx(`rekap-${s.course.replace(/\s+/g, '-').toLowerCase()}.xlsx`, [{ name: t('Rekap', 'Grades'), rows: [head, ...table] }, { name: t('Skala', 'Scale'), rows: [[t('Huruf', 'Letter'), t('Nilai minimal', 'Min score'), t('Bobot', 'Point')], ...s.scale.map((b) => [b.letter, Number(b.min), Number(b.point)])] }])
  const print = () => printHtml(s.course, `<h2 style="margin:0">${escapeHtml(t('Daftar Nilai', 'Grade Sheet'))}: ${escapeHtml(s.course)}</h2><p style="margin:2px 0 10px">${escapeHtml(s.klass)} · ${escapeHtml(t('Bobot', 'Weights'))}: ${escapeHtml(s.comps.map((c) => `${c.name} ${c.weight}%`).join(', '))}</p>${htmlTable(head, table)}<table style="margin-top:40px;width:100%"><tr><td></td><td style="width:40%;text-align:center">${escapeHtml(t('Dosen pengampu', 'Lecturer'))}<br><br><br><br>(..............................)</td></tr></table>`)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3"><Field label={t('Mata kuliah', 'Course')} numeric={false} value={s.course} onChange={(v) => setS({ ...s, course: v })} /><Field label={t('Kelas / semester', 'Class / term')} numeric={false} value={s.klass} onChange={(v) => setS({ ...s, klass: v })} /></div>
      <div className="space-y-2">
        <div className="text-sm font-medium">{t('Komponen penilaian', 'Assessment components')} <span className={tw === 100 ? 'text-muted-foreground' : 'text-red-500'}>({t('total', 'total')} {tw}%)</span></div>
        <div className="flex flex-wrap gap-2">{s.comps.map((c, j) => (
          <div key={j} className="flex items-center gap-1 rounded-lg border p-1">
            <input className={`${inputCls} h-8 w-28 max-w-28`} value={c.name} onChange={(e) => setS({ ...s, comps: s.comps.map((x, k) => (k === j ? { ...x, name: e.target.value } : x)) })} aria-label={t('Komponen', 'Component')} />
            <input className={`${inputCls} h-8 w-14 max-w-14`} inputMode="decimal" value={c.weight} onChange={(e) => setS({ ...s, comps: s.comps.map((x, k) => (k === j ? { ...x, weight: e.target.value } : x)) })} aria-label={t('Bobot %', 'Weight %')} />%
            <button type="button" onClick={() => setS({ ...s, comps: s.comps.filter((_, k) => k !== j), stus: s.stus.map((x) => ({ ...x, scores: x.scores.filter((_, k) => k !== j) })) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-3.5" /></button>
          </div>))}
          <button type="button" onClick={() => setS({ ...s, comps: [...s.comps, { name: t('Proyek', 'Project'), weight: '0' }] })} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Komponen', 'Component')}</button>
        </div>
        {tw !== 100 && <Warn>{t(`Total bobot ${tw}%, bukan 100%. Nilai akhir tetap dihitung sebagai rata-rata berbobot.`, `Weights total ${tw}%, not 100%. The final score is still a weighted average.`)}</Warn>}
      </div>
      <details className="rounded-xl border p-3 text-sm"><summary className="cursor-pointer font-medium">{t('Skala nilai huruf (ubah sesuai pedoman kampus)', 'Letter scale (edit to your university’s rules)')}</summary>
        <div className="mt-3 flex flex-wrap gap-2">{s.scale.map((b, i) => (
          <div key={i} className="flex items-center gap-1 rounded-lg border p-1 text-xs">
            <input className={`${inputCls} h-8 w-12 max-w-12`} value={b.letter} onChange={(e) => setS({ ...s, scale: s.scale.map((x, k) => (k === i ? { ...x, letter: e.target.value } : x)) })} aria-label={t('Huruf', 'Letter')} />≥
            <input className={`${inputCls} h-8 w-14 max-w-14`} value={b.min} onChange={(e) => setS({ ...s, scale: s.scale.map((x, k) => (k === i ? { ...x, min: e.target.value } : x)) })} aria-label={t('Nilai minimal', 'Min score')} />=
            <input className={`${inputCls} h-8 w-14 max-w-14`} value={b.point} onChange={(e) => setS({ ...s, scale: s.scale.map((x, k) => (k === i ? { ...x, point: e.target.value } : x)) })} aria-label={t('Bobot', 'Point')} />
          </div>))}</div>
        <label className="mt-3 flex items-center gap-2">{t('Lulus minimal', 'Pass from')}<select className={`${inputCls} w-20 max-w-20`} value={s.pass} onChange={(e) => setS({ ...s, pass: e.target.value })}>{s.scale.map((b) => <option key={b.letter}>{b.letter}</option>)}</select></label>
      </details>
      <label className="block space-y-1 text-sm"><span>{t('Tempel dari Excel: NIM, Nama, lalu satu kolom per komponen sesuai urutan di atas', 'Paste from Excel: student ID, name, then one column per component in the order above')}</span>
        <textarea rows={2} className={`${inputCls} h-auto py-2 font-mono text-xs`} placeholder={'2301001\tAyu\t100\t88\t80\t84\t86'} onPaste={(e) => { e.preventDefault(); paste(e.clipboardData.getData('text')) }} onChange={() => {}} value="" /></label>
      <Stats cols={4}>
        <Stat label={t('Mahasiswa', 'Students')} value={done.length} sub={`${s.stus.length - done.length} ${t('belum lengkap', 'incomplete')}`} />
        <Stat label={t('Rata-rata kelas', 'Class mean')} value={fmt(avg, 1)} sub={`${t('rata-rata bobot', 'mean point')} ${fmt(ip, 2)}`} />
        <Stat label={t('Lulus', 'Passed')} value={passed} tone="good" sub={`≥ ${s.pass} (${passMin})`} />
        <Stat label={t('Tidak lulus', 'Failed')} value={done.length - passed} tone={done.length - passed ? 'bad' : undefined} />
      </Stats>
      <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="p-1">NIM</th><th className="p-1">{t('Nama', 'Name')}</th>{s.comps.map((c, j) => <th key={j} className="p-1 text-center">{c.name}</th>)}<th className="p-1 text-right">{t('Akhir', 'Final')}</th><th className="p-1 text-center">{t('Huruf', 'Letter')}</th><th /></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.st.id} className="border-b">
            <td className="p-1"><input className={`${inputCls} h-8 w-24 max-w-24`} value={r.st.nim} onChange={(e) => setStu(r.st.id, { nim: e.target.value })} aria-label="NIM" /></td>
            <td className="p-1"><input className={`${inputCls} h-8 min-w-36`} value={r.st.name} onChange={(e) => setStu(r.st.id, { name: e.target.value })} aria-label={t('Nama', 'Name')} /></td>
            {s.comps.map((_, j) => <td key={j} className="p-1"><input className={`${inputCls} mx-auto h-8 w-16 max-w-16 text-center`} inputMode="decimal" value={r.st.scores[j] ?? ''} onChange={(e) => { const sc = [...r.st.scores]; sc[j] = e.target.value; setStu(r.st.id, { scores: sc }) }} aria-label={s.comps[j].name} /></td>)}
            <td className="p-1 text-right font-mono">{fmt(r.score, 2)}</td>
            <td className={`p-1 text-center font-semibold ${r.band && !Number.isNaN(r.score) && r.score + 1e-9 < passMin ? 'text-red-500' : ''}`}>{r.band?.letter ?? '–'}</td>
            <td className="p-1"><button type="button" onClick={() => setS({ ...s, stus: s.stus.filter((x) => x.id !== r.st.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-3.5" /></button></td>
          </tr>))}</tbody>
      </table></div>
      <button type="button" onClick={() => setS({ ...s, stus: [...s.stus, { id: rowId(), nim: '', name: '', scores: s.comps.map(() => '') }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Mahasiswa', 'Student')}</button>
      <div className="space-y-1"><div className="text-sm font-medium">{t('Sebaran nilai huruf', 'Letter distribution')}</div>
        {dist.map(({ b, c }) => <div key={b.letter} className="flex items-center gap-2 text-sm"><span className="w-8 font-mono">{b.letter}</span><div className="h-4 rounded bg-brand-2/70" style={{ width: `${(c / maxC) * 70}%`, minWidth: c ? 4 : 0 }} /><span className="text-muted-foreground">{c}</span></div>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void excel()} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Download className="size-4" />Excel</button>
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak daftar nilai', 'Print grade sheet')}</button>
      </div>
      <Note>{t('Skala bawaan adalah contoh umum; tiap kampus punya pedoman sendiri (batas A, ada/tidaknya A-, B+ dan seterusnya), jadi sesuaikan dulu sebelum mengunggah ke SIAKAD. Data tersimpan hanya di peramban ini.', 'The default scale is a common example; each university has its own rules (the A cut-off, whether A-, B+ exist and so on), so adjust it before uploading to the academic system. Data stays in this browser only.')}</Note>
    </div>
  )
}
