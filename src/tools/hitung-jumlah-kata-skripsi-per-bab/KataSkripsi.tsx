import { FileUp, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Field, Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { countWords, docxChapters } from './docx-words'

// Thesis word budget: a target per chapter, the current count (typed,
// counted from pasted text, or read from the .docx per heading), progress
// bars, the total against the whole target, and words per day needed to
// hit the deadline. Saved in the browser; the document never leaves it.

interface Ch { id: string; name: string; target: string; words: string }
interface S { deadline: string; chs: Ch[] }

const daysBetween = (a: string, b: string) => Math.round((new Date(`${b}T12:00`).getTime() - new Date(`${a}T12:00`).getTime()) / 864e5)

export default function KataSkripsi() {
  const t = useT()
  const today = todayIso()
  const [s, setS] = useSaved<S>('hitung-jumlah-kata-skripsi-per-bab', () => {
    const d = new Date(); d.setMonth(d.getMonth() + 3)
    return { deadline: d.toISOString().slice(0, 10), chs: [['BAB I Pendahuluan', 2500, 2380], ['BAB II Kajian Pustaka', 6000, 4120], ['BAB III Metode Penelitian', 3000, 1650], ['BAB IV Hasil dan Pembahasan', 8000, 0], ['BAB V Penutup', 1200, 0]].map(([name, target, words]) => ({ id: rowId(), name: String(name), target: String(target), words: String(words) })) }
  })
  const [paste, setPaste] = useState<string | null>(null)
  const [pasteText, setPasteText] = useState('')
  const [err, setErr] = useState('')
  const upd = (id: string, p: Partial<Ch>) => setS({ ...s, chs: s.chs.map((c) => (c.id === id ? { ...c, ...p } : c)) })
  const n = (x: string) => Math.max(0, Math.floor(Number(x) || 0))
  const target = s.chs.reduce((a, c) => a + n(c.target), 0)
  const done = s.chs.reduce((a, c) => a + Math.min(n(c.words), n(c.target) || n(c.words)), 0)
  const written = s.chs.reduce((a, c) => a + n(c.words), 0)
  const left = Math.max(0, target - done)
  const days = s.deadline ? daysBetween(today, s.deadline) : NaN
  const perDay = days > 0 ? Math.ceil(left / days) : NaN
  const fromDocx = async (f: File) => {
    setErr('')
    try {
      const got = await docxChapters(f)
      const chs = [...s.chs]
      for (const g of got) {
        const m = chs.find((c) => c.name.trim().toLowerCase().split(/\s+/).slice(0, 2).join(' ') === g.title.toLowerCase().split(/\s+/).slice(0, 2).join(' '))
        if (m) m.words = String(g.words)
        else if (g.title !== '(Awal)') chs.push({ id: rowId(), name: g.title, target: '0', words: String(g.words) })
      }
      setS({ ...s, chs: chs.map((c) => ({ ...c })) })
    } catch { setErr(t('File .docx tidak bisa dibaca.', 'Could not read the .docx file.')) }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-48"><Field label={t('Tenggat naskah', 'Draft deadline')} type="date" numeric={false} value={s.deadline} onChange={(v) => setS({ ...s, deadline: v })} /></div>
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><FileUp className="size-4" />{t('Hitung dari file .docx', 'Count from a .docx')}<input type="file" accept=".docx" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void fromDocx(f); e.target.value = '' }} /></label>
      </div>
      {err && <ErrorNote message={err} />}
      <Stats cols={4}>
        <Stat label={t('Total kata', 'Total words')} value={fmt(written, 0)} sub={t(`target ${fmt(target, 0)}`, `target ${fmt(target, 0)}`)} />
        <Stat label={t('Progres', 'Progress')} value={`${fmt(target ? (done / target) * 100 : 0, 0)}%`} tone={done >= target && target ? 'good' : undefined} />
        <Stat label={t('Sisa', 'Remaining')} value={fmt(left, 0)} sub={Number.isFinite(days) ? (days >= 0 ? t(`${days} hari lagi`, `${days} days left`) : t('tenggat lewat', 'deadline passed')) : ''} tone={days < 0 && left ? 'bad' : undefined} />
        <Stat label={t('Perlu per hari', 'Needed per day')} value={Number.isFinite(perDay) ? fmt(perDay, 0) : '–'} sub={t('kata', 'words')} />
      </Stats>
      <div className="space-y-2">{s.chs.map((c) => {
        const w = n(c.words), tg = n(c.target), p = tg ? Math.min(1, w / tg) : 0
        return (
          <div key={c.id} className="space-y-1.5 rounded-xl border p-2">
            <div className="flex flex-wrap items-center gap-2">
              <input className={`${inputCls} min-w-0 flex-1 basis-52`} value={c.name} onChange={(e) => upd(c.id, { name: e.target.value })} aria-label={t('Bab', 'Chapter')} />
              <label className="flex items-center gap-1 text-xs">{t('ditulis', 'written')}<input className={`${inputCls} w-24 max-w-24`} inputMode="numeric" value={c.words} onChange={(e) => upd(c.id, { words: e.target.value })} /></label>
              <label className="flex items-center gap-1 text-xs">{t('target', 'target')}<input className={`${inputCls} w-24 max-w-24`} inputMode="numeric" value={c.target} onChange={(e) => upd(c.id, { target: e.target.value })} /></label>
              <button type="button" onClick={() => { setPaste(paste === c.id ? null : c.id); setPasteText('') }} className="h-10 rounded-lg border px-2 text-xs">{t('Tempel teks', 'Paste text')}</button>
              <button type="button" onClick={() => setS({ ...s, chs: s.chs.filter((x) => x.id !== c.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-4" /></button>
            </div>
            <div className="flex items-center gap-2"><div className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><div className={`h-full ${w >= tg && tg ? 'bg-emerald-500' : 'bg-brand-2'}`} style={{ width: `${p * 100}%` }} /></div><span className="w-20 text-right font-mono text-xs">{fmt(p * 100, 0)}%{w > tg && tg ? ` +${fmt(w - tg, 0)}` : ''}</span></div>
            {paste === c.id && <div className="space-y-2"><textarea rows={5} className={`${inputCls} h-auto py-2`} value={pasteText} onChange={(e) => setPasteText(e.target.value)} placeholder={t('Tempel isi bab di sini', 'Paste the chapter here')} />
              <div className="flex items-center gap-2 text-sm"><span>{fmt(countWords(pasteText), 0)} {t('kata', 'words')}</span><button type="button" onClick={() => { upd(c.id, { words: String(countWords(pasteText)) }); setPaste(null) }} className="h-9 rounded-lg bg-brand-fill px-3 text-brand-ink">{t('Pakai jumlah ini', 'Use this count')}</button></div></div>}
          </div>)
      })}
        <button type="button" onClick={() => setS({ ...s, chs: [...s.chs, { id: rowId(), name: t('Bab baru', 'New chapter'), target: '1000', words: '0' }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Bab', 'Chapter')}</button>
      </div>
      <Note>{t('File .docx dibaca di peramban ini saja. Bab baru dikenali dari gaya Heading 1 atau baris "BAB I", "BAB II", "Daftar Pustaka", dan seterusnya; jumlahnya dicocokkan ke bab dengan dua kata awal yang sama. Kata di tabel ikut terhitung, catatan kaki tidak. Progres total tidak menghitung kelebihan kata di satu bab.', 'The .docx is read in this browser only. Chapters start at Heading 1 or lines like "BAB I", "Chapter 2", "References"; counts go to the chapter whose first two words match. Words in tables count, footnotes do not. Total progress ignores extra words beyond a chapter’s target.')}</Note>
    </div>
  )
}
