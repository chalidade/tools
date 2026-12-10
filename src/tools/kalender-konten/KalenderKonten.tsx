import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, FileSpreadsheet, FileText, Plus, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BackupBar } from '@/components/tool/BackupBar'
import { SyncPanel } from '@/components/tool/SyncPanel'
import { downloadBlob } from '@/lib/download'
import { locale, useT } from '@/lib/i18n'
import { newId } from '@/lib/local-store'
import { collection, useCollection } from '@/lib/sync'
import { iso, monthGrid, PLATFORMS, STATUS_CLASS, statusName, STATUSES, toExcel, toPdf, type Post, type Status } from './plan'

const COL = 'kalender-konten'
const store = collection<Post>(COL)

export default function KalenderKonten() {
  const t = useT()
  const [posts, loaded] = useCollection<Post>(COL)
  const [month, setMonth] = useState(() => new Date())
  const [edit, setEdit] = useState<Post | null>(null)
  const [filter, setFilter] = useState<string>('all')
  const [dragId, setDragId] = useState<string | null>(null)

  const days = useMemo(() => monthGrid(month), [month])
  const visible = posts.filter((p) => filter === 'all' || p.platform === filter)
  const byDate = useMemo(() => {
    const m = new Map<string, Post[]>()
    for (const p of visible) m.set(p.date, [...(m.get(p.date) ?? []), p].sort((a, b) => a.time.localeCompare(b.time)))
    return m
  }, [visible])
  const today = iso(new Date())
  const monthName = month.toLocaleDateString(locale(), { month: 'long', year: 'numeric' })
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(locale(), { weekday: 'short' }))
  const inMonth = posts.filter((p) => p.date.startsWith(iso(month).slice(0, 7)))

  function blank(date: string): Post {
    return { id: newId(), date, time: '19:00', platform: filter === 'all' ? 'Instagram' : filter, status: 'idea', title: '', caption: '', hashtags: '', updatedAt: Date.now() }
  }

  async function save(p: Post) {
    await store.put(p.id, { ...p, updatedAt: Date.now() })
    setEdit(null)
  }

  async function moveTo(id: string, date: string) {
    const p = posts.find((x) => x.id === id)
    if (p && p.date !== date) await store.put(id, { ...p, date, updatedAt: Date.now() })
  }

  const shift = (n: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1))
  const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button size="icon" variant="outline" aria-label={t('Bulan sebelumnya', 'Previous month')} onClick={() => shift(-1)}>
            <ChevronLeft />
          </Button>
          <p className="min-w-40 text-center text-lg font-semibold capitalize">{monthName}</p>
          <Button size="icon" variant="outline" aria-label={t('Bulan berikutnya', 'Next month')} onClick={() => shift(1)}>
            <ChevronRight />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setMonth(new Date())}>
            {t('Hari ini', 'Today')}
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm" aria-label="Platform">
            <option value="all">{t('Semua platform', 'All platforms')}</option>
            {PLATFORMS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <Button size="sm" onClick={() => setEdit(blank(today))}>
            <Plus />
            {t('Rencana baru', 'New post')}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 text-xs">
        {STATUSES.map((s) => (
          <span key={s} className={`border-l-4 pl-1.5 ${STATUS_CLASS[s]}`}>
            {statusName(s)} ({inMonth.filter((p) => p.status === s).length})
          </span>
        ))}
      </div>

      <div className="overflow-x-auto">
        <div className="grid min-w-[720px] grid-cols-7 gap-px overflow-hidden rounded-2xl border bg-border">
          {weekdays.map((w) => (
            <div key={w} className="bg-muted/60 px-2 py-1.5 text-center font-mono text-[11px] uppercase text-muted-foreground">
              {w}
            </div>
          ))}
          {days.map((d) => {
            const key = iso(d)
            const list = byDate.get(key) ?? []
            const other = d.getMonth() !== month.getMonth()
            return (
              <div
                key={key}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  const id = e.dataTransfer.getData('text/plain') || dragId
                  if (id) void moveTo(id, key)
                  setDragId(null)
                }}
                className={`group min-h-28 space-y-1 bg-card p-1.5 ${other ? 'opacity-50' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className={`grid size-6 place-items-center rounded-full font-mono text-xs ${key === today ? 'bg-brand-fill text-brand-ink' : ''}`}>{d.getDate()}</span>
                  <button
                    type="button"
                    aria-label={t('Tambah di tanggal ini', 'Add on this day')}
                    onClick={() => setEdit(blank(key))}
                    className="rounded p-0.5 text-muted-foreground opacity-0 hover:bg-accent group-hover:opacity-100 focus:opacity-100"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
                {list.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', p.id)
                      setDragId(p.id)
                    }}
                    onClick={() => setEdit(p)}
                    className={`block w-full truncate rounded border border-l-4 bg-background px-1.5 py-1 text-left text-[11px] hover:bg-accent ${STATUS_CLASS[p.status]}`}
                  >
                    <span className="font-mono text-muted-foreground">{p.time}</span> {p.platform.slice(0, 2).toUpperCase()} · {p.title || t('(tanpa judul)', '(untitled)')}
                  </button>
                ))}
              </div>
            )
          })}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {t('Seret rencana ke tanggal lain untuk memindahkannya (di HP: buka lalu ganti tanggalnya).', 'Drag a post to another day to move it (on a phone: open it and change the date).')}
      </p>

      {edit && (
        <div className="space-y-3 rounded-2xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <p className="font-medium">{posts.some((p) => p.id === edit.id) ? t('Ubah rencana', 'Edit post') : t('Rencana baru', 'New post')}</p>
            <Button size="icon" variant="ghost" aria-label={t('Tutup', 'Close')} onClick={() => setEdit(null)}>
              <X />
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <input type="date" className={field} value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} aria-label={t('Tanggal', 'Date')} />
            <input type="time" className={field} value={edit.time} onChange={(e) => setEdit({ ...edit, time: e.target.value })} aria-label={t('Jam', 'Time')} />
            <select className={field} value={edit.platform} onChange={(e) => setEdit({ ...edit, platform: e.target.value })} aria-label="Platform">
              {PLATFORMS.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
            <select className={field} value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as Status })} aria-label="Status">
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {statusName(s)}
                </option>
              ))}
            </select>
          </div>
          <input className={field} placeholder={t('Judul / ide konten', 'Title / content idea')} value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
          <textarea className={field} rows={4} placeholder="Caption" value={edit.caption} onChange={(e) => setEdit({ ...edit, caption: e.target.value })} />
          <input className={field} placeholder="#hashtag" value={edit.hashtags} onChange={(e) => setEdit({ ...edit, hashtags: e.target.value })} />
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void save(edit)}>{t('Simpan', 'Save')}</Button>
            {posts.some((p) => p.id === edit.id) && (
              <Button
                variant="outline"
                onClick={() => {
                  void store.remove(edit.id)
                  setEdit(null)
                }}
              >
                <Trash2 />
                {t('Hapus', 'Delete')}
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" disabled={!inMonth.length} onClick={() => void toExcel(inMonth).then((b) => downloadBlob(b, `kalender-konten-${iso(month).slice(0, 7)}.xlsx`))}>
          <FileSpreadsheet />
          {t('Excel bulan ini', 'Excel for this month')}
        </Button>
        <Button variant="outline" size="sm" disabled={!inMonth.length} onClick={() => void toPdf(inMonth, `${t('Kalender konten', 'Content calendar')} ${monthName}`).then((b) => downloadBlob(b, `kalender-konten-${iso(month).slice(0, 7)}.pdf`))}>
          <FileText />
          {t('PDF bulan ini', 'PDF for this month')}
        </Button>
      </div>
      {loaded && (
        <BackupBar<Post[]>
          tool={COL}
          hasData={posts.length > 0}
          getData={() => posts}
          onRestore={async (data) => {
            await store.remove(...posts.map((p) => p.id))
            await store.putMany(data.map((p) => ({ id: p.id, v: p })))
          }}
        />
      )}
      <SyncPanel toolName={t('Kalender Konten', 'Content Calendar')} />
    </div>
  )
}
