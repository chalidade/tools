import { useState } from 'react'
import { Download, FileSpreadsheet, Plus, Trash2 } from 'lucide-react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { readStops } from '../daftar-antar/antar'

interface Parcel {
  id: string
  resi: string
  name: string
  amount: number
  state: 'done' | 'failed'
}
interface Deposit {
  id: string
  amount: number
  to: string
}
interface Day {
  date: string
  parcels: Parcel[]
  deposits: Deposit[]
}

export default function RekapCod() {
  const t = useT()
  const [d, setD] = useSaved<Day>('rekap-cod-dan-setoran', () => ({ date: todayIso(), parcels: [], deposits: [] }))
  const [p, setP] = useState({ resi: '', name: '', amount: '' })
  const [dep, setDep] = useState({ amount: '', to: '' })

  const collected = d.parcels.filter((x) => x.state === 'done').reduce((a, x) => a + x.amount, 0)
  const returned = d.parcels.filter((x) => x.state === 'failed').reduce((a, x) => a + x.amount, 0)
  const deposited = d.deposits.reduce((a, x) => a + x.amount, 0)
  const diff = collected - deposited

  const addParcel = () => {
    if (!num(p.amount)) return
    setD({ ...d, parcels: [...d.parcels, { id: rowId(), resi: p.resi.trim(), name: p.name.trim(), amount: num(p.amount), state: 'done' }] })
    setP({ resi: '', name: '', amount: '' })
  }
  const addDep = () => {
    if (!num(dep.amount)) return
    setD({ ...d, deposits: [...d.deposits, { id: rowId(), amount: num(dep.amount), to: dep.to.trim() }] })
    setDep({ amount: '', to: dep.to })
  }
  const pull = () => {
    const have = new Set(d.parcels.map((x) => x.id))
    const more = readStops()
      .filter((s) => s.cod > 0 && s.state !== 'open' && !have.has(s.id))
      .map((s) => ({ id: s.id, resi: s.resi, name: s.name || s.address, amount: s.cod, state: s.state as 'done' | 'failed' }))
    setD({ ...d, parcels: [...d.parcels, ...more] })
    if (!more.length) alert(t('Tidak ada paket COD baru yang selesai/gagal di Daftar Antar.', 'No new finished or failed COD parcels in Delivery List.'))
  }
  const newDay = () => confirm(t('Mulai hari baru? Data hari ini dihapus (simpan Excel dulu bila perlu).', 'Start a new day? Today’s data is cleared (save to Excel first if needed).')) && setD({ date: todayIso(), parcels: [], deposits: [] })

  const summary = [
    t(`Rekap COD ${d.date}`, `COD recap ${d.date}`),
    t(`Paket COD terkirim: ${d.parcels.filter((x) => x.state === 'done').length} (${rp(collected)})`, `COD delivered: ${d.parcels.filter((x) => x.state === 'done').length} (${rp(collected)})`),
    t(`Paket gagal/retur: ${d.parcels.filter((x) => x.state === 'failed').length} (${rp(returned)})`, `Failed/returned: ${d.parcels.filter((x) => x.state === 'failed').length} (${rp(returned)})`),
    t(`Sudah disetor: ${rp(deposited)}`, `Deposited: ${rp(deposited)}`),
    diff === 0 ? t('Selisih: 0 (pas)', 'Difference: 0 (balanced)') : diff > 0 ? t(`Belum disetor: ${rp(diff)}`, `Still to deposit: ${rp(diff)}`) : t(`Lebih setor: ${rp(-diff)}`, `Over-deposited: ${rp(-diff)}`),
  ].join('\n')

  const excel = () =>
    saveXlsx(`rekap-cod-${d.date}.xlsx`, [
      { name: 'COD', rows: [[t('Resi', 'Tracking'), t('Penerima', 'Recipient'), t('Nominal', 'Amount'), 'Status'], ...d.parcels.map((x) => [x.resi, x.name, x.amount, x.state === 'done' ? t('Terkirim', 'Delivered') : t('Gagal', 'Failed')])], money: [2] },
      { name: t('Setoran', 'Deposits'), rows: [[t('Ke', 'To'), t('Nominal', 'Amount')], ...d.deposits.map((x) => [x.to, x.amount]), [t('Total disetor', 'Total deposited'), deposited], [t('Tertagih', 'Collected'), collected], [t('Selisih', 'Difference'), diff]], money: [1] },
    ])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal', 'Date')}<input type="date" className={inputCls} value={d.date} onChange={(e) => setD({ ...d, date: e.target.value })} /></label>
        <button type="button" onClick={pull} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />{t('Ambil dari Daftar Antar', 'Pull from Delivery List')}</button>
        <button type="button" onClick={newDay} className="ml-auto text-sm text-muted-foreground hover:text-red-500">{t('Hari baru', 'New day')}</button>
      </div>

      <Stats cols={3}>
        <Stat label={t('COD tertagih', 'COD collected')} value={rp(collected)} sub={returned ? t(`retur ${rp(returned)}`, `returned ${rp(returned)}`) : undefined} />
        <Stat label={t('Sudah disetor', 'Deposited')} value={rp(deposited)} />
        <Stat label={diff >= 0 ? t('Belum disetor', 'Still to deposit') : t('Lebih setor', 'Over-deposited')} value={rp(Math.abs(diff))} tone={diff === 0 ? 'good' : 'bad'} sub={diff === 0 ? t('Pas', 'Balanced') : undefined} />
      </Stats>

      <section className="space-y-2">
        <p className="text-sm font-medium">{t('Paket COD', 'COD parcels')}</p>
        <ul className="divide-y rounded-xl border">
          {d.parcels.map((x) => (
            <li key={x.id} className="flex items-center gap-2 p-2 text-sm">
              <span className="min-w-0 flex-1 truncate">{x.name || '—'} {x.resi && <span className="font-mono text-xs text-muted-foreground">{x.resi}</span>}</span>
              <button type="button" onClick={() => setD({ ...d, parcels: d.parcels.map((y) => (y.id === x.id ? { ...y, state: y.state === 'done' ? 'failed' : 'done' } : y)) })} className={`rounded-md border px-2 py-0.5 text-xs ${x.state === 'done' ? 'bg-brand-fill text-brand-ink' : 'border-red-500/40 text-red-500'}`}>{x.state === 'done' ? t('Terkirim', 'Delivered') : t('Gagal', 'Failed')}</button>
              <span className={`w-28 text-right tabular-nums ${x.state === 'failed' ? 'line-through opacity-60' : ''}`}>{rp(x.amount)}</span>
              <button type="button" onClick={() => setD({ ...d, parcels: d.parcels.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
            </li>
          ))}
          {!d.parcels.length && <li className="p-3 text-center text-sm text-muted-foreground">{t('Belum ada paket.', 'No parcels yet.')}</li>}
        </ul>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Field label={t('Nominal COD', 'COD amount')} value={p.amount} onChange={(v) => setP({ ...p, amount: v })} />
          <Field label={t('Penerima', 'Recipient')} numeric={false} value={p.name} onChange={(v) => setP({ ...p, name: v })} />
          <Field label={t('Resi', 'Tracking')} numeric={false} value={p.resi} onChange={(v) => setP({ ...p, resi: v })} />
          <button type="button" onClick={addParcel} className="mt-5 inline-flex h-10 items-center justify-center gap-1 rounded-lg border text-sm"><Plus className="size-4" />{t('Paket', 'Parcel')}</button>
        </div>
      </section>

      <section className="space-y-2">
        <p className="text-sm font-medium">{t('Setoran', 'Deposits')}</p>
        <ul className="divide-y rounded-xl border">
          {d.deposits.map((x) => (
            <li key={x.id} className="flex items-center gap-2 p-2 text-sm">
              <span className="flex-1">{x.to || t('Setoran', 'Deposit')}</span>
              <span className="tabular-nums">{rp(x.amount)}</span>
              <button type="button" onClick={() => setD({ ...d, deposits: d.deposits.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
            </li>
          ))}
          {!d.deposits.length && <li className="p-3 text-center text-sm text-muted-foreground">{t('Belum ada setoran.', 'No deposits yet.')}</li>}
        </ul>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Field label={t('Nominal setor', 'Amount')} value={dep.amount} onChange={(v) => setDep({ ...dep, amount: v })} />
          <Field label={t('Ke (admin, agen, transfer)', 'To (admin, agent, transfer)')} numeric={false} value={dep.to} onChange={(v) => setDep({ ...dep, to: v })} />
          <button type="button" onClick={addDep} className="mt-5 inline-flex h-10 items-center justify-center gap-1 rounded-lg border text-sm"><Plus className="size-4" />{t('Setoran', 'Deposit')}</button>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        <CopyButton text={summary} label={t('Salin rekap untuk WA', 'Copy recap for WhatsApp')} variant="outline" />
        <button type="button" onClick={excel} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Note>{t('Tertagih = COD paket terkirim. Selisih = tertagih − disetor. Data tersimpan di perangkat ini sampai Anda menekan Hari baru.', 'Collected = COD of delivered parcels. Difference = collected − deposited. Data stays on this device until you press New day.')}</Note>
    </div>
  )
}
