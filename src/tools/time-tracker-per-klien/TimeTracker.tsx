import { useState } from 'react'
import { FileSpreadsheet, Play, Plus, Square, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { CopyButton } from '@/components/tool/CopyButton'
import { fmtDuration, useNow } from '@/lib/alarm'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Time tracker per client: clients with an hourly rate, a start/stop timer
// on a project (it keeps running across reloads, since it stores the start
// time), manual entries, and a summary per client for a date range with the
// amount to bill, as Excel or invoice text.

interface Client {
  id: string
  name: string
  rate: string
}
interface Entry {
  id: string
  client: string
  project: string
  note: string
  start: number
  end: number
}
interface State {
  clients: Client[]
  entries: Entry[]
  running: { client: string; project: string; note: string; start: number } | null
}

const hours = (ms: number) => ms / 3_600_000
const isoOf = (ms: number) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function TimeTracker() {
  const t = useT()
  const [s, setS] = useSaved<State>('time-tracker-per-klien', () => ({ clients: [{ id: rowId(), name: 'Klien A', rate: '150.000' }], entries: [], running: null }))
  const now = useNow(1000, !!s.running)
  const [client, setClient] = useState(s.running?.client ?? s.clients[0]?.id ?? '')
  const [project, setProject] = useState(s.running?.project ?? '')
  const [note, setNote] = useState('')
  const [newClient, setNewClient] = useState({ name: '', rate: '' })
  const monthStart = todayIso().slice(0, 8) + '01'
  const [from, setFrom] = useState(monthStart)
  const [to, setTo] = useState(todayIso())
  const [manual, setManual] = useState({ date: todayIso(), hours: '' })
  const cName = (id: string) => s.clients.find((c) => c.id === id)?.name ?? '?'
  const cRate = (id: string) => num(s.clients.find((c) => c.id === id)?.rate ?? '')

  const start = () => client && setS({ ...s, running: { client, project: project.trim(), note: note.trim(), start: Date.now() } })
  const stop = () => {
    if (!s.running) return
    const e: Entry = { id: rowId(), ...s.running, end: Date.now() }
    setS({ ...s, running: null, entries: [e, ...s.entries] })
    setNote('')
  }
  const addManual = () => {
    const h = num(manual.hours)
    if (!client || !h) return
    const startMs = new Date(`${manual.date}T09:00:00`).getTime()
    setS({ ...s, entries: [{ id: rowId(), client, project: project.trim(), note: note.trim(), start: startMs, end: startMs + h * 3_600_000 }, ...s.entries].sort((a, b) => b.start - a.start) })
    setManual({ ...manual, hours: '' })
  }
  const inRange = s.entries.filter((e) => isoOf(e.start) >= from && isoOf(e.start) <= to)
  const perClient = s.clients
    .map((c) => {
      const es = inRange.filter((e) => e.client === c.id)
      const ms = es.reduce((a, e) => a + e.end - e.start, 0)
      const byProject = [...new Set(es.map((e) => e.project || '-'))].map((p) => ({ p, h: hours(es.filter((e) => (e.project || '-') === p).reduce((a, e) => a + e.end - e.start, 0)) }))
      return { c, h: hours(ms), amount: hours(ms) * num(c.rate), byProject }
    })
    .filter((x) => x.h > 0)
  const totalH = perClient.reduce((a, x) => a + x.h, 0)
  const totalAmt = perClient.reduce((a, x) => a + x.amount, 0)
  const dt = (ms: number) => new Date(ms).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  const invoice = (x: (typeof perClient)[number]) => `${t('Rincian jam kerja', 'Time summary')} — ${x.c.name}\n${from} – ${to}\n\n${x.byProject.map((p) => `${p.p}: ${fmt(p.h)} ${t('jam', 'h')}`).join('\n')}\n\n${t('Total', 'Total')}: ${fmt(x.h)} ${t('jam', 'h')} × ${rp(num(x.c.rate))} = ${rp(x.amount)}`
  const exportXlsx = () =>
    saveXlsx(`jam-kerja-${from}-${to}.xlsx`, [
      { name: t('Ringkasan', 'Summary'), rows: [[t('Klien', 'Client'), t('Jam', 'Hours'), t('Tarif/jam', 'Rate/h'), t('Tagihan', 'Amount')], ...perClient.map((x) => [x.c.name, Math.round(x.h * 100) / 100, num(x.c.rate), Math.round(x.amount)]), ['Total', Math.round(totalH * 100) / 100, null, Math.round(totalAmt)]], money: [2, 3] },
      { name: t('Catatan', 'Entries'), rows: [[t('Tanggal', 'Date'), t('Klien', 'Client'), t('Proyek', 'Project'), t('Keterangan', 'Note'), t('Mulai', 'Start'), t('Selesai', 'End'), t('Jam', 'Hours')], ...inRange.map((e) => [isoOf(e.start), cName(e.client), e.project, e.note, new Date(e.start).toLocaleTimeString(locale()), new Date(e.end).toLocaleTimeString(locale()), Math.round(hours(e.end - e.start) * 100) / 100])] },
    ])

  return (
    <div className="space-y-5">
      <div className="space-y-3 rounded-xl border p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Klien', 'Client')}
            <select className={inputCls} value={client} disabled={!!s.running} onChange={(e) => setClient(e.target.value)}>{s.clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </label>
          <Field label={t('Proyek', 'Project')} numeric={false} value={s.running ? s.running.project : project} onChange={setProject} placeholder={t('Desain logo', 'Logo design')} />
          <Field label={t('Keterangan', 'Note')} numeric={false} value={s.running ? s.running.note : note} onChange={setNote} />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {s.running ? (
            <button type="button" onClick={stop} className="inline-flex h-12 items-center gap-2 rounded-lg bg-red-600 px-5 font-medium text-white"><Square className="size-5" />{t('Berhenti', 'Stop')}</button>
          ) : (
            <button type="button" onClick={start} disabled={!client} className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-fill px-5 font-medium text-brand-ink disabled:opacity-50"><Play className="size-5" />{t('Mulai', 'Start')}</button>
          )}
          <p className="font-mono text-4xl font-semibold tabular-nums">{fmtDuration(s.running ? now - s.running.start : 0)}</p>
          {s.running && <p className="text-sm text-muted-foreground">{cName(s.running.client)} · {rp((hours(now - s.running.start)) * cRate(s.running.client))}</p>}
        </div>
        <div className="flex flex-wrap items-end gap-2 border-t pt-3">
          <span className="text-xs text-muted-foreground">{t('Atau catat manual:', 'Or log manually:')}</span>
          <input type="date" className={`${inputCls} w-auto`} value={manual.date} onChange={(e) => setManual({ ...manual, date: e.target.value })} aria-label={t('Tanggal', 'Date')} />
          <div className="w-24"><Field label={t('Jam', 'Hours')} value={manual.hours} onChange={(v) => setManual({ ...manual, hours: v })} placeholder="1,5" /></div>
          <button type="button" onClick={addManual} aria-label={t('Tambah catatan', 'Add entry')} className="inline-flex h-10 items-center rounded-lg border px-3"><Plus className="size-4" /></button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-end gap-2">
          <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Dari', 'From')}<input type="date" className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Sampai', 'To')}<input type="date" className={inputCls} value={to} onChange={(e) => setTo(e.target.value)} /></label>
          <button type="button" onClick={exportXlsx} disabled={!inRange.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><FileSpreadsheet className="size-4" />Excel</button>
        </div>
        <Stats cols={3}>
          <Stat label={t('Total jam', 'Total hours')} value={fmt(totalH)} />
          <Stat label={t('Total tagihan', 'Total to bill')} value={rp(totalAmt)} />
          <Stat label={t('Rata-rata per jam', 'Average per hour')} value={rp(totalH ? totalAmt / totalH : 0)} />
        </Stats>
        {perClient.map((x) => (
          <div key={x.c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-sm">
            <div>
              <p className="font-medium">{x.c.name} · {fmt(x.h)} {t('jam', 'h')} · {rp(x.amount)}</p>
              <p className="text-xs text-muted-foreground">{x.byProject.map((p) => `${p.p} ${fmt(p.h)} ${t('jam', 'h')}`).join(' · ')}</p>
            </div>
            <CopyButton text={invoice(x)} label={t('Salin rincian tagihan', 'Copy invoice text')} variant="outline" />
          </div>
        ))}
      </div>

      {inRange.length > 0 && (
        <ul className="divide-y rounded-xl border text-sm">
          {inRange.slice(0, 100).map((e) => (
            <li key={e.id} className="flex items-center gap-2 p-2">
              <span className="w-32 text-xs text-muted-foreground">{dt(e.start)}</span>
              <span className="flex-1">{cName(e.client)}{e.project && ` · ${e.project}`}{e.note && <span className="text-muted-foreground"> — {e.note}</span>}</span>
              <span className="tabular-nums">{fmtDuration(e.end - e.start)}</span>
              <button type="button" onClick={() => setS({ ...s, entries: s.entries.filter((x) => x.id !== e.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button>
            </li>
          ))}
        </ul>
      )}

      <details className="rounded-xl border p-3 text-sm">
        <summary className="cursor-pointer">{t(`Klien & tarif (${s.clients.length})`, `Clients & rates (${s.clients.length})`)}</summary>
        <div className="mt-3 space-y-2">
          {s.clients.map((c) => (
            <div key={c.id} className="flex items-center gap-2">
              <input className={inputCls} value={c.name} onChange={(e) => setS({ ...s, clients: s.clients.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)) })} aria-label={t('Nama klien', 'Client name')} />
              <input className={`${inputCls} w-40`} inputMode="decimal" value={c.rate} onChange={(e) => setS({ ...s, clients: s.clients.map((x) => (x.id === c.id ? { ...x, rate: e.target.value } : x)) })} aria-label={t('Tarif per jam', 'Hourly rate')} />
              <button type="button" disabled={s.entries.some((e) => e.client === c.id) || s.running?.client === c.id} onClick={() => setS({ ...s, clients: s.clients.filter((x) => x.id !== c.id) })} aria-label={t('Hapus klien', 'Delete client')} className="text-muted-foreground hover:text-red-500 disabled:opacity-30"><Trash2 className="size-4" /></button>
            </div>
          ))}
          <div className="flex items-end gap-2">
            <Field label={t('Klien baru', 'New client')} numeric={false} value={newClient.name} onChange={(v) => setNewClient({ ...newClient, name: v })} />
            <div className="w-40"><Field label={t('Tarif/jam (Rp)', 'Rate/h (Rp)')} value={newClient.rate} onChange={(v) => setNewClient({ ...newClient, rate: v })} /></div>
            <button type="button" onClick={() => { if (!newClient.name.trim()) return; const c = { id: rowId(), name: newClient.name.trim(), rate: newClient.rate }; setS({ ...s, clients: [...s.clients, c] }); setClient(c.id); setNewClient({ name: '', rate: '' }) }} aria-label={t('Tambah klien', 'Add client')} className="inline-flex h-10 items-center rounded-lg bg-brand-fill px-3 text-brand-ink"><Plus className="size-4" /></button>
          </div>
        </div>
      </details>
      <Note>{t('Timer menyimpan jam mulai, jadi tetap menghitung walau halaman ditutup dan dibuka lagi. Semua data tersimpan di perangkat ini.', 'The timer stores its start time, so it keeps counting even if you close and reopen the page. All data stays on this device.')}</Note>
    </div>
  )
}
