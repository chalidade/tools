import { useState } from 'react'
import { FileDown, Flag, Play, Plus, Printer, RotateCcw, Square, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { fmtDuration, playTone, unlockAudio, useNow, useWakeLock } from '@/lib/alarm'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Evacuation drill timer: teams (floors, departments) with their headcount,
// a start that sounds the alarm, a big running clock, "arrived" per team
// at the assembly point with the number present, a target time, and a
// summary of times, missing people and the slowest team → print or CSV.
// Times come from Date.now(), so a sleeping tab still records correctly.

interface Team { id: string; name: string; members: string; at: number | null; present: string }
interface S { title: string; target: string; teams: Team[]; start: number | null; end: number | null; notes: string }

export default function Drill() {
  const t = useT()
  const [s, setS] = useSaved<S>('simulasi-drill-timer', () => ({ title: 'Simulasi evakuasi kebakaran', target: '5', notes: '', start: null, end: null, teams: [
    { id: rowId(), name: 'Lantai 1 – Produksi', members: '40', at: null, present: '' }, { id: rowId(), name: 'Lantai 2 – Kantor', members: '25', at: null, present: '' }, { id: rowId(), name: 'Gudang', members: '12', at: null, present: '' },
  ] }))
  const running = s.start !== null && s.end === null
  const now = useNow(100, running)
  useWakeLock(running)
  const [sure, setSure] = useState(false)
  const elapsed = s.start === null ? 0 : (s.end ?? now) - s.start
  const target = num(s.target) * 60_000
  const upd = (id: string, p: Partial<Team>) => setS({ ...s, teams: s.teams.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const total = s.teams.reduce((a, x) => a + num(x.members), 0)
  const arrived = s.teams.filter((x) => x.at !== null)
  const present = arrived.reduce((a, x) => a + (x.present === '' ? num(x.members) : num(x.present)), 0)
  const missing = s.teams.reduce((a, x) => a + (x.at !== null && x.present !== '' ? Math.max(0, num(x.members) - num(x.present)) : 0), 0)
  const slowest = arrived.reduce<Team | null>((a, x) => (!a || (x.at ?? 0) > (a.at ?? 0) ? x : a), null)

  const start = () => { unlockAudio(); playTone('bell', 0.7); setTimeout(() => playTone('bell', 0.7), 900); setS({ ...s, start: Date.now(), end: null, teams: s.teams.map((x) => ({ ...x, at: null, present: '' })) }) }
  const stop = () => setS({ ...s, end: Date.now() })
  const arrive = (id: string) => { const at = Date.now(); const next = s.teams.map((x) => (x.id === id ? { ...x, at } : x)); setS({ ...s, teams: next, end: next.every((x) => x.at !== null) ? at : s.end }) }
  const time = (tm: Team) => (tm.at !== null && s.start !== null ? tm.at - s.start : null)
  const startLabel = s.start ? new Date(s.start).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' }) : ''
  const csv = () => downloadBlob(new Blob(['\ufeffregu,jumlah,hadir,waktu_detik,status\n' + s.teams.map((x) => { const d = time(x); return [x.name, x.members, x.present === '' ? x.members : x.present, d === null ? '' : String(Math.round(d / 1000)), d === null ? 'belum tiba' : d <= target ? 'sesuai target' : 'melebihi target'].map((v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(',') }).join('\n')], { type: 'text/csv' }), `drill-${todayIso()}.csv`)
  const print = () => {
    const e = escapeHtml
    printHtml(s.title, `<h1>${e(s.title)}</h1><p>Mulai ${e(startLabel)} · target ${e(s.target)} menit · waktu total ${fmtDuration(elapsed)}</p><table><thead><tr><th>Regu</th><th class="n">Jumlah</th><th class="n">Hadir</th><th class="n">Waktu</th><th>Status</th></tr></thead><tbody>${s.teams.map((x) => { const d = time(x); return `<tr><td>${e(x.name)}</td><td class="n">${e(x.members)}</td><td class="n">${e(x.present === '' ? x.members : x.present)}</td><td class="n">${d === null ? '-' : fmtDuration(d)}</td><td>${d === null ? 'Belum tiba' : d <= target ? 'Sesuai target' : '<b>Melebihi target</b>'}</td></tr>` }).join('')}</tbody></table><p>Total peserta ${total} orang, hadir ${present}, belum terhitung ${Math.max(0, total - present)}.</p>${s.notes ? `<h2>Catatan evaluasi</h2><p style="color:#000">${e(s.notes).replace(/\n/g, '<br>')}</p>` : ''}`)
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2"><Field label={t('Nama simulasi', 'Drill name')} numeric={false} value={s.title} onChange={(v) => setS({ ...s, title: v })} /></div>
        <Field label={t('Target waktu (menit)', 'Target time (min)')} value={s.target} onChange={(v) => setS({ ...s, target: v })} />
      </div>
      <div className={`rounded-xl border p-6 text-center ${running ? (elapsed > target ? 'border-red-500' : 'border-brand-2') : ''}`}>
        <p className={`font-mono text-6xl font-bold tabular-nums sm:text-8xl ${running && elapsed > target ? 'text-red-500' : ''}`}>{fmtDuration(elapsed)}</p>
        <p className="mt-1 text-sm text-muted-foreground">{s.start === null ? t('Belum mulai', 'Not started') : running ? t(`Berjalan · ${arrived.length}/${s.teams.length} regu tiba`, `Running · ${arrived.length}/${s.teams.length} teams in`) : t(`Selesai · mulai ${startLabel}`, `Finished · started ${startLabel}`)}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {!running ? <button type="button" onClick={start} className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-fill px-5 font-medium text-brand-ink"><Play className="size-4" />{s.start === null ? t('Mulai drill (bunyikan alarm)', 'Start drill (sound alarm)') : t('Mulai ulang', 'Restart')}</button>
            : <button type="button" onClick={stop} className="inline-flex h-11 items-center gap-2 rounded-lg border px-5"><Square className="size-4" />{t('Hentikan', 'Stop')}</button>}
        </div>
      </div>
      <div className="space-y-2">
        {s.teams.map((x) => {
          const d = time(x)
          return (
            <div key={x.id} className={`flex flex-wrap items-center gap-2 rounded-lg border p-2 ${d !== null ? (d <= target ? 'border-brand-2/60' : 'border-red-500/60') : ''}`}>
              <input className={`${inputCls} h-9 min-w-0 flex-[2] basis-40 py-1 text-sm`} value={x.name} onChange={(e) => upd(x.id, { name: e.target.value })} aria-label={t('Regu', 'Team')} />
              <label className="flex items-center gap-1 text-xs text-muted-foreground">{t('orang', 'people')}<input className={`${inputCls} h-9 w-16 max-w-16 py-1 text-right text-sm`} inputMode="numeric" value={x.members} onChange={(e) => upd(x.id, { members: e.target.value })} aria-label={t('Jumlah anggota', 'Members')} /></label>
              {d === null ? (
                <button type="button" disabled={!running} onClick={() => arrive(x.id)} className="inline-flex h-9 items-center gap-1 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink disabled:opacity-40"><Flag className="size-4" />{t('Tiba di titik kumpul', 'At assembly point')}</button>
              ) : (
                <>
                  <span className={`w-24 text-right font-mono text-sm font-semibold tabular-nums ${d > target ? 'text-red-500' : 'text-brand-2'}`}>{fmtDuration(d)}</span>
                  <label className="flex items-center gap-1 text-xs text-muted-foreground">{t('hadir', 'present')}<input className={`${inputCls} h-9 w-16 max-w-16 py-1 text-right text-sm`} inputMode="numeric" value={x.present} placeholder={x.members} onChange={(e) => upd(x.id, { present: e.target.value })} aria-label={t('Jumlah hadir', 'Present')} /></label>
                  <button type="button" onClick={() => upd(x.id, { at: null, present: '' })} aria-label={t('Batalkan', 'Undo')} className="text-muted-foreground hover:text-foreground"><RotateCcw className="size-4" /></button>
                </>
              )}
              <button type="button" disabled={running} onClick={() => setS({ ...s, teams: s.teams.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500 disabled:opacity-30"><Trash2 className="size-4" /></button>
            </div>
          )
        })}
        <button type="button" onClick={() => setS({ ...s, teams: [...s.teams, { id: rowId(), name: '', members: '10', at: null, present: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah regu', 'Add team')}</button>
      </div>
      <Stats cols={4}>
        <Stat label={t('Waktu total', 'Total time')} value={fmtDuration(elapsed)} tone={s.start === null ? undefined : elapsed <= target ? 'good' : 'bad'} sub={t(`target ${s.target} menit`, `target ${s.target} min`)} />
        <Stat label={t('Hadir', 'Present')} value={`${present} / ${total}`} tone={missing ? 'bad' : undefined} sub={missing ? t(`${missing} orang belum terhitung`, `${missing} unaccounted`) : undefined} />
        <Stat label={t('Regu terlambat', 'Teams over target')} value={String(arrived.filter((x) => (time(x) ?? 0) > target).length)} />
        <Stat label={t('Regu paling lama', 'Slowest team')} value={slowest ? slowest.name || '–' : '–'} sub={slowest && time(slowest) !== null ? fmtDuration(time(slowest)!) : undefined} />
      </Stats>
      <label className="block space-y-1 text-sm"><span>{t('Catatan evaluasi', 'Debrief notes')}</span><textarea className={`${inputCls} min-h-20`} value={s.notes} onChange={(e) => setS({ ...s, notes: e.target.value })} /></label>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak laporan', 'Print report')}</button>
        <button type="button" onClick={csv} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileDown className="size-4" />CSV</button>
        <button type="button" disabled={running} onBlur={() => setSure(false)} onClick={() => { if (!sure) { setSure(true); return } setSure(false); setS({ ...s, start: null, end: null, teams: s.teams.map((x) => ({ ...x, at: null, present: '' })) }) }} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-40"><RotateCcw className="size-4" />{sure ? t('Yakin? Hasil dihapus', 'Sure? Results are cleared') : t('Kosongkan hasil', 'Clear results')}</button>
      </div>
      <Note>{t('Waktu dihitung dari jam perangkat, jadi tetap benar walau layar sempat mati; hasil tersimpan otomatis. Halaman harus tetap terbuka selama drill dan layar dijaga menyala. Target umum: seluruh gedung kosong dalam 3–5 menit.', 'Times come from the device clock, so they stay right even if the screen sleeps; results save automatically. Keep the page open during the drill; the screen is kept awake. A common target: the whole building clear in 3–5 minutes.')}</Note>
    </div>
  )
}
