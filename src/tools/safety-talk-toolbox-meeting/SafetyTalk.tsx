import { useState } from 'react'
import { PenLine, Plus, Printer, Trash2, X } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { FileDrop } from '@/components/tool/FileDrop'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { SignaturePad } from '@/tools/sign-pdf/SignaturePad'
import { loadPhoto, pngDataUrl } from '@/tools/laporan-kecelakaan-nearmiss/photo'

// Safety talk / toolbox meeting record: topic, date, place, speaker, key
// points, attendees who sign on the screen one by one, and photos → one A4
// record (print or save as PDF). Topics and the attendee list are
// remembered; signatures and photos stay in memory until the page closes.

interface Person { id: string; name: string; dept: string }
interface S { company: string; topic: string; date: string; time: string; place: string; speaker: string; points: string; people: Person[] }
const TOPICS = ['Bahaya terpeleset, tersandung dan jatuh', 'Pemakaian APD yang benar', 'Bekerja di ketinggian', 'Kerja panas dan bahaya kebakaran', 'Mengangkat beban dengan aman', 'LOTO: isolasi energi', 'Housekeeping dan 5R', 'Bahaya bahan kimia dan MSDS/SDS', 'Kesiapsiagaan darurat dan jalur evakuasi', 'Keselamatan berkendara di area kerja']

export default function SafetyTalk() {
  const t = useT()
  const [s, setS] = useSaved<S>('safety-talk-toolbox-meeting', () => ({ company: 'PT Maju Selamat', topic: TOPICS[0], date: todayIso(), time: '07:30', place: 'Area produksi', speaker: '', points: 'Jaga lantai tetap kering dan bebas barang\nPakai sepatu safety dengan sol tidak licin\nLaporkan tumpahan dan kabel melintang segera', people: [{ id: rowId(), name: '', dept: '' }] }))
  const [signs, setSigns] = useState<Record<string, string>>({})
  const [photos, setPhotos] = useState<string[]>([])
  const [signing, setSigning] = useState<string | null>(null)
  const [err, setErr] = useState('')
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const upd = (id: string, p: Partial<Person>) => setS({ ...s, people: s.people.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const present = s.people.filter((p) => p.name.trim())

  const addPhotos = async (files: File[]) => {
    setErr('')
    try { const out: string[] = []; for (const f of files) out.push(await loadPhoto(f)); setPhotos((a) => [...a, ...out]) } catch { setErr(t('Ada foto yang tidak bisa dibaca.', 'A photo could not be read.')) }
  }
  const print = () => {
    const e = escapeHtml
    const d = new Date(`${s.date}T12:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    printHtml(`Safety Talk ${s.date}`, `<div style="border-bottom:2px solid #000;padding-bottom:6px;margin-bottom:8px"><b style="font-size:15px">${e(s.company)}</b><br>CATATAN SAFETY TALK / TOOLBOX MEETING</div>
      <table><tr><td style="width:22%">Topik</td><td><b>${e(s.topic)}</b></td></tr><tr><td>Hari, tanggal</td><td>${d}, pukul ${e(s.time)}</td></tr><tr><td>Tempat</td><td>${e(s.place)}</td></tr><tr><td>Pemateri</td><td>${e(s.speaker)}</td></tr><tr><td>Jumlah hadir</td><td>${present.length} orang</td></tr></table>
      <h2>Pokok bahasan</h2><ol>${s.points.split('\n').filter((x) => x.trim()).map((x) => `<li>${e(x)}</li>`).join('')}</ol>
      <h2>Daftar hadir</h2><table><thead><tr><th style="width:6%">No</th><th>Nama</th><th>Bagian</th><th style="width:30%">Tanda tangan</th></tr></thead><tbody>${present.map((p, i) => `<tr><td>${i + 1}</td><td>${e(p.name)}</td><td>${e(p.dept)}</td><td style="height:34px">${signs[p.id] ? `<img src="${signs[p.id]}" style="max-height:32px;max-width:100%">` : ''}</td></tr>`).join('')}</tbody></table>
      ${photos.length ? `<h2>Dokumentasi</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${photos.map((u) => `<img src="${u}" style="width:100%;max-height:220px;object-fit:cover">`).join('')}</div>` : ''}
      <table style="margin-top:24px;border:0"><tr><td style="border:0;width:60%"></td><td style="border:0;text-align:center">Pemateri<br><br><br><br>( ${e(s.speaker || '..................')} )</td></tr></table>`)
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Perusahaan', 'Company')} numeric={false} value={s.company} onChange={set('company')} />
        <label className="col-span-2 block space-y-1 text-sm"><span>{t('Topik', 'Topic')}</span>
          <input list="st-topics" className={inputCls} value={s.topic} onChange={(e) => setS({ ...s, topic: e.target.value })} />
          <datalist id="st-topics">{TOPICS.map((x) => <option key={x} value={x} />)}</datalist>
        </label>
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={s.date} onChange={(v) => setS({ ...s, date: v || todayIso() })} />
        <Field label={t('Jam', 'Time')} type="time" numeric={false} value={s.time} onChange={set('time')} />
        <Field label={t('Tempat', 'Place')} numeric={false} value={s.place} onChange={set('place')} />
        <Field label={t('Pemateri', 'Speaker')} numeric={false} value={s.speaker} onChange={set('speaker')} />
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Pokok bahasan (satu per baris)', 'Key points (one per line)')}</span><textarea className={`${inputCls} min-h-24`} value={s.points} onChange={(e) => setS({ ...s, points: e.target.value })} /></label>
      <div className="space-y-2">
        <p className="text-sm font-medium">{t(`Daftar hadir (${present.length})`, `Attendance (${present.length})`)}</p>
        {s.people.map((p, i) => (
          <div key={p.id} className="flex flex-wrap items-center gap-2">
            <span className="w-6 text-right text-sm text-muted-foreground">{i + 1}</span>
            <input className={`${inputCls} h-9 min-w-0 flex-[2] basis-40 py-1 text-sm`} value={p.name} onChange={(e) => upd(p.id, { name: e.target.value })} placeholder={t('Nama', 'Name')} aria-label={t('Nama', 'Name')} />
            <input className={`${inputCls} h-9 min-w-0 flex-1 basis-28 py-1 text-sm`} value={p.dept} onChange={(e) => upd(p.id, { dept: e.target.value })} placeholder={t('Bagian', 'Department')} aria-label={t('Bagian', 'Department')} />
            {signs[p.id] ? <img src={signs[p.id]} alt={t('Tanda tangan', 'Signature')} className="h-9 w-24 rounded border bg-white object-contain" /> : <button type="button" disabled={!p.name.trim()} onClick={() => setSigning(p.id)} className="inline-flex h-9 items-center gap-1 rounded-lg border px-2 text-sm disabled:opacity-40"><PenLine className="size-4" />{t('Tanda tangan', 'Sign')}</button>}
            <button type="button" onClick={() => setS({ ...s, people: s.people.filter((x) => x.id !== p.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, people: [...s.people, { id: rowId(), name: '', dept: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah peserta', 'Add attendee')}</button>
      </div>
      {signing && (
        <div className="space-y-2 rounded-xl border p-3">
          <div className="flex items-center justify-between"><p className="text-sm font-medium">{t(`Tanda tangan: ${s.people.find((p) => p.id === signing)?.name ?? ''}`, `Signature: ${s.people.find((p) => p.id === signing)?.name ?? ''}`)}</p><button type="button" onClick={() => setSigning(null)} aria-label={t('Tutup', 'Close')}><X className="size-4" /></button></div>
          <SignaturePad key={signing} onDone={(sig) => { setSigns((a) => ({ ...a, [signing]: pngDataUrl(sig.png) })); URL.revokeObjectURL(sig.url); setSigning(null) }} />
        </div>
      )}
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Foto dokumentasi', 'Photos')}</p>
        <FileDrop accept="image/*" multiple label={t('Tambah foto', 'Add photos')} onFiles={addPhotos} />
        {err && <ErrorNote message={err} />}
        {photos.length > 0 && <div className="flex flex-wrap gap-2">{photos.map((u, i) => <div key={i} className="relative"><img src={u} alt="" className="h-20 w-28 rounded object-cover" /><button type="button" onClick={() => setPhotos(photos.filter((_, j) => j !== i))} aria-label={t('Hapus foto', 'Remove photo')} className="absolute right-1 top-1 rounded bg-black/60 p-0.5 text-white"><X className="size-3" /></button></div>)}</div>}
      </div>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / simpan PDF', 'Print / save PDF')}</button>
      <Note>{t('Peserta menandatangani langsung di layar HP atau tablet satu per satu. Tanda tangan dan foto hanya ada di memori perangkat sampai halaman ditutup, jadi simpan PDF-nya setelah selesai; topik dan daftar nama diingat untuk pertemuan berikutnya. Catatan dicetak dalam bahasa Indonesia.', 'Attendees sign on the phone or tablet screen one by one. Signatures and photos stay in this device’s memory until the page closes, so save the PDF when done; the topic and names are remembered for next time. The record prints in Indonesian.')}</Note>
    </div>
  )
}
