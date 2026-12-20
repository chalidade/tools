import { useState } from 'react'
import { ArrowDown, ArrowUp, Check, MapPin, MessageCircle, Navigation, Plus, Trash2, X } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { ANTAR_KEY, mapsRoute, mapsSearch, parseLines, waLink, type Stop, type StopState } from './antar'

export default function DaftarAntar() {
  const t = useT()
  const [stops, setStops] = useSaved<Stop[]>(ANTAR_KEY, () => [])
  const [view, setView] = useState<'open' | 'all'>('open')
  const [bulk, setBulk] = useState('')
  const [f, setF] = useState({ resi: '', name: '', address: '', phone: '', cod: '' })

  const upd = (id: string, p: Partial<Stop>) => setStops(stops.map((s) => (s.id === id ? { ...s, ...p } : s)))
  const mark = (id: string, state: StopState) => upd(id, { state, at: state === 'open' ? undefined : Date.now() })
  const move = (id: string, by: number) => {
    const i = stops.findIndex((s) => s.id === id)
    const j = i + by
    if (j < 0 || j >= stops.length) return
    const next = [...stops]
    ;[next[i], next[j]] = [next[j], next[i]]
    setStops(next)
  }
  const add = () => {
    if (!f.address.trim()) return
    setStops([...stops, { id: rowId(), resi: f.resi.trim(), name: f.name.trim(), address: f.address.trim(), phone: f.phone.trim(), cod: num(f.cod), note: '', state: 'open' }])
    setF({ resi: '', name: '', address: '', phone: '', cod: '' })
  }
  const addBulk = () => {
    const more = parseLines(bulk, rowId)
    if (more.length) setStops([...stops, ...more])
    setBulk('')
  }
  const clearDone = () => confirm(t('Hapus semua yang sudah selesai/gagal?', 'Remove all finished and failed stops?')) && setStops(stops.filter((s) => s.state === 'open'))

  const open = stops.filter((s) => s.state === 'open')
  const done = stops.filter((s) => s.state === 'done')
  const failed = stops.filter((s) => s.state === 'failed')
  const codDone = done.reduce((a, s) => a + s.cod, 0)
  const codOpen = open.reduce((a, s) => a + s.cod, 0)
  const route = mapsRoute(stops)
  const list = view === 'open' ? open : stops
  const time = (ms?: number) => (ms ? new Date(ms).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' }) : '')

  return (
    <div className="space-y-5">
      <Stats cols={4}>
        <Stat label={t('Belum diantar', 'To deliver')} value={open.length} />
        <Stat label={t('Terkirim', 'Delivered')} value={done.length} tone="good" />
        <Stat label={t('Gagal', 'Failed')} value={failed.length} tone={failed.length ? 'bad' : undefined} />
        <Stat label={t('COD tertagih', 'COD collected')} value={rp(codDone)} sub={codOpen ? t(`sisa ${rp(codOpen)}`, `${rp(codOpen)} to go`) : undefined} />
      </Stats>

      <div className="flex flex-wrap items-center gap-2">
        <Segmented label="" value={view} onChange={setView} options={[{ value: 'open', label: t('Belum diantar', 'To deliver') }, { value: 'all', label: t('Semua', 'All') }]} />
        {route && <a href={route} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink"><Navigation className="size-4" />{t('Rute di Maps', 'Route in Maps')}{open.length > 10 ? t(' (10 pertama)', ' (first 10)') : ''}</a>}
        {stops.length > open.length && <button type="button" onClick={clearDone} className="ml-auto text-sm text-muted-foreground hover:text-red-500">{t('Hapus yang selesai', 'Clear finished')}</button>}
      </div>

      <ol className="space-y-2">
        {list.map((s) => {
          const idx = stops.indexOf(s)
          return (
            <li key={s.id} className={`rounded-xl border p-3 ${s.state === 'done' ? 'opacity-60' : s.state === 'failed' ? 'border-red-500/40' : ''}`}>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs">{idx + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{s.name || s.address}{s.resi && <span className="ml-2 font-mono text-xs text-muted-foreground">{s.resi}</span>}</p>
                  {s.name && <p className="text-sm text-muted-foreground">{s.address}</p>}
                  <p className="text-sm">
                    {s.cod > 0 && <b className="mr-3">COD {rp(s.cod)}</b>}
                    {s.state !== 'open' && <span className={s.state === 'done' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}>{s.state === 'done' ? t('Terkirim', 'Delivered') : t('Gagal', 'Failed')} {time(s.at)}</span>}
                  </p>
                  <input className="mt-1 w-full rounded-lg border bg-background px-2 py-1 text-sm" placeholder={t('Catatan (patokan, titip tetangga…)', 'Note (landmark, left with neighbour…)')} value={s.note} onChange={(e) => upd(s.id, { note: e.target.value })} />
                </div>
                <div className="flex flex-col gap-1">
                  <button type="button" onClick={() => move(s.id, -1)} aria-label={t('Naik', 'Up')} className="rounded border p-1"><ArrowUp className="size-3.5" /></button>
                  <button type="button" onClick={() => move(s.id, 1)} aria-label={t('Turun', 'Down')} className="rounded border p-1"><ArrowDown className="size-3.5" /></button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-2 pl-10">
                <a href={mapsSearch(s.address)} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs"><MapPin className="size-3.5" />Maps</a>
                {s.phone && <a href={waLink(s.phone, t(`Halo${s.name ? ` ${s.name}` : ''}, saya kurir, paket Anda sedang menuju alamat. Mohon ditunggu ya.`, `Hi${s.name ? ` ${s.name}` : ''}, I’m the courier; your parcel is on its way.`))} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs"><MessageCircle className="size-3.5" />WA</a>}
                {s.state === 'open' ? (
                  <>
                    <button type="button" onClick={() => mark(s.id, 'done')} className="inline-flex h-8 items-center gap-1 rounded-lg bg-brand-fill px-3 text-xs font-medium text-brand-ink"><Check className="size-3.5" />{t('Terkirim', 'Delivered')}</button>
                    <button type="button" onClick={() => mark(s.id, 'failed')} className="inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs"><X className="size-3.5" />{t('Gagal', 'Failed')}</button>
                  </>
                ) : (
                  <button type="button" onClick={() => mark(s.id, 'open')} className="inline-flex h-8 items-center rounded-lg border px-2 text-xs">{t('Batalkan', 'Undo')}</button>
                )}
                <button type="button" onClick={() => setStops(stops.filter((x) => x.id !== s.id))} aria-label={t('Hapus', 'Remove')} className="ml-auto text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
              </div>
            </li>
          )
        })}
        {!list.length && <li className="rounded-xl border p-4 text-center text-sm text-muted-foreground">{stops.length ? t('Semua sudah diantar 🎉', 'All delivered 🎉') : t('Belum ada alamat. Tambahkan di bawah.', 'No addresses yet. Add some below.')}</li>}
      </ol>

      <div className="grid gap-3 rounded-xl border p-4 sm:grid-cols-6">
        <Field label={t('Alamat', 'Address')} numeric={false} value={f.address} onChange={(v) => setF({ ...f, address: v })} className="sm:col-span-6" />
        <Field label={t('Penerima', 'Recipient')} numeric={false} value={f.name} onChange={(v) => setF({ ...f, name: v })} className="sm:col-span-2" />
        <Field label={t('No. HP', 'Phone')} type="tel" value={f.phone} onChange={(v) => setF({ ...f, phone: v })} className="sm:col-span-2" />
        <Field label="COD (Rp)" value={f.cod} onChange={(v) => setF({ ...f, cod: v })} />
        <Field label={t('No. resi', 'Tracking no.')} numeric={false} value={f.resi} onChange={(v) => setF({ ...f, resi: v })} />
        <button type="button" onClick={add} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink sm:col-span-6"><Plus className="size-4" />{t('Tambah alamat', 'Add address')}</button>
      </div>
      <details className="rounded-xl border p-4">
        <summary className="cursor-pointer text-sm font-medium">{t('Tempel banyak alamat sekaligus', 'Paste many addresses at once')}</summary>
        <textarea className={`${inputCls} mt-3 min-h-28 font-mono text-sm`} value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={t('Satu baris satu paket, misalnya:\nBudi, Jl. Merdeka 10 Bandung, 0812xxxx, COD 150000', 'One parcel per line, e.g.:\nBudi, Jl. Merdeka 10 Bandung, 0812xxxx, COD 150000')} />
        <button type="button" onClick={addBulk} className="mt-2 inline-flex h-9 items-center rounded-lg border px-3 text-sm">{t('Tambahkan', 'Add')}</button>
      </details>
      <Note>{t('Urutkan dengan panah, lalu buka rute di Google Maps. Daftar tersimpan di perangkat ini; nominal COD yang terkirim bisa ditarik ke Rekap COD & Setoran.', 'Order the stops with the arrows, then open the route in Google Maps. The list stays on this device; delivered COD amounts can be pulled into COD & Deposit Recap.')}</Note>
    </div>
  )
}
