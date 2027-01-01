import { useMemo, useState } from 'react'
import { FileDown, FileText, Mic, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { downloadBlob } from '@/lib/download'
import { getLang, locale, useLang, useT } from '@/lib/i18n'
import { pageUrl } from '@/lib/route'
import { actionsWa, blocks, emptyMinutes, newId, type Labels, type Minutes } from './notulen'

const field = 'block w-full rounded-lg border bg-background px-3 py-2 text-sm'
const today = () => new Date().toLocaleDateString('en-CA')

export default function Notulen() {
  const t = useT()
  const lang = useLang()
  const [m, setM] = useState<Minutes>(() => emptyMinutes(today()))
  const [transcript, setTranscript] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const set = <K extends keyof Minutes>(k: K, v: Minutes[K]) => setM((c) => ({ ...c, [k]: v }))
  const patch = (id: string, p: Partial<Minutes['actions'][number]>) =>
    setM((c) => ({ ...c, actions: c.actions.map((a) => (a.id === id ? { ...a, ...p } : a)) }))

  const L: Labels = useMemo(
    () => ({
      date: t('Waktu', 'Date & time'),
      time: t('Jam', 'Time'),
      place: t('Tempat', 'Place'),
      chair: t('Pimpinan rapat', 'Chair'),
      notetaker: t('Notulis', 'Minute-taker'),
      attendees: t('Peserta', 'Attendees'),
      agenda: t('Agenda', 'Agenda'),
      discussion: t('Pembahasan', 'Discussion'),
      decisions: t('Keputusan', 'Decisions'),
      actions: t('Tindak lanjut', 'Action items'),
      task: t('Tugas', 'Task'),
      pic: 'PIC',
      due: t('Tenggat', 'Due'),
      followUp: t('Tindak lanjut rapat', 'Meeting follow-ups'),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang],
  )
  const wa = actionsWa(m, L, locale())
  const name = (m.title.trim() || 'notulen').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'notulen'

  async function download(kind: 'pdf' | 'docx') {
    setBusy(kind)
    setError('')
    try {
      const bl = blocks(m, L, locale())
      const { minutesPdf, minutesDocx } = await import('./export')
      downloadBlob(kind === 'pdf' ? await minutesPdf(bl) : await minutesDocx(bl), `${name}.${kind}`)
    } catch {
      setError(t('Gagal membuat berkas.', "Couldn't create the file."))
    }
    setBusy('')
  }

  return (
    <div className="space-y-5">
      <section className="grid gap-3 rounded-2xl border p-4 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium text-muted-foreground sm:col-span-2">
          {t('Judul rapat', 'Meeting title')}
          <input className={field} value={m.title} onChange={(e) => set('title', e.target.value)} placeholder={t('Rapat evaluasi bulanan', 'Monthly review meeting')} />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Tanggal', 'Date')}
          <input type="date" className={field} value={m.date} onChange={(e) => set('date', e.target.value)} />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {L.time}
          <input className={field} value={m.time} onChange={(e) => set('time', e.target.value)} placeholder="09.00 – 10.30" />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {L.place}
          <input className={field} value={m.place} onChange={(e) => set('place', e.target.value)} />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {L.chair}
          <input className={field} value={m.chair} onChange={(e) => set('chair', e.target.value)} />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground sm:col-span-2">
          {L.notetaker}
          <input className={field} value={m.notetaker} onChange={(e) => set('notetaker', e.target.value)} />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {L.attendees} <span className="font-normal">({t('satu per baris', 'one per line')})</span>
          <textarea className={field} rows={5} value={m.attendees} onChange={(e) => set('attendees', e.target.value)} />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {L.agenda} <span className="font-normal">({t('satu per baris', 'one per line')})</span>
          <textarea className={field} rows={5} value={m.agenda} onChange={(e) => set('agenda', e.target.value)} />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground sm:col-span-2">
          {L.discussion}
          <textarea className={field} rows={6} value={m.discussion} onChange={(e) => set('discussion', e.target.value)} />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground sm:col-span-2">
          {L.decisions} <span className="font-normal">({t('satu per baris', 'one per line')})</span>
          <textarea className={field} rows={4} value={m.decisions} onChange={(e) => set('decisions', e.target.value)} />
        </label>
      </section>

      <section className="space-y-3 rounded-2xl border p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">{L.actions}</h2>
          <Button variant="outline" size="sm" onClick={() => set('actions', [...m.actions, { id: newId(), task: '', pic: '', due: '' }])}>
            <Plus /> {t('Tambah', 'Add')}
          </Button>
        </div>
        {m.actions.length === 0 && <p className="text-sm text-muted-foreground">{t('Belum ada tindak lanjut.', 'No action items yet.')}</p>}
        {m.actions.map((a) => (
          <div key={a.id} className="grid gap-2 sm:grid-cols-[1fr_9rem_9rem_auto]">
            <input className={field} aria-label={L.task} placeholder={L.task} value={a.task} onChange={(e) => patch(a.id, { task: e.target.value })} />
            <input className={field} aria-label="PIC" placeholder="PIC" value={a.pic} onChange={(e) => patch(a.id, { pic: e.target.value })} />
            <input type="date" className={field} aria-label={L.due} value={a.due} onChange={(e) => patch(a.id, { due: e.target.value })} />
            <Button variant="ghost" size="icon" aria-label={t('Hapus', 'Remove')} onClick={() => set('actions', m.actions.filter((x) => x.id !== a.id))}>
              <Trash2 />
            </Button>
          </div>
        ))}
        {wa && (
          <div className="space-y-2">
            <pre className="whitespace-pre-wrap rounded-xl bg-muted/60 p-3 text-xs">{wa}</pre>
            <CopyButton text={wa} label={t('Salin untuk WhatsApp', 'Copy for WhatsApp')} variant="outline" />
          </div>
        )}
      </section>

      <section className="space-y-2 rounded-2xl border p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">{t('Rekaman dan transkrip (bahan)', 'Recording and transcript (reference)')}</h2>
          <a href={pageUrl('transkrip', getLang())} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm text-primary underline-offset-4 hover:underline">
            <Mic className="size-4" /> {t('Buka Transkrip', 'Open Transcribe')}
          </a>
        </div>
        <p className="text-xs text-muted-foreground">
          {t(
            'Transkripkan rekaman rapat di tool Transkrip, lalu tempel hasilnya di sini sebagai bahan. Teks ini hanya untuk disalin ke pembahasan; tidak diringkas otomatis dan tidak masuk ke berkas.',
            'Transcribe the recording in the Transcribe tool, then paste it here as reference. It is only for copying into the discussion: nothing is summarised and it does not go into the file.',
          )}
        </p>
        <textarea className={field} rows={5} value={transcript} onChange={(e) => setTranscript(e.target.value)} />
        <Button variant="outline" size="sm" disabled={!transcript.trim()} onClick={() => set('discussion', [m.discussion.trim(), transcript.trim()].filter(Boolean).join('\n\n'))}>
          <FileText /> {t('Tambahkan ke pembahasan', 'Add to discussion')}
        </Button>
      </section>

      {error && <ErrorNote message={error} />}
      <div className="flex flex-wrap gap-2">
        <Button disabled={!!busy} onClick={() => download('pdf')}>
          <FileDown /> {busy === 'pdf' ? t('Membuat…', 'Creating…') : 'PDF'}
        </Button>
        <Button variant="outline" disabled={!!busy} onClick={() => download('docx')}>
          <FileDown /> {busy === 'docx' ? t('Membuat…', 'Creating…') : 'DOCX'}
        </Button>
      </div>
    </div>
  )
}
