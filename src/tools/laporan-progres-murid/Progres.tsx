import { Copy, Plus, Printer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Progress report for a tutor: each student's practice scores per session
// (date, topic, score, note) → a line chart with the trend, first vs
// latest, best topic and topics to revisit, and a report for parents to
// print or copy into WhatsApp.

interface Ses { id: string; date: string; topic: string; score: string; note: string }
interface Stu { id: string; name: string; subject: string; sessions: Ses[] }
interface S { tutor: string; kkm: string; stus: Stu[]; cur: string }

const add = (d: number) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10) }
const demo = (): Stu => ({ id: rowId(), name: 'Raka Pratama', subject: 'Matematika SD kelas 5', sessions: ([[-49, 'Pecahan senilai', 55, ''], [-42, 'Penjumlahan pecahan', 60, 'Masih bingung menyamakan penyebut'], [-35, 'Pengurangan pecahan', 68, ''], [-28, 'Perkalian pecahan', 72, ''], [-21, 'Pembagian pecahan', 64, 'Perlu latihan membalik pecahan'], [-14, 'Desimal & persen', 78, ''], [-7, 'Soal cerita pecahan', 81, 'Sudah teliti membaca soal'], [0, 'Latihan campuran', 85, '']] as [number, string, number, string][]).map(([d, topic, score, note]) => ({ id: rowId(), date: add(d), topic, score: String(score), note })) })

function trend(ys: number[]) {
  const n = ys.length; if (n < 2) return 0
  const mx = (n - 1) / 2, my = ys.reduce((a, b) => a + b, 0) / n
  let sxy = 0, sxx = 0
  ys.forEach((y, i) => { sxy += (i - mx) * (y - my); sxx += (i - mx) ** 2 })
  return sxy / sxx
}

export default function Progres() {
  const t = useT()
  const [s, setS] = useSaved<S>('laporan-progres-murid', () => { const d = demo(); return { tutor: 'Kak Rina', kkm: '75', stus: [d], cur: d.id } })
  const [copied, setCopied] = useState(false)
  const st = s.stus.find((x) => x.id === s.cur) ?? s.stus[0]
  const updStu = (p: Partial<Stu>) => setS({ ...s, stus: s.stus.map((x) => (x.id === st.id ? { ...x, ...p } : x)) })
  const updSes = (id: string, p: Partial<Ses>) => updStu({ sessions: st.sessions.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const ses = [...(st?.sessions ?? [])].filter((x) => x.score.trim() !== '').sort((a, b) => a.date.localeCompare(b.date))
  const ys = ses.map((x) => Number(x.score.replace(',', '.')) || 0)
  const kkm = Number(s.kkm) || 0
  const avg = ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : NaN
  const slope = trend(ys)
  const recent = ys.slice(-3), early = ys.slice(0, 3)
  const delta = ys.length >= 2 ? recent.reduce((a, b) => a + b, 0) / recent.length - early.reduce((a, b) => a + b, 0) / early.length : NaN
  const best = ses.reduce<Ses | null>((b, x) => (!b || Number(x.score) > Number(b.score) ? x : b), null)
  const weak = ses.filter((x) => Number(x.score) < kkm)
  const dstr = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' })
  const W = 640, H = 240, P = 36
  const x = (i: number) => P + (ys.length > 1 ? (i / (ys.length - 1)) * (W - P - 12) : (W - P) / 2)
  const y = (v: number) => H - 28 - (v / 100) * (H - 48)
  const line = ys.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const my = ys.length ? avg - slope * (ys.length - 1) / 2 : 0
  const svg = (light: boolean) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" font-family="system-ui,sans-serif">${[0, 25, 50, 75, 100].map((g) => `<line x1="${P}" x2="${W - 8}" y1="${y(g)}" y2="${y(g)}" stroke="${light ? '#ddd' : 'currentColor'}" stroke-opacity="${light ? 1 : 0.15}"/><text x="${P - 6}" y="${y(g) + 4}" text-anchor="end" font-size="10" fill="${light ? '#666' : 'currentColor'}" fill-opacity="0.7">${g}</text>`).join('')}${kkm ? `<line x1="${P}" x2="${W - 8}" y1="${y(kkm)}" y2="${y(kkm)}" stroke="#ef4444" stroke-dasharray="5 4"/><text x="${W - 10}" y="${y(kkm) - 4}" text-anchor="end" font-size="10" fill="#ef4444">KKM ${kkm}</text>` : ''}${ys.length > 1 ? `<line x1="${x(0)}" x2="${x(ys.length - 1)}" y1="${y(my)}" y2="${y(my + slope * (ys.length - 1))}" stroke="#94a3b8" stroke-dasharray="2 3"/>` : ''}<path d="${line}" fill="none" stroke="${light ? '#4d7c0f' : '#a3e635'}" stroke-width="2.5"/>${ys.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${light ? '#4d7c0f' : '#a3e635'}"/><text x="${x(i)}" y="${y(v) - 9}" text-anchor="middle" font-size="10" fill="${light ? '#111' : 'currentColor'}">${v}</text><text x="${x(i)}" y="${H - 10}" text-anchor="middle" font-size="9" fill="${light ? '#666' : 'currentColor'}" fill-opacity="0.7">${escapeHtml(dstr(ses[i].date))}</text>`).join('')}</svg>`
  const summary = () => {
    if (!ys.length) return ''
    const dir = delta >= 3 ? t('meningkat', 'improved') : delta <= -3 ? t('menurun', 'dropped') : t('stabil', 'held steady')
    return t(`Selama ${ses.length} pertemuan (${dstr(ses[0].date)}–${dstr(ses[ses.length - 1].date)}), nilai latihan ${st.name} ${dir}${Number.isFinite(delta) && Math.abs(delta) >= 3 ? ` sekitar ${fmt(Math.abs(delta), 0)} poin` : ''}, dari ${ys[0]} menjadi ${ys[ys.length - 1]} dengan rata-rata ${fmt(avg, 1)}. ${best ? `Paling baik pada "${best.topic}" (${best.score}).` : ''}${weak.length ? ` Materi yang perlu diulang: ${weak.map((w) => w.topic).join(', ')}.` : ' Semua materi sudah di atas KKM.'}`, `Over ${ses.length} sessions (${dstr(ses[0].date)}–${dstr(ses[ses.length - 1].date)}), ${st.name}'s practice scores ${dir}${Number.isFinite(delta) && Math.abs(delta) >= 3 ? ` by about ${fmt(Math.abs(delta), 0)} points` : ''}, from ${ys[0]} to ${ys[ys.length - 1]}, averaging ${fmt(avg, 1)}. ${best ? `Strongest on "${best.topic}" (${best.score}).` : ''}${weak.length ? ` Topics to revisit: ${weak.map((w) => w.topic).join(', ')}.` : ' Every topic is above the pass mark.'}`)
  }
  const waText = () => `${t('Laporan perkembangan', 'Progress report')} ${st.name} (${st.subject})\n\n${summary()}\n\n${ses.map((x2) => `• ${dstr(x2.date)} ${x2.topic}: ${x2.score}${x2.note ? ` (${x2.note})` : ''}`).join('\n')}\n\n— ${s.tutor}`
  const copy = async () => { await navigator.clipboard.writeText(waText()); setCopied(true); window.setTimeout(() => setCopied(false), 1500) }
  const print = () => printHtml(`${t('Laporan', 'Report')} ${st.name}`, `<h1>${escapeHtml(t('Laporan Perkembangan Belajar', 'Learning Progress Report'))}</h1><p>${escapeHtml(st.name)} · ${escapeHtml(st.subject)} · ${escapeHtml(t('Pengajar', 'Tutor'))}: ${escapeHtml(s.tutor)} · ${escapeHtml(new Date().toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' }))}</p>${svg(true)}<p style="color:#000;font-size:13px;margin:12px 0">${escapeHtml(summary())}</p><table><thead><tr><th>${escapeHtml(t('Tanggal', 'Date'))}</th><th>${escapeHtml(t('Materi', 'Topic'))}</th><th class="n">${escapeHtml(t('Nilai', 'Score'))}</th><th>${escapeHtml(t('Catatan', 'Note'))}</th></tr></thead><tbody>${ses.map((x2) => `<tr><td>${escapeHtml(dstr(x2.date))}</td><td>${escapeHtml(x2.topic)}</td><td class="n">${escapeHtml(x2.score)}</td><td>${escapeHtml(x2.note)}</td></tr>`).join('')}</tbody></table>`)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><Field label={t('Nama pengajar', 'Tutor')} numeric={false} value={s.tutor} onChange={(v) => setS({ ...s, tutor: v })} /><Field label="KKM" value={s.kkm} onChange={(v) => setS({ ...s, kkm: v })} /></div>
      <div className="flex flex-wrap items-center gap-2">
        {s.stus.map((x2) => <button key={x2.id} type="button" onClick={() => setS({ ...s, cur: x2.id })} className={`rounded-full border px-3 py-1 text-sm ${x2.id === st.id ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{x2.name || t('(tanpa nama)', '(no name)')}</button>)}
        <button type="button" onClick={() => { const n: Stu = { id: rowId(), name: '', subject: '', sessions: [] }; setS({ ...s, stus: [...s.stus, n], cur: n.id }) }} className="inline-flex h-8 items-center gap-1 rounded-full border px-3 text-sm"><Plus className="size-3.5" />{t('Murid', 'Student')}</button>
      </div>
      {st && <>
        <div className="grid gap-3 sm:grid-cols-2"><Field label={t('Nama murid', 'Student')} numeric={false} value={st.name} onChange={(v) => updStu({ name: v })} /><Field label={t('Mapel / jenjang', 'Subject / level')} numeric={false} value={st.subject} onChange={(v) => updStu({ subject: v })} /></div>
        <Stats cols={4}>
          <Stat label={t('Rata-rata', 'Average')} value={fmt(avg, 1)} tone={avg >= kkm ? 'good' : 'bad'} sub={t(`${ses.length} pertemuan`, `${ses.length} sessions`)} />
          <Stat label={t('Awal → terakhir', 'First → latest')} value={ys.length ? `${ys[0]} → ${ys[ys.length - 1]}` : '–'} />
          <Stat label={t('Tren', 'Trend')} value={Number.isFinite(delta) ? `${delta >= 0 ? '+' : ''}${fmt(delta, 1)}` : '–'} tone={delta >= 3 ? 'good' : delta <= -3 ? 'bad' : undefined} sub={t('3 terakhir vs 3 pertama', 'last 3 vs first 3')} />
          <Stat label={t('Di bawah KKM', 'Below pass mark')} value={weak.length} tone={weak.length ? 'bad' : 'good'} />
        </Stats>
        {ys.length > 0 && <div className="rounded-xl border p-3 text-foreground" dangerouslySetInnerHTML={{ __html: svg(false) }} />}
        <p className="rounded-xl bg-muted/40 p-3 text-sm">{summary()}</p>
        <div className="space-y-2">{[...st.sessions].sort((a, b) => b.date.localeCompare(a.date)).map((x2) => (
          <div key={x2.id} className="flex flex-wrap items-center gap-2">
            <input type="date" className={`${inputCls} w-40 max-w-40`} value={x2.date} onChange={(e) => updSes(x2.id, { date: e.target.value })} aria-label={t('Tanggal', 'Date')} />
            <input className={`${inputCls} min-w-0 flex-1 basis-40`} value={x2.topic} placeholder={t('Materi', 'Topic')} onChange={(e) => updSes(x2.id, { topic: e.target.value })} aria-label={t('Materi', 'Topic')} />
            <input className={`${inputCls} w-20 max-w-20 text-center ${Number(x2.score) < kkm && x2.score ? 'text-red-500' : ''}`} value={x2.score} inputMode="decimal" placeholder={t('nilai', 'score')} onChange={(e) => updSes(x2.id, { score: e.target.value })} aria-label={t('Nilai', 'Score')} />
            <input className={`${inputCls} min-w-0 flex-1 basis-48`} value={x2.note} placeholder={t('Catatan', 'Note')} onChange={(e) => updSes(x2.id, { note: e.target.value })} aria-label={t('Catatan', 'Note')} />
            <button type="button" onClick={() => updStu({ sessions: st.sessions.filter((y2) => y2.id !== x2.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-4" /></button>
          </div>))}
          <button type="button" onClick={() => updStu({ sessions: [...st.sessions, { id: rowId(), date: todayIso(), topic: '', score: '', note: '' }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Pertemuan', 'Session')}</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak laporan', 'Print report')}</button>
          <button type="button" onClick={() => void copy()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Copy className="size-4" />{copied ? t('Tersalin', 'Copied') : t('Salin untuk WhatsApp', 'Copy for WhatsApp')}</button>
          {s.stus.length > 1 && <button type="button" onClick={() => { if (window.confirm(t('Hapus murid ini?', 'Delete this student?'))) { const rest = s.stus.filter((y2) => y2.id !== st.id); setS({ ...s, stus: rest, cur: rest[0].id }) } }} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm text-red-500"><Trash2 className="size-4" />{t('Hapus murid', 'Delete student')}</button>}
        </div>
      </>}
      <Note>{t('Tren membandingkan rata-rata 3 nilai terakhir dengan 3 nilai pertama; garis putus-putus abu-abu adalah garis tren. Data tersimpan di peramban ini saja.', 'Trend compares the mean of the last 3 scores with the first 3; the grey dashed line is the trend line. Data stays in this browser.')}</Note>
    </div>
  )
}
