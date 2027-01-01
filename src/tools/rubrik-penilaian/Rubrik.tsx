import { useState } from 'react'
import { FileSpreadsheet, Plus, Printer, Trash2, X } from 'lucide-react'
import { Field, Note, fmt, inputCls, num } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Scoring rubric: criteria (with weights) × performance levels (with
// points), a descriptor in every cell; then each student gets one level per
// criterion and the score is Σ weight × points ÷ (Σ weight × top points)
// × 100, with a predicate. Templates for a presentation, a written report
// and a group project; prints the rubric and the score sheet.

interface Crit { id: string; name: string; weight: string; desc: string[] }
interface Student { id: string; name: string; picks: Record<string, number> }
interface S { title: string; levels: { name: string; pts: string }[]; crits: Crit[]; students: Student[] }

const T = (id: string, en: string) => [id, en] as const
const TEMPLATES: Record<string, { name: readonly [string, string]; crits: [string, string[]][] }> = {
  presentasi: { name: T('Presentasi', 'Presentation'), crits: [
    ['Isi & pemahaman materi', ['Banyak isi keliru atau tidak lengkap', 'Sebagian isi benar, ada bagian penting terlewat', 'Isi benar dan lengkap', 'Isi benar, lengkap dan diperkaya contoh atau sumber lain']],
    ['Penyampaian', ['Membaca teks, suara tidak jelas', 'Sesekali membaca, suara cukup jelas', 'Lancar, suara jelas, kontak mata', 'Sangat lancar, menarik perhatian seluruh kelas']],
    ['Media / slide', ['Tidak ada atau sulit dibaca', 'Ada, tetapi terlalu padat', 'Rapi dan mendukung isi', 'Rapi, kreatif dan memperjelas isi']],
    ['Menjawab pertanyaan', ['Tidak bisa menjawab', 'Menjawab sebagian dengan ragu', 'Menjawab dengan benar', 'Menjawab dengan benar dan memberi alasan']],
  ] },
  laporan: { name: T('Laporan tertulis', 'Written report'), crits: [
    ['Struktur', ['Bagian laporan tidak lengkap', 'Lengkap, urutan kurang runtut', 'Lengkap dan runtut', 'Lengkap, runtut, antarbagian saling terhubung']],
    ['Data & analisis', ['Data tidak ada atau tidak diolah', 'Data ada, analisis dangkal', 'Data diolah dan dibahas', 'Data diolah, dibahas dan dibandingkan dengan teori']],
    ['Kesimpulan', ['Tidak ada kesimpulan', 'Kesimpulan tidak sesuai tujuan', 'Kesimpulan menjawab tujuan', 'Kesimpulan tepat dan disertai saran']],
    ['Bahasa & tata tulis', ['Banyak kesalahan ejaan dan kalimat', 'Beberapa kesalahan', 'Hampir tanpa kesalahan', 'Rapi, baku dan enak dibaca']],
  ] },
  proyek: { name: T('Proyek kelompok', 'Group project'), crits: [
    ['Perencanaan', ['Tanpa rencana', 'Rencana ada, tidak diikuti', 'Rencana jelas dan diikuti', 'Rencana jelas, pembagian tugas adil, tepat waktu']],
    ['Kerja sama', ['Dikerjakan satu-dua orang', 'Sebagian anggota aktif', 'Semua anggota ikut bekerja', 'Semua aktif dan saling membantu']],
    ['Hasil / produk', ['Belum selesai', 'Selesai, kualitas kurang', 'Selesai dan sesuai tujuan', 'Selesai, berkualitas dan kreatif']],
    ['Refleksi', ['Tidak ada', 'Sekadar menyebut kegiatan', 'Menyebut kendala dan solusi', 'Menyebut kendala, solusi dan pelajaran untuk berikutnya']],
  ] },
}
const LEVELS = () => [{ name: 'Perlu bimbingan', pts: '1' }, { name: 'Cukup', pts: '2' }, { name: 'Baik', pts: '3' }, { name: 'Sangat baik', pts: '4' }]
const fromTemplate = (k: string): Crit[] => TEMPLATES[k].crits.map(([name, desc]) => ({ id: rowId(), name, weight: '1', desc: [...desc] }))
const predicate = (x: number) => (x >= 90 ? 'A' : x >= 80 ? 'B' : x >= 70 ? 'C' : 'D')

export default function Rubrik() {
  const t = useT()
  const [s, setS] = useSaved<S>('rubrik-penilaian', () => {
    const crits = fromTemplate('presentasi')
    const picks = (l: number[]) => Object.fromEntries(crits.map((c, i) => [c.id, l[i]]))
    return { title: 'Rubrik Presentasi', levels: LEVELS(), crits, students: [{ id: rowId(), name: 'Aldi', picks: picks([3, 2, 3, 2]) }, { id: rowId(), name: 'Bunga', picks: picks([2, 3, 2, 1]) }, { id: rowId(), name: 'Cahya', picks: {} }] }
  })
  const [newName, setNewName] = useState('')
  const pts = s.levels.map((l) => num(l.pts))
  const top = Math.max(1, ...pts)
  const wsum = s.crits.reduce((a, c) => a + num(c.weight), 0) || 1
  const score = (st: Student) => {
    const done = s.crits.filter((c) => st.picks[c.id] !== undefined)
    if (!done.length) return null
    return (s.crits.reduce((a, c) => a + (st.picks[c.id] !== undefined ? num(c.weight) * (pts[st.picks[c.id]] ?? 0) : 0), 0) / (wsum * top)) * 100
  }
  const setCrit = (id: string, patch: Partial<Crit>) => setS({ ...s, crits: s.crits.map((c) => (c.id === id ? { ...c, ...patch } : c)) })
  const pick = (sid: string, cid: string, li: number) => setS({ ...s, students: s.students.map((st) => (st.id === sid ? { ...st, picks: { ...st.picks, [cid]: li } } : st)) })
  const addLevel = () => setS({ ...s, levels: [...s.levels, { name: t('Level baru', 'New level'), pts: String(top + 1) }], crits: s.crits.map((c) => ({ ...c, desc: [...c.desc, ''] })) })
  const delLevel = (i: number) => s.levels.length > 2 && setS({ ...s, levels: s.levels.filter((_, j) => j !== i), crits: s.crits.map((c) => ({ ...c, desc: c.desc.filter((_, j) => j !== i) })), students: s.students.map((st) => ({ ...st, picks: Object.fromEntries(Object.entries(st.picks).filter(([, v]) => v !== i).map(([k, v]) => [k, v > i ? v - 1 : v])) })) })
  const addStudent = () => { const n = newName.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean); if (!n.length) return; setS({ ...s, students: [...s.students, ...n.map((name) => ({ id: rowId(), name, picks: {} }))] }); setNewName('') }
  const e = escapeHtml
  const rubricHtml = () => `<table><thead><tr><th>${t('Kriteria', 'Criterion')}</th>${s.levels.map((l) => `<th>${e(l.name)} (${e(l.pts)})</th>`).join('')}</tr></thead><tbody>${s.crits.map((c) => `<tr><td><b>${e(c.name)}</b>${wsum !== s.crits.length ? `<br><small>${t('bobot', 'weight')} ${e(c.weight)}</small>` : ''}</td>${c.desc.map((d) => `<td>${e(d)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
  const style = '<style>td,th{border:1px solid #999;vertical-align:top}</style>'
  const printRubric = () => printHtml(s.title, `${style}<h1>${e(s.title)}</h1>${rubricHtml()}<p>${t('Nilai', 'Score')} = Σ (${t('bobot', 'weight')} × ${t('skor', 'points')}) ÷ (Σ ${t('bobot', 'weight')} × ${top}) × 100</p>`)
  const head = [t('Nama', 'Name'), ...s.crits.map((c) => c.name), t('Nilai', 'Score'), t('Predikat', 'Grade')]
  const rows = s.students.map((st) => { const sc = score(st); return [st.name, ...s.crits.map((c) => (st.picks[c.id] !== undefined ? pts[st.picks[c.id]] : '')), sc === null ? '' : Math.round(sc), sc === null ? '' : predicate(sc)] })
  const printScores = () => printHtml(s.title, `${style}<h1>${e(s.title)} · ${t('Lembar nilai', 'Score sheet')}</h1><table><thead><tr>${head.map((h) => `<th>${e(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${e(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table><h2>${t('Rubrik', 'Rubric')}</h2>${rubricHtml()}`)
  const excel = () => saveXlsx(`rubrik-${s.title || 'nilai'}.xlsx`, [{ name: t('Nilai', 'Scores'), rows: [head, ...rows] }, { name: t('Rubrik', 'Rubric'), rows: [[t('Kriteria', 'Criterion'), t('Bobot', 'Weight'), ...s.levels.map((l) => `${l.name} (${l.pts})`)], ...s.crits.map((c) => [c.name, num(c.weight), ...c.desc])] }])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-60"><Field label={t('Judul rubrik', 'Rubric title')} numeric={false} value={s.title} onChange={(v) => setS({ ...s, title: v })} /></div>
        <label className="space-y-1 text-sm"><span>{t('Pakai contoh', 'Use a template')}</span>
          <select className={`${inputCls} w-48`} value="" onChange={(ev) => ev.target.value && setS({ ...s, title: `${t('Rubrik', 'Rubric')} ${t(...TEMPLATES[ev.target.value].name)}`, levels: LEVELS(), crits: fromTemplate(ev.target.value), students: s.students.map((st) => ({ ...st, picks: {} })) })}>
            <option value="">…</option>{Object.entries(TEMPLATES).map(([k, v]) => <option key={k} value={k}>{t(...v.name)}</option>)}
          </select></label>
      </div>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[720px] text-sm">
          <thead><tr className="bg-muted/50">
            <th className="w-48 p-2 text-left font-medium">{t('Kriteria · bobot', 'Criterion · weight')}</th>
            {s.levels.map((l, i) => (
              <th key={i} className="p-2 align-top font-normal">
                <div className="flex gap-1"><input className={`${inputCls} h-8 min-w-0 flex-1 font-medium`} value={l.name} onChange={(ev) => setS({ ...s, levels: s.levels.map((x, j) => (j === i ? { ...x, name: ev.target.value } : x)) })} aria-label={t('Nama level', 'Level name')} />
                  <input className={`${inputCls} h-8 w-12 max-w-12 text-center`} inputMode="numeric" value={l.pts} onChange={(ev) => setS({ ...s, levels: s.levels.map((x, j) => (j === i ? { ...x, pts: ev.target.value } : x)) })} aria-label={t('Skor', 'Points')} />
                  {s.levels.length > 2 && <button type="button" onClick={() => delLevel(i)} aria-label={t('Hapus level', 'Delete level')} className="text-muted-foreground"><X className="size-3.5" /></button>}</div>
              </th>
            ))}
            <th className="w-10 p-2"><button type="button" onClick={addLevel} aria-label={t('Tambah level', 'Add level')} className="rounded border p-1"><Plus className="size-3.5" /></button></th>
          </tr></thead>
          <tbody>
            {s.crits.map((c) => (
              <tr key={c.id} className="border-t align-top">
                <td className="space-y-1 p-2"><textarea rows={2} className={`${inputCls} h-auto py-1 font-medium`} value={c.name} onChange={(ev) => setCrit(c.id, { name: ev.target.value })} aria-label={t('Kriteria', 'Criterion')} />
                  <div className="flex items-center gap-1 text-xs"><span>{t('bobot', 'weight')}</span><input className={`${inputCls} h-7 w-14 max-w-14`} inputMode="decimal" value={c.weight} onChange={(ev) => setCrit(c.id, { weight: ev.target.value })} aria-label={t('Bobot', 'Weight')} />
                    <button type="button" onClick={() => setS({ ...s, crits: s.crits.filter((x) => x.id !== c.id) })} aria-label={t('Hapus kriteria', 'Delete criterion')} className="ml-auto text-red-500"><Trash2 className="size-3.5" /></button></div></td>
                {c.desc.map((d, i) => <td key={i} className="p-2"><textarea rows={3} className={`${inputCls} h-auto py-1 text-xs`} value={d} onChange={(ev) => setCrit(c.id, { desc: c.desc.map((x, j) => (j === i ? ev.target.value : x)) })} aria-label={`${c.name} · ${s.levels[i]?.name}`} /></td>)}
                <td />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={() => setS({ ...s, crits: [...s.crits, { id: rowId(), name: '', weight: '1', desc: s.levels.map(() => '') }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah kriteria', 'Add criterion')}</button>

      <p className="text-sm font-medium">{t('Nilai siswa', 'Score students')}</p>
      <div className="space-y-3">
        {s.students.map((st) => { const sc = score(st); return (
          <div key={st.id} className="space-y-2 rounded-xl border p-3">
            <div className="flex items-center gap-2"><span className="font-medium">{st.name}</span><span className="flex-1" />
              {sc !== null && <span className="rounded-lg bg-brand-fill px-2 py-0.5 text-sm font-bold text-brand-ink">{fmt(sc, 0)} · {predicate(sc)}</span>}
              <button type="button" onClick={() => setS({ ...s, students: s.students.filter((x) => x.id !== st.id) })} aria-label={t('Hapus siswa', 'Remove student')} className="text-muted-foreground"><X className="size-4" /></button></div>
            {s.crits.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center gap-1 text-xs">
                <span className="w-40 truncate text-muted-foreground">{c.name}</span>
                {s.levels.map((l, i) => <button key={i} type="button" title={c.desc[i]} onClick={() => pick(st.id, c.id, i)} className={`rounded-md border px-2 py-1 ${st.picks[c.id] === i ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{l.pts} {l.name}</button>)}
              </div>
            ))}
          </div>) })}
        <div className="flex gap-2"><input className={`${inputCls} min-w-0 flex-1`} value={newName} placeholder={t('Nama siswa (bisa beberapa, pisah koma)', 'Student names (several, comma-separated)')} onChange={(ev) => setNewName(ev.target.value)} onKeyDown={(ev) => ev.key === 'Enter' && addStudent()} />
          <button type="button" onClick={addStudent} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah', 'Add')}</button></div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={printRubric} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak rubrik', 'Print rubric')}</button>
        <button type="button" onClick={printScores} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak lembar nilai', 'Print score sheet')}</button>
        <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Note>{t(`Nilai = Σ (bobot × skor) ÷ (Σ bobot × ${top}) × 100. Predikat A ≥ 90, B ≥ 80, C ≥ 70, selain itu D. Arahkan kursor ke tombol level untuk melihat deskriptornya.`, `Score = Σ (weight × points) ÷ (Σ weight × ${top}) × 100. Grade A ≥ 90, B ≥ 80, C ≥ 70, otherwise D. Hover a level button to see its descriptor.`)}</Note>
    </div>
  )
}
