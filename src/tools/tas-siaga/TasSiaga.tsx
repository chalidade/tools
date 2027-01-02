import { useRef, useState } from 'react'
import { Plus, Printer, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n'
import { useSaved } from '@/lib/use-saved'
import { printElement } from '@/lib/print'
import { cn } from '@/lib/utils'
import { DEFAULTS, GROUPS, daysLeft, expiryState, type Entry, type Group } from './siaga'

const input = 'rounded-lg border bg-background px-2 py-1.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'
const blank = (): Entry[] => DEFAULTS.map(([id]) => ({ id, done: false, exp: '' }))

/** Disaster go-bag checklist: tick items, add your own, date what expires. */
export default function TasSiaga() {
  const t = useT()
  const [entries, setEntries] = useSaved<Entry[]>('tas-siaga:v1', blank, (s, b) => {
    const saved = Array.isArray(s) ? (s as Entry[]).filter((e) => e && typeof e.id === 'string') : []
    const byId = new Map(saved.map((e) => [e.id, e]))
    // built-in items keep their state; ones added later by an update appear unchecked
    const base = b.map((e) => ({ ...e, ...byId.get(e.id) }))
    return [...base, ...saved.filter((e) => e.name && !b.some((x) => x.id === e.id))]
  })
  const [name, setName] = useState('')
  const [group, setGroup] = useState<Group>('tools')
  const sheet = useRef<HTMLDivElement>(null)
  const today = new Date()

  const def = new Map(DEFAULTS.map((d) => [d[0], d]))
  const update = (id: string, patch: Partial<Entry>) => setEntries((es) => es.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  const add = () => {
    const n = name.trim()
    if (!n) return
    setEntries((es) => [...es, { id: 'x' + Math.random().toString(36).slice(2, 8), done: false, exp: '', name: n, group }])
    setName('')
  }

  const view = entries.map((e) => {
    const d = def.get(e.id)
    return { e, label: e.name ?? (d ? t(d[2], d[3]) : e.id), group: (e.name ? e.group : d?.[1]) ?? 'tools', canExpire: d ? d[4] : true, custom: !!e.name }
  })
  const done = view.filter((v) => v.e.done).length
  const alerts = view.filter((v) => v.e.exp && ['expired', 'soon'].includes(expiryState(v.e.exp, today)))

  return (
    <div className="space-y-4">
      <div className="rounded-xl border p-3 text-sm">
        <p className="font-medium">
          {done} / {view.length} {t('siap', 'ready')}
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
          <div className="h-full bg-emerald-600 transition-all" style={{ width: `${view.length ? (done / view.length) * 100 : 0}%` }} />
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="rounded-xl border border-amber-500/50 bg-amber-500/10 p-3 text-sm" role="status">
          <p className="font-medium">{t('Perlu diganti', 'Needs replacing')}</p>
          <ul className="mt-1 list-disc pl-5">
            {alerts.map((v) => {
              const d = daysLeft(v.e.exp, today) ?? 0
              return (
                <li key={v.e.id}>
                  {v.label} —{' '}
                  <b>{d < 0 ? t(`kedaluwarsa ${-d} hari lalu`, `expired ${-d} days ago`) : d === 0 ? t('kedaluwarsa hari ini', 'expires today') : t(`${d} hari lagi`, `${d} days left`)}</b>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div ref={sheet} className="space-y-4">
        <h2 className="hidden text-lg font-bold print:block">{t('Checklist Tas Siaga Bencana', 'Disaster Go-Bag Checklist')}</h2>
        {GROUPS.map(([g, idn, en]) => {
          const rows = view.filter((v) => v.group === g)
          if (!rows.length) return null
          return (
            <section key={g} className="space-y-1">
              <h3 className="text-sm font-semibold">{t(idn, en)}</h3>
              <ul className="divide-y rounded-xl border">
                {rows.map(({ e, label, canExpire, custom }) => {
                  const st = expiryState(e.exp, today)
                  return (
                    <li key={e.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
                      <label className="flex min-w-0 flex-1 basis-60 items-start gap-2 text-sm">
                        <input type="checkbox" className="mt-1" checked={e.done} onChange={(ev) => update(e.id, { done: ev.target.checked })} />
                        <span className={cn(e.done && 'text-muted-foreground line-through')}>{label}</span>
                      </label>
                      {canExpire && (
                        <label className="flex items-center gap-1 text-xs text-muted-foreground">
                          <span className="print-hide">{t('Kedaluwarsa', 'Expires')}</span>
                          <input
                            type="date"
                            value={e.exp}
                            onChange={(ev) => update(e.id, { exp: ev.target.value })}
                            className={cn(input, st === 'expired' && 'print-red border-destructive text-destructive', st === 'soon' && 'print-amber border-amber-500')}
                          />
                        </label>
                      )}
                      {custom && (
                        <Button variant="ghost" size="sm" className="print-hide" aria-label={t('Hapus', 'Delete')} onClick={() => setEntries((es) => es.filter((x) => x.id !== e.id))}>
                          <Trash2 />
                        </Button>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>

      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(ev) => {
          ev.preventDefault()
          add()
        }}
      >
        <input className={cn(input, 'min-w-48 flex-1')} value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Tambah barang sendiri…', 'Add your own item…')} aria-label={t('Nama barang', 'Item name')} />
        <select className={input} value={group} onChange={(e) => setGroup(e.target.value as Group)} aria-label={t('Kelompok', 'Group')}>
          {GROUPS.map(([g, idn, en]) => (
            <option key={g} value={g}>{t(idn, en)}</option>
          ))}
        </select>
        <Button type="submit" disabled={!name.trim()}><Plus /> {t('Tambah', 'Add')}</Button>
      </form>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => sheet.current && printElement(sheet.current)}><Printer /> {t('Cetak', 'Print')}</Button>
        <Button variant="ghost" onClick={() => confirm(t('Hapus semua centang, tanggal, dan barang tambahan?', 'Clear all ticks, dates and added items?')) && setEntries(blank())}>
          <RotateCcw /> {t('Atur ulang', 'Reset')}
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        {t(
          'Daftar ini ringkasan berdasarkan panduan Tas Siaga Bencana dari BNPB (bnpb.go.id) dan daftar kesiapsiagaan umum; cek panduan resmi terbaru dan sesuaikan dengan keluargamu (anak, lansia, penyakit kronis). Tersimpan di perangkat ini saja. Periksa tas tiap 6 bulan.',
          'This list summarises the Tas Siaga Bencana guidance from BNPB (bnpb.go.id) and common preparedness lists; check the latest official guidance and adapt it to your family (children, elders, chronic conditions). Kept on this device only. Check the bag every 6 months.',
        )}
      </p>
    </div>
  )
}
