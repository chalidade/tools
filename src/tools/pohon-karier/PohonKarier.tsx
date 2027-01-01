import { Printer, Search } from 'lucide-react'
import { useState } from 'react'
import { Note, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useT } from '@/lib/i18n'
import { CODE_NAMES, FIELDS, type Field } from './careers'

// Career tree for counselling sessions: pick a Holland code (from the
// RIASEC questionnaire) or search a job or major, and see the fields as a
// tree: field → majors → careers, with the skills and SMA subjects that
// support them. Prints as a one-page handout.

export default function PohonKarier() {
  const t = useT()
  const [q, setQ] = useState('')
  const [codes, setCodes] = useState<string[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const norm = (x: string) => x.toLowerCase()
  const score = (f: Field) => codes.reduce((a, c) => { const i = f.codes.indexOf(c); return a + (i < 0 ? 0 : 3 - i) }, 0)
  const matchQ = (f: Field) => !q.trim() || [f.name, ...f.majors, ...f.careers, f.skills].some((p) => norm(p[0] + ' ' + p[1]).includes(norm(q.trim())))
  const shown = FIELDS.filter(matchQ).filter((f) => !codes.length || score(f) > 0).sort((a, b) => score(b) - score(a))
  const toggle = (c: string) => setCodes(codes.includes(c) ? codes.filter((x) => x !== c) : codes.length >= 3 ? [...codes.slice(1), c] : [...codes, c])
  const print = () => printHtml(t('Pohon karier', 'Career tree'), `<h2 style="margin:0">${escapeHtml(t('Pohon Karier', 'Career Tree'))}${codes.length ? ` · ${codes.join('')}` : ''}</h2>${q ? `<p>${escapeHtml(t('Pencarian', 'Search'))}: ${escapeHtml(q)}</p>` : ''}${shown.map((f) => `<div style="break-inside:avoid;margin:10px 0;padding:8px;border:1px solid #999;border-radius:6px"><b>${escapeHtml(t(...f.name))}</b> <span style="color:#555">(${f.codes})</span><br><i>${escapeHtml(t('Jurusan', 'Majors'))}:</i> ${escapeHtml(f.majors.map((m) => t(...m)).join(', '))}<br><i>${escapeHtml(t('Karier', 'Careers'))}:</i> ${escapeHtml(f.careers.map((m) => t(...m)).join(', '))}<br><i>${escapeHtml(t('Bekal', 'Skills'))}:</i> ${escapeHtml(t(...f.skills))} · <i>${escapeHtml(t('Mapel pendukung', 'Supporting subjects'))}:</i> ${escapeHtml(t(...f.subjects))}</div>`).join('')}`)

  return (
    <div className="space-y-5">
      <div className="relative"><Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" /><input className={`${inputCls} pl-9`} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Cari pekerjaan atau jurusan, mis. dokter hewan, desain, data', 'Search a job or major, e.g. vet, design, data')} aria-label={t('Cari', 'Search')} /></div>
      <div className="space-y-1"><div className="text-sm">{t('Kode Holland (pilih sampai 3, urut dari yang paling kuat)', 'Holland code (pick up to 3, strongest first)')}</div>
        <div className="flex flex-wrap gap-2">{Object.entries(CODE_NAMES).map(([c, n]) => <button key={c} type="button" onClick={() => toggle(c)} aria-pressed={codes.includes(c)} className={`rounded-full border px-3 py-1 text-sm ${codes.includes(c) ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}><b>{c}</b> {t(...n)}{codes.includes(c) && <sup className="ml-1">{codes.indexOf(c) + 1}</sup>}</button>)}</div>
      </div>
      <div className="space-y-3">{shown.map((f) => {
        const isOpen = open === f.id || !!q.trim() || shown.length <= 3
        return (
          <div key={f.id} className="rounded-xl border">
            <button type="button" onClick={() => setOpen(open === f.id ? null : f.id)} className="flex w-full items-center gap-2 p-3 text-left">
              <span className="font-semibold">{t(...f.name)}</span>
              <span className="flex gap-0.5">{[...f.codes].map((c) => <span key={c} className={`rounded px-1 font-mono text-xs ${codes.includes(c) ? 'bg-brand-fill text-brand-ink' : 'border'}`}>{c}</span>)}</span>
              <span className="ml-auto text-xs text-muted-foreground">{f.majors.length} {t('jurusan', 'majors')} · {f.careers.length} {t('karier', 'careers')}</span>
            </button>
            {isOpen && <div className="border-t p-3">
              <div className="grid gap-4 sm:grid-cols-2">
                <div><div className="mb-1 text-xs font-medium text-muted-foreground uppercase">{t('Jurusan', 'Majors')}</div>
                  <ul className="space-y-1 border-l-2 border-brand-2 pl-3 text-sm">{f.majors.map((m, i) => <li key={i} className="relative before:absolute before:top-2.5 before:-left-3 before:h-px before:w-2.5 before:bg-brand-2">{t(...m)}</li>)}</ul></div>
                <div><div className="mb-1 text-xs font-medium text-muted-foreground uppercase">{t('Karier', 'Careers')}</div>
                  <ul className="space-y-1 border-l-2 border-muted-foreground/40 pl-3 text-sm">{f.careers.map((m, i) => <li key={i} className={norm(m[0] + m[1]).includes(norm(q.trim())) && q.trim() ? 'font-semibold text-brand-2' : ''}>{t(...m)}</li>)}</ul></div>
              </div>
              <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2"><div><span className="text-muted-foreground">{t('Bekal yang dibutuhkan', 'Skills needed')}:</span> {t(...f.skills)}</div><div><span className="text-muted-foreground">{t('Mapel pendukung SMA', 'Supporting school subjects')}:</span> {t(...f.subjects)}</div></div>
            </div>}
          </div>)
      })}
        {!shown.length && <p className="text-sm text-muted-foreground">{t('Tidak ada yang cocok. Coba kata lain atau kurangi kode.', 'Nothing matches. Try another word or fewer codes.')}</p>}
      </div>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak lembar karier', 'Print career sheet')}</button>
      <Note>{t('Bahan diskusi bimbingan karier, bukan penentu jurusan. Kode Holland bisa didapat dari alat Angket Minat Bakat RIASEC. Mapel pendukung mengikuti pola umum Kurikulum Merdeka; cek syarat tiap prodi di laman kampus.', 'Material for a career counselling talk, not a verdict. Get the Holland code from the RIASEC interest questionnaire. Supporting subjects follow common patterns; check each programme’s requirements on the university site.')}</Note>
    </div>
  )
}
