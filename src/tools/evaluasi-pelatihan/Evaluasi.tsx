import { useState } from 'react'
import { Download, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Training evaluation: Likert questions (1–5) grouped by aspect, responses
// tapped in or pasted from a Google Forms / Excel export (numbers or the
// words "sangat setuju"…), then averages, % satisfied (4–5), a stacked
// distribution per question, aspect scores, comments and a printed report.

interface Q { id: string; group: string; text: string }
interface R { id: string; scores: Record<string, number>; comment: string }
interface S { event: string; trainer: string; date: string; qs: Q[]; rs: R[] }

const COLORS = ['#ef4444', '#f97316', '#facc15', '#84cc16', '#16a34a']
const WORDS: [RegExp, number][] = [[/sangat\s*tidak|strongly\s*disagree|sangat\s*buruk|very\s*poor/i, 1], [/tidak\s*setuju|disagree|buruk|poor/i, 2], [/netral|neutral|cukup|ragu|fair/i, 3], [/sangat\s*setuju|strongly\s*agree|sangat\s*baik|excellent/i, 5], [/setuju|agree|baik|good/i, 4]]
const toScore = (c: string): number | null => { const n = Number(c.trim().replace(',', '.')); if (Number.isFinite(n) && n >= 1 && n <= 5) return Math.round(n); for (const [re, v] of WORDS) if (re.test(c)) return v; return null }

function seed(): S {
  const qs: [string, string][] = [['Materi', 'Materi sesuai dengan kebutuhan pekerjaan saya'], ['Materi', 'Materi tersusun runtut dan mudah diikuti'], ['Materi', 'Contoh dan latihan relevan'], ['Fasilitator', 'Fasilitator menguasai materi'], ['Fasilitator', 'Fasilitator menjelaskan dengan jelas'], ['Fasilitator', 'Fasilitator memberi ruang tanya jawab'], ['Penyelenggaraan', 'Waktu pelatihan cukup'], ['Penyelenggaraan', 'Ruangan dan peralatan mendukung'], ['Manfaat', 'Saya bisa menerapkan materi ini di pekerjaan'], ['Manfaat', 'Saya akan merekomendasikan pelatihan ini']]
  const Q = qs.map(([group, text]) => ({ id: rowId(), group, text }))
  const data = ['5545545455', '4444434344', '5555455555', '4345434434', '5454544545', '4443433444', '5555545555', '3344423333']
  const cm = ['Sangat bermanfaat, studi kasusnya pas.', '', 'Tambah waktu praktik.', 'AC terlalu dingin.', '', 'Materi hari kedua terlalu cepat.', 'Mantap!', '']
  return { event: 'Pelatihan Komunikasi Efektif', trainer: 'Dian Lestari', date: '2026-12-15', qs: Q, rs: data.map((d, i) => ({ id: rowId(), scores: Object.fromEntries(Q.map((q, j) => [q.id, Number(d[j])])), comment: cm[i] })) }
}

export default function Evaluasi() {
  const t = useT()
  const [s, setS] = useSaved<S>('evaluasi-pelatihan', seed)
  const [paste, setPaste] = useState('')
  const [note, setNote] = useState('')
  const per = s.qs.map((q) => {
    const v = s.rs.map((r) => r.scores[q.id]).filter((x): x is number => x >= 1 && x <= 5)
    const dist = [1, 2, 3, 4, 5].map((k) => v.filter((x) => x === k).length)
    return { q, n: v.length, mean: v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN, sat: v.length ? (dist[3] + dist[4]) / v.length : NaN, dist }
  })
  const groups = [...new Set(s.qs.map((q) => q.group))].map((g) => { const p = per.filter((x) => x.q.group === g && x.n); return { g, mean: p.length ? p.reduce((a, x) => a + x.mean, 0) / p.length : NaN } })
  const all = per.filter((x) => x.n)
  const overall = all.length ? all.reduce((a, x) => a + x.mean, 0) / all.length : NaN
  const satAll = all.length ? all.reduce((a, x) => a + x.sat * x.n, 0) / all.reduce((a, x) => a + x.n, 0) : NaN
  const label = (m: number) => !Number.isFinite(m) ? '' : m >= 4.2 ? t('sangat baik', 'excellent') : m >= 3.4 ? t('baik', 'good') : m >= 2.6 ? t('cukup', 'fair') : t('perlu perbaikan', 'needs work')
  const comments = s.rs.map((r) => r.comment.trim()).filter(Boolean)

  const importRows = () => {
    const lines = paste.split(/\r?\n/).filter((l) => l.trim())
    if (!lines.length) return
    const sep = lines[0].includes('\t') ? '\t' : lines[0].includes(';') ? ';' : ','
    const rows = lines.map((l) => l.split(sep).map((c) => c.replace(/^"|"$/g, '')))
    const body = rows.filter((r) => r.filter((c) => toScore(c) !== null).length >= Math.min(3, s.qs.length))
    const added: R[] = body.map((r) => {
      const cells = r.filter((c) => toScore(c) !== null && !/^\d{4}[-/]/.test(c))
      const texty = r.filter((c) => toScore(c) === null && c.trim().length > 3 && !/^\d{1,4}[-/.]\d/.test(c))
      return { id: rowId(), scores: Object.fromEntries(s.qs.map((q, j) => [q.id, cells[j] !== undefined ? toScore(cells[j])! : 0])), comment: texty[texty.length - 1] ?? '' }
    })
    setS({ ...s, rs: [...s.rs, ...added] }); setPaste(''); setNote(t(`${added.length} respons ditambahkan, ${rows.length - added.length} baris dilewati (judul/kosong).`, `${added.length} responses added, ${rows.length - added.length} rows skipped (header/blank).`))
  }

  const chart = (w: number) => {
    const rowH = 26, lw = Math.round(w * 0.42), bw = w - lw - 50
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${per.length * rowH + 24}" width="100%" font-family="Arial,sans-serif" font-size="11">${per.map((p, i) => { let x = lw; const y = i * rowH; return `<text x="${lw - 6}" y="${y + 16}" text-anchor="end" fill="currentColor">${escapeHtml(p.q.text.length > 48 ? p.q.text.slice(0, 46) + '…' : p.q.text)}</text>${p.dist.map((d, k) => { const ww = p.n ? (d / p.n) * bw : 0; const r = `<rect x="${x}" y="${y + 4}" width="${ww}" height="${rowH - 8}" fill="${COLORS[k]}"/>`; x += ww; return r }).join('')}<text x="${lw + bw + 6}" y="${y + 16}" font-weight="700" fill="currentColor">${Number.isFinite(p.mean) ? fmt(p.mean, 2) : '–'}</text>` }).join('')}${[1, 2, 3, 4, 5].map((k, j) => `<rect x="${lw + j * 70}" y="${per.length * rowH + 8}" width="10" height="10" fill="${COLORS[j]}"/><text x="${lw + j * 70 + 14}" y="${per.length * rowH + 17}" fill="currentColor">${k}</text>`).join('')}</svg>`
  }
  const report = () => printHtml(t('Laporan evaluasi', 'Evaluation report'), `<h1>${escapeHtml(t('Laporan Evaluasi Pelatihan', 'Training Evaluation Report'))}</h1><p><b>${escapeHtml(s.event)}</b> · ${escapeHtml(s.trainer)} · ${escapeHtml(s.date)} · ${s.rs.length} ${escapeHtml(t('responden', 'respondents'))}</p><p>${escapeHtml(t('Skor keseluruhan', 'Overall score'))}: <b>${fmt(overall, 2)} / 5</b> (${escapeHtml(label(overall))}) · ${escapeHtml(t('Puas (4–5)', 'Satisfied (4–5)'))}: <b>${fmt(satAll * 100, 0)}%</b></p><table><thead><tr><th>${escapeHtml(t('Aspek', 'Aspect'))}</th><th class="n">${escapeHtml(t('Rata-rata', 'Mean'))}</th><th>${escapeHtml(t('Kategori', 'Rating'))}</th></tr></thead><tbody>${groups.map((g) => `<tr><td>${escapeHtml(g.g)}</td><td class="n">${fmt(g.mean, 2)}</td><td>${escapeHtml(label(g.mean))}</td></tr>`).join('')}</tbody></table><div style="color:#000;margin:12px 0">${chart(720)}</div><table><thead><tr><th>${escapeHtml(t('Pernyataan', 'Statement'))}</th><th class="n">n</th><th class="n">${escapeHtml(t('Rata-rata', 'Mean'))}</th><th class="n">${escapeHtml(t('Puas', 'Satisfied'))}</th></tr></thead><tbody>${per.map((p) => `<tr><td>${escapeHtml(p.q.text)}</td><td class="n">${p.n}</td><td class="n">${fmt(p.mean, 2)}</td><td class="n">${fmt(p.sat * 100, 0)}%</td></tr>`).join('')}</tbody></table>${comments.length ? `<h2>${escapeHtml(t('Komentar peserta', 'Comments'))}</h2><ul>${comments.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul>` : ''}`)
  const excel = () => saveXlsx('evaluasi-pelatihan.xlsx', [
    { name: t('Rekap', 'Summary'), rows: [[t('Aspek', 'Aspect'), t('Pernyataan', 'Statement'), 'n', t('Rata-rata', 'Mean'), t('Puas %', 'Satisfied %'), '1', '2', '3', '4', '5'], ...per.map((p) => [p.q.group, p.q.text, p.n, Math.round(p.mean * 100) / 100, Math.round(p.sat * 100), ...p.dist])] },
    { name: t('Respons', 'Responses'), rows: [['#', ...s.qs.map((q) => q.text), t('Komentar', 'Comment')], ...s.rs.map((r, i) => [i + 1, ...s.qs.map((q) => r.scores[q.id] || ''), r.comment])] },
  ])
  const updQ = (id: string, p: Partial<Q>) => setS({ ...s, qs: s.qs.map((q) => (q.id === id ? { ...q, ...p } : q)) })
  const [cur, setCur] = useState<Record<string, number>>({})
  const [curC, setCurC] = useState('')

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Nama pelatihan', 'Training')} numeric={false} value={s.event} onChange={(v) => setS({ ...s, event: v })} />
        <Field label={t('Fasilitator', 'Facilitator')} numeric={false} value={s.trainer} onChange={(v) => setS({ ...s, trainer: v })} />
        <Field label={t('Tanggal', 'Date')} numeric={false} type="date" value={s.date} onChange={(v) => setS({ ...s, date: v })} />
      </div>
      <Stats cols={3}>
        <Stat label={t('Responden', 'Respondents')} value={s.rs.length} />
        <Stat label={t('Skor keseluruhan', 'Overall score')} value={Number.isFinite(overall) ? `${fmt(overall, 2)} / 5` : '–'} sub={label(overall)} tone={overall >= 3.4 ? 'good' : overall < 2.6 ? 'bad' : undefined} />
        <Stat label={t('Puas (skor 4–5)', 'Satisfied (4–5)')} value={Number.isFinite(satAll) ? `${fmt(satAll * 100, 0)}%` : '–'} />
      </Stats>
      <div className="flex flex-wrap gap-2">{groups.map((g) => <div key={g.g} className="rounded-lg border px-3 py-2 text-sm"><span className="text-muted-foreground">{g.g}</span> <b>{fmt(g.mean, 2)}</b></div>)}</div>
      <div className="overflow-x-auto rounded-xl border p-3 text-foreground" dangerouslySetInnerHTML={{ __html: chart(760) }} />
      <div className="space-y-2 rounded-xl border p-3">
        <div className="text-sm font-medium">{t('Isi satu respons (ketuk 1–5)', 'Enter one response (tap 1–5)')}</div>
        {s.qs.map((q, i) => <div key={q.id} className="flex flex-wrap items-center gap-2 text-sm"><span className="min-w-0 flex-1 basis-64">{i + 1}. {q.text}</span><div className="flex gap-1">{[1, 2, 3, 4, 5].map((k) => <button key={k} type="button" onClick={() => setCur({ ...cur, [q.id]: k })} className={`size-8 rounded-lg border text-sm ${cur[q.id] === k ? 'border-transparent font-bold text-black' : ''}`} style={cur[q.id] === k ? { background: COLORS[k - 1] } : undefined}>{k}</button>)}</div></div>)}
        <input className={inputCls} value={curC} onChange={(e) => setCurC(e.target.value)} placeholder={t('Komentar / saran (boleh kosong)', 'Comment / suggestion (optional)')} aria-label={t('Komentar', 'Comment')} />
        <button type="button" disabled={!Object.keys(cur).length} onClick={() => { setS({ ...s, rs: [...s.rs, { id: rowId(), scores: cur, comment: curC }] }); setCur({}); setCurC('') }} className="inline-flex h-9 items-center gap-1 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink disabled:opacity-40"><Plus className="size-4" />{t('Simpan respons', 'Save response')}</button>
      </div>
      <details className="rounded-xl border p-3 text-sm"><summary className="cursor-pointer font-medium">{t('Tempel hasil Google Form / Excel', 'Paste a Google Forms / Excel export')}</summary>
        <p className="mt-2 text-xs text-muted-foreground">{t('Satu baris per responden; kolom nilai urut sesuai pernyataan (angka 1–5 atau kata seperti "Sangat setuju"). Kolom tanggal dan teks terakhir (komentar) dikenali otomatis.', 'One row per respondent; score columns in statement order (1–5 or words like "Strongly agree"). Timestamp and a final text column (comment) are recognised.')}</p>
        <textarea rows={4} className={`${inputCls} mt-1 h-auto py-2 font-mono text-xs`} value={paste} onChange={(e) => setPaste(e.target.value)} />
        <div className="mt-2 flex flex-wrap items-center gap-2"><button type="button" onClick={importRows} className="h-9 rounded-lg border px-3">{t('Tambahkan', 'Add')}</button>{note && <span className="text-xs text-muted-foreground">{note}</span>}<button type="button" onClick={() => setS({ ...s, rs: [] })} className="ml-auto h-9 rounded-lg border px-3 text-red-500">{t('Kosongkan semua respons', 'Clear all responses')}</button></div>
      </details>
      <details className="rounded-xl border p-3 text-sm"><summary className="cursor-pointer font-medium">{t(`Pernyataan (${s.qs.length})`, `Statements (${s.qs.length})`)}</summary>
        <div className="mt-2 space-y-1">{s.qs.map((q) => <div key={q.id} className="flex gap-2"><input className={`${inputCls} w-36 max-w-36`} value={q.group} onChange={(e) => updQ(q.id, { group: e.target.value })} aria-label={t('Aspek', 'Aspect')} /><input className={`${inputCls} min-w-0 flex-1`} value={q.text} onChange={(e) => updQ(q.id, { text: e.target.value })} aria-label={t('Pernyataan', 'Statement')} /><button type="button" onClick={() => setS({ ...s, qs: s.qs.filter((x) => x.id !== q.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-4" /></button></div>)}
          <button type="button" onClick={() => setS({ ...s, qs: [...s.qs, { id: rowId(), group: s.qs[s.qs.length - 1]?.group ?? 'Umum', text: '' }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3"><Plus className="size-4" />{t('Pernyataan', 'Statement')}</button></div>
      </details>
      {comments.length > 0 && <div className="space-y-1"><div className="text-sm font-medium">{t(`Komentar (${comments.length})`, `Comments (${comments.length})`)}</div><ul className="list-disc space-y-0.5 pl-5 text-sm">{comments.map((c, i) => <li key={i}>{c}</li>)}</ul></div>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={report} disabled={!s.rs.length} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><Printer className="size-4" />{t('Cetak laporan', 'Print report')}</button>
        <button type="button" onClick={() => void excel()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />Excel</button>
      </div>
      <Note>{t('Skala 1 = sangat tidak setuju sampai 5 = sangat setuju. Kategori: ≥ 4,2 sangat baik, ≥ 3,4 baik, ≥ 2,6 cukup. "Puas" = bagian jawaban 4 dan 5. Data tersimpan di peramban ini.', 'Scale 1 = strongly disagree to 5 = strongly agree. Ratings: ≥ 4.2 excellent, ≥ 3.4 good, ≥ 2.6 fair. "Satisfied" = share of 4 and 5 answers. Data stays in this browser.')}</Note>
    </div>
  )
}
