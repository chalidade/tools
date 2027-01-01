import { ArrowDown, ArrowUp, FileSpreadsheet, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Test blueprint (kisi-kisi): rows of learning goal / competency, topic,
// question indicator, cognitive level (C1–C6 or L1–L3), question form and
// how many questions; question numbers run on by row (or per form when PG
// comes first), with the level spread (LOTS/MOTS/HOTS) checked against the
// total, printed in landscape or saved to Excel.

type Scale = 'bloom' | 'level'
interface Row { id: string; tp: string; materi: string; indikator: string; level: string; bentuk: string; n: string }
interface S { sekolah: string; mapel: string; kelas: string; semester: string; tahun: string; kurikulum: string; scale: Scale; byForm: boolean; rows: Row[] }

const BLOOM = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6']
const LEVEL = ['L1', 'L2', 'L3']
const FORMS = ['PG', 'PG kompleks', 'Menjodohkan', 'Benar-salah', 'Isian', 'Uraian']
const group = (scale: Scale, l: string) => (scale === 'bloom' ? (['C1', 'C2'].includes(l) ? 0 : l === 'C3' ? 1 : 2) : LEVEL.indexOf(l))
const GROUP_NAME: [string, string][] = [['LOTS (C1–C2 / L1)', 'LOTS (C1–C2 / L1)'], ['MOTS (C3 / L2)', 'MOTS (C3 / L2)'], ['HOTS (C4–C6 / L3)', 'HOTS (C4–C6 / L3)']]

function numbering(rows: Row[], byForm: boolean): string[] {
  const order = byForm ? [...rows].sort((a, b) => FORMS.indexOf(a.bentuk) - FORMS.indexOf(b.bentuk) || rows.indexOf(a) - rows.indexOf(b)) : rows
  const map = new Map<string, string>()
  let at = 1
  for (const r of order) {
    const n = Math.max(0, Math.floor(num(r.n)))
    const list = Array.from({ length: n }, (_, i) => at + i)
    at += n
    map.set(r.id, n === 0 ? '–' : n <= 3 ? list.join(', ') : `${list[0]}–${list[n - 1]}`)
  }
  return rows.map((r) => map.get(r.id) ?? '–')
}

export default function KisiKisi() {
  const t = useT()
  const [s, setS] = useSaved<S>('kisi-kisi-soal', () => ({
    sekolah: 'SMP Negeri 1', mapel: 'IPA', kelas: 'VIII', semester: 'Ganjil', tahun: '2026/2027', kurikulum: 'Kurikulum Merdeka', scale: 'bloom', byForm: true,
    rows: [
      ['Menjelaskan sistem gerak manusia', 'Rangka dan otot', 'Disajikan gambar rangka, siswa dapat menyebutkan nama tulang yang ditunjuk', 'C1', 'PG', '4'],
      ['Menjelaskan sistem gerak manusia', 'Persendian', 'Siswa dapat membedakan jenis sendi berdasarkan contoh geraknya', 'C2', 'PG', '4'],
      ['Menerapkan konsep gaya dan gerak', 'Hukum Newton', 'Disajikan data massa dan gaya, siswa dapat menghitung percepatan benda', 'C3', 'PG', '5'],
      ['Menerapkan konsep gaya dan gerak', 'Pesawat sederhana', 'Siswa dapat menentukan keuntungan mekanis tuas dari gambar', 'C3', 'PG', '4'],
      ['Menganalisis gangguan sistem gerak', 'Kelainan tulang', 'Disajikan kasus kebiasaan duduk, siswa dapat menganalisis kelainan yang mungkin terjadi', 'C4', 'PG kompleks', '3'],
      ['Menerapkan konsep gaya dan gerak', 'Gaya gesek', 'Siswa dapat merancang cara mengurangi gaya gesek pada benda sehari-hari dan memberi alasannya', 'C6', 'Uraian', '2'],
    ].map(([tp, materi, indikator, level, bentuk, n]) => ({ id: rowId(), tp, materi, indikator, level, bentuk, n })),
  }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const setRow = (id: string, k: keyof Row, v: string) => setS({ ...s, rows: s.rows.map((r) => (r.id === id ? { ...r, [k]: v } : r)) })
  const move = (i: number, d: number) => { const r = [...s.rows]; const j = i + d; if (j < 0 || j >= r.length) return; [r[i], r[j]] = [r[j], r[i]]; setS({ ...s, rows: r }) }
  const levels = s.scale === 'bloom' ? BLOOM : LEVEL
  const nums = numbering(s.rows, s.byForm)
  const total = s.rows.reduce((a, r) => a + Math.floor(num(r.n)), 0)
  const groups = [0, 1, 2].map((g) => s.rows.filter((r) => group(s.scale, r.level) === g).reduce((a, r) => a + Math.floor(num(r.n)), 0))
  const perForm = FORMS.map((f) => [f, s.rows.filter((r) => r.bentuk === f).reduce((a, r) => a + Math.floor(num(r.n)), 0)] as const).filter(([, n]) => n > 0)
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0)
  const head = ['No', t('Capaian / tujuan pembelajaran', 'Learning goal'), t('Materi', 'Topic'), t('Indikator soal', 'Question indicator'), t('Level kognitif', 'Cognitive level'), t('Bentuk soal', 'Form'), t('Jumlah', 'Count'), t('Nomor soal', 'Question no.')]
  const body = s.rows.map((r, i) => [i + 1, r.tp, r.materi, r.indikator, r.level, r.bentuk, Math.floor(num(r.n)), nums[i]])
  const print = () => {
    const e = escapeHtml
    printHtml(t('Kisi-kisi soal', 'Test blueprint'), `<style>@page{size:A4 landscape}td,th{border:1px solid #999;vertical-align:top}th{text-align:center}</style><h1 style="text-align:center">${t('KISI-KISI PENULISAN SOAL', 'TEST BLUEPRINT')}</h1><table style="width:auto;margin-bottom:10px">${[[t('Satuan pendidikan', 'School'), s.sekolah], [t('Mata pelajaran', 'Subject'), s.mapel], [t('Kelas / semester', 'Grade / term'), `${s.kelas} / ${s.semester}`], [t('Tahun pelajaran', 'School year'), s.tahun], [t('Kurikulum', 'Curriculum'), s.kurikulum], [t('Jumlah soal', 'Questions'), `${total} (${perForm.map(([f, n]) => `${f} ${n}`).join(', ')})`]].map(([a, b]) => `<tr><td style="border:0;padding:1px 8px 1px 0">${e(a)}</td><td style="border:0;padding:1px">: ${e(b)}</td></tr>`).join('')}</table><table><thead><tr>${head.map((h) => `<th>${e(h)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c, i) => `<td${[0, 4, 5, 6, 7].includes(i) ? ' style="text-align:center"' : ''}>${e(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table><p>${GROUP_NAME.map((g, i) => `${t(...g)}: ${groups[i]} ${t('soal', 'questions')} (${pct(groups[i])}%)`).join(' · ')}</p>`)
  }
  const excel = () => saveXlsx(`kisi-kisi-${s.mapel || 'soal'}.xlsx`, [{ name: t('Kisi-kisi', 'Blueprint'), rows: [head, ...body] }])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Sekolah', 'School')} numeric={false} value={s.sekolah} onChange={set('sekolah')} />
        <Field label={t('Mata pelajaran', 'Subject')} numeric={false} value={s.mapel} onChange={set('mapel')} />
        <Field label={t('Kelas', 'Grade')} numeric={false} value={s.kelas} onChange={set('kelas')} />
        <Field label={t('Semester', 'Term')} numeric={false} value={s.semester} onChange={set('semester')} />
        <Field label={t('Tahun pelajaran', 'School year')} numeric={false} value={s.tahun} onChange={set('tahun')} />
        <Field label={t('Kurikulum', 'Curriculum')} numeric={false} value={s.kurikulum} onChange={set('kurikulum')} />
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Level kognitif', 'Cognitive levels')} value={s.scale} options={[{ value: 'bloom', label: 'C1–C6 (Bloom)' }, { value: 'level', label: 'L1–L3' }]} onChange={(v) => setS({ ...s, scale: v as Scale, rows: s.rows.map((r) => ({ ...r, level: v === 'level' ? LEVEL[group('bloom', r.level)] ?? 'L1' : ['C1', 'C3', 'C4'][Math.max(0, LEVEL.indexOf(r.level))] })) })} />
        <label className="flex h-10 items-center gap-2 text-sm"><input type="checkbox" checked={s.byForm} onChange={(e) => setS({ ...s, byForm: e.target.checked })} />{t('Nomori per bentuk soal (PG dulu, uraian terakhir)', 'Number by form (multiple choice first, essays last)')}</label>
      </div>
      <div className="space-y-3">
        {s.rows.map((r, i) => (
          <div key={r.id} className="space-y-2 rounded-xl border p-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-mono text-xs text-muted-foreground">#{i + 1}</span>
              <span className="rounded bg-muted px-1.5 font-mono text-xs">{t('no.', 'no.')} {nums[i]}</span>
              <span className="flex-1" />
              <button type="button" onClick={() => move(i, -1)} aria-label={t('Naik', 'Up')} className="rounded border p-1"><ArrowUp className="size-3.5" /></button>
              <button type="button" onClick={() => move(i, 1)} aria-label={t('Turun', 'Down')} className="rounded border p-1"><ArrowDown className="size-3.5" /></button>
              <button type="button" onClick={() => setS({ ...s, rows: s.rows.filter((x) => x.id !== r.id) })} aria-label={t('Hapus baris', 'Delete row')} className="rounded border p-1 text-red-500"><Trash2 className="size-3.5" /></button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input className={inputCls} value={r.tp} placeholder={t('Capaian / tujuan pembelajaran (atau KD)', 'Learning goal (or competency)')} onChange={(e) => setRow(r.id, 'tp', e.target.value)} />
              <input className={inputCls} value={r.materi} placeholder={t('Materi', 'Topic')} onChange={(e) => setRow(r.id, 'materi', e.target.value)} />
            </div>
            <textarea rows={2} className={`${inputCls} h-auto py-2`} value={r.indikator} placeholder={t('Indikator soal: Disajikan …, siswa dapat …', 'Question indicator: Given …, students can …')} onChange={(e) => setRow(r.id, 'indikator', e.target.value)} />
            <div className="flex flex-wrap gap-2">
              <select className={`${inputCls} w-24 max-w-24`} value={r.level} onChange={(e) => setRow(r.id, 'level', e.target.value)} aria-label={t('Level kognitif', 'Cognitive level')}>{levels.map((l) => <option key={l}>{l}</option>)}</select>
              <select className={`${inputCls} w-40 max-w-40`} value={r.bentuk} onChange={(e) => setRow(r.id, 'bentuk', e.target.value)} aria-label={t('Bentuk soal', 'Form')}>{FORMS.map((f) => <option key={f}>{f}</option>)}</select>
              <input className={`${inputCls} w-24 max-w-24`} inputMode="numeric" value={r.n} onChange={(e) => setRow(r.id, 'n', e.target.value)} aria-label={t('Jumlah soal', 'Number of questions')} />
              <span className="self-center text-xs text-muted-foreground">{t('soal', 'questions')}</span>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => { const p = s.rows[s.rows.length - 1]; setS({ ...s, rows: [...s.rows, { id: rowId(), tp: p?.tp ?? '', materi: '', indikator: '', level: levels[0], bentuk: p?.bentuk ?? 'PG', n: '1' }] }) }} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah indikator', 'Add indicator')}</button>
      </div>
      <Stats cols={4}>
        <Stat label={t('Jumlah soal', 'Questions')} value={total} sub={perForm.map(([f, n]) => `${f} ${n}`).join(' · ')} />
        {GROUP_NAME.map((g, i) => <Stat key={i} label={t(...g)} value={`${pct(groups[i])}%`} sub={`${groups[i]} ${t('soal', 'questions')}`} tone={i === 2 && pct(groups[2]) < 20 && total ? 'bad' : undefined} />)}
      </Stats>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak kisi-kisi', 'Print blueprint')}</button>
        <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Note>{t('Sebaran yang sering dipakai sekolah: kira-kira 30% LOTS, 40% MOTS dan 30% HOTS, atau sesuai kebijakan sekolah. Tulis indikator dengan pola "Disajikan … siswa dapat …" supaya mudah dijadikan soal.', 'A spread many schools use is roughly 30% LOTS, 40% MOTS and 30% HOTS, or whatever the school sets. Writing indicators as "Given … students can …" makes them easy to turn into questions.')}</Note>
    </div>
  )
}
