import { useState } from 'react'
import { LogIn, LogOut, Printer } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { printReceipt } from '@/tools/nota-laundry/receipt'

// Parking tickets: numbered tickets with plate, vehicle type and time in,
// printed on a 58/80 mm roll with a QR of the number; at the exit the
// duration and fee (first hour, each next hour, daily cap or flat rate).

type Kind = 'motor' | 'mobil'
interface Rate {
  first: number
  next: number
  cap: number
  flat: number
}
interface Ticket {
  no: number
  plate: string
  kind: Kind
  in: number // ms
  out?: number
  fee?: number
}
interface Lot {
  name: string
  width: 58 | 80
  flatMode: boolean
  rates: Record<Kind, Rate>
  next: number
  tickets: Ticket[]
}

function fee(r: Rate, flat: boolean, ms: number) {
  if (flat) return r.flat
  const hours = Math.max(1, Math.ceil(ms / 3600000))
  const days = Math.floor((hours - 1) / 24)
  const restHours = hours - days * 24
  const day = r.first + Math.max(0, restHours - 1) * r.next
  const perDay = r.cap ? Math.min(r.cap, day) : day
  const fullDay = r.cap || r.first + 23 * r.next
  return days * fullDay + perDay
}

export default function Parkir() {
  const t = useT()
  const [lot, setLot] = useSaved<Lot>('karcis-parkir', () => ({
    name: '',
    width: 58,
    flatMode: false,
    rates: { motor: { first: 2000, next: 1000, cap: 10000, flat: 2000 }, mobil: { first: 5000, next: 3000, cap: 30000, flat: 5000 } },
    next: 1,
    tickets: [],
  }))
  const [kind, setKind] = useState<Kind>('motor')
  const [plate, setPlate] = useState('')
  const [exitNo, setExitNo] = useState('')
  const [shown, setShown] = useState<Ticket | null>(null)
  const [settings, setSettings] = useState(false)
  const noText = (n: number) => String(n).padStart(5, '0')
  const at = (ms: number) => new Date(ms).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  const dur = (ms: number) => {
    const m = Math.max(0, Math.round(ms / 60000))
    return `${Math.floor(m / 60)} ${t('jam', 'h')} ${m % 60} ${t('mnt', 'min')}`
  }
  const inside = lot.tickets.filter((x) => !x.out)
  const today = lot.tickets.filter((x) => x.out && new Date(x.out).toDateString() === new Date().toDateString())
  const label = (k: Kind) => (k === 'motor' ? t('Motor', 'Motorbike') : t('Mobil', 'Car'))
  const r = lot.rates

  async function printTicket(x: Ticket) {
    const { qrMatrix, toSvg } = await import('@/tools/qr/render')
    const svg = toSvg(await qrMatrix(`PARKIR:${x.no}`, 'M'), { fg: '#000', bg: '#fff', margin: 1, style: 'square', logo: null })
    const rate = lot.flatMode ? rp(r[x.kind].flat) : `${rp(r[x.kind].first)} ${t('jam pertama', 'first hour')}, +${rp(r[x.kind].next)}/${t('jam', 'h')}`
    printReceipt(
      `Karcis ${noText(x.no)}`,
      `<h1>${escapeHtml(lot.name || t('KARCIS PARKIR', 'PARKING TICKET'))}</h1><hr><p class="c big">No. ${noText(x.no)}</p><p class="c b" style="font-size:1.6em">${escapeHtml(x.plate || '—')}</p><p class="c">${label(x.kind)}</p><p class="c">${t('Masuk', 'In')}: ${at(x.in)}</p><div style="width:60%;margin:4px auto">${svg}</div><p class="c">${rate}</p><hr><p class="c">${t('Simpan karcis ini. Kehilangan karcis dikenakan denda. Kehilangan barang di kendaraan bukan tanggung jawab pengelola.', 'Keep this ticket. A lost ticket is fined. We are not liable for items left in vehicles.')}</p>`,
      lot.width,
    )
  }
  const enter = (print: boolean) => {
    const x: Ticket = { no: lot.next, plate: plate.toUpperCase().trim(), kind, in: Date.now() }
    setLot({ ...lot, next: lot.next + 1, tickets: [...lot.tickets.slice(-2000), x] })
    setPlate('')
    if (print) void printTicket(x)
  }
  const find = (q: string) => {
    const s = q.trim().toUpperCase().replace(/^PARKIR:/, '')
    if (!s) return null
    return inside.find((x) => String(x.no) === String(Number(s)) || x.plate.replace(/\s/g, '') === s.replace(/\s/g, '')) ?? null
  }
  const exitT = find(exitNo)
  const now = Date.now()
  const pay = (x: Ticket) => {
    const out = Date.now()
    const done = { ...x, out, fee: fee(r[x.kind], lot.flatMode, out - x.in) }
    setLot({ ...lot, tickets: lot.tickets.map((y) => (y.no === x.no ? done : y)) })
    setShown(done)
    setExitNo('')
  }
  const rateField = (k: Kind, f: keyof Rate, l: string) => <Field label={`${label(k)}: ${l}`} value={String(r[k][f])} onChange={(v) => setLot({ ...lot, rates: { ...r, [k]: { ...r[k], [f]: num(v) } } })} />

  return (
    <div className="space-y-5">
      <Stats cols={3}>
        <Stat label={t('Kendaraan di dalam', 'Vehicles inside')} value={inside.length} sub={`${inside.filter((x) => x.kind === 'motor').length} ${t('motor', 'bikes')} · ${inside.filter((x) => x.kind === 'mobil').length} ${t('mobil', 'cars')}`} />
        <Stat label={t('Pendapatan hari ini', 'Today’s takings')} value={rp(today.reduce((a, x) => a + (x.fee ?? 0), 0))} sub={t(`${today.length} keluar`, `${today.length} out`)} />
        <Stat label={t('Karcis berikutnya', 'Next ticket')} value={noText(lot.next)} />
      </Stats>

      <div className="space-y-3 rounded-xl border p-4">
        <p className="flex items-center gap-2 font-semibold"><LogIn className="size-4" />{t('Masuk', 'Entry')}</p>
        <div className="flex flex-wrap items-end gap-3">
          <Segmented label={t('Kendaraan', 'Vehicle')} value={kind} onChange={setKind} options={[{ value: 'motor', label: label('motor') }, { value: 'mobil', label: label('mobil') }]} />
          <Field label={t('Plat nomor (opsional)', 'Plate (optional)')} numeric={false} value={plate} onChange={setPlate} placeholder="B 1234 XYZ" className="min-w-40 flex-1" />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => enter(true)} className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak karcis', 'Print ticket')}</button>
          <button type="button" onClick={() => enter(false)} className="h-11 rounded-lg border px-3 text-sm">{t('Catat tanpa cetak', 'Log without printing')}</button>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border p-4">
        <p className="flex items-center gap-2 font-semibold"><LogOut className="size-4" />{t('Keluar', 'Exit')}</p>
        <input className={inputCls} value={exitNo} onChange={(e) => setExitNo(e.target.value)} placeholder={t('Nomor karcis atau plat (pemindai QR/barcode USB juga bisa)', 'Ticket number or plate (a USB QR/barcode scanner works too)')} onKeyDown={(e) => e.key === 'Enter' && exitT && pay(exitT)} />
        {exitT && (
          <div className="flex flex-wrap items-center gap-3 rounded-lg bg-muted/50 p-3">
            <span className="flex-1 text-sm"><b>{noText(exitT.no)}</b> {exitT.plate} · {label(exitT.kind)} · {t('masuk', 'in')} {at(exitT.in)} · {dur(now - exitT.in)}</span>
            <b className="text-2xl tabular-nums">{rp(fee(r[exitT.kind], lot.flatMode, now - exitT.in))}</b>
            <button type="button" onClick={() => pay(exitT)} className="h-10 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">{t('Bayar & keluar', 'Pay & exit')}</button>
          </div>
        )}
        {exitNo.trim() && !exitT && <p className="text-sm text-muted-foreground">{t('Tidak ada kendaraan dengan nomor/plat itu di dalam.', 'No vehicle with that number or plate is inside.')}</p>}
        {shown && <p className="text-sm text-emerald-600 dark:text-emerald-400">{t(`Karcis ${noText(shown.no)} keluar, dibayar ${rp(shown.fee ?? 0)} (${dur((shown.out ?? 0) - shown.in)}).`, `Ticket ${noText(shown.no)} out, paid ${rp(shown.fee ?? 0)} (${dur((shown.out ?? 0) - shown.in)}).`)}</p>}
      </div>

      {inside.length > 0 && (
        <ul className="max-h-64 divide-y overflow-auto rounded-xl border text-sm">
          {[...inside].reverse().map((x) => <li key={x.no} className="flex items-center gap-2 p-2"><span className="w-14 font-mono">{noText(x.no)}</span><span className="flex-1">{x.plate || '—'} <span className="text-xs text-muted-foreground">{label(x.kind)} · {at(x.in)}</span></span><span className="text-xs text-muted-foreground">{dur(now - x.in)}</span><button type="button" onClick={() => setExitNo(String(x.no))} className="h-8 rounded-lg border px-2 text-xs">{t('Keluar', 'Exit')}</button></li>)}
        </ul>
      )}

      <button type="button" onClick={() => setSettings(!settings)} className="h-9 rounded-lg border px-3 text-sm">{t('Tarif & pengaturan', 'Rates & settings')}</button>
      {settings && (
        <div className="space-y-3 rounded-xl border p-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('Nama lokasi parkir', 'Lot name')} numeric={false} value={lot.name} onChange={(v) => setLot({ ...lot, name: v })} />
            <Segmented label={t('Kertas', 'Paper')} value={lot.width} onChange={(w) => setLot({ ...lot, width: w })} options={[{ value: 58, label: '58 mm' }, { value: 80, label: '80 mm' }]} />
          </div>
          <Segmented label={t('Jenis tarif', 'Rate type')} value={lot.flatMode ? 'flat' : 'jam'} onChange={(v) => setLot({ ...lot, flatMode: v === 'flat' })} options={[{ value: 'jam', label: t('Per jam (progresif)', 'Hourly') }, { value: 'flat', label: t('Sekali bayar', 'Flat') }]} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {lot.flatMode ? (
              <>{rateField('motor', 'flat', t('tarif', 'rate'))}{rateField('mobil', 'flat', t('tarif', 'rate'))}</>
            ) : (
              <>
                {rateField('motor', 'first', t('jam pertama', 'first hour'))}
                {rateField('motor', 'next', t('jam berikutnya', 'each next hour'))}
                {rateField('motor', 'cap', t('maks. per hari', 'daily cap'))}
                {rateField('mobil', 'first', t('jam pertama', 'first hour'))}
                {rateField('mobil', 'next', t('jam berikutnya', 'each next hour'))}
                {rateField('mobil', 'cap', t('maks. per hari', 'daily cap'))}
              </>
            )}
          </div>
          <button type="button" onClick={() => confirm(t('Hapus semua riwayat karcis yang sudah keluar?', 'Clear the history of exited tickets?')) && setLot({ ...lot, tickets: inside })} className="text-sm text-muted-foreground underline">{t('Bersihkan riwayat', 'Clear history')}</button>
        </div>
      )}
      <Note>{t('Jam dihitung dari waktu perangkat; jam yang belum genap dihitung satu jam. Data tersimpan di perangkat ini, jadi pakai satu perangkat untuk masuk dan keluar.', 'Time comes from this device; a started hour counts as a full hour. Data stays on this device, so use one device for both entry and exit.')}</Note>
    </div>
  )
}
