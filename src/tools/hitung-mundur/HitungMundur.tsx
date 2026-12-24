import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, Link2, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Stage, StageButton, useStage } from '@/components/tool/Stage'
import { PACKAGED } from '@/lib/packaged'
import { canvasBlob, newCanvas } from '@/lib/image'
import { downloadBlob } from '@/lib/download'
import { locale, useT } from '@/lib/i18n'
import { routeQuery } from '@/lib/route'
import { newId } from '@/lib/local-store'
import { formatAt, nextIslamic, nextNewYear, nextYearly, parseAt, readShared, remaining, shareQuery, type CountEvent } from './countdown'

const KEY = 'toowl:hitung-mundur'

function load(): CountEvent[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((e) => e && typeof e.name === 'string' && parseAt(String(e.at))) : []
  } catch {
    return []
  }
}

const pad = (n: number) => String(n).padStart(2, '0')

function drawImage(name: string, r: ReturnType<typeof remaining>, t: (id: string, en: string) => string) {
  const W = 1080
  const H = 1350
  const c = newCanvas(W, H)
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#0d0d0d'
  ctx.fillRect(0, 0, W, H)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const sans = (w: number, px: number) => `${w} ${px}px Geist, system-ui, "Segoe UI", Helvetica, Arial, sans-serif`
  ctx.fillStyle = '#c8f560'
  ctx.font = sans(700, 150)
  ctx.fillText(String(r.days), W / 2, 520)
  ctx.fillStyle = '#ffffff'
  ctx.font = sans(500, 52)
  ctx.fillText(r.past ? t('hari sejak', 'days since') : t('hari lagi', 'days to go'), W / 2, 640)
  ctx.font = sans(700, 76)
  ctx.fillText(name.slice(0, 40) || '…', W / 2, 800)
  ctx.globalAlpha = 0.6
  ctx.font = sans(500, 44)
  ctx.fillText(`${pad(r.hours)} : ${pad(r.minutes)} : ${pad(r.seconds)}`, W / 2, 920)
  // A packaged tool (BASE_URL is the site's full address) puts no credit on another site's image.
  if (!PACKAGED) {
    ctx.font = sans(500, 30)
    ctx.fillText('lab.covatom.com', W / 2, H - 90)
  }
  ctx.globalAlpha = 1
  return c
}

export default function HitungMundur() {
  const t = useT()
  const [events, setEvents] = useState<CountEvent[]>(load)
  const [sel, setSel] = useState<string>('')
  const [now, setNow] = useState(() => new Date())
  const [name, setName] = useState('')
  const [at, setAt] = useState('')
  const [note, setNote] = useState('')
  const stage = useStage({ landscape: false })
  const shared = useRef(false)

  useEffect(() => {
    if (shared.current) return
    shared.current = true
    const s = readShared(routeQuery())
    if (s) {
      const e = { id: newId(), name: s.name, at: s.at }
      setEvents((x) => (x.some((y) => y.name === e.name && y.at === e.at) ? x : [e, ...x]))
      setSel(e.id)
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(events))
    } catch {
      /* private mode: the list lives for this visit only */
    }
  }, [events])

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const current = events.find((e) => e.id === sel) ?? events[0]
  const target = current ? parseAt(current.at) : null
  const r = target ? remaining(target, now) : null

  const presets = useMemo(() => {
    const d = new Date()
    const list: { label: string; date: Date | null }[] = [
      { label: t('Tahun Baru', 'New Year'), date: nextNewYear(d) },
      { label: t('Awal Ramadan', 'Start of Ramadan'), date: nextIslamic(9, 1, d) },
      { label: t('Idulfitri', 'Eid al-Fitr'), date: nextIslamic(10, 1, d) },
      { label: t('Iduladha', 'Eid al-Adha'), date: nextIslamic(12, 10, d) },
      { label: t('Natal', 'Christmas'), date: nextYearly(12, 25, d) },
      { label: t('Kemerdekaan RI', 'Indonesian Independence Day'), date: nextYearly(8, 17, d) },
    ]
    return list.filter((p) => p.date)
  }, [t])

  function add(n: string, a: string) {
    if (!parseAt(a)) {
      setNote(t('Isi tanggal dan jam acara.', 'Enter the event date and time.'))
      return
    }
    const e = { id: newId(), name: n.trim() || t('Acara', 'Event'), at: a }
    setEvents((x) => [e, ...x])
    setSel(e.id)
    setNote('')
    setName('')
    setAt('')
  }

  async function copyLink() {
    if (!current) return
    // Keep the page's own query (e.g. WordPress ?page_id=…) when the tool sits on another site.
    const q = new URLSearchParams(location.search)
    new URLSearchParams(shareQuery(current)).forEach((v, k) => q.set(k, v))
    const url = `${location.origin}${location.pathname}?${q}`
    try {
      await navigator.clipboard.writeText(url)
      setNote(t('Link disalin. Data acara ada di alamat, tidak dikirim ke server.', 'Link copied. The event is in the address; nothing goes to a server.'))
    } catch {
      setNote(url)
    }
  }

  async function saveImage() {
    if (!current || !r) return
    downloadBlob(await canvasBlob(drawImage(current.name, r, t), 'image/png'), 'hitung-mundur.png')
  }

  const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm'
  const cell = (n: number | string, label: string) => (
    <div className="flex flex-col items-center">
      <span className={stage.full ? 'text-[16vw] font-bold leading-none tabular-nums sm:text-[12vw]' : 'text-4xl font-bold tabular-nums sm:text-6xl'}>{n}</span>
      <span className="mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
    </div>
  )

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <Stage stage={stage} title={current?.name ?? ''} className="space-y-3">
        <div className={stage.full ? 'flex flex-1 flex-col items-center justify-center gap-6 text-center' : 'rounded-2xl border bg-card p-6 text-center'}>
          {current && r && target ? (
            <>
              <h2 className={stage.full ? 'text-3xl font-semibold sm:text-5xl' : 'text-xl font-semibold'}>{current.name}</h2>
              <p className="text-sm text-muted-foreground">
                {target.toLocaleString(locale(), { dateStyle: 'full', timeStyle: 'short' })}
              </p>
              <div className={stage.full ? 'flex flex-wrap justify-center gap-[4vw]' : 'mt-4 flex flex-wrap justify-center gap-6'} role="timer" aria-live="off">
                {cell(r.days, t('hari', 'days'))}
                {cell(pad(r.hours), t('jam', 'hours'))}
                {cell(pad(r.minutes), t('menit', 'minutes'))}
                {cell(pad(r.seconds), t('detik', 'seconds'))}
              </div>
              <p className="mt-4 text-sm font-medium">{r.past ? t('Acara sudah lewat. Waktu di atas dihitung sejak acara.', 'This event has passed. The time above is counted since it.') : t('menuju acara', 'until the event')}</p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">{t('Tambahkan acara di samping atau pilih salah satu yang siap pakai.', 'Add an event on the side, or pick a ready-made one.')}</p>
          )}
        </div>
        {!stage.full && current && (
          <div className="flex flex-wrap gap-2">
            <StageButton onClick={() => void stage.enter()} />
            <Button variant="outline" onClick={() => void copyLink()}>
              <Link2 /> {t('Salin link', 'Copy link')}
            </Button>
            <Button variant="outline" onClick={() => void saveImage()}>
              <Download /> {t('Unduh gambar', 'Download image')}
            </Button>
          </div>
        )}
        {!stage.full && note && <p className="text-xs text-muted-foreground">{note}</p>}
      </Stage>

      <div className="h-fit space-y-4 rounded-2xl border bg-card p-4">
        <input className={field} placeholder={t('Nama acara', 'Event name')} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
        <input className={field} type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} aria-label={t('Tanggal dan jam', 'Date and time')} />
        <Button className="w-full" onClick={() => add(name, at)}>
          <Plus /> {t('Tambah acara', 'Add event')}
        </Button>
        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">{t('Siap pakai', 'Ready-made')}</p>
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <button key={p.label} type="button" className="rounded-full border px-3 py-1 text-xs hover:border-brand-2" onClick={() => add(p.label, formatAt(p.date!))}>
                {p.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{t('Lebaran dan Ramadan memakai kalender Umm al-Qura; tanggal resmi Kemenag bisa berbeda sehari.', 'Eid and Ramadan use the Umm al-Qura calendar; the official Kemenag date can differ by a day.')}</p>
        </div>
        {events.length > 0 && (
          <ul className="space-y-1">
            {events.map((e) => {
              const d = parseAt(e.at)!
              const left = remaining(d, now)
              return (
                <li key={e.id} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${e.id === current?.id ? 'border-brand-2' : ''}`}>
                  <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setSel(e.id)}>
                    <span className="block truncate font-medium">{e.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {left.past ? t(`${left.days} hari lalu`, `${left.days} days ago`) : t(`${left.days} hari lagi`, `${left.days} days left`)} · {d.toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </button>
                  <button type="button" aria-label={t('Hapus acara', 'Delete event')} className="text-muted-foreground hover:text-foreground" onClick={() => setEvents((x) => x.filter((y) => y.id !== e.id))}>
                    <Trash2 className="size-4" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        <p className="text-xs text-muted-foreground">{t('Acara tersimpan di perangkat ini saja.', 'Events are saved on this device only.')}</p>
      </div>
    </div>
  )
}
