import { useEffect, useRef, useState } from 'react'
import { Camera, FileDown, Plus, Trash2, X } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { tr, useT } from '@/lib/i18n'
import { todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { cn } from '@/lib/utils'
import { photoData, reportPdf, type Answer, type Item, type Report } from './report'
import { TEMPLATES, type TemplateKey } from './templates'

const fromTemplate = (k: TemplateKey): Item[] => TEMPLATES()[k].items.map((text) => ({ id: rowId(), text, answer: '', note: '' }))
const blank = (): Report & { tpl: TemplateKey } => ({ tpl: 'apd', title: `${tr('Inspeksi', 'Inspection:')} ${TEMPLATES().apd.name}`, place: '', inspector: '', date: todayIso(), items: fromTemplate('apd') })

function Signature({ saved, label, onDone }: { saved?: string; label: string; onDone: (png: string | undefined) => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  // A signature kept from the last visit is still in the report, so show it.
  const first = useRef(saved)
  useEffect(() => {
    if (!first.current) return
    const img = new Image()
    img.onload = () => ref.current?.getContext('2d')?.drawImage(img, 0, 0)
    img.src = first.current
  }, [])
  const pos = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 500, ((e.clientY - r.top) / r.height) * 200] as const
  }
  return (
    <canvas
      ref={ref}
      width={500}
      height={200}
      className="h-24 w-60 touch-none rounded-lg border bg-white"
      onPointerDown={(e) => {
        drawing.current = true
        e.currentTarget.setPointerCapture(e.pointerId)
        const ctx = ref.current!.getContext('2d')!
        ctx.lineWidth = 3
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(...pos(e))
      }}
      onPointerMove={(e) => {
        if (!drawing.current) return
        const ctx = ref.current!.getContext('2d')!
        ctx.lineTo(...pos(e))
        ctx.stroke()
      }}
      onPointerUp={() => {
        drawing.current = false
        onDone(ref.current!.toDataURL('image/png'))
      }}
      aria-label={label}
    />
  )
}

export default function ChecklistK3() {
  const t = useT()
  const [r, setR] = useSaved('checklist-inspeksi-k3', blank)
  const [busy, setBusy] = useState(false)
  const [sigKey, setSigKey] = useState(0)
  const T = TEMPLATES()
  const setItem = (id: string, p: Partial<Item>) => setR((x) => ({ ...x, items: x.items.map((i) => (i.id === id ? { ...i, ...p } : i)) }))
  const count = (a: Answer) => r.items.filter((i) => i.answer === a).length

  const BTN: [Answer, string, string][] = [
    ['ok', t('Sesuai', 'OK'), 'bg-emerald-600 text-white'],
    ['no', t('Tidak', 'Finding'), 'bg-red-600 text-white'],
    ['na', 'N/A', 'bg-muted-foreground text-background'],
  ]

  return (
    <div className="space-y-5">
      <label className="block max-w-xs space-y-1 text-xs font-medium text-muted-foreground">
        {t('Templat', 'Template')}
        <select
          value={r.tpl}
          onChange={(e) => {
            const k = e.target.value as TemplateKey
            if (r.items.some((i) => i.answer) && !window.confirm(t('Ganti templat? Isian sekarang hilang.', 'Switch template? Current answers are lost.'))) return
            setR({ ...r, tpl: k, title: `${t('Inspeksi', 'Inspection:')} ${T[k].name}`, items: fromTemplate(k) })
          }}
          className={inputCls}
        >
          {(Object.keys(T) as TemplateKey[]).map((k) => (
            <option key={k} value={k}>
              {T[k].name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-3 sm:grid-cols-4">
        <Field numeric={false} label={t('Judul', 'Title')} value={r.title} onChange={(v) => setR({ ...r, title: v })} />
        <Field numeric={false} label={t('Lokasi', 'Location')} value={r.place} onChange={(v) => setR({ ...r, place: v })} />
        <Field numeric={false} label={t('Pemeriksa', 'Inspector')} value={r.inspector} onChange={(v) => setR({ ...r, inspector: v })} />
        <Field numeric={false} type="date" label={t('Tanggal', 'Date')} value={r.date} onChange={(v) => setR({ ...r, date: v })} />
      </div>

      <ol className="space-y-2">
        {r.items.map((it, i) => (
          <li key={it.id} className={cn('space-y-2 rounded-xl border p-3', it.answer === 'no' && 'border-red-500/60')}>
            <div className="flex items-start gap-2">
              <span className="pt-2 text-xs text-muted-foreground">{i + 1}.</span>
              <input value={it.text} onChange={(e) => setItem(it.id, { text: e.target.value })} className="min-w-0 flex-1 bg-transparent py-1.5 text-sm outline-none" aria-label={t('Butir periksa', 'Check item')} />
              <button type="button" onClick={() => setR({ ...r, items: r.items.filter((x) => x.id !== it.id) })} className="p-1.5 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Remove')}>
                <Trash2 className="size-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {BTN.map(([a, label, on]) => (
                <button key={a} type="button" onClick={() => setItem(it.id, { answer: it.answer === a ? '' : a })} className={cn('rounded-lg border px-3 py-1 text-sm', it.answer === a ? on : 'hover:bg-muted')} aria-pressed={it.answer === a}>
                  {label}
                </button>
              ))}
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-3 py-1 text-sm hover:bg-muted">
                <Camera className="size-4" /> {t('Foto', 'Photo')}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="sr-only"
                  onChange={async (e) => {
                    const f = e.target.files?.[0]
                    e.target.value = ''
                    if (f) setItem(it.id, { photo: await photoData(f) })
                  }}
                />
              </label>
              {it.photo && (
                <span className="relative">
                  <img src={it.photo} alt="" className="h-12 rounded" />
                  <button type="button" onClick={() => setItem(it.id, { photo: undefined })} className="absolute -right-2 -top-2 rounded-full bg-background p-0.5" aria-label={t('Hapus foto', 'Remove photo')}>
                    <X className="size-3" />
                  </button>
                </span>
              )}
            </div>
            {(it.answer === 'no' || it.note) && <input value={it.note} onChange={(e) => setItem(it.id, { note: e.target.value })} className={inputCls + ' text-sm'} placeholder={t('Catatan temuan / tindakan', 'Finding / action')} />}
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setR({ ...r, items: [...r.items, { id: rowId(), text: '', answer: '', note: '' }] })} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
        <Plus className="size-4" /> {t('Butir', 'Item')}
      </button>

      <p className="text-sm tabular-nums">
        <b className="text-emerald-600 dark:text-emerald-400">{count('ok')}</b> {t('sesuai', 'OK')} · <b className="text-red-600 dark:text-red-400">{count('no')}</b> {t('temuan', 'findings')} · <b>{count('na')}</b> N/A · {r.items.length - count('ok') - count('no') - count('na')} {t('belum', 'unanswered')}
      </p>

      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground">{t('Tanda tangan pemeriksa (opsional)', 'Inspector signature (optional)')}</p>
        <div className="flex items-end gap-2">
          <Signature key={sigKey} saved={r.signature} label={t('Tanda tangan', 'Signature')} onDone={(s) => setR((x) => ({ ...x, signature: s }))} />
          <button type="button" onClick={() => (setR({ ...r, signature: undefined }), setSigKey((k) => k + 1))} className="rounded-lg border px-3 py-1 text-xs hover:bg-muted">
            {t('Ulangi', 'Clear')}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true)
            try {
              downloadBlob(await reportPdf(r), `${t('inspeksi', 'inspection')}-${r.tpl}-${r.date}.pdf`)
            } finally {
              setBusy(false)
            }
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          <FileDown className="size-4" /> {t('Laporan PDF', 'PDF report')}
        </button>
        <button type="button" onClick={() => window.confirm(t('Mulai inspeksi baru dengan templat ini?', 'Start a new inspection with this template?')) && (setR({ ...r, date: todayIso(), items: fromTemplate(r.tpl), signature: undefined }), setSigKey((k) => k + 1))} className="rounded-xl border px-4 py-2 text-sm text-muted-foreground hover:bg-muted">
          {t('Inspeksi baru', 'New inspection')}
        </button>
      </div>

      <Note>{t('Isian dan foto tersimpan di perangkat ini sampai kamu mulai inspeksi baru. Butir templat bisa diubah, dihapus atau ditambah.', 'Answers and photos stay on this device until you start a new inspection. Template items can be edited, removed or added.')}</Note>
    </div>
  )
}
