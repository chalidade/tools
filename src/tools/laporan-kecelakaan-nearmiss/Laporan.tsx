import { useState } from 'react'
import { Plus, Printer, Trash2, X } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { FileDrop } from '@/components/tool/FileDrop'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'
import { loadPhoto } from './photo'

// Accident / near-miss report: type and severity, when and where, the
// people involved, injury and damage, chronology, photos, a 5 Why chain to
// the root cause, immediate and corrective actions with owner and due date
// → an A4 report (print or save as PDF). Text is remembered as a draft;
// photos stay in memory only.

type Kind = 'nearmiss' | 'p3k' | 'medis' | 'lti' | 'fatal' | 'properti' | 'lingkungan'
const KINDS: Record<Kind, [string, string]> = {
  nearmiss: ['Nyaris celaka (near miss)', 'Near miss'], p3k: ['Cedera ringan (P3K)', 'First aid case'], medis: ['Perlu perawatan medis', 'Medical treatment case'],
  lti: ['Hilang hari kerja (LTI)', 'Lost time injury'], fatal: ['Fatal', 'Fatality'], properti: ['Kerusakan properti', 'Property damage'], lingkungan: ['Pencemaran / tumpahan', 'Environmental / spill'],
}
interface Action { id: string; what: string; who: string; due: string; done: boolean }
interface S { company: string; no: string; kind: Kind; date: string; time: string; loc: string; reporter: string; victim: string; dept: string; injury: string; damage: string; chrono: string; immediate: string; why: string[]; root: string; actions: Action[] }

export default function Laporan() {
  const t = useT()
  const en = useLang() === 'en'
  const blank = (): S => ({ company: 'PT Maju Selamat', no: 'INS-001', kind: 'nearmiss', date: todayIso(), time: '', loc: '', reporter: '', victim: '', dept: '', injury: '', damage: '', chrono: '', immediate: '', why: ['', '', '', '', ''], root: '', actions: [{ id: rowId(), what: '', who: '', due: '', done: false }] })
  const [s, setS] = useSaved<S>('laporan-kecelakaan-nearmiss', blank)
  const [photos, setPhotos] = useState<string[]>([])
  const [err, setErr] = useState('')
  const [sure, setSure] = useState(false)
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const updA = (id: string, p: Partial<Action>) => setS({ ...s, actions: s.actions.map((a) => (a.id === id ? { ...a, ...p } : a)) })
  const addPhotos = async (files: File[]) => {
    setErr('')
    try { const out: string[] = []; for (const f of files) out.push(await loadPhoto(f)); setPhotos((a) => [...a, ...out]) } catch { setErr(t('Ada foto yang tidak bisa dibaca.', 'A photo could not be read.')) }
  }
  const lastWhy = [...s.why].reverse().find((w) => w.trim()) ?? ''

  const print = () => {
    const e = escapeHtml
    const br = (x: string) => e(x).replace(/\n/g, '<br>')
    const d = new Date(`${s.date}T12:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    printHtml(`Laporan ${s.no}`, `<div style="display:flex;justify-content:space-between;border-bottom:2px solid #000;padding-bottom:6px"><div><b style="font-size:15px">${e(s.company)}</b><br>LAPORAN INSIDEN / KECELAKAAN KERJA</div><div style="text-align:right"><b>No. ${e(s.no)}</b><br>${e(KINDS[s.kind][0])}</div></div>
      <table><tr><td style="width:26%">Waktu kejadian</td><td>${d}${s.time ? `, pukul ${e(s.time)}` : ''}</td></tr><tr><td>Lokasi</td><td>${e(s.loc)}</td></tr><tr><td>Korban / terlibat</td><td>${e(s.victim)}${s.dept ? ` (${e(s.dept)})` : ''}</td></tr><tr><td>Cedera</td><td>${br(s.injury) || '-'}</td></tr><tr><td>Kerusakan / kerugian</td><td>${br(s.damage) || '-'}</td></tr><tr><td>Pelapor</td><td>${e(s.reporter)}</td></tr></table>
      <h2>Kronologi</h2><p style="color:#000">${br(s.chrono)}</p>
      <h2>Tindakan segera</h2><p style="color:#000">${br(s.immediate) || '-'}</p>
      ${photos.length ? `<h2>Foto</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${photos.map((u) => `<img src="${u}" style="width:100%;max-height:230px;object-fit:cover">`).join('')}</div>` : ''}
      <h2>Analisis 5 Why</h2><table>${s.why.map((w, i) => (w.trim() ? `<tr><td style="width:14%">Mengapa ${i + 1}</td><td>${e(w)}</td></tr>` : '')).join('')}<tr><td><b>Akar masalah</b></td><td><b>${e(s.root || lastWhy)}</b></td></tr></table>
      <h2>Tindakan perbaikan & pencegahan</h2><table><thead><tr><th>No</th><th>Tindakan</th><th>PIC</th><th>Target</th><th>Status</th></tr></thead><tbody>${s.actions.filter((a) => a.what.trim()).map((a, i) => `<tr><td>${i + 1}</td><td>${e(a.what)}</td><td>${e(a.who)}</td><td>${a.due ? new Date(`${a.due}T12:00`).toLocaleDateString('id-ID') : ''}</td><td>${a.done ? 'Selesai' : 'Terbuka'}</td></tr>`).join('')}</tbody></table>
      <table style="margin-top:24px;border:0"><tr><td style="border:0;text-align:center">Pelapor<br><br><br><br>( ${e(s.reporter || '..................')} )</td><td style="border:0;text-align:center">Atasan langsung<br><br><br><br>( .................. )</td><td style="border:0;text-align:center">Petugas K3<br><br><br><br>( .................. )</td></tr></table>`)
  }

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm"><span>{t('Jenis insiden', 'Incident type')}</span>
        <select className="h-10 w-full rounded-lg border bg-background px-2 sm:w-80" value={s.kind} onChange={(e) => setS({ ...s, kind: e.target.value as Kind })}>{Object.entries(KINDS).map(([k, [id, enT]]) => <option key={k} value={k}>{en ? enT : id}</option>)}</select>
      </label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Perusahaan', 'Company')} numeric={false} value={s.company} onChange={set('company')} />
        <Field label={t('Nomor laporan', 'Report no.')} numeric={false} value={s.no} onChange={set('no')} />
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={s.date} onChange={(v) => setS({ ...s, date: v || todayIso() })} />
        <Field label={t('Jam', 'Time')} type="time" numeric={false} value={s.time} onChange={set('time')} />
        <Field label={t('Lokasi', 'Location')} numeric={false} value={s.loc} onChange={set('loc')} />
        <Field label={t('Korban / yang terlibat', 'Person involved')} numeric={false} value={s.victim} onChange={set('victim')} />
        <Field label={t('Bagian', 'Department')} numeric={false} value={s.dept} onChange={set('dept')} />
        <Field label={t('Pelapor', 'Reporter')} numeric={false} value={s.reporter} onChange={set('reporter')} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {([['injury', t('Cedera (bagian tubuh, jenis)', 'Injury (body part, type)')], ['damage', t('Kerusakan / kerugian', 'Damage / loss')], ['chrono', t('Kronologi kejadian', 'What happened')], ['immediate', t('Tindakan segera yang sudah dilakukan', 'Immediate actions taken')]] as [keyof S, string][]).map(([k, l]) => (
          <label key={k} className="block space-y-1 text-sm"><span>{l}</span><textarea className={`${inputCls} ${k === 'chrono' ? 'min-h-28' : 'min-h-16'}`} value={s[k] as string} onChange={(e) => setS({ ...s, [k]: e.target.value })} /></label>
        ))}
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Foto lokasi / bukti', 'Photos / evidence')}</p>
        <FileDrop accept="image/*" multiple label={t('Tambah foto', 'Add photos')} onFiles={addPhotos} />
        {err && <ErrorNote message={err} />}
        {photos.length > 0 && <div className="flex flex-wrap gap-2">{photos.map((u, i) => <div key={i} className="relative"><img src={u} alt="" className="h-20 w-28 rounded object-cover" /><button type="button" onClick={() => setPhotos(photos.filter((_, j) => j !== i))} aria-label={t('Hapus foto', 'Remove photo')} className="absolute right-1 top-1 rounded bg-black/60 p-0.5 text-white"><X className="size-3" /></button></div>)}</div>}
      </div>
      <div className="space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">{t('Analisis 5 Why', '5 Why analysis')}</p>
        {s.why.map((w, i) => (
          <div key={i} className="flex items-center gap-2" style={{ paddingLeft: `${i * 12}px` }}>
            <span className="w-24 shrink-0 text-xs text-muted-foreground">{t(`Mengapa ${i + 1}?`, `Why ${i + 1}?`)}</span>
            <input className={`${inputCls} h-9 min-w-0 flex-1 py-1 text-sm`} value={w} onChange={(e) => setS({ ...s, why: s.why.map((x, j) => (j === i ? e.target.value : x)) })} placeholder={i === 0 ? t('Mengapa insiden terjadi?', 'Why did it happen?') : t('Mengapa jawaban di atas terjadi?', 'Why did the answer above happen?')} aria-label={t(`Mengapa ${i + 1}`, `Why ${i + 1}`)} />
          </div>
        ))}
        <Field label={t('Akar masalah', 'Root cause')} numeric={false} value={s.root} onChange={set('root')} placeholder={lastWhy} />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Tindakan perbaikan & pencegahan', 'Corrective & preventive actions')}</p>
        {s.actions.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center gap-2">
            <input type="checkbox" checked={a.done} onChange={(e) => updA(a.id, { done: e.target.checked })} aria-label={t('Selesai', 'Done')} />
            <input className={`${inputCls} h-9 min-w-0 flex-[3] basis-48 py-1 text-sm`} value={a.what} onChange={(e) => updA(a.id, { what: e.target.value })} placeholder={t('Tindakan', 'Action')} aria-label={t('Tindakan', 'Action')} />
            <input className={`${inputCls} h-9 min-w-0 flex-1 basis-24 py-1 text-sm`} value={a.who} onChange={(e) => updA(a.id, { who: e.target.value })} placeholder="PIC" aria-label="PIC" />
            <input type="date" className={`${inputCls} h-9 max-w-40 py-1 text-sm`} value={a.due} onChange={(e) => updA(a.id, { due: e.target.value })} aria-label={t('Target', 'Due')} />
            <button type="button" onClick={() => setS({ ...s, actions: s.actions.filter((x) => x.id !== a.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, actions: [...s.actions, { id: rowId(), what: '', who: '', due: '', done: false }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah tindakan', 'Add action')}</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / simpan PDF', 'Print / save PDF')}</button>
        <button type="button" onBlur={() => setSure(false)} onClick={() => { if (!sure) { setSure(true); return } setSure(false); setS(blank()); setPhotos([]) }} className="inline-flex h-10 items-center rounded-lg border px-3 text-sm">{sure ? t('Yakin? Klik lagi untuk mengosongkan', 'Sure? Click again to clear') : t('Laporan baru (kosongkan)', 'New report (clear)')}</button>
      </div>
      <Note>{t('Isian disimpan sebagai draf di perangkat ini; foto hanya di memori sampai halaman ditutup. Kecelakaan kerja wajib dilaporkan ke BPJS Ketenagakerjaan dan dinas tenaga kerja paling lambat 2 × 24 jam. Laporan dicetak dalam bahasa Indonesia.', 'Entries are kept as a draft on this device; photos stay in memory until the page closes. In Indonesia, work accidents must be reported to BPJS Ketenagakerjaan and the labour office within 2 × 24 hours. The report prints in Indonesian.')}</Note>
    </div>
  )
}
