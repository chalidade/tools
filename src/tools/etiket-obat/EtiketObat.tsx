import { Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Pharmacy labels: white (etiket putih) for medicines taken by mouth, blue
// (etiket biru) for external use, as Indonesian pharmacies print them.

interface Label {
  id: string
  kind: 'putih' | 'biru'
  patient: string
  drug: string
  qty: string
  times: string
  per: string
  when: string
  note: string
  copies: number
}
interface State {
  pharmacy: string
  address: string
  apoteker: string
  sipa: string
  date: string
  no: string
  labels: Label[]
}

const WHEN = ['sesudah makan', 'sebelum makan', 'bersama makan', 'saat perlu', 'sebelum tidur', 'pagi hari']
const blankLabel = (): Label => ({ id: rowId(), kind: 'putih', patient: '', drug: '', qty: '', times: '3', per: '1 tablet', when: 'sesudah makan', note: '', copies: 1 })
const blank = (): State => ({ pharmacy: 'APOTEK SEHAT', address: 'Jl. Contoh No. 1, Bandung', apoteker: 'apt. Nama Apoteker', sipa: '', date: todayIso(), no: '1', labels: [{ ...blankLabel(), drug: 'Amoxicillin 500 mg', qty: '15 kapsul', per: '1 kapsul', note: 'Dihabiskan' }] })

function labelHtml(s: State, l: Label) {
  const e = escapeHtml
  const blue = l.kind === 'biru'
  return `<div class="lbl ${blue ? 'b' : ''}"><div class="h"><b>${e(s.pharmacy)}</b><br>${e(s.address)}<br>${e(s.apoteker)}${s.sipa ? ` · SIPA ${e(s.sipa)}` : ''}</div>
<div class="r"><span>No. ${e(s.no)}</span><span>${new Date(`${s.date}T12:00:00`).toLocaleDateString('id-ID')}</span></div>
<div class="p">${e(l.patient || '.................')}</div>
${blue ? `<div class="big">OBAT LUAR</div><div class="c">${e(l.per || 'Oleskan')} ${e(l.times)}× sehari</div>` : `<div class="big">${e(l.times)} × ${e(l.per)}</div><div class="c">sehari · ${e(l.when)}</div>`}
<div class="d">${e(l.drug)}${l.qty ? ` · ${e(l.qty)}` : ''}</div>${l.note ? `<div class="n">${e(l.note)}</div>` : ''}${blue ? '<div class="n">TIDAK BOLEH DIMINUM</div>' : ''}</div>`
}

const CSS = `.lbl{width:62mm;border:1px solid #333;border-radius:3mm;padding:2mm 3mm;font:9pt Arial,sans-serif;color:#000;background:#fff;break-inside:avoid;margin:2mm;display:inline-block;vertical-align:top}
.lbl.b{background:#dbeafe;border-color:#1d4ed8}.h{text-align:center;font-size:7.5pt;border-bottom:1px solid #333;padding-bottom:1mm}.h b{font-size:9.5pt}
.r{display:flex;justify-content:space-between;font-size:7.5pt;margin-top:1mm}.p{border-bottom:1px dotted #333;margin:1mm 0;min-height:4mm}
.big{text-align:center;font-size:15pt;font-weight:bold}.c{text-align:center}.d{font-size:8pt;margin-top:1mm}.n{text-align:center;font-weight:bold;font-size:8pt}`

function printLabels(html: string) {
  const f = document.createElement('iframe')
  f.style.cssText = 'position:fixed;width:0;height:0;border:0'
  document.body.appendChild(f)
  const d = f.contentDocument!
  d.open()
  d.write(`<!doctype html><html><head><meta charset="utf-8"><title>Etiket</title><style>@page{size:A4;margin:8mm}body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}${CSS}</style></head><body>${html}</body></html>`)
  d.close()
  window.setTimeout(() => {
    f.contentWindow!.focus()
    f.contentWindow!.print()
    window.setTimeout(() => f.remove(), 60_000)
  }, 200)
}

export default function EtiketObat() {
  const t = useT()
  const [s, setS] = useSaved<State>('etiket-obat', blank)
  const upd = (id: string, p: Partial<Label>) => setS({ ...s, labels: s.labels.map((l) => (l.id === id ? { ...l, ...p } : l)) })
  const all = s.labels.flatMap((l) => Array.from({ length: Math.max(1, l.copies) }, () => labelHtml(s, l))).join('')

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Nama apotek / toko obat', 'Pharmacy name')} value={s.pharmacy} onChange={(v) => setS({ ...s, pharmacy: v })} numeric={false} />
        <Field className="sm:col-span-2" label={t('Alamat & telepon', 'Address & phone')} value={s.address} onChange={(v) => setS({ ...s, address: v })} numeric={false} />
        <Field label={t('Apoteker', 'Pharmacist')} value={s.apoteker} onChange={(v) => setS({ ...s, apoteker: v })} numeric={false} />
        <Field label="SIPA" value={s.sipa} onChange={(v) => setS({ ...s, sipa: v })} numeric={false} />
        <div className="grid grid-cols-2 gap-2">
          <Field label={t('No. resep', 'Rx no.')} value={s.no} onChange={(v) => setS({ ...s, no: v })} numeric={false} />
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal', 'Date')}<input type="date" className={inputCls} value={s.date} onChange={(e) => setS({ ...s, date: e.target.value })} /></label>
        </div>
      </div>
      {s.labels.map((l) => (
        <div key={l.id} className="grid gap-3 rounded-xl border p-3 md:grid-cols-[1fr_auto]">
          <div className="space-y-2">
            <div className="flex flex-wrap items-end gap-3">
              <Segmented label={t('Etiket', 'Label')} value={l.kind} onChange={(k) => upd(l.id, { kind: k, per: k === 'biru' ? 'Oleskan tipis' : '1 tablet' })} options={[{ value: 'putih', label: t('Putih (diminum)', 'White (oral)') }, { value: 'biru', label: t('Biru (obat luar)', 'Blue (external)') }]} />
              <Field label={t('Nama pasien', 'Patient')} value={l.patient} onChange={(v) => upd(l.id, { patient: v })} numeric={false} />
            </div>
            <div className="grid gap-2 sm:grid-cols-4">
              <Field className="sm:col-span-2" label={t('Nama obat & kekuatan', 'Drug & strength')} value={l.drug} onChange={(v) => upd(l.id, { drug: v })} numeric={false} />
              <Field label={t('Jumlah', 'Quantity')} value={l.qty} onChange={(v) => upd(l.id, { qty: v })} numeric={false} />
              <Field label={t('Kali sehari', 'Times a day')} value={l.times} onChange={(v) => upd(l.id, { times: v })} />
              <Field label={l.kind === 'biru' ? t('Cara pakai', 'How to use') : t('Dosis sekali minum', 'Dose each time')} value={l.per} onChange={(v) => upd(l.id, { per: v })} numeric={false} />
              {l.kind === 'putih' && (
                <label className="block space-y-1 text-xs font-medium text-muted-foreground">{t('Waktu', 'When')}<select className={inputCls} value={l.when} onChange={(e) => upd(l.id, { when: e.target.value })}>{WHEN.map((w) => <option key={w}>{w}</option>)}</select></label>
              )}
              <Field label={t('Catatan', 'Note')} value={l.note} onChange={(v) => upd(l.id, { note: v })} numeric={false} placeholder="Dihabiskan / Kocok dahulu" />
              <div className="flex items-end gap-2">
                <Field label={t('Jumlah cetak', 'Copies')} value={String(l.copies)} onChange={(v) => upd(l.id, { copies: Math.min(30, Math.max(1, Number(v) || 1)) })} />
                <button type="button" onClick={() => setS({ ...s, labels: s.labels.filter((x) => x.id !== l.id) })} className="mb-1 p-2 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Remove')}><Trash2 className="size-4" /></button>
              </div>
            </div>
          </div>
          <div className="origin-top-left scale-100" dangerouslySetInnerHTML={{ __html: `<style>${CSS}</style>${labelHtml(s, l)}` }} />
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setS({ ...s, labels: [...s.labels, blankLabel()] })} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm hover:bg-muted"><Plus className="size-4" /> {t('Tambah obat', 'Add medicine')}</button>
        <button type="button" onClick={() => printLabels(all)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" /> {t('Cetak etiket (A4 / stiker)', 'Print labels (A4 / sticker)')}</button>
      </div>
      <Note>{t('Etiket putih untuk obat yang diminum, biru untuk obat luar (salep, tetes telinga, obat kumur). Label berukuran 62 mm, muat di kertas stiker A4 atau printer label. Data tersimpan di perangkat.', 'White labels for oral medicines, blue for external use (ointments, ear drops, mouthwash). Labels are 62 mm wide, fitting A4 sticker sheets or label printers. Data stays on this device.')}</Note>
    </div>
  )
}
