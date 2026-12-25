import { useState } from 'react'
import { Printer, RotateCcw } from 'lucide-react'
import { Note, fmt, inputCls } from '@/components/tool/Form'
import { CopyButton } from '@/components/tool/CopyButton'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { scrollToToolTop } from '@/lib/scroll-top'
import { CODES, QUESTIONS, TYPES, score } from './riasec'

const CHOICES: { v: number; label: [string, string] }[] = [
  { v: 2, label: ['Suka', 'Like'] },
  { v: 1, label: ['Biasa', 'Neutral'] },
  { v: 0, label: ['Tidak suka', 'Dislike'] },
]

export default function AngketRiasec() {
  const t = useT()
  const [st, setSt] = useSaved<{ name: string; cls: string; answers: Record<number, number> }>('angket-minat-bakat-riasec', () => ({ name: '', cls: '', answers: {} }))
  const [show, setShow] = useState(false)
  const done = Object.keys(st.answers).length
  const r = score(st.answers)
  const top = r.order.slice(0, 3)

  const summary = () =>
    t(
      `${st.name || 'Siswa'} memiliki kode minat ${r.code}: ${top.map((c) => TYPES[c].name[0]).join(', ')}. Jurusan yang bisa dipertimbangkan: ${TYPES[top[0]].majors[0]}.`,
      `${st.name || 'Student'} has interest code ${r.code}: ${top.map((c) => TYPES[c].name[1]).join(', ')}. Majors to consider: ${TYPES[top[0]].majors[1]}.`,
    )

  const print = () =>
    printHtml(
      `RIASEC ${st.name}`,
      `<h1>${t('Hasil Angket Minat (RIASEC)', 'Interest Inventory Result (RIASEC)')}</h1><p>${escapeHtml(st.name)} ${st.cls ? '· ' + escapeHtml(st.cls) : ''} · ${t('Kode', 'Code')} <b>${r.code}</b></p>` +
        `<table>${r.order.map((c) => `<tr><td style="width:180px">${t(...TYPES[c].name)}</td><td><div style="background:#a3e635;height:12px;width:${r.pct[c] * 3}px"></div></td><td class="n">${fmt(r.pct[c], 0)}%</td></tr>`).join('')}</table>` +
        top.map((c) => `<h2>${t(...TYPES[c].name)}</h2><p>${t(...TYPES[c].desc)}</p><p><b>${t('Jurusan', 'Majors')}:</b> ${t(...TYPES[c].majors)}</p><p><b>${t('Contoh pekerjaan', 'Example jobs')}:</b> ${t(...TYPES[c].jobs)}</p>`).join('') +
        `<p class="foot">${t('Angket ini alat bantu eksplorasi minat, bukan tes psikologi baku. Diskusikan hasilnya dengan guru BK.', 'This inventory is an exploration aid, not a standardized psychological test. Discuss the result with a counsellor.')}</p>`,
    )

  return (
    <div className="space-y-5">
      <div className="grid gap-2 sm:grid-cols-2">
        <input className={inputCls} value={st.name} onChange={(e) => setSt({ ...st, name: e.target.value })} placeholder={t('Nama siswa', 'Student name')} />
        <input className={inputCls} value={st.cls} onChange={(e) => setSt({ ...st, cls: e.target.value })} placeholder={t('Kelas', 'Class')} />
      </div>
      {!show ? (
        <>
          <p className="text-sm text-muted-foreground">{t('Seberapa kamu suka kegiatan berikut? Jawab jujur, tidak ada jawaban benar atau salah.', 'How much do you like these activities? Answer honestly; there are no right or wrong answers.')}</p>
          <ol className="space-y-2">
            {QUESTIONS.map((q, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2 rounded-xl border p-3">
                <span className="min-w-0 flex-1 text-sm"><span className="mr-2 text-muted-foreground tabular-nums">{i + 1}.</span>{t(...q.text)}</span>
                <span className="flex gap-1">
                  {CHOICES.map((c) => (
                    <button key={c.v} type="button" onClick={() => setSt({ ...st, answers: { ...st.answers, [i]: c.v } })} className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${st.answers[i] === c.v ? 'bg-brand-fill text-brand-ink border-transparent' : 'hover:bg-muted'}`}>
                      {t(...c.label)}
                    </button>
                  ))}
                </span>
              </li>
            ))}
          </ol>
          <div className="sticky bottom-3 flex items-center gap-3 rounded-xl border bg-background/95 p-3 backdrop-blur">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full bg-brand-fill" style={{ width: `${(done / QUESTIONS.length) * 100}%` }} /></div>
            <span className="text-xs tabular-nums">{done}/{QUESTIONS.length}</span>
            <button type="button" disabled={done < QUESTIONS.length} onClick={(e) => (setShow(true), scrollToToolTop(e.currentTarget))} className="h-10 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40">
              {t('Lihat hasil', 'See result')}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="rounded-xl border p-4">
            <p className="text-xs text-muted-foreground">{t('Kode minat Holland', 'Holland code')}</p>
            <p className="text-4xl font-bold tracking-widest text-brand-2">{r.code}</p>
            <div className="mt-4 space-y-2">
              {r.order.map((c) => (
                <div key={c} className="flex items-center gap-3 text-sm">
                  <span className="w-48 shrink-0">{t(...TYPES[c].name)}</span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full bg-brand-fill" style={{ width: `${r.pct[c]}%` }} /></div>
                  <span className="w-10 text-right tabular-nums">{fmt(r.pct[c], 0)}%</span>
                </div>
              ))}
            </div>
          </div>
          {top.map((c, i) => (
            <div key={c} className="space-y-1 rounded-xl border p-4 text-sm">
              <p className="font-semibold">{i + 1}. {t(...TYPES[c].name)}</p>
              <p className="text-muted-foreground">{t(...TYPES[c].desc)}</p>
              <p><b>{t('Jurusan', 'Majors')}:</b> {t(...TYPES[c].majors)}</p>
              <p><b>{t('Contoh pekerjaan', 'Example jobs')}:</b> {t(...TYPES[c].jobs)}</p>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" /> {t('Cetak / PDF', 'Print / PDF')}</button>
            <CopyButton text={summary()} label={t('Salin ringkasan', 'Copy summary')} />
            <button type="button" onClick={() => setShow(false)} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm hover:bg-muted">{t('Ubah jawaban', 'Edit answers')}</button>
            <button type="button" onClick={() => { setSt({ name: '', cls: '', answers: {} }); setShow(false) }} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm hover:bg-muted"><RotateCcw className="size-4" /> {t('Siswa berikutnya', 'Next student')}</button>
          </div>
        </>
      )}
      <Note>{t(`Berdasarkan teori tipe minat John Holland (${CODES.join('-')}). Pernyataan disusun sendiri untuk siswa SMP/SMA; ini alat bantu eksplorasi untuk bimbingan karier, bukan tes psikologi baku. Jawaban tidak dikirim ke mana pun.`, `Based on John Holland’s interest types (${CODES.join('-')}). Statements written for secondary students; a career-guidance exploration aid, not a standardized psychological test. Answers are not sent anywhere.`)}</Note>
    </div>
  )
}
