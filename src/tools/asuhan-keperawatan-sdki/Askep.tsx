import { useMemo, useState } from 'react'
import { FileDown, Plus, Printer, Search, Trash2 } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { docxBlob, printBlocks, type Block } from '@/lib/simple-doc'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { LIBRARY, type Dx } from './askep'

interface Plan extends Dx {
  uid: string
  related: string
  duration: string
}
interface State {
  patient: string
  room: string
  nurse: string
  plans: Plan[]
  custom: Dx[]
}

const blank = (): State => ({ patient: '', room: '', nurse: '', plans: [], custom: [] })
const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)

export default function Askep() {
  const t = useT()
  const [s, setS] = useSaved<State>('asuhan-keperawatan-sdki', blank)
  const [q, setQ] = useState('')
  const lib = [...LIBRARY, ...s.custom]
  const found = useMemo(() => {
    const v = q.trim().toLowerCase()
    return v ? lib.filter((d) => d.title.toLowerCase().includes(v) || d.code.toLowerCase().includes(v) || d.signs.some((x) => x.toLowerCase().includes(v)) || d.category.toLowerCase().includes(v)) : lib
  }, [q, lib])

  const add = (d: Dx) => setS({ ...s, plans: [...s.plans, { ...d, signs: [...d.signs], uid: Math.random().toString(36).slice(2), related: '', duration: '3 × 24 jam' }] })
  const upd = (uid: string, p: Partial<Plan>) => setS({ ...s, plans: s.plans.map((x) => (x.uid === uid ? { ...x, ...p } : x)) })
  const saveToLib = (p: Plan) => {
    const { uid: _u, related: _r, duration: _d, ...dx } = p
    void _u
    void _r
    void _d
    setS({ ...s, custom: [...s.custom.filter((c) => c.code !== dx.code || c.title !== dx.title), dx] })
  }

  const blocks = (): Block[] => [
    { kind: 'title', text: 'RENCANA ASUHAN KEPERAWATAN' },
    { kind: 'p', text: `Pasien: ${s.patient || '..........'}    Ruang: ${s.room || '..........'}    Perawat: ${s.nurse || '..........'}` },
    {
      kind: 'table',
      header: true,
      widths: [3, 3, 4],
      rows: [
        ['Diagnosis keperawatan (SDKI)', 'Luaran (SLKI)', 'Intervensi (SIKI)'],
        ...s.plans.map((p) => [
          `${p.code} ${p.title}${p.related ? `\nb.d. ${p.related}` : ''}\nd.d.:\n${p.signs.map((x) => `- ${x}`).join('\n')}`,
          `Setelah dilakukan tindakan keperawatan selama ${p.duration}, ${p.outcome}, dengan kriteria hasil:\n${p.criteria.map((x, i) => `${i + 1}. ${x}`).join('\n')}`,
          `${p.intervention}\nObservasi:\n${p.o.map((x) => `- ${x}`).join('\n')}\nTerapeutik:\n${p.t.map((x) => `- ${x}`).join('\n')}\nEdukasi:\n${p.e.map((x) => `- ${x}`).join('\n')}${p.k.length ? `\nKolaborasi:\n${p.k.map((x) => `- ${x}`).join('\n')}` : ''}`,
        ]),
      ],
    },
    { kind: 'p', text: 'Disusun dengan struktur SDKI–SLKI–SIKI (PPNI). Sesuaikan dengan kondisi pasien dan SPO fasilitas.', italic: true },
  ]

  const area = (label: string, v: string[], on: (x: string[]) => void) => (
    <label className="block space-y-1 text-xs font-medium text-muted-foreground">
      {label}
      <textarea className={`${inputCls} text-sm`} rows={Math.max(2, v.length)} value={v.join('\n')} onChange={(e) => on(e.target.value.split('\n'))} />
    </label>
  )

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Pasien / No. RM', 'Patient / MRN')} value={s.patient} onChange={(v) => setS({ ...s, patient: v })} numeric={false} />
        <Field label={t('Ruang', 'Ward')} value={s.room} onChange={(v) => setS({ ...s, room: v })} numeric={false} />
        <Field label={t('Perawat', 'Nurse')} value={s.nurse} onChange={(v) => setS({ ...s, nurse: v })} numeric={false} />
      </div>

      <div className="space-y-2 rounded-xl border p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input className={`${inputCls} pl-9`} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Cari diagnosa, kode atau gejala (mis. nyeri, demam, sesak)…', 'Search diagnosis, code or sign (e.g. pain, fever)…')} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {found.map((d) => (
            <button key={d.code + d.title} type="button" onClick={() => add(d)} className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs hover:bg-muted" title={d.category}>
              <Plus className="size-3" /> <span className="font-mono text-muted-foreground">{d.code}</span> {d.title}
            </button>
          ))}
          {!found.length && <span className="text-xs text-muted-foreground">{t('Tidak ada di pustaka; tambahkan diagnosa sendiri di bawah.', 'Not in the library; add your own below.')}</span>}
        </div>
      </div>

      {s.plans.map((p) => (
        <div key={p.uid} className="space-y-3 rounded-xl border p-4">
          <div className="grid gap-2 sm:grid-cols-[8rem_1fr_10rem_auto]">
            <input className={`${inputCls} font-mono`} value={p.code} onChange={(e) => upd(p.uid, { code: e.target.value })} aria-label={t('Kode', 'Code')} />
            <input className={`${inputCls} font-semibold`} value={p.title} onChange={(e) => upd(p.uid, { title: e.target.value })} aria-label={t('Diagnosa', 'Diagnosis')} />
            <input className={inputCls} value={p.duration} onChange={(e) => upd(p.uid, { duration: e.target.value })} aria-label={t('Lama tindakan', 'Duration')} />
            <button type="button" onClick={() => setS({ ...s, plans: s.plans.filter((x) => x.uid !== p.uid) })} className="p-2 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Remove')}><Trash2 className="size-4" /></button>
          </div>
          <Field label={t('Berhubungan dengan (penyebab)', 'Related to (cause)')} value={p.related} onChange={(v) => upd(p.uid, { related: v })} numeric={false} placeholder="agen pencedera fisiologis (mis. inflamasi)" />
          <div className="grid gap-3 md:grid-cols-3">
            {area(t('Ditandai dengan (data mayor/minor)', 'Evidenced by'), p.signs, (x) => upd(p.uid, { signs: x }))}
            <div className="space-y-2">
              <Field label={t('Luaran (SLKI)', 'Outcome (SLKI)')} value={p.outcome} onChange={(v) => upd(p.uid, { outcome: v })} numeric={false} />
              {area(t('Kriteria hasil', 'Outcome criteria'), p.criteria, (x) => upd(p.uid, { criteria: x }))}
            </div>
            <div className="space-y-2">
              <Field label={t('Intervensi utama (SIKI)', 'Main intervention (SIKI)')} value={p.intervention} onChange={(v) => upd(p.uid, { intervention: v })} numeric={false} />
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-4">
            {area(t('Observasi', 'Observation'), p.o, (x) => upd(p.uid, { o: x }))}
            {area(t('Terapeutik', 'Therapeutic'), p.t, (x) => upd(p.uid, { t: x }))}
            {area(t('Edukasi', 'Education'), p.e, (x) => upd(p.uid, { e: x }))}
            {area(t('Kolaborasi', 'Collaboration'), p.k, (x) => upd(p.uid, { k: x }))}
          </div>
          <button type="button" onClick={() => saveToLib({ ...p, signs: lines(p.signs.join('\n')), criteria: lines(p.criteria.join('\n')), o: lines(p.o.join('\n')), t: lines(p.t.join('\n')), e: lines(p.e.join('\n')), k: lines(p.k.join('\n')) })} className="text-xs text-brand-2">
            {t('Simpan versi ini ke pustaka saya', 'Save this version to my library')}
          </button>
        </div>
      ))}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => add({ code: 'D.', title: '', category: '', signs: [''], outcome: '', criteria: [''], intervention: '', o: [''], t: [''], e: [''], k: [] })} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm hover:bg-muted"><Plus className="size-4" /> {t('Diagnosa kosong', 'Blank diagnosis')}</button>
        <button type="button" disabled={!s.plans.length} onClick={async () => downloadBlob(await docxBlob(blocks()), `askep-${(s.patient || 'pasien').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}.docx`)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><FileDown className="size-4" /> Word (DOCX)</button>
        <button type="button" disabled={!s.plans.length} onClick={() => printBlocks('Rencana asuhan keperawatan', blocks())} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm hover:bg-muted disabled:opacity-40"><Printer className="size-4" /> {t('Cetak / PDF', 'Print / PDF')}</button>
      </div>
      <Note>
        {t(
          'Kode dan nama diagnosa mengikuti SDKI (PPNI). Tanda, kriteria hasil dan tindakan di pustaka adalah ringkasan praktik keperawatan umum yang kami tulis sendiri, bukan isi buku SDKI/SLKI/SIKI: sesuaikan dengan buku standar, kondisi pasien dan SPO fasilitas. Data tersimpan di perangkat ini saja.',
          'Diagnosis codes and titles follow SDKI (PPNI, Indonesia). Signs, criteria and actions in the library are our own summary of standard nursing practice, not the SDKI/SLKI/SIKI text: adapt them to the standards, the patient and facility procedures. Data stays on this device.',
        )}
      </Note>
    </div>
  )
}
