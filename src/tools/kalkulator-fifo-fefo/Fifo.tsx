import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Picking order for one item held in several batches: received date,
// expiry date and quantity per batch, the quantity to send out and the
// rule (FIFO = oldest received first, FEFO = nearest expiry first) → which
// batches to pick and how many from each, what is left, expired batches
// held back, and batches expiring within a warning window.

interface Batch { id: string; no: string; recv: string; exp: string; qty: string; loc: string }
interface S { item: string; rule: 'fefo' | 'fifo'; need: string; warn: string; batches: Batch[] }
const DAY = 86400000

export default function Fifo() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-fifo-fefo', () => {
    const d = (n: number) => new Date(Date.now() + n * DAY).toISOString().slice(0, 10)
    return { item: 'Susu UHT 1 L', rule: 'fefo', need: '180', warn: '30', batches: [
      { id: rowId(), no: 'B2411-07', recv: d(-50), exp: d(40), qty: '60', loc: 'A-01-2' },
      { id: rowId(), no: 'B2412-02', recv: d(-30), exp: d(12), qty: '80', loc: 'A-02-1' },
      { id: rowId(), no: 'B2412-15', recv: d(-10), exp: d(120), qty: '150', loc: 'A-03-3' },
      { id: rowId(), no: 'B2410-20', recv: d(-70), exp: d(-3), qty: '12', loc: 'Q-KARANTINA' },
    ] }
  })
  const today = new Date(`${todayIso()}T00:00`).getTime()
  const days = (iso: string) => (iso ? Math.round((new Date(`${iso}T00:00`).getTime() - today) / DAY) : Infinity)
  const valid = s.batches.filter((b) => dec(b.qty) > 0 && days(b.exp) >= 0)
  const expired = s.batches.filter((b) => dec(b.qty) > 0 && days(b.exp) < 0)
  const order = [...valid].sort((a, b) => (s.rule === 'fefo' ? days(a.exp) - days(b.exp) || a.recv.localeCompare(b.recv) : a.recv.localeCompare(b.recv) || days(a.exp) - days(b.exp)))
  let left = dec(s.need)
  const picks = order.map((b) => { const take = Math.min(dec(b.qty), Math.max(0, left)); left -= take; return { b, take } })
  const short = Math.max(0, left)
  const stock = valid.reduce((a, b) => a + dec(b.qty), 0)
  const soon = valid.filter((b) => days(b.exp) <= dec(s.warn))
  const upd = (id: string, k: keyof Batch, v: string) => setS({ ...s, batches: s.batches.map((b) => (b.id === id ? { ...b, [k]: v } : b)) })

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Barang', 'Item')} numeric={false} value={s.item} onChange={(v) => setS({ ...s, item: v })} />
        <Field label={t('Jumlah dikeluarkan', 'Quantity to issue')} value={s.need} onChange={(v) => setS({ ...s, need: v })} />
        <Field label={t('Peringatan ED (hari)', 'Expiry warning (days)')} value={s.warn} onChange={(v) => setS({ ...s, warn: v })} />
      </div>
      <Segmented label={t('Aturan', 'Rule')} value={s.rule} options={[{ value: 'fefo', label: t('FEFO: kedaluwarsa duluan keluar dulu', 'FEFO: first expiry, first out') }, { value: 'fifo', label: t('FIFO: masuk duluan keluar dulu', 'FIFO: first in, first out') }]} onChange={(v) => setS({ ...s, rule: v as S['rule'] })} />
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[680px] text-sm">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-2 py-1.5 text-left">Batch / lot</th><th>{t('Tgl masuk', 'Received')}</th><th>{t('Kedaluwarsa', 'Expiry')}</th><th>{t('Stok', 'Qty')}</th><th className="text-left">{t('Lokasi', 'Location')}</th><th className="text-right">{t('Sisa hari', 'Days left')}</th><th /></tr></thead>
          <tbody className="divide-y">{s.batches.map((b) => { const d = days(b.exp); return (
            <tr key={b.id} className={d < 0 ? 'bg-red-500/10' : d <= dec(s.warn) ? 'bg-amber-500/10' : ''}>
              <td className="px-2 py-1"><input className={`${inputCls} h-8 w-28 max-w-28 py-1 font-mono`} value={b.no} onChange={(e) => upd(b.id, 'no', e.target.value)} aria-label="Batch" /></td>
              <td className="px-1"><input type="date" className={`${inputCls} h-8 w-36 max-w-36 py-1`} value={b.recv} onChange={(e) => upd(b.id, 'recv', e.target.value)} aria-label={t('Tanggal masuk', 'Received')} /></td>
              <td className="px-1"><input type="date" className={`${inputCls} h-8 w-36 max-w-36 py-1`} value={b.exp} onChange={(e) => upd(b.id, 'exp', e.target.value)} aria-label={t('Kedaluwarsa', 'Expiry')} /></td>
              <td className="px-1"><input className={`${inputCls} h-8 w-20 max-w-20 py-1 text-right`} inputMode="decimal" value={b.qty} onChange={(e) => upd(b.id, 'qty', e.target.value)} aria-label={t('Stok', 'Qty')} /></td>
              <td className="px-1"><input className={`${inputCls} h-8 w-28 max-w-28 py-1`} value={b.loc} onChange={(e) => upd(b.id, 'loc', e.target.value)} aria-label={t('Lokasi', 'Location')} /></td>
              <td className={`text-right tabular-nums ${d < 0 ? 'text-red-500' : ''}`}>{Number.isFinite(d) ? (d < 0 ? t('lewat', 'expired') : fmt(d, 0)) : '–'}</td>
              <td className="px-2"><button type="button" onClick={() => setS({ ...s, batches: s.batches.filter((x) => x.id !== b.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button></td>
            </tr>) })}</tbody>
        </table>
      </div>
      <button type="button" onClick={() => setS({ ...s, batches: [...s.batches, { id: rowId(), no: '', recv: todayIso(), exp: '', qty: '', loc: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah batch', 'Add batch')}</button>
      <Stats cols={4}>
        <Stat label={t('Stok layak keluar', 'Usable stock')} value={fmt(stock, 0)} />
        <Stat label={t('Kurang', 'Short')} value={fmt(short, 0)} tone={short ? 'bad' : 'good'} />
        <Stat label={t('Segera kedaluwarsa', 'Expiring soon')} value={String(soon.length)} tone={soon.length ? 'bad' : 'good'} sub={soon.map((b) => b.no).join(', ')} />
        <Stat label={t('Sudah kedaluwarsa', 'Expired')} value={String(expired.length)} tone={expired.length ? 'bad' : 'good'} sub={expired.length ? t(`${fmt(expired.reduce((a, b) => a + dec(b.qty), 0), 0)} unit ditahan`, `${fmt(expired.reduce((a, b) => a + dec(b.qty), 0), 0)} units held`) : undefined} />
      </Stats>
      <div className="rounded-lg border">
        <p className="border-b px-3 py-2 text-sm font-medium">{t(`Urutan ambil ${s.item}`, `Picking order for ${s.item}`)}</p>
        {picks.map(({ b, take }, i) => <div key={b.id} className={`flex items-center gap-3 px-3 py-1.5 text-sm ${take ? '' : 'opacity-50'}`}><span className="flex size-6 items-center justify-center rounded-full border text-xs">{i + 1}</span><span className="font-mono">{b.no}</span><span className="text-muted-foreground">{b.loc}</span><span className="text-muted-foreground">ED {b.exp}</span><span className="ml-auto font-semibold tabular-nums">{take ? t(`ambil ${fmt(take, 0)}`, `pick ${fmt(take, 0)}`) : t('tidak perlu', 'not needed')}</span><span className="w-24 text-right text-xs text-muted-foreground">{t(`sisa ${fmt(dec(b.qty) - take, 0)}`, `left ${fmt(dec(b.qty) - take, 0)}`)}</span></div>)}
      </div>
      <Note>{t('FEFO dipakai untuk barang yang punya tanggal kedaluwarsa (makanan, obat, kimia); FIFO untuk barang tanpa ED. Batch yang sudah lewat ED tidak ikut diambil dan perlu dipisahkan ke area karantina.', 'FEFO suits goods with an expiry date (food, medicine, chemicals); FIFO suits goods without one. Expired batches are never picked and should go to quarantine.')}</Note>
    </div>
  )
}
