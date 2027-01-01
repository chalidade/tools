import { useState } from 'react'
import { FileSpreadsheet, Printer } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, htmlTable, printHtml, saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Remedial and enrichment: names with scores (pasted "name, score" lines
// or two columns from Excel) against the pass mark → who needs remedial,
// sorted by gap, and who gets enrichment; a schedule and topic for each
// group; the remedial retest score with the school's rule for the final
// score (capped at the pass mark, the higher one, or the average); print.

type Rule = 'cap' | 'max' | 'avg'
interface S { mapel: string; kelas: string; ujian: string; kkm: string; text: string; rule: Rule; remDate: string; remTime: string; remTopic: string; remForm: string; enrDate: string; enrTopic: string; retest: Record<string, string> }

const SAMPLE = `Adinda Putri, 88
Bagas Pratama, 64
Citra Lestari, 95
Dimas Saputra, 58
Eka Wulandari, 76
Farhan Hidayat, 71
Gita Ramadhani, 82
Hendra Kusuma, 69`

function parseScores(text: string): { name: string; score: number }[] {
  return text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.match(/^(.*?)[\t,;:|]+\s*(-?\d+(?:[.,]\d+)?)\s*$/) ?? l.match(/^(.*?)\s+(\d+(?:[.,]\d+)?)\s*$/)
    return m ? { name: m[1].trim(), score: dec(m[2]) } : null
  }).filter((x): x is { name: string; score: number } => !!x && !!x.name)
}

export default function Remedial() {
  const t = useT()
  const [s, setS] = useSaved<S>('remedial-dan-pengayaan', () => ({ mapel: 'Matematika', kelas: '8B', ujian: 'Sumatif bab 3: Persamaan linear', kkm: '75', text: SAMPLE, rule: 'cap', remDate: '', remTime: '13.00', remTopic: 'Ulang konsep menyelesaikan persamaan linear satu variabel, latihan terbimbing', remForm: 'Tes ulang 10 soal setara', enrDate: '', enrTopic: 'Soal cerita persamaan linear dalam kehidupan sehari-hari (HOTS)', retest: {} }))
  const [view, setView] = useState<'rem' | 'enr'>('rem')
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const kkm = dec(s.kkm)
  const list = parseScores(s.text)
  const rem = list.filter((x) => x.score < kkm).sort((a, b) => a.score - b.score)
  const enr = list.filter((x) => x.score >= kkm).sort((a, b) => b.score - a.score)
  const final = (orig: number, r: string) => {
    if (r.trim() === '') return null
    const x = dec(r)
    return s.rule === 'cap' ? Math.max(orig, Math.min(x, kkm)) : s.rule === 'max' ? Math.max(orig, x) : Math.max(orig, (orig + x) / 2)
  }
  const passedAfter = rem.filter((x) => { const f = final(x.score, s.retest[x.name] ?? ''); return f !== null && f >= kkm }).length
  const avg = list.length ? list.reduce((a, x) => a + x.score, 0) / list.length : 0
  const dateText = (d: string) => (d ? new Date(d + 'T00:00').toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '……………')
  const remRows = rem.map((x, i) => { const f = final(x.score, s.retest[x.name] ?? ''); return [i + 1, x.name, x.score, kkm - x.score, s.retest[x.name] ? dec(s.retest[x.name]) : '', f === null ? '' : Math.round(f * 10) / 10, f === null ? '' : f >= kkm ? t('Tuntas', 'Passed') : t('Belum', 'Not yet')] })
  const remHead = ['No', t('Nama', 'Name'), t('Nilai', 'Score'), t('Kurang', 'Gap'), t('Nilai remedial', 'Retest'), t('Nilai akhir', 'Final'), t('Ket.', 'Status')]
  const enrHead = ['No', t('Nama', 'Name'), t('Nilai', 'Score')]
  const enrRows = enr.map((x, i) => [i + 1, x.name, x.score])
  const RULE: Record<Rule, [string, string]> = { cap: ['nilai akhir paling tinggi = KKM', 'final score capped at the pass mark'], max: ['ambil nilai tertinggi', 'take the higher score'], avg: ['rata-rata nilai awal dan remedial', 'average of first and retest'] }
  const print = () => {
    const e = escapeHtml
    printHtml(t('Remedial dan pengayaan', 'Remedial and enrichment'), `<h1>${t('Program Remedial dan Pengayaan', 'Remedial and Enrichment Programme')}</h1><p>${e(s.mapel)} · ${e(s.kelas)} · ${e(s.ujian)} · KKM ${e(s.kkm)}</p><h2>${t('Remedial', 'Remedial')} (${rem.length} ${t('siswa', 'students')})</h2><p>${t('Jadwal', 'Schedule')}: ${e(dateText(s.remDate))}, ${e(s.remTime)} · ${t('Materi', 'Topic')}: ${e(s.remTopic)} · ${t('Bentuk', 'Form')}: ${e(s.remForm)}</p>${htmlTable(remHead, remRows)}<p>${t('Aturan nilai akhir', 'Final score rule')}: ${t(...RULE[s.rule])}.</p><h2>${t('Pengayaan', 'Enrichment')} (${enr.length} ${t('siswa', 'students')})</h2><p>${t('Jadwal', 'Schedule')}: ${e(dateText(s.enrDate))} · ${t('Kegiatan', 'Activity')}: ${e(s.enrTopic)}</p>${htmlTable(enrHead, enrRows)}`)
  }
  const excel = () => saveXlsx(`remedial-${s.kelas || 'kelas'}.xlsx`, [{ name: 'Remedial', rows: [remHead, ...remRows] }, { name: t('Pengayaan', 'Enrichment'), rows: [enrHead, ...enrRows] }])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Mapel', 'Subject')} numeric={false} value={s.mapel} onChange={set('mapel')} />
        <Field label={t('Kelas', 'Class')} numeric={false} value={s.kelas} onChange={set('kelas')} />
        <Field label={t('Penilaian', 'Assessment')} numeric={false} value={s.ujian} onChange={set('ujian')} />
        <Field label={t('KKM / KKTP', 'Pass mark')} value={s.kkm} onChange={set('kkm')} />
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Nama dan nilai, satu siswa per baris (bisa tempel dua kolom dari Excel)', 'Name and score, one student per line (two columns pasted from Excel work)')}</span>
        <textarea rows={6} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={s.text} onChange={(e) => set('text')(e.target.value)} /></label>
      <Stats cols={4}>
        <Stat label={t('Siswa', 'Students')} value={list.length} sub={t(`rata-rata ${fmt(avg, 1)}`, `average ${fmt(avg, 1)}`)} />
        <Stat label={t('Tuntas', 'Passed')} value={`${list.length ? Math.round((enr.length / list.length) * 100) : 0}%`} tone="good" sub={t(`${enr.length} siswa → pengayaan`, `${enr.length} students → enrichment`)} />
        <Stat label={t('Remedial', 'Remedial')} value={rem.length} tone={rem.length ? 'bad' : 'good'} sub={rem.length ? t(`terendah ${rem[0].score}`, `lowest ${rem[0].score}`) : ''} />
        <Stat label={t('Tuntas setelah remedial', 'Passed after retest')} value={`${passedAfter} / ${rem.length}`} />
      </Stats>
      <Segmented label={t('Kelompok', 'Group')} value={view} options={[{ value: 'rem', label: t(`Remedial (${rem.length})`, `Remedial (${rem.length})`) }, { value: 'enr', label: t(`Pengayaan (${enr.length})`, `Enrichment (${enr.length})`) }]} onChange={(v) => setView(v as 'rem' | 'enr')} />
      {view === 'rem' ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label={t('Tanggal remedial', 'Remedial date')} type="date" numeric={false} value={s.remDate} onChange={set('remDate')} />
            <Field label={t('Jam', 'Time')} numeric={false} value={s.remTime} onChange={set('remTime')} />
            <Field label={t('Materi / kegiatan', 'Topic / activity')} numeric={false} value={s.remTopic} onChange={set('remTopic')} />
            <Field label={t('Bentuk penilaian', 'Assessment form')} numeric={false} value={s.remForm} onChange={set('remForm')} />
          </div>
          <Segmented label={t('Aturan nilai akhir', 'Final score rule')} value={s.rule} options={(Object.keys(RULE) as Rule[]).map((k) => ({ value: k, label: t(...RULE[k]) }))} onChange={(v) => setS({ ...s, rule: v as Rule })} />
          <div className="overflow-x-auto rounded-xl border"><table className="w-full text-sm">
            <thead><tr className="bg-muted/50 text-xs">{remHead.map((h) => <th key={h} className="p-2 text-left font-medium">{h}</th>)}</tr></thead>
            <tbody>{rem.map((x, i) => { const f = final(x.score, s.retest[x.name] ?? ''); return (
              <tr key={x.name + i} className="border-t">
                <td className="p-2 text-muted-foreground">{i + 1}</td><td className="p-2">{x.name}</td><td className="p-2 text-red-500">{x.score}</td><td className="p-2 text-muted-foreground">−{fmt(kkm - x.score, 1)}</td>
                <td className="p-1"><input className={`${inputCls} h-8 w-20 max-w-20`} inputMode="decimal" value={s.retest[x.name] ?? ''} onChange={(e) => setS({ ...s, retest: { ...s.retest, [x.name]: e.target.value } })} aria-label={t(`Nilai remedial ${x.name}`, `Retest score ${x.name}`)} /></td>
                <td className="p-2 font-medium">{f === null ? '' : fmt(f, 1)}</td>
                <td className="p-2">{f === null ? '' : f >= kkm ? <span className="text-brand-2">{t('Tuntas', 'Passed')}</span> : <span className="text-red-500">{t('Belum', 'Not yet')}</span>}</td>
              </tr>) })}</tbody>
          </table></div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('Tanggal pengayaan', 'Enrichment date')} type="date" numeric={false} value={s.enrDate} onChange={set('enrDate')} />
            <Field label={t('Kegiatan pengayaan', 'Enrichment activity')} numeric={false} value={s.enrTopic} onChange={set('enrTopic')} />
          </div>
          <div className="flex flex-wrap gap-2 text-sm">{enr.map((x) => <span key={x.name} className="rounded-lg border px-2 py-1">{x.name} <b>{x.score}</b></span>)}</div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak program', 'Print programme')}</button>
        <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Note>{t('Banyak sekolah membatasi nilai remedial paling tinggi sama dengan KKM; pilih aturan yang dipakai sekolahmu. Nilai akhir tidak pernah lebih rendah dari nilai awal.', 'Many schools cap a retest at the pass mark; pick your school\u2019s rule. The final score is never lower than the first score.')}</Note>
    </div>
  )
}
