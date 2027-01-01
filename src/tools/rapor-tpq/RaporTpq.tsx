import { Download, Plus, Printer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Field, Note, fmt, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// TPQ report card: the TPQ's details, assessment aspects (reading,
// tajwid, makharij, memorised surahs and prayers, salat practice, Arabic
// writing, adab), each santri's scores, level, attendance, memorisation
// and the ustadz's note → predicates (mumtaz … maqbul), class ranking and
// one A4 report per santri with three signature boxes, plus Excel.

interface Santri { id: string; name: string; level: string; scores: Record<string, string>; hadir: string; izin: string; sakit: string; alpa: string; hafalan: string; note: string }
interface S { tpq: string; addr: string; term: string; kelas: string; head: string; wali: string; place: string; aspects: string[]; santri: Santri[] }

const ASPECTS = ['Bacaan Iqro’ / Al-Qur’an', 'Tajwid', 'Makharijul huruf', 'Hafalan surat pendek', 'Hafalan doa harian', 'Praktik wudhu & sholat', 'Menulis huruf Arab', 'Adab & akhlak']
const PRED: [number, string, string][] = [[90, 'Mumtaz (istimewa)', 'Mumtaz (excellent)'], [80, 'Jayyid jiddan (sangat baik)', 'Jayyid jiddan (very good)'], [70, 'Jayyid (baik)', 'Jayyid (good)'], [0, 'Maqbul (cukup)', 'Maqbul (fair)']]
const blank = (p: Partial<Santri> = {}): Santri => ({ id: rowId(), name: '', level: '', scores: {}, hadir: '0', izin: '0', sakit: '0', alpa: '0', hafalan: '', note: '', ...p })
const demo = (name: string, level: string, sc: number[], hafalan: string, note: string, att: number[]) => blank({ name, level, scores: Object.fromEntries(ASPECTS.map((a, i) => [a, String(sc[i])])), hadir: String(att[0]), izin: String(att[1]), sakit: String(att[2]), alpa: String(att[3]), hafalan, note })

export default function RaporTpq() {
  const t = useT()
  const [s, setS] = useSaved<S>('rapor-tpq', () => ({
    tpq: 'TPQ Al-Hikmah', addr: 'Masjid Al-Hikmah, Jl. Kenanga 5, Sleman', term: 'Semester Ganjil 2026/2027', kelas: 'Kelas Iqro’ 4–6', head: 'Ust. Ahmad Syarif', wali: 'Ustdzh. Siti Aminah', place: 'Sleman', aspects: ASPECTS,
    santri: [
      demo('Aisyah Putri', 'Iqro’ 6', [92, 88, 90, 95, 90, 88, 85, 95], 'An-Nas s.d. Al-Bayyinah', 'Bacaan lancar dan rapi, siap naik ke Al-Qur’an.', [44, 1, 1, 0]),
      demo('Muhammad Rizki', 'Iqro’ 5', [80, 74, 78, 85, 82, 80, 70, 88], 'An-Nas s.d. Al-Humazah', 'Perlu latihan panjang-pendek bacaan (mad).', [40, 2, 2, 2]),
      demo('Zahra Nabila', 'Iqro’ 4', [72, 68, 70, 78, 75, 80, 74, 90], 'An-Nas s.d. Al-Kafirun', 'Rajin dan sopan, tingkatkan kelancaran membaca di rumah.', [42, 0, 3, 1]),
    ],
  }))
  const [cur, setCur] = useState(0)
  const avg = (x: Santri) => { const v = s.aspects.map((a) => Number(x.scores[a])).filter((n) => Number.isFinite(n) && n > 0); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN }
  const pred = (v: number) => { const p = PRED.find(([m]) => v + 1e-9 >= m) ?? PRED[PRED.length - 1]; return t(p[1], p[2]) }
  const ranked = [...s.santri].map((x) => ({ x, a: avg(x) })).sort((a, b) => (b.a || 0) - (a.a || 0))
  const rankOf = (x: Santri) => ranked.findIndex((r) => r.x.id === x.id) + 1
  const st = s.santri[Math.min(cur, s.santri.length - 1)]
  const upd = (p: Partial<Santri>) => setS({ ...s, santri: s.santri.map((x) => (x.id === st.id ? { ...x, ...p } : x)) })
  const date = new Date().toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })
  const rapor = (x: Santri) => `<div class="rp" style="font-size:12px"><div style="text-align:center;border-bottom:3px double #000;padding-bottom:6px;margin-bottom:10px"><div style="font-size:18px;font-weight:700">${escapeHtml(s.tpq)}</div><div>${escapeHtml(s.addr)}</div></div><h2 style="text-align:center;margin:6px 0 10px">${escapeHtml(t('LAPORAN HASIL BELAJAR SANTRI', 'STUDENT REPORT CARD'))}</h2><table style="border:none;margin-bottom:8px"><tr><td style="border:none;width:120px">${escapeHtml(t('Nama santri', 'Name'))}</td><td style="border:none">: <b>${escapeHtml(x.name)}</b></td><td style="border:none;width:110px">${escapeHtml(t('Periode', 'Term'))}</td><td style="border:none">: ${escapeHtml(s.term)}</td></tr><tr><td style="border:none">${escapeHtml(t('Jilid / tingkat', 'Level'))}</td><td style="border:none">: ${escapeHtml(x.level)}</td><td style="border:none">${escapeHtml(t('Kelas', 'Class'))}</td><td style="border:none">: ${escapeHtml(s.kelas)}</td></tr></table><table><thead><tr><th style="width:30px">No</th><th>${escapeHtml(t('Aspek penilaian', 'Aspect'))}</th><th class="n" style="width:60px">${escapeHtml(t('Nilai', 'Score'))}</th><th style="width:200px;white-space:nowrap">${escapeHtml(t('Predikat', 'Predicate'))}</th></tr></thead><tbody>${s.aspects.map((a, i) => { const v = Number(x.scores[a]); return `<tr><td>${i + 1}</td><td>${escapeHtml(a)}</td><td class="n">${Number.isFinite(v) && v > 0 ? v : ''}</td><td>${Number.isFinite(v) && v > 0 ? escapeHtml(pred(v)) : ''}</td></tr>` }).join('')}</tbody><tfoot><tr><td></td><td>${escapeHtml(t('Rata-rata', 'Average'))} · ${escapeHtml(t(`peringkat ${rankOf(x)} dari ${s.santri.length}`, `rank ${rankOf(x)} of ${s.santri.length}`))}</td><td class="n">${fmt(avg(x), 1)}</td><td>${Number.isFinite(avg(x)) ? escapeHtml(pred(avg(x))) : ''}</td></tr></tfoot></table><table style="width:60%"><thead><tr><th colspan="4">${escapeHtml(t('Kehadiran', 'Attendance'))}</th></tr></thead><tbody><tr><td>${escapeHtml(t('Hadir', 'Present'))}: ${escapeHtml(x.hadir)}</td><td>${escapeHtml(t('Izin', 'Excused'))}: ${escapeHtml(x.izin)}</td><td>${escapeHtml(t('Sakit', 'Sick'))}: ${escapeHtml(x.sakit)}</td><td>${escapeHtml(t('Alpa', 'Absent'))}: ${escapeHtml(x.alpa)}</td></tr></tbody></table><p style="color:#000"><b>${escapeHtml(t('Hafalan', 'Memorised'))}:</b> ${escapeHtml(x.hafalan)}</p><div style="border:1px solid #999;padding:8px;min-height:50px;margin-bottom:16px"><b>${escapeHtml(t('Catatan ustadz/ustadzah', 'Teacher’s note'))}:</b><br>${escapeHtml(x.note)}</div><table style="border:none;text-align:center"><tr><td style="border:none;width:33%">${escapeHtml(t('Orang tua/wali', 'Parent'))}<br><br><br><br>(..........................)</td><td style="border:none;width:33%">${escapeHtml(t('Kepala TPQ', 'Head of TPQ'))}<br><br><br><br><b>${escapeHtml(s.head)}</b></td><td style="border:none">${escapeHtml(s.place)}, ${escapeHtml(date)}<br>${escapeHtml(t('Wali kelas', 'Class teacher'))}<br><br><br><b>${escapeHtml(s.wali)}</b></td></tr></table></div>`
  const print = (list: Santri[]) => printHtml(`${t('Rapor', 'Report')} ${s.tpq}`, '<style>.rp+.rp{break-before:page}</style>' + list.map(rapor).join(''))
  const excel = () => saveXlsx(`rapor-tpq.xlsx`, [{ name: t('Rekap', 'Recap'), rows: [[t('Peringkat', 'Rank'), t('Nama', 'Name'), t('Jilid', 'Level'), ...s.aspects, t('Rata-rata', 'Average'), t('Predikat', 'Predicate'), t('Hadir', 'Present'), t('Izin', 'Excused'), t('Sakit', 'Sick'), t('Alpa', 'Absent')], ...ranked.map(({ x, a }, i) => [i + 1, x.name, x.level, ...s.aspects.map((k) => Number(x.scores[k]) || ''), Number.isFinite(a) ? Math.round(a * 10) / 10 : '', Number.isFinite(a) ? pred(a) : '', Number(x.hadir) || 0, Number(x.izin) || 0, Number(x.sakit) || 0, Number(x.alpa) || 0])] }])

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Nama TPQ', 'TPQ name')} numeric={false} value={s.tpq} onChange={(v) => setS({ ...s, tpq: v })} />
        <Field label={t('Alamat', 'Address')} numeric={false} value={s.addr} onChange={(v) => setS({ ...s, addr: v })} />
        <Field label={t('Periode', 'Term')} numeric={false} value={s.term} onChange={(v) => setS({ ...s, term: v })} />
        <Field label={t('Kelas', 'Class')} numeric={false} value={s.kelas} onChange={(v) => setS({ ...s, kelas: v })} />
        <Field label={t('Kepala TPQ', 'Head of TPQ')} numeric={false} value={s.head} onChange={(v) => setS({ ...s, head: v })} />
        <Field label={t('Wali kelas', 'Class teacher')} numeric={false} value={s.wali} onChange={(v) => setS({ ...s, wali: v })} />
      </div>
      <details className="rounded-xl border p-3 text-sm"><summary className="cursor-pointer font-medium">{t(`Aspek penilaian (${s.aspects.length})`, `Assessment aspects (${s.aspects.length})`)}</summary>
        <textarea rows={8} className={`${inputCls} mt-2 h-auto py-2`} value={s.aspects.join('\n')} onChange={(e) => setS({ ...s, aspects: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean) })} aria-label={t('Aspek, satu per baris', 'Aspects, one per line')} />
      </details>
      <div className="overflow-x-auto"><table className="w-full text-sm">
        <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="p-1">#</th><th className="p-1">{t('Santri', 'Student')}</th><th className="p-1">{t('Jilid', 'Level')}</th><th className="p-1 text-right">{t('Rata-rata', 'Average')}</th><th className="p-1">{t('Predikat', 'Predicate')}</th><th /></tr></thead>
        <tbody>{ranked.map(({ x, a }, i) => <tr key={x.id} className={`cursor-pointer border-b ${x.id === st?.id ? 'bg-brand-2/10' : ''}`} onClick={() => setCur(s.santri.findIndex((y) => y.id === x.id))}><td className="p-1">{i + 1}</td><td className="p-1 font-medium">{x.name || t('(tanpa nama)', '(no name)')}</td><td className="p-1">{x.level}</td><td className="p-1 text-right font-mono">{fmt(a, 1)}</td><td className="p-1">{Number.isFinite(a) ? pred(a) : ''}</td><td className="p-1"><button type="button" onClick={(e) => { e.stopPropagation(); print([x]) }} aria-label={t('Cetak rapor', 'Print report')} className="rounded border p-1"><Printer className="size-3.5" /></button></td></tr>)}</tbody>
      </table></div>
      <button type="button" onClick={() => { setS({ ...s, santri: [...s.santri, blank()] }); setCur(s.santri.length) }} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Santri', 'Student')}</button>
      {st && <div className="space-y-3 rounded-xl border p-3">
        <div className="grid gap-2 sm:grid-cols-2"><Field label={t('Nama santri', 'Student')} numeric={false} value={st.name} onChange={(v) => upd({ name: v })} /><Field label={t('Jilid / tingkat', 'Level')} numeric={false} value={st.level} onChange={(v) => upd({ level: v })} /></div>
        <div className="grid gap-2 sm:grid-cols-2">{s.aspects.map((a) => (
          <label key={a} className="flex items-center justify-between gap-2 text-sm"><span>{a}</span><span className="flex items-center gap-2"><span className="w-36 text-right text-xs text-muted-foreground">{Number(st.scores[a]) > 0 ? pred(Number(st.scores[a])) : ''}</span><input className={`${inputCls} w-16 max-w-16 text-center`} inputMode="numeric" value={st.scores[a] ?? ''} onChange={(e) => upd({ scores: { ...st.scores, [a]: e.target.value } })} /></span></label>))}</div>
        <div className="grid grid-cols-4 gap-2">{([['hadir', 'Hadir', 'Present'], ['izin', 'Izin', 'Excused'], ['sakit', 'Sakit', 'Sick'], ['alpa', 'Alpa', 'Absent']] as const).map(([k, i, e]) => <Field key={k} label={t(i, e)} value={st[k]} onChange={(v) => upd({ [k]: v })} />)}</div>
        <Field label={t('Hafalan yang sudah dikuasai', 'Memorised so far')} numeric={false} value={st.hafalan} onChange={(v) => upd({ hafalan: v })} />
        <label className="block space-y-1 text-sm"><span>{t('Catatan ustadz/ustadzah', 'Teacher’s note')}</span><textarea rows={2} className={`${inputCls} h-auto py-2`} value={st.note} onChange={(e) => upd({ note: e.target.value })} /></label>
        <button type="button" onClick={() => { if (window.confirm(t('Hapus santri ini?', 'Delete this student?'))) { setS({ ...s, santri: s.santri.filter((y) => y.id !== st.id) }); setCur(0) } }} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm text-red-500"><Trash2 className="size-4" />{t('Hapus santri', 'Delete student')}</button>
      </div>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => print(s.santri)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t(`Cetak semua rapor (${s.santri.length})`, `Print all reports (${s.santri.length})`)}</button>
        <button type="button" onClick={() => void excel()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />{t('Rekap Excel', 'Excel recap')}</button>
      </div>
      <Note>{t('Predikat: ≥ 90 mumtaz, ≥ 80 jayyid jiddan, ≥ 70 jayyid, di bawahnya maqbul. Aspek bisa diubah sesuai kurikulum TPQ (satu per baris). Satu rapor per halaman A4; pilih "Simpan sebagai PDF" di jendela cetak untuk PDF.', 'Predicates: ≥ 90 mumtaz, ≥ 80 jayyid jiddan, ≥ 70 jayyid, below that maqbul. Edit the aspects to your TPQ’s curriculum (one per line). One report per A4 page; choose "Save as PDF" in the print dialog.')}</Note>
    </div>
  )
}
