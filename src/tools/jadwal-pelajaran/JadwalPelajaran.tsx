import { useMemo, useRef, useState } from 'react'
import { Download, ImageDown, Plus, Printer, Trash2, TriangleAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { canvasBlob } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { printElement } from '@/lib/print'
import { rowId, useSaved } from '@/lib/use-saved'
import { byDay, clashes, colorIndex, shownDays, THEMES, toMin, valid, type Entry } from './schedule'

const field = 'block w-full rounded-lg border bg-background px-3 py-2 text-sm'
const DAYS_ID = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
const DAYS_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

interface Saved {
  title: string
  theme: string
  weekend: boolean
  entries: Entry[]
}

const blank = (): Saved => ({ title: '', theme: 'pastel', weekend: false, entries: [] })

export default function JadwalPelajaran() {
  const t = useT()
  const [s, setS] = useSaved<Saved>('tools:jadwal-pelajaran', blank, (stored, b) => {
    const x = stored as Partial<Saved> | null
    return x && Array.isArray(x.entries) ? { ...b, ...x } : b
  })
  const [draft, setDraft] = useState({ day: 0, start: '07:00', end: '07:45', subject: '', room: '', teacher: '' })
  const printRef = useRef<HTMLDivElement>(null)
  const theme = THEMES.find((x) => x.id === s.theme) ?? THEMES[0]
  const days = useMemo(() => shownDays(s.entries, s.weekend), [s.entries, s.weekend])
  const clash = useMemo(() => clashes(s.entries), [s.entries])
  const dayName = (d: number) => (t(DAYS_ID[d], DAYS_EN[d]))
  const bad = !valid({ id: '', ...draft }) && draft.subject.trim() !== ''

  function add() {
    if (!valid({ id: '', ...draft })) return
    setS({ ...s, entries: [...s.entries, { id: rowId(), ...draft, subject: draft.subject.trim() }] })
    // Next slot starts where this one ended, same length.
    const len = toMin(draft.end) - toMin(draft.start)
    const next = toMin(draft.end)
    const hh = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
    setDraft({ ...draft, start: hh(next), end: hh(next + len), subject: '', room: '', teacher: '' })
  }

  async function png() {
    const W = 1080
    const rowH = 118
    const rows = days.reduce((n, d) => n + 1 + Math.max(1, byDay(s.entries, d).length), 0)
    const H = Math.max(1920, 220 + rows * rowH * 0.9 + 80)
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const g = c.getContext('2d')!
    g.fillStyle = theme.bg
    g.fillRect(0, 0, W, H)
    g.textBaseline = 'alphabetic'
    g.fillStyle = theme.ink
    g.font = '700 64px system-ui, sans-serif'
    g.fillText(s.title.trim() || t('Jadwal Pelajaran', 'Class timetable'), 60, 130, W - 120)
    let y = 200
    for (const d of days) {
      g.fillStyle = theme.muted
      g.font = '600 30px system-ui, sans-serif'
      g.fillText(dayName(d).toUpperCase(), 60, y + 30)
      y += 52
      const list = byDay(s.entries, d)
      if (!list.length) {
        g.font = '28px system-ui, sans-serif'
        g.fillText('–', 60, y + 40)
        y += 70
      }
      for (const e of list) {
        g.fillStyle = theme.colors[colorIndex(e.subject, theme.colors.length)]
        g.beginPath()
        g.roundRect(60, y, W - 120, 92, 20)
        g.fill()
        g.fillStyle = theme.ink
        g.font = '600 32px system-ui, sans-serif'
        g.fillText(e.subject, 90, y + 42, W - 420)
        g.font = '24px system-ui, sans-serif'
        g.fillText([e.room, e.teacher].filter(Boolean).join(' · '), 90, y + 76, W - 420)
        g.textAlign = 'right'
        g.font = '600 28px system-ui, sans-serif'
        g.fillText(`${e.start}–${e.end}`, W - 90, y + 56)
        g.textAlign = 'left'
        y += 106
      }
      y += 24
    }
    const out = document.createElement('canvas')
    out.width = W
    out.height = Math.max(Math.min(H, y + 40), 1920)
    const og = out.getContext('2d')!
    og.fillStyle = theme.bg
    og.fillRect(0, 0, out.width, out.height)
    og.drawImage(c, 0, 0)
    downloadBlob(await canvasBlob(out), 'jadwal-pelajaran.png')
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label className="space-y-1 text-sm">
          <span className="text-xs font-medium text-muted-foreground">{t('Judul', 'Title')}</span>
          <input className={field} value={s.title} placeholder={t('mis. Jadwal Kelas 7A', 'e.g. Class 7A timetable')} onChange={(e) => setS({ ...s, title: e.target.value })} />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-xs font-medium text-muted-foreground">{t('Tema', 'Theme')}</span>
          <select className={field} value={s.theme} onChange={(e) => setS({ ...s, theme: e.target.value })}>
            {THEMES.map((x) => (
              <option key={x.id} value={x.id}>{t(...x.name)}</option>
            ))}
          </select>
        </label>
        <label className="flex items-end gap-2 pb-2 text-sm">
          <input type="checkbox" checked={s.weekend} onChange={(e) => setS({ ...s, weekend: e.target.checked })} />
          {t('Tampilkan Sabtu–Minggu', 'Show Sat–Sun')}
        </label>
      </div>

      <div className="space-y-2 rounded-2xl border bg-card p-3">
        <div className="grid gap-2 sm:grid-cols-[auto_auto_auto_1fr]">
          <select aria-label={t('Hari', 'Day')} className={field} value={draft.day} onChange={(e) => setDraft({ ...draft, day: +e.target.value })}>
            {DAYS_ID.map((_, d) => (
              <option key={d} value={d}>{dayName(d)}</option>
            ))}
          </select>
          <input aria-label={t('Mulai', 'Start')} type="time" className={field} value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} />
          <input aria-label={t('Selesai', 'End')} type="time" className={field} value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })} />
          <input className={field} value={draft.subject} placeholder={t('Mata pelajaran / kuliah', 'Subject / course')} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && add()} />
        </div>
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <input className={field} value={draft.room} placeholder={t('Ruang', 'Room')} onChange={(e) => setDraft({ ...draft, room: e.target.value })} />
          <input className={field} value={draft.teacher} placeholder={t('Guru / dosen', 'Teacher / lecturer')} onChange={(e) => setDraft({ ...draft, teacher: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && add()} />
          <Button onClick={add} disabled={!valid({ id: '', ...draft })}><Plus className="size-4" /> {t('Tambah', 'Add')}</Button>
        </div>
        {bad && <p className="text-xs text-destructive">{t('Jam selesai harus setelah jam mulai.', 'End time must be after start time.')}</p>}
      </div>

      {clash.size > 0 && (
        <p className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm">
          <TriangleAlert className="size-4 shrink-0 text-destructive" />
          {t('Ada jam yang bertabrakan (ditandai merah).', 'Some times overlap (marked red).')}
        </p>
      )}

      <div ref={printRef} className="space-y-4 rounded-2xl border p-4" style={{ background: theme.bg, color: theme.ink }}>
        <h3 className="text-xl font-semibold">{s.title.trim() || t('Jadwal Pelajaran', 'Class timetable')}</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {days.map((d) => {
            const list = byDay(s.entries, d)
            return (
              <section key={d} className="space-y-1.5">
                <h4 className="text-xs font-semibold uppercase tracking-wide" style={{ color: theme.muted }}>{dayName(d)}</h4>
                {list.length === 0 && <p className="text-sm" style={{ color: theme.muted }}>–</p>}
                {list.map((e) => (
                  <div
                    key={e.id}
                    className={`group flex items-start gap-2 rounded-xl px-3 py-2 text-sm ${clash.has(e.id) ? 'ring-2 ring-red-500 print-red' : ''}`}
                    style={{ background: theme.colors[colorIndex(e.subject, theme.colors.length)], color: theme.ink }}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">{e.subject}</div>
                      <div className="text-xs opacity-80">{[e.room, e.teacher].filter(Boolean).join(' · ')}</div>
                    </div>
                    <div className="shrink-0 text-xs font-medium tabular-nums">{e.start}–{e.end}</div>
                    <button type="button" aria-label={t('Hapus', 'Delete')} className="print-hide shrink-0 opacity-60 hover:opacity-100" onClick={() => setS({ ...s, entries: s.entries.filter((x) => x.id !== e.id) })}>
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </section>
            )
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={png} disabled={!s.entries.some(valid)}><ImageDown className="size-4" /> {t('Simpan gambar HP (PNG)', 'Save phone image (PNG)')}</Button>
        <Button variant="outline" onClick={() => printRef.current && printElement(printRef.current, 'landscape')} disabled={!s.entries.some(valid)}><Printer className="size-4" /> {t('Cetak / simpan PDF', 'Print / save PDF')}</Button>
        <Button variant="outline" onClick={() => downloadBlob(new Blob([JSON.stringify(s)], { type: 'application/json' }), 'jadwal-pelajaran.json')}><Download className="size-4" /> {t('Cadangan', 'Backup')}</Button>
        <label className="inline-flex cursor-pointer items-center rounded-md border px-3 text-sm hover:bg-muted">
          {t('Pulihkan', 'Restore')}
          <input type="file" accept=".json" hidden onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (!f) return
            try {
              const x = JSON.parse(await f.text()) as Saved
              if (Array.isArray(x.entries)) setS({ ...blank(), ...x })
            } catch { /* not a backup */ }
          }} />
        </label>
      </div>
      <p className="text-xs text-muted-foreground">{t('Jadwal tersimpan di perangkat ini saja.', 'The timetable stays on this device only.')}</p>
    </div>
  )
}
