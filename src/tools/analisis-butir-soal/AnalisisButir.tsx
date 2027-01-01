import { useState } from 'react'
import { FileSpreadsheet } from 'lucide-react'
import { Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'
import { saveXlsx } from '@/lib/ledger'
import { cn } from '@/lib/utils'
import { analyse, difficulty, discrimination, parseSheet } from './item'

const SAMPLE = `Nama\t1\t2\t3\t4\t5
Kunci\tA\tC\tB\tD\tA
Ani\tA\tC\tB\tD\tA
Budi\tA\tC\tB\tA\tA
Citra\tA\tB\tB\tD\tC
Dewi\tB\tC\tB\tD\tA
Eko\tA\tC\tA\tB\tB
Fajar\tC\tA\tB\tA\tA
Gita\tA\tC\tB\tD\tD
Hadi\tD\tB\tC\tA\tB
Intan\tA\tC\tB\tD\tA
Joko\tB\tD\tA\tC\tC`

export default function AnalisisButir() {
  const t = useT()
  const [text, setText] = useState(t(SAMPLE, SAMPLE.replace('Nama', 'Name').replace('Kunci', 'Key')))
  const parsed = parseSheet(text)
  const ok = parsed.answers.length >= 3 && parsed.items > 0
  const r = ok ? analyse(parsed) : null
  const DIFF = { hard: t('Sukar', 'Hard'), medium: t('Sedang', 'Medium'), easy: t('Mudah', 'Easy') }
  const DISC = { excellent: t('Sangat baik', 'Excellent'), good: t('Baik', 'Good'), fair: t('Cukup, perbaiki', 'Fair, revise'), poor: t('Jelek, buang/ganti', 'Poor, drop/replace') }
  const verdict = (p: number, d: number) => (discrimination(d) === 'poor' ? t('Ganti', 'Replace') : discrimination(d) === 'fair' || difficulty(p) !== 'medium' ? t('Revisi', 'Revise') : t('Pakai', 'Keep'))

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-xs font-medium text-muted-foreground">
        {t('Tempel dari Excel: kolom pertama nama, lalu jawaban tiap soal. Satu baris "Kunci" berisi kunci jawaban (atau isi 1/0 tanpa kunci).', 'Paste from Excel: first column names, then each answer. One "Key" row holds the answer key (or use 1/0 without a key).')}
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={10} className={inputCls + ' font-mono text-sm'} />
      </label>
      {!ok && <p className="text-sm text-muted-foreground">{t('Butuh minimal 3 siswa dan 1 soal.', 'Needs at least 3 students and 1 item.')}</p>}
      {r && (
        <>
          <Stats cols={4}>
            <Stat label={t('Siswa × soal', 'Students × items')} value={`${r.n} × ${parsed.items}`} sub={parsed.key ? t('dengan kunci', 'with key') : t('data 1/0', '1/0 data')} />
            <Stat label={t('Rata-rata skor', 'Mean score')} value={fmt(r.mean, 2)} sub={`SD ${fmt(r.sd, 2)}`} />
            <Stat label="KR-20" value={fmt(r.kr20, 3)} sub={r.kr20 >= 0.7 ? t('reliabel (≥ 0,70)', 'reliable (≥ 0.70)') : t('kurang reliabel (< 0,70)', 'low (< 0.70)')} tone={r.kr20 >= 0.7 ? 'good' : 'bad'} />
            <Stat label={t('Kelompok atas/bawah', 'Upper/lower group')} value={`${r.groupSize} ${t('siswa', 'each')}`} sub="27%" />
          </Stats>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[44rem] text-sm tabular-nums">
              <thead className="bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th className="p-2 text-left font-medium">{t('Soal', 'Item')}</th>
                  <th className="p-2 text-right font-medium">{t('Kesukaran (p)', 'Difficulty (p)')}</th>
                  <th className="p-2 text-right font-medium">{t('Daya beda (D)', 'Discrimination (D)')}</th>
                  <th className="p-2 text-right font-medium">r pbis</th>
                  <th className="p-2 text-left font-medium">{t('Pengecoh (pilihan: % semua, atas/bawah)', 'Options (% all, upper/lower)')}</th>
                  <th className="p-2 text-left font-medium">{t('Saran', 'Verdict')}</th>
                </tr>
              </thead>
              <tbody>
                {r.items.map((it, j) => (
                  <tr key={j} className="border-t align-top">
                    <td className="p-2 font-semibold">{j + 1}</td>
                    <td className="p-2 text-right">
                      {fmt(it.p, 2)} <span className="text-xs text-muted-foreground">{DIFF[difficulty(it.p)]}</span>
                    </td>
                    <td className="p-2 text-right">
                      {fmt(it.d, 2)} <span className="text-xs text-muted-foreground">{DISC[discrimination(it.d)]}</span>
                    </td>
                    <td className="p-2 text-right">{fmt(it.rpb, 2)}</td>
                    <td className="p-2 text-xs">
                      {Object.keys(it.opts)
                        .sort()
                        .map((o) => {
                          const v = it.opts[o]
                          const share = (v.all / r.n) * 100
                          const isKey = o === it.key
                          const bad = !isKey && (share < 5 || v.upper > v.lower)
                          return (
                            <span key={o} className={cn('mr-2 inline-block', isKey && 'font-semibold', bad && 'text-red-600 dark:text-red-400')}>
                              {o}
                              {isKey ? '*' : ''}: {fmt(share, 0)}% ({v.upper}/{v.lower})
                            </span>
                          )
                        })}
                    </td>
                    <td className="p-2">{verdict(it.p, it.d)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={() =>
              void saveXlsx(`${t('analisis-butir-soal', 'item-analysis')}.xlsx`, [
                {
                  name: t('Butir', 'Items'),
                  rows: [[t('Soal', 'Item'), 'p', t('Kesukaran', 'Difficulty'), 'D', t('Daya beda', 'Discrimination'), 'r pbis', t('Saran', 'Verdict')], ...r.items.map((it, j) => [j + 1, +it.p.toFixed(3), DIFF[difficulty(it.p)], +it.d.toFixed(3), DISC[discrimination(it.d)], +it.rpb.toFixed(3), verdict(it.p, it.d)]), [], ['KR-20', +r.kr20.toFixed(3)]],
                },
                { name: t('Skor', 'Scores'), rows: [[t('Nama', 'Name'), t('Benar', 'Correct'), t('Nilai', 'Score')], ...parsed.names.map((n, i) => [n, r.totals[i], +((r.totals[i] / parsed.items) * 100).toFixed(1)])] },
              ])
            }
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            <FileSpreadsheet className="size-4" /> Excel
          </button>
        </>
      )}
      <Note>
        {t(
          'Kesukaran p: < 0,30 sukar, 0,30–0,70 sedang, > 0,70 mudah. Daya beda D = p kelompok atas − p kelompok bawah (27%): ≥ 0,40 sangat baik, 0,30–0,39 baik, 0,20–0,29 cukup, < 0,20 jelek (Ebel). Pengecoh berfungsi bila dipilih minimal 5% siswa dan lebih banyak dari kelompok bawah; yang merah perlu diganti. KR-20 untuk soal benar/salah.',
          'Difficulty p: < 0.30 hard, 0.30–0.70 medium, > 0.70 easy. Discrimination D = upper − lower 27% p: ≥ 0.40 excellent, 0.30–0.39 good, 0.20–0.29 fair, < 0.20 poor (Ebel). A distractor works when ≥ 5% pick it and more from the lower group; red ones need replacing. KR-20 for right/wrong items.',
        )}
      </Note>
    </div>
  )
}
