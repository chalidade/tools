import { useEffect, useRef, useState } from 'react'
import { Bell, BellOff, Check, Plus, Printer, Trash2, Undo2 } from 'lucide-react'
import { askNotify, backgroundNote, notify, ringUntilStopped, unlockAudio, useNow, useWakeLock } from '@/lib/alarm'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'
import { rowId, useSaved } from '@/lib/use-saved'

// A ward medication round timer: each patient's drugs with a first time and
// an interval give today's due times; the page rings when one falls due and
// a tap marks it given (with the clock time). Times come from Date.now(), so
// a sleeping tab never drifts. Everything stays in this browser.

interface Med { id: string; drug: string; dose: string; route: string; every: number; start: string; since?: number }
interface Pt { id: string; bed: string; name: string; meds: Med[] }
interface State { pts: Pt[]; given: Record<string, number>; alarm: boolean }
const H = 3_600_000
const ROUTES = ['IV', 'PO', 'IM', 'SC', 'Drip', 'Inhalasi', 'Topikal', 'Supp']
const EVERY: [number, string, string][] = [[4, 'tiap 4 jam', 'every 4 h'], [6, 'tiap 6 jam (4×)', 'every 6 h (4×)'], [8, 'tiap 8 jam (3×)', 'every 8 h (3×)'], [12, 'tiap 12 jam (2×)', 'every 12 h (2×)'], [24, 'tiap 24 jam (1×)', 'every 24 h (1×)']]
const inp = 'h-9 rounded-lg border bg-background px-2 text-sm'
const blankMed = (): Med => ({ id: rowId(), drug: '', dose: '', route: 'IV', every: 8, start: '06:00', since: Date.now() })

function dayStart(now: number) {
  const d = new Date(now)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}
/** Due times of a medicine until 24 h from now, starting 12 h back (and no earlier than 2 h before it was added). */
function dueTimes(m: Med, now: number) {
  const [h, mi] = m.start.split(':').map(Number)
  if (!(m.every > 0) || Number.isNaN(h)) return []
  const out: number[] = []
  const d0 = dayStart(now) - 24 * H
  let x = dayStart(now) + (h * 60 + (mi || 0)) * 60_000
  while (x - m.every * H >= d0) x -= m.every * H
  const from = Math.max(now - 12 * H, (m.since ?? 0) - 2 * H)
  for (; x < now + 24 * H; x += m.every * H) if (x >= from) out.push(x)
  return out
}

export default function TimerObat() {
  const t = useT()
  const [st, setSt] = useSaved<State>('timer-obat-pasien', () => ({ pts: [{ id: rowId(), bed: '', name: '', meds: [blankMed()] }], given: {}, alarm: false }))
  const now = useNow(1000)
  const [ringing, setRinging] = useState<string[]>([])
  const stop = useRef<(() => void) | null>(null)
  const rung = useRef(new Set<string>())
  useWakeLock(st.alarm)
  const set = (p: Partial<State>) => setSt((s) => ({ ...s, ...p }))
  const upPt = (id: string, p: Partial<Pt>) => set({ pts: st.pts.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const upMed = (pid: string, mid: string, p: Partial<Med>) => upPt(pid, { meds: st.pts.find((x) => x.id === pid)!.meds.map((m) => (m.id === mid ? { ...m, ...p } : m)) })

  const items = st.pts.flatMap((p) => p.meds.filter((m) => m.drug).flatMap((m) => dueTimes(m, now).map((at) => ({ key: `${m.id}|${at}`, at, p, m, given: st.given[`${m.id}|${at}`] }))))
    .sort((a, b) => a.at - b.at)
  const due = items.filter((x) => !x.given && x.at <= now)
  const next = items.filter((x) => !x.given && x.at > now).slice(0, 12)
  const done = items.filter((x) => x.given).sort((a, b) => b.given - a.given)

  useEffect(() => {
    if (!st.alarm) return
    const fresh = due.filter((x) => !rung.current.has(x.key) && now - x.at < 60_000 * 30)
    if (!fresh.length) return
    fresh.forEach((x) => rung.current.add(x.key))
    setRinging((r) => [...r, ...fresh.map((x) => x.key)])
    if (!stop.current) stop.current = ringUntilStopped('chime')
    notify(t('Waktunya obat', 'Medication due'), fresh.map((x) => `${x.p.bed} ${x.p.name}: ${x.m.drug} ${x.m.dose}`).join('\n'))
  }, [now, st.alarm]) // eslint-disable-line react-hooks/exhaustive-deps

  const silence = () => {
    stop.current?.()
    stop.current = null
    setRinging([])
  }
  const give = (key: string) => {
    set({ given: { ...st.given, [key]: Date.now() } })
    if (ringing.length <= 1) silence()
    else setRinging(ringing.filter((k) => k !== key))
  }
  const undo = (key: string) => {
    const g = { ...st.given }
    delete g[key]
    set({ given: g })
  }
  const toggleAlarm = async () => {
    if (!st.alarm) {
      unlockAudio()
      await askNotify()
      due.forEach((x) => rung.current.add(x.key)) // only new ones ring
    } else silence()
    set({ alarm: !st.alarm })
  }
  const clock = (ms: number) => new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })
  const when = (ms: number) => (dayStart(ms) === dayStart(now) ? clock(ms) : `${new Date(ms).toLocaleDateString(locale(), { weekday: 'short' })} ${clock(ms)}`)
  const row = (x: (typeof items)[number], kind: 'due' | 'next' | 'done') => (
    <li key={x.key} className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-sm ${kind === 'due' ? 'border-red-500/50 bg-red-500/10' : ''} ${ringing.includes(x.key) ? 'animate-pulse' : ''}`}>
      <b className="w-16 font-mono">{when(x.at)}</b>
      <span className="flex-1"><b>{x.p.bed}</b> {x.p.name} · {x.m.drug} {x.m.dose} <span className="text-muted-foreground">{x.m.route}</span></span>
      {kind === 'due' && <span className="text-xs text-red-500">{t(`lewat ${Math.floor((now - x.at) / 60000)} mnt`, `${Math.floor((now - x.at) / 60000)} min late`)}</span>}
      {kind === 'next' && <span className="text-xs text-muted-foreground">{t(`${Math.ceil((x.at - now) / 60000)} mnt lagi`, `in ${Math.ceil((x.at - now) / 60000)} min`)}</span>}
      {kind === 'done' ? <><span className="text-xs text-emerald-600">✓ {clock(x.given)}</span><button type="button" onClick={() => undo(x.key)} aria-label={t('Batalkan', 'Undo')}><Undo2 className="size-4" /></button></>
        : <button type="button" onClick={() => give(x.key)} className="inline-flex items-center gap-1 rounded-lg bg-brand-fill px-2 py-1 text-xs font-medium text-brand-ink"><Check className="size-3.5" />{t('Diberikan', 'Given')}</button>}
    </li>
  )
  const print = () => {
    const d0 = dayStart(now)
    const today = st.pts.flatMap((p) => p.meds.filter((m) => m.drug && m.every > 0).flatMap((m) => {
      const [h, mi] = m.start.split(':').map(Number)
      let x = d0 + ((h || 0) * 60 + (mi || 0)) * 60_000
      while (x - m.every * H >= d0) x -= m.every * H
      const out = []
      for (; x < d0 + 24 * H; x += m.every * H) out.push({ at: x, p, m, given: st.given[`${m.id}|${x}`] })
      return out
    })).sort((a, b) => a.at - b.at)
    printHtml(t('Jadwal obat', 'Medication schedule'), `<h1>${escapeHtml(t('Jadwal Pemberian Obat', 'Medication Administration Schedule'))}</h1><p>${escapeHtml(new Date(now).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</p><table><thead><tr><th>${escapeHtml(t('Jam', 'Time'))}</th><th>Bed</th><th>${escapeHtml(t('Pasien', 'Patient'))}</th><th>${escapeHtml(t('Obat', 'Drug'))}</th><th>${escapeHtml(t('Dosis', 'Dose'))}</th><th>${escapeHtml(t('Rute', 'Route'))}</th><th>${escapeHtml(t('Diberikan', 'Given'))}</th><th>${escapeHtml(t('Paraf', 'Initials'))}</th></tr></thead><tbody>${today.map((x) => `<tr><td>${clock(x.at)}</td><td>${escapeHtml(x.p.bed)}</td><td>${escapeHtml(x.p.name)}</td><td>${escapeHtml(x.m.drug)}</td><td>${escapeHtml(x.m.dose)}</td><td>${escapeHtml(x.m.route)}</td><td>${x.given ? clock(x.given) : ''}</td><td></td></tr>`).join('')}</tbody></table>`)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={toggleAlarm} className={`inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium ${st.alarm ? 'bg-brand-fill text-brand-ink' : 'border'}`}>{st.alarm ? <Bell className="size-4" /> : <BellOff className="size-4" />}{st.alarm ? t('Alarm aktif', 'Alarm on') : t('Nyalakan alarm', 'Turn alarm on')}</button>
        {ringing.length > 0 && <button type="button" onClick={silence} className="h-10 rounded-lg bg-red-600 px-4 text-sm font-medium text-white">{t('Matikan bunyi', 'Silence')}</button>}
        <span className="ml-auto font-mono text-2xl font-bold">{new Date(now).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
      </div>
      {due.length > 0 && <section><p className="mb-1 text-sm font-medium text-red-500">{t('Sudah waktunya / terlambat', 'Due / overdue')} ({due.length})</p><ul className="space-y-1">{due.map((x) => row(x, 'due'))}</ul></section>}
      <section><p className="mb-1 text-sm font-medium">{t('Berikutnya', 'Coming up')}</p>{next.length ? <ul className="space-y-1">{next.map((x) => row(x, 'next'))}</ul> : <p className="text-sm text-muted-foreground">{t('Isi nama obat di bawah untuk mulai.', 'Fill in a drug below to start.')}</p>}</section>
      <details className="rounded-xl border p-3" open>
        <summary className="cursor-pointer text-sm font-medium">{t('Pasien & obat', 'Patients & medicines')} ({st.pts.length})</summary>
        <div className="mt-3 space-y-3">
          {st.pts.map((p) => (
            <div key={p.id} className="space-y-2 rounded-lg border p-2">
              <div className="flex gap-2"><input className={`${inp} w-20`} value={p.bed} onChange={(e) => upPt(p.id, { bed: e.target.value })} placeholder="Bed" aria-label={t('Bed', 'Bed')} /><input className={`${inp} flex-1`} value={p.name} onChange={(e) => upPt(p.id, { name: e.target.value })} placeholder={t('Nama / inisial pasien', 'Patient name / initials')} aria-label={t('Nama pasien', 'Patient name')} /><button type="button" onClick={() => set({ pts: st.pts.filter((x) => x.id !== p.id) })} className="rounded-lg border px-2" aria-label={t('Hapus pasien', 'Remove patient')}><Trash2 className="size-4" /></button></div>
              {p.meds.map((m) => (
                <div key={m.id} className="flex flex-wrap gap-1.5">
                  <input className={`${inp} min-w-32 flex-1`} value={m.drug} onChange={(e) => upMed(p.id, m.id, { drug: e.target.value })} placeholder={t('Obat', 'Drug')} aria-label={t('Nama obat', 'Drug name')} />
                  <input className={`${inp} w-24`} value={m.dose} onChange={(e) => upMed(p.id, m.id, { dose: e.target.value })} placeholder={t('1 g', '1 g')} aria-label={t('Dosis', 'Dose')} />
                  <select className={inp} value={m.route} onChange={(e) => upMed(p.id, m.id, { route: e.target.value })} aria-label={t('Rute', 'Route')}>{ROUTES.map((r) => <option key={r}>{r}</option>)}</select>
                  <select className={inp} value={m.every} onChange={(e) => upMed(p.id, m.id, { every: Number(e.target.value) })} aria-label={t('Interval', 'Interval')}>{EVERY.map(([h, a, b]) => <option key={h} value={h}>{t(a, b)}</option>)}</select>
                  <input type="time" className={inp} value={m.start} onChange={(e) => upMed(p.id, m.id, { start: e.target.value })} aria-label={t('Jam pertama', 'First time')} />
                  <button type="button" onClick={() => upPt(p.id, { meds: p.meds.filter((x) => x.id !== m.id) })} className="rounded-lg border px-2" aria-label={t('Hapus obat', 'Remove drug')}><Trash2 className="size-4" /></button>
                </div>
              ))}
              <button type="button" onClick={() => upPt(p.id, { meds: [...p.meds, blankMed()] })} className="inline-flex items-center gap-1 text-xs text-brand-2"><Plus className="size-3.5" />{t('Tambah obat', 'Add drug')}</button>
            </div>
          ))}
          <button type="button" onClick={() => set({ pts: [...st.pts, { id: rowId(), bed: '', name: '', meds: [blankMed()] }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah pasien', 'Add patient')}</button>
        </div>
      </details>
      {done.length > 0 && <section><p className="mb-1 text-sm font-medium">{t('Sudah diberikan', 'Given')} ({done.length})</p><ul className="space-y-1">{done.slice(0, 20).map((x) => row(x, 'done'))}</ul></section>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm"><Printer className="size-4" />{t('Cetak jadwal hari ini', 'Print today’s schedule')}</button>
        <button type="button" onClick={() => set({ given: {} })} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm text-muted-foreground"><Trash2 className="size-4" />{t('Hapus catatan pemberian', 'Clear given log')}</button>
      </div>
      <p className="text-xs text-muted-foreground">{backgroundNote()} {t('Jam pertama menentukan jadwal harian (mis. 06.00 tiap 8 jam → 06, 14, 22). Tetap ikuti instruksi dokter dan prinsip 6 benar pemberian obat.', 'The first time sets the daily times (e.g. 06:00 every 8 h → 06, 14, 22). Always follow the prescription and the rights of medication administration.')}</p>
    </div>
  )
}
