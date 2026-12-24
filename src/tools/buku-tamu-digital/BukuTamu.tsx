import { useEffect, useRef, useState } from 'react'
import { Camera, FileSpreadsheet, LogOut, Printer, Trash2, X } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls } from '@/components/tool/Form'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { cameraError, openCamera } from '@/lib/camera'
import { escapeHtml, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Visitor log for an office, school or housing gate: name, origin, whom they
// meet, purpose and an optional small photo from the camera; time in and
// time out. Filter by day, print the day's list or export Excel. Photos are
// shrunk to 320 px so the log stays small in the browser's storage.

interface Guest {
  id: string
  name: string
  from: string
  meet: string
  purpose: string
  phone: string
  inAt: number
  outAt: number | null
  photo: string
}

const isoOf = (ms: number) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const blank = { name: '', from: '', meet: '', purpose: '', phone: '' }

export default function BukuTamu() {
  const t = useT()
  const [log, setLog] = useSaved<Guest[]>('buku-tamu-digital', () => [])
  const [f, setF] = useState(blank)
  const [photo, setPhoto] = useState('')
  const [cam, setCam] = useState(false)
  const [error, setError] = useState('')
  const [day, setDay] = useState(todayIso())
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const time = (ms: number) => new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })
  const today = log.filter((g) => isoOf(g.inAt) === day)
  const inside = log.filter((g) => !g.outAt)

  const stopCam = () => {
    streamRef.current?.getTracks().forEach((x) => x.stop())
    streamRef.current = null
    setCam(false)
  }
  useEffect(() => () => streamRef.current?.getTracks().forEach((x) => x.stop()), [])
  const startCam = async () => {
    setError('')
    try {
      const s = await openCamera({ facing: 'user', height: 480 })
      streamRef.current = s
      setCam(true)
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = s
          void videoRef.current.play()
        }
      })
    } catch (e) {
      setError(cameraError(e))
    }
  }
  const snap = () => {
    const v = videoRef.current
    if (!v?.videoWidth) return
    const w = 320
    const h = Math.round((v.videoHeight / v.videoWidth) * w)
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    c.getContext('2d')!.drawImage(v, 0, 0, w, h)
    setPhoto(c.toDataURL('image/jpeg', 0.7))
    stopCam()
  }
  const add = () => {
    if (!f.name.trim()) return
    setLog([{ id: rowId(), ...f, name: f.name.trim(), inAt: Date.now(), outAt: null, photo }, ...log])
    setF(blank)
    setPhoto('')
    setDay(todayIso())
  }
  const out = (id: string) => setLog(log.map((g) => (g.id === id ? { ...g, outAt: Date.now() } : g)))

  const exportXlsx = () =>
    saveXlsx(`buku-tamu-${day}.xlsx`, [{ name: day, rows: [[t('Tanggal', 'Date'), t('Masuk', 'In'), t('Keluar', 'Out'), t('Nama', 'Name'), t('Asal/instansi', 'From'), t('Bertemu', 'Meeting'), t('Keperluan', 'Purpose'), t('No. HP', 'Phone')], ...today.slice().reverse().map((g) => [isoOf(g.inAt), time(g.inAt), g.outAt ? time(g.outAt) : '', g.name, g.from, g.meet, g.purpose, g.phone])] }])
  const print = () =>
    printHtml(
      t('Buku Tamu', 'Visitor Log'),
      `<h1>${t('Buku Tamu', 'Visitor Log')} — ${new Date(`${day}T12:00:00`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h1><table><thead><tr><th>No</th><th>${t('Masuk', 'In')}</th><th>${t('Keluar', 'Out')}</th><th>${t('Foto', 'Photo')}</th><th>${t('Nama', 'Name')}</th><th>${t('Asal', 'From')}</th><th>${t('Bertemu', 'Meeting')}</th><th>${t('Keperluan', 'Purpose')}</th></tr></thead><tbody>${today
        .slice()
        .reverse()
        .map((g, i) => `<tr><td>${i + 1}</td><td>${time(g.inAt)}</td><td>${g.outAt ? time(g.outAt) : ''}</td><td>${g.photo ? `<img src="${g.photo}" style="width:44px;height:44px;object-fit:cover">` : ''}</td><td>${escapeHtml(g.name)}</td><td>${escapeHtml(g.from)}</td><td>${escapeHtml(g.meet)}</td><td>${escapeHtml(g.purpose)}</td></tr>`)
        .join('')}</tbody></table>`,
    )

  return (
    <div className="space-y-5">
      <div className="space-y-3 rounded-xl border p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('Nama tamu', 'Visitor name')} numeric={false} value={f.name} onChange={(v) => setF({ ...f, name: v })} />
          <Field label={t('Asal / instansi', 'From / company')} numeric={false} value={f.from} onChange={(v) => setF({ ...f, from: v })} />
          <Field label={t('Bertemu dengan', 'Meeting')} numeric={false} value={f.meet} onChange={(v) => setF({ ...f, meet: v })} />
          <Field label={t('Keperluan', 'Purpose')} numeric={false} value={f.purpose} onChange={(v) => setF({ ...f, purpose: v })} />
          <Field label={t('No. HP (opsional)', 'Phone (optional)')} numeric={false} type="tel" value={f.phone} onChange={(v) => setF({ ...f, phone: v })} />
          <div className="flex items-end gap-2">
            {photo ? (
              <span className="relative"><img src={photo} alt={t('Foto tamu', 'Visitor photo')} className="size-16 rounded-lg object-cover" /><button type="button" onClick={() => setPhoto('')} aria-label={t('Hapus foto', 'Remove photo')} className="absolute -top-2 -right-2 rounded-full bg-background p-0.5 shadow"><X className="size-3.5" /></button></span>
            ) : (
              !cam && <button type="button" onClick={startCam} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Camera className="size-4" />{t('Ambil foto (opsional)', 'Take a photo (optional)')}</button>
            )}
          </div>
        </div>
        {cam && (
          <div className="space-y-2">
            <video ref={videoRef} muted playsInline className="w-64 rounded-lg bg-black" />
            <div className="flex gap-2">
              <button type="button" onClick={snap} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Camera className="size-4" />{t('Jepret', 'Snap')}</button>
              <button type="button" onClick={stopCam} className="h-10 rounded-lg border px-3 text-sm">{t('Batal', 'Cancel')}</button>
            </div>
          </div>
        )}
        {error && <ErrorNote message={error} />}
        <button type="button" onClick={add} disabled={!f.name.trim()} className="inline-flex h-11 items-center rounded-lg bg-brand-fill px-5 font-medium text-brand-ink disabled:opacity-50">{t('Catat masuk', 'Check in')}</button>
      </div>

      <Stats cols={3}>
        <Stat label={t('Tamu hari itu', 'Visitors that day')} value={String(today.length)} />
        <Stat label={t('Masih di dalam', 'Still inside')} value={String(inside.length)} />
        <Stat label={t('Total tercatat', 'Total logged')} value={String(log.length)} />
      </Stats>
      <div className="flex flex-wrap items-end gap-2">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal', 'Date')}<input type="date" className={inputCls} value={day} onChange={(e) => e.target.value && setDay(e.target.value)} /></label>
        <button type="button" onClick={print} disabled={!today.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><Printer className="size-4" />{t('Cetak', 'Print')}</button>
        <button type="button" onClick={exportXlsx} disabled={!today.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <ul className="divide-y rounded-xl border text-sm">
        {today.map((g) => (
          <li key={g.id} className="flex items-center gap-3 p-2">
            {g.photo ? <img src={g.photo} alt="" className="size-10 rounded-md object-cover" /> : <span className="size-10 rounded-md bg-muted" />}
            <div className="flex-1">
              <p className="font-medium">{g.name} <span className="font-normal text-muted-foreground">{g.from && `· ${g.from}`}</span></p>
              <p className="text-xs text-muted-foreground">{[g.meet && t(`bertemu ${g.meet}`, `meeting ${g.meet}`), g.purpose].filter(Boolean).join(' · ')}</p>
            </div>
            <span className="text-xs tabular-nums">{time(g.inAt)}{g.outAt ? ` – ${time(g.outAt)}` : ''}</span>
            {!g.outAt && <button type="button" onClick={() => out(g.id)} className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs"><LogOut className="size-3.5" />{t('Keluar', 'Out')}</button>}
            <button type="button" onClick={() => setLog(log.filter((x) => x.id !== g.id))} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button>
          </li>
        ))}
        {!today.length && <li className="p-3 text-muted-foreground">{t('Belum ada tamu di tanggal ini.', 'No visitors on this date.')}</li>}
      </ul>
      <Note>{t('Buku tamu tersimpan di peramban perangkat ini saja (foto diperkecil). Beri tahu tamu bila wajahnya difoto, dan hapus data lama secara berkala.', 'The log stays in this device’s browser only (photos are shrunk). Tell visitors when you take their photo, and clear old entries now and then.')}</Note>
    </div>
  )
}
