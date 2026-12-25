import { useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, FileDown, FileSpreadsheet, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { useT } from '@/lib/i18n'
import { daysOff } from '../kalender/holidays'
import { depsFromNumbers, diff, ganttSvg, geometry, plus, rangeOf, schedule, toIso, validIso, type Calendar, type Scale, type Task } from './gantt'

const field = 'block w-full rounded-lg border bg-background px-2 py-1.5 text-sm'
const uid = () => Math.random().toString(36).slice(2, 9)
const today = () => new Date().toLocaleDateString('en-CA')

function sample(): Task[] {
  const d = today()
  const a = uid()
  const b = uid()
  const c = uid()
  const e = uid()
  return [
    { id: a, name: 'Perencanaan', owner: 'Ani', start: d, days: 3, progress: 100, deps: [] },
    { id: b, name: 'Desain', owner: 'Budi', start: d, days: 5, progress: 40, deps: [a] },
    { id: c, name: 'Pengembangan', owner: 'Citra', start: d, days: 8, progress: 0, deps: [b] },
    { id: e, name: 'Peluncuran', owner: '', start: d, days: 0, progress: 0, deps: [c] },
  ]
}

const asIso = (v: unknown): string => {
  if (v instanceof Date) return toIso(Date.UTC(v.getFullYear(), v.getMonth(), v.getDate()))
  const s = String(v ?? '').trim()
  if (validIso(s)) return s
  const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s)
  return m && validIso(`${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`) ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : today()
}

export default function Gantt() {
  const t = useT()
  const [tasks, setTasks] = useState<Task[]>(sample)
  const [scale, setScale] = useState<Scale>('day')
  const [working, setWorking] = useState(true)
  const [withCuti, setWithCuti] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const drag = useRef<{ id: string; x: number; start: string; moved: number } | null>(null)
  const months = t('Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des', 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec').split(' ')

  const cal: Calendar = useMemo(() => {
    const off = new Set<string>()
    const years = new Set<number>()
    for (const k of tasks) if (validIso(k.start)) years.add(+k.start.slice(0, 4))
    for (const y of [...years].flatMap((v) => [v, v + 1])) for (const d of daysOff(y)) if (withCuti || d.kind === 'libur') off.add(d.date)
    return { working, off }
  }, [tasks, working, withCuti])

  const spans = useMemo(() => schedule(tasks, cal), [tasks, cal])
  const model = useMemo(() => {
    const r = rangeOf([...spans.values()], today())
    return { tasks, spans, range: r, scale, cal, today: today(), months, doneLabel: '' }
  }, [tasks, spans, scale, cal, months])
  const svg = useMemo(() => ganttSvg(model), [model])
  const geo = geometry(model)

  const patch = (id: string, p: Partial<Task>) => setTasks((c) => c.map((x) => (x.id === id ? { ...x, ...p } : x)))
  const move = (i: number, d: number) =>
    setTasks((c) => {
      const j = i + d
      if (j < 0 || j >= c.length) return c
      const n = [...c]
      ;[n[i], n[j]] = [n[j], n[i]]
      return n
    })
  const remove = (id: string) => setTasks((c) => c.filter((x) => x.id !== id).map((x) => ({ ...x, deps: x.deps.filter((d) => d !== id) })))

  // Dragging a bar shifts the task's own start; a predecessor still holds it back.
  function down(e: React.PointerEvent<HTMLDivElement>) {
    const el = (e.target as Element).closest('[data-bar]')
    const id = el?.getAttribute('data-bar')
    const task = tasks.find((x) => x.id === id)
    if (!id || !task) return
    drag.current = { id, x: e.clientX, start: spans.get(id)?.start ?? task.start, moved: 0 }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function moveDrag(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) return
    const days = Math.round((e.clientX - d.x) / geo.px)
    if (days !== d.moved) {
      d.moved = days
      patch(d.id, { start: plus(d.start, days) })
    }
  }
  const up = () => (drag.current = null)

  async function excel() {
    const { buildWorkbook } = await import('../merge-excel/io')
    const idx = new Map(tasks.map((x, i) => [x.id, i + 1]))
    const blob = await buildWorkbook([
      {
        name: 'Gantt',
        headers: [t('Tugas', 'Task'), t('PJ', 'Owner'), t('Mulai', 'Start'), t('Durasi', 'Days'), t('Progres', 'Progress'), t('Bergantung', 'Depends on'), t('Selesai', 'End')],
        rows: tasks.map((x) => [x.name, x.owner, spans.get(x.id)?.start ?? x.start, x.days, x.progress, x.deps.map((d) => idx.get(d)).filter(Boolean).join(', '), spans.get(x.id)?.end ?? '']),
      },
    ])
    downloadBlob(blob, 'gantt.xlsx')
  }

  async function load(files: File[]) {
    setError('')
    try {
      const { readFile } = await import('../merge-excel/io')
      const [tab] = await readFile(files[0])
      const col = (re: RegExp, d: number) => {
        const i = tab.headers.findIndex((h) => re.test(h))
        return i >= 0 ? i : d
      }
      const c = { name: col(/tugas|task|nama|name/i, 0), owner: col(/pj|owner|penanggung|assignee/i, 1), start: col(/mulai|start/i, 2), days: col(/durasi|days|duration|hari/i, 3), pr: col(/progres|progress/i, 4), dep: col(/bergantung|depend|predecessor/i, 5) }
      const ids = tab.rows.map(() => uid())
      setTasks(
        tab.rows
          .map((r, i): Task => ({
            id: ids[i],
            name: String(r[c.name] ?? '').trim(),
            owner: String(r[c.owner] ?? '').trim(),
            start: asIso(r[c.start]),
            days: Math.max(0, Math.round(Number(r[c.days]) || 0)),
            progress: Math.max(0, Math.min(100, Math.round(Number(r[c.pr]) || 0))),
            deps: depsFromNumbers(String(r[c.dep] ?? ''), ids),
          }))
          .filter((x) => x.name),
      )
    } catch {
      setError(t('File tidak bisa dibaca.', "Couldn't read that file."))
    }
  }

  async function image(kind: 'png' | 'pdf') {
    setBusy(kind)
    setError('')
    try {
      const x = await import('../bagan/export')
      const blob = kind === 'png' ? await x.svgToPng(svg, geo.width, geo.height) : await x.svgToPdf(svg, geo.width, geo.height)
      downloadBlob(blob, `gantt.${kind}`)
    } catch {
      setError(t('Gagal membuat berkas.', "Couldn't create the file."))
    }
    setBusy('')
  }

  return (
    <div className="space-y-5">
      <section className="space-y-3 rounded-2xl border p-4">
        <div className="hidden gap-2 px-1 text-[11px] font-medium text-muted-foreground sm:grid sm:grid-cols-[1.6rem_1fr_7rem_9rem_4rem_4rem_5rem_6.5rem]">
          <span>#</span>
          <span>{t('Tugas', 'Task')}</span>
          <span>{t('PJ', 'Owner')}</span>
          <span>{t('Mulai', 'Start')}</span>
          <span>{t('Hari', 'Days')}</span>
          <span>%</span>
          <span>{t('Setelah #', 'After #')}</span>
          <span />
        </div>
        {tasks.map((k, i) => (
          <div key={k.id} className="grid grid-cols-2 items-center gap-2 rounded-xl bg-muted/30 p-2 sm:grid-cols-[1.6rem_1fr_7rem_9rem_4rem_4rem_5rem_6.5rem] sm:bg-transparent sm:p-0">
            <span className="text-xs text-muted-foreground">{i + 1}</span>
            <input className={field} aria-label={t('Tugas', 'Task')} value={k.name} onChange={(e) => patch(k.id, { name: e.target.value })} />
            <input className={field} aria-label={t('PJ', 'Owner')} placeholder={t('PJ', 'Owner')} value={k.owner} onChange={(e) => patch(k.id, { owner: e.target.value })} />
            <input type="date" className={field} aria-label={t('Mulai', 'Start')} value={spans.get(k.id)?.start ?? k.start} onChange={(e) => validIso(e.target.value) && patch(k.id, { start: e.target.value })} />
            <input type="number" min={0} className={field} aria-label={t('Durasi (hari, 0 = milestone)', 'Days (0 = milestone)')} title={t('0 = milestone', '0 = milestone')} value={k.days} onChange={(e) => patch(k.id, { days: Math.max(0, Math.round(+e.target.value || 0)) })} />
            <input type="number" min={0} max={100} className={field} aria-label={t('Progres', 'Progress')} value={k.progress} onChange={(e) => patch(k.id, { progress: Math.max(0, Math.min(100, Math.round(+e.target.value || 0))) })} />
            <input
              className={field}
              aria-label={t('Setelah tugas nomor', 'After task number')}
              placeholder="1, 3"
              defaultValue={k.deps.map((d) => tasks.findIndex((x) => x.id === d) + 1).filter((n) => n > 0).join(', ')}
              key={`${k.id}-${tasks.map((x) => x.id).join()}`}
              onBlur={(e) => patch(k.id, { deps: depsFromNumbers(e.target.value, tasks.map((x) => x.id)).filter((d) => d !== k.id) })}
            />
            <span className="col-span-2 flex justify-end sm:col-span-1">
              <Button variant="ghost" size="icon" aria-label={t('Naik', 'Up')} disabled={i === 0} onClick={() => move(i, -1)}>
                <ArrowUp />
              </Button>
              <Button variant="ghost" size="icon" aria-label={t('Turun', 'Down')} disabled={i === tasks.length - 1} onClick={() => move(i, 1)}>
                <ArrowDown />
              </Button>
              <Button variant="ghost" size="icon" aria-label={t('Hapus', 'Remove')} onClick={() => remove(k.id)}>
                <Trash2 />
              </Button>
            </span>
          </div>
        ))}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setTasks((c) => [...c, { id: uid(), name: '', owner: '', start: c.length ? (spans.get(c[c.length - 1].id)?.end ?? today()) : today(), days: 3, progress: 0, deps: [] }])}>
            <Plus /> {t('Tambah tugas', 'Add task')}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setTasks([])}>
            {t('Kosongkan', 'Clear')}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          {t(
            'Tugas dengan "Setelah #" mulai sehari setelah tugas itu selesai. Durasi 0 = milestone. Seret batang di bagan untuk menggeser tanggal mulai.',
            'A task with "After #" starts the day after that task ends. Days 0 = milestone. Drag a bar in the chart to move its start date.',
          )}
        </p>
      </section>

      <section className="flex flex-wrap items-end gap-4">
        <Segmented
          label={t('Skala', 'Scale')}
          value={scale}
          onChange={setScale}
          options={[
            { value: 'day', label: t('Hari', 'Day') },
            { value: 'week', label: t('Minggu', 'Week') },
            { value: 'month', label: t('Bulan', 'Month') },
          ]}
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={working} onChange={(e) => setWorking(e.target.checked)} />
          {t('Lewati akhir pekan dan libur nasional', 'Skip weekends and public holidays')}
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={withCuti} disabled={!working} onChange={(e) => setWithCuti(e.target.checked)} />
          {t('Termasuk cuti bersama', 'Include joint leave')}
        </label>
      </section>

      {error && <ErrorNote message={error} />}
      {tasks.length > 0 && (
        <section className="space-y-3">
          <div
            className="touch-pan-x overflow-auto rounded-xl border bg-white p-1"
            onPointerDown={down}
            onPointerMove={moveDrag}
            onPointerUp={up}
            onPointerCancel={up}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
          <p className="text-xs text-muted-foreground">
            {t('Selesai paling akhir', 'Last end')}: {[...spans.values()].reduce((a, s) => (s.end > a ? s.end : a), '')} · {diff([...spans.values()].reduce((a, s) => (s.start < a ? s.start : a), '9999-12-31'), [...spans.values()].reduce((a, s) => (s.end > a ? s.end : a), '')) + 1} {t('hari kalender', 'calendar days')}
          </p>
        </section>
      )}
      <div className="flex flex-wrap gap-2">
        <Button disabled={!tasks.length || !!busy} onClick={() => image('png')}>
          <FileDown /> {busy === 'png' ? t('Membuat…', 'Creating…') : 'PNG'}
        </Button>
        <Button variant="outline" disabled={!tasks.length || !!busy} onClick={() => image('pdf')}>
          <FileDown /> {busy === 'pdf' ? t('Membuat…', 'Creating…') : 'PDF'}
        </Button>
        <Button variant="outline" disabled={!tasks.length} onClick={excel}>
          <FileSpreadsheet /> {t('Ekspor Excel', 'Export Excel')}
        </Button>
      </div>
      <FileDrop accept=".xlsx,.csv" label={t('Tarik Excel/CSV tugas ke sini (impor)', 'Drop an Excel/CSV of tasks here (import)')} onFiles={load} />
    </div>
  )
}
