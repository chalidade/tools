import { useState } from 'react'
import { Camera, CameraOff, FileSpreadsheet, Printer } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { playTone, unlockAudio } from '@/lib/alarm'
import { useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { CameraScanner } from '@/tools/qr/QrReader'

// QR attendance: one QR card per student (holding the student ID, so the
// cards from "Kartu Pelajar & Nametag" work too), scanned with the camera
// or a USB scanner to mark Present with the time; Sick/Excused/Absent set
// by tap; one record per day kept on this device, a monthly recap per
// student, and an Excel sheet of the month.

type St = 'H' | 'S' | 'I' | 'A'
interface Rec { st: St; at?: string }
interface S { kelas: string; text: string; days: Record<string, Record<string, Rec>> }
interface P { name: string; id: string }

const SAMPLE = `Adinda Putri; 2026001
Bagas Pratama; 2026002
Citra Lestari; 2026003
Dimas Saputra; 2026004
Eka Wulandari; 2026005
Farhan Hidayat; 2026006`
const parse = (text: string): P[] => text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [name, id] = l.split(/\s*[;\t|,]\s*/); return { name, id: (id || name).trim() } })
const LABEL: Record<St, [string, string]> = { H: ['Hadir', 'Present'], S: ['Sakit', 'Sick'], I: ['Izin', 'Excused'], A: ['Alpa', 'Absent'] }
const TONE: Record<St, string> = { H: 'border-green-500 bg-green-500/15 text-green-600', S: 'border-amber-500 bg-amber-500/15 text-amber-600', I: 'border-sky-500 bg-sky-500/15 text-sky-600', A: 'border-red-500 bg-red-500/15 text-red-500' }

export default function AbsensiQr() {
  const t = useT()
  const [s, setS] = useSaved<S>('absensi-qr-siswa', () => ({ kelas: 'VII-A', text: SAMPLE, days: {} }))
  const [date, setDate] = useState(todayIso())
  const [cam, setCam] = useState(false)
  const [code, setCode] = useState('')
  const [flash, setFlash] = useState<{ ok: boolean; text: string } | null>(null)
  const [view, setView] = useState<'day' | 'month'>('day')
  const people = parse(s.text)
  const day = s.days[date] ?? {}
  const mark = (id: string, rec: Rec | null) => {
    const d = { ...day }
    if (rec) d[id] = rec
    else delete d[id]
    setS({ ...s, days: { ...s.days, [date]: d } })
  }
  const scan = (raw: string) => {
    const v = raw.trim()
    const p = people.find((x) => x.id === v) ?? people.find((x) => x.name.toLowerCase() === v.toLowerCase())
    unlockAudio()
    if (!p) { playTone('beep', 0.4); setFlash({ ok: false, text: t(`Kode "${v}" tidak ada di daftar kelas ini`, `Code "${v}" is not on this class list`) }); return }
    if (day[p.id]?.st === 'H') { setFlash({ ok: true, text: t(`${p.name} sudah tercatat hadir (${day[p.id].at})`, `${p.name} is already present (${day[p.id].at})`) }); return }
    const at = new Date().toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })
    mark(p.id, { st: 'H', at })
    playTone('chime', 0.5)
    setFlash({ ok: true, text: t(`✓ ${p.name} hadir, ${at}`, `✓ ${p.name} present, ${at}`) })
  }
  const restAbsent = () => { const d = { ...day }; for (const p of people) if (!d[p.id]) d[p.id] = { st: 'A' }; setS({ ...s, days: { ...s.days, [date]: d } }) }
  const count = (st: St) => people.filter((p) => day[p.id]?.st === st).length
  const month = date.slice(0, 7)
  const mDays = Object.keys(s.days).filter((d) => d.startsWith(month) && Object.keys(s.days[d]).length).sort()
  const recap = people.map((p) => { const c: Record<St, number> = { H: 0, S: 0, I: 0, A: 0 }; for (const d of mDays) { const r = s.days[d][p.id]; if (r) c[r.st]++ } return { p, c } })

  async function cards() {
    const { qrMatrix, toSvg } = await import('@/tools/qr/render')
    const items = await Promise.all(people.map(async (p) => `<div class="c"><div class="q">${toSvg(await qrMatrix(p.id, 'M'), { fg: '#000', bg: '#fff', margin: 2, style: 'square', logo: null })}</div><b>${escapeHtml(p.name)}</b><span>${escapeHtml(s.kelas)} · ${escapeHtml(p.id)}</span></div>`))
    printHtml(t('Kartu QR absensi', 'Attendance QR cards'), `<style>.g{display:grid;grid-template-columns:repeat(4,1fr);gap:5mm}.c{border:1px dashed #999;border-radius:4px;padding:3mm;text-align:center;break-inside:avoid;display:flex;flex-direction:column;gap:1mm}.q svg{width:100%;height:auto}.c span{color:#555;font-size:10px}</style><h1>${t('Kartu absensi', 'Attendance cards')} · ${escapeHtml(s.kelas)}</h1><div class="g">${items.join('')}</div>`)
  }
  const excel = () => saveXlsx(`absensi-${s.kelas}-${month}.xlsx`, [
    { name: month, rows: [[t('Nama', 'Name'), 'NIS', ...mDays.map((d) => d.slice(8)), 'H', 'S', 'I', 'A', '% ' + t('hadir', 'present')], ...recap.map(({ p, c }) => [p.name, p.id, ...mDays.map((d) => s.days[d][p.id]?.st ?? ''), c.H, c.S, c.I, c.A, mDays.length ? Math.round((c.H / mDays.length) * 100) : 0])] },
    { name: t('Jam datang', 'Arrival times'), rows: [[t('Nama', 'Name'), ...mDays], ...people.map((p) => [p.name, ...mDays.map((d) => s.days[d][p.id]?.at ?? '')])] },
  ])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Kelas', 'Class')} numeric={false} value={s.kelas} onChange={(v) => setS({ ...s, kelas: v })} />
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={date} onChange={setDate} />
      </div>
      <Stats cols={4}>
        {(['H', 'S', 'I', 'A'] as St[]).map((st) => <Stat key={st} label={t(...LABEL[st])} value={count(st)} tone={st === 'H' ? 'good' : st === 'A' && count('A') ? 'bad' : undefined} sub={st === 'H' ? t(`dari ${people.length} · belum ${people.length - Object.keys(day).filter((id) => people.some((p) => p.id === id)).length}`, `of ${people.length} · ${people.length - Object.keys(day).filter((id) => people.some((p) => p.id === id)).length} unmarked`) : undefined} />)}
      </Stats>
      <div className="space-y-3 rounded-xl border p-4">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setCam(!cam)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">{cam ? <CameraOff className="size-4" /> : <Camera className="size-4" />}{cam ? t('Tutup kamera', 'Close camera') : t('Scan dengan kamera', 'Scan with camera')}</button>
          <input className={`${inputCls} min-w-0 flex-1 basis-48`} value={code} placeholder={t('atau ketik / scanner USB lalu Enter', 'or type / USB scanner, then Enter')} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && code.trim()) { scan(code); setCode('') } }} />
        </div>
        {cam && <CameraScanner onFound={(r) => scan(r.text)} />}
        {flash && <p className={`rounded-lg px-3 py-2 text-sm font-medium ${flash.ok ? 'bg-green-500/15 text-green-600' : 'bg-red-500/15 text-red-500'}`}>{flash.text}</p>}
      </div>
      <Segmented label={t('Tampilan', 'View')} value={view} options={[{ value: 'day', label: t('hari ini', 'this day') }, { value: 'month', label: t('rekap bulan', 'month recap') }]} onChange={(v) => setView(v as 'day' | 'month')} />
      {view === 'day' ? (
        <div className="space-y-1.5">
          {people.map((p, i) => { const r = day[p.id]; return (
            <div key={p.id} className="flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-sm">
              <span className="w-6 font-mono text-xs text-muted-foreground">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate">{p.name}{r?.at && <span className="ml-2 font-mono text-xs text-muted-foreground">{r.at}</span>}</span>
              {(['H', 'S', 'I', 'A'] as St[]).map((st) => <button key={st} type="button" title={t(...LABEL[st])} onClick={() => mark(p.id, r?.st === st ? null : { st, at: st === 'H' ? r?.at ?? new Date().toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }) : undefined })} className={`size-8 rounded-md border text-xs font-bold ${r?.st === st ? TONE[st] : 'text-muted-foreground'}`}>{st}</button>)}
            </div>) })}
          <button type="button" onClick={restAbsent} className="inline-flex h-9 items-center rounded-lg border px-3 text-sm">{t('Tandai yang belum sebagai Alpa', 'Mark the rest Absent')}</button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border"><table className="w-full text-sm">
          <thead><tr className="bg-muted/50 text-xs"><th className="p-2 text-left">{t('Nama', 'Name')}</th>{(['H', 'S', 'I', 'A'] as St[]).map((st) => <th key={st} className="p-2">{st}</th>)}<th className="p-2">% {t('hadir', 'present')}</th></tr></thead>
          <tbody>{recap.map(({ p, c }) => { const pct = mDays.length ? Math.round((c.H / mDays.length) * 100) : 0; return <tr key={p.id} className="border-t"><td className="p-2">{p.name}</td>{(['H', 'S', 'I', 'A'] as St[]).map((st) => <td key={st} className="p-2 text-center tabular-nums">{c[st] || ''}</td>)}<td className={`p-2 text-center font-medium ${pct < 80 && mDays.length ? 'text-red-500' : ''}`}>{pct}%</td></tr> })}</tbody>
        </table><p className="p-2 text-xs text-muted-foreground">{t(`${mDays.length} hari tercatat di bulan ini`, `${mDays.length} recorded days this month`)}</p></div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void cards()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak kartu QR siswa', 'Print student QR cards')}</button>
        <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />{t('Excel bulan ini', 'Excel for the month')}</button>
      </div>
      <label className="block space-y-1 text-sm"><span>{t(`Daftar siswa (${people.length}): nama; NIS — satu per baris`, `Students (${people.length}): name; ID — one per line`)}</span>
        <textarea rows={5} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={s.text} onChange={(e) => setS({ ...s, text: e.target.value })} /></label>
      <Note>{t('QR berisi NIS siswa, jadi kartu dari Kartu Pelajar & Nametag (dengan QR) juga bisa dipindai. Data absensi tersimpan di perangkat ini saja; simpan Excel tiap akhir bulan sebagai cadangan.', 'The QR holds the student ID, so cards from Student Cards & Name Tags (with QR) scan too. Attendance stays on this device; save the Excel at each month end as a backup.')}</Note>
    </div>
  )
}
