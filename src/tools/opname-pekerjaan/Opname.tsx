import { useState } from 'react'
import { Download, FileSpreadsheet, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { loadRab, rabItems } from './rab'

// Progress valuation (opname) for a building contract: each item's contract
// value, progress up to the last claim and up to now → value done, the
// weighted overall progress, and this period's claim after the down-payment
// return and retention, plus VAT when it applies. Items can come straight
// from the RAB tool. Prints a progress certificate with signature boxes.

interface Item {
  id: string
  name: string
  value: string
  prev: string
  now: string
}
interface State {
  project: string
  contractor: string
  owner: string
  no: string
  date: string
  contract: string
  dp: string
  retention: string
  vat: string
  items: Item[]
}
const pct = (s: string) => Math.max(0, Math.min(100, num(s)))

export default function Opname() {
  const t = useT()
  const [s, setS] = useSaved<State>('opname-pekerjaan', () => ({
    project: '', contractor: '', owner: '', no: '1', date: todayIso(), contract: '', dp: '20', retention: '5', vat: '0',
    items: [
      { id: rowId(), name: 'Pekerjaan persiapan', value: '8.500.000', prev: '100', now: '100' },
      { id: rowId(), name: 'Pekerjaan tanah & pondasi', value: '42.000.000', prev: '60', now: '100' },
      { id: rowId(), name: 'Pekerjaan struktur beton', value: '96.000.000', prev: '0', now: '45' },
      { id: rowId(), name: 'Pekerjaan dinding', value: '58.000.000', prev: '0', now: '10' },
    ],
  }))
  const [msg, setMsg] = useState('')
  const rows = s.items.map((i) => {
    const v = num(i.value)
    return { i, v, prev: (v * pct(i.prev)) / 100, now: (v * pct(i.now)) / 100 }
  })
  const total = num(s.contract) || rows.reduce((a, r) => a + r.v, 0)
  const doneNow = rows.reduce((a, r) => a + r.now, 0)
  const donePrev = rows.reduce((a, r) => a + r.prev, 0)
  const period = doneNow - donePrev
  const progNow = total ? (doneNow / total) * 100 : 0
  const progPrev = total ? (donePrev / total) * 100 : 0
  const dpBack = (period * num(s.dp)) / 100
  const ret = (period * num(s.retention)) / 100
  const net = period - dpBack - ret
  const vat = (net * num(s.vat)) / 100
  const claim = net + vat

  const fromRab = () => {
    const r = loadRab()
    if (!r) return setMsg(t('Belum ada RAB tersimpan di perangkat ini. Buat dulu di alat RAB Sederhana.', 'No saved RAB on this device yet. Make one in the Simple RAB tool first.'))
    setS({ ...s, project: s.project || r.project, owner: s.owner || r.owner, items: rabItems(r).map((x) => ({ id: rowId(), name: x.name, value: String(Math.round(x.value)), prev: '0', now: '0' })) })
    setMsg(t('Item diambil dari RAB tersimpan.', 'Items loaded from the saved RAB.'))
  }
  const upd = (id: string, p: Partial<Item>) => setS({ ...s, items: s.items.map((i) => (i.id === id ? { ...i, ...p } : i)) })
  const summary: [string, number][] = [
    ['Nilai pekerjaan s.d. opname ini', doneNow],
    ['Nilai s.d. opname lalu', donePrev],
    ['Nilai pekerjaan periode ini', period],
    [`Pengembalian uang muka ${s.dp}%`, -dpBack],
    [`Retensi ${s.retention}%`, -ret],
    ...(num(s.vat) ? ([[`PPN ${s.vat}%`, vat]] as [string, number][]) : []),
    ['Tagihan termin ini', claim],
  ]
  const print = () =>
    printHtml(
      `Opname ${s.no} ${s.project}`,
      `<h1 style="text-align:center">BERITA ACARA OPNAME PEKERJAAN</h1><p style="text-align:center">Opname ke-${escapeHtml(s.no)} · ${escapeHtml(s.date)}</p><table><tbody><tr><td>Proyek</td><td>${escapeHtml(s.project || '-')}</td></tr><tr><td>Pemilik</td><td>${escapeHtml(s.owner || '-')}</td></tr><tr><td>Pelaksana</td><td>${escapeHtml(s.contractor || '-')}</td></tr><tr><td>Nilai kontrak</td><td>${rp(total)}</td></tr></tbody></table>
      <table><thead><tr><th>No</th><th>Uraian</th><th class="n">Nilai</th><th class="n">Bobot</th><th class="n">Lalu</th><th class="n">S.d. kini</th><th class="n">Nilai s.d. kini</th></tr></thead><tbody>${rows.map((r, k) => `<tr><td>${k + 1}</td><td>${escapeHtml(r.i.name)}</td><td class="n">${rp(r.v)}</td><td class="n">${fmt(total ? (r.v / total) * 100 : 0, 2)}%</td><td class="n">${fmt(pct(r.i.prev), 0)}%</td><td class="n">${fmt(pct(r.i.now), 0)}%</td><td class="n">${rp(r.now)}</td></tr>`).join('')}<tr><td></td><td><b>Progres total</b></td><td></td><td></td><td class="n">${fmt(progPrev, 2)}%</td><td class="n"><b>${fmt(progNow, 2)}%</b></td><td class="n"><b>${rp(doneNow)}</b></td></tr></tbody></table>
      <table><tbody>${summary.map(([k, v]) => `<tr><td>${escapeHtml(k)}</td><td class="n">${rp(v)}</td></tr>`).join('')}</tbody></table>
      <table style="margin-top:30px;border:0"><tbody><tr><td style="border:0;text-align:center">Pelaksana<br><br><br><br>( ${escapeHtml(s.contractor || '....................')} )</td><td style="border:0;text-align:center">Pengawas<br><br><br><br>( .................... )</td><td style="border:0;text-align:center">Pemilik<br><br><br><br>( ${escapeHtml(s.owner || '....................')} )</td></tr></tbody></table>`,
    )
  const exportXlsx = () =>
    saveXlsx(`opname-${s.no}.xlsx`, [{ name: `Opname ${s.no}`, rows: [['No', t('Uraian', 'Item'), t('Nilai', 'Value'), t('Bobot %', 'Weight %'), t('Lalu %', 'Previous %'), t('Kini %', 'Now %'), t('Nilai s.d. kini', 'Value to date')], ...rows.map((r, k) => [k + 1, r.i.name, r.v, total ? (r.v / total) * 100 : 0, pct(r.i.prev), pct(r.i.now), Math.round(r.now)]), [], ...summary.map(([k, v]) => [null, k, null, null, null, null, Math.round(v)])], money: [2, 6] }])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Proyek', 'Project')} numeric={false} value={s.project} onChange={(v) => setS({ ...s, project: v })} />
        <Field label={t('Pemilik', 'Owner')} numeric={false} value={s.owner} onChange={(v) => setS({ ...s, owner: v })} />
        <Field label={t('Pelaksana', 'Contractor')} numeric={false} value={s.contractor} onChange={(v) => setS({ ...s, contractor: v })} />
        <Field label={t('Opname ke-', 'Claim no.')} value={s.no} onChange={(v) => setS({ ...s, no: v })} />
        <Field label={t('Nilai kontrak (kosong = jumlah item)', 'Contract value (blank = sum of items)')} value={s.contract} onChange={(v) => setS({ ...s, contract: v })} />
        <Field label={t('Uang muka (%)', 'Down payment (%)')} value={s.dp} onChange={(v) => setS({ ...s, dp: v })} hint={t('dikembalikan sebanding tiap termin', 'repaid pro rata each claim')} />
        <Field label={t('Retensi (%)', 'Retention (%)')} value={s.retention} onChange={(v) => setS({ ...s, retention: v })} />
        <Field label={t('PPN (%)', 'VAT (%)')} value={s.vat} onChange={(v) => setS({ ...s, vat: v })} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={fromRab} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />{t('Ambil item dari RAB tersimpan', 'Load items from saved RAB')}</button>
        <button type="button" onClick={() => setS({ ...s, no: String((num(s.no) || 0) + 1), items: s.items.map((i) => ({ ...i, prev: i.now })) })} className="h-9 rounded-lg border px-3 text-sm">{t('Mulai opname berikutnya', 'Start next claim')}</button>
        {msg && <span className="text-xs text-muted-foreground">{msg}</span>}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Uraian pekerjaan', 'Work item')}</th><th className="text-right">{t('Nilai (Rp)', 'Value (Rp)')}</th><th className="text-right">{t('Bobot', 'Weight')}</th><th className="text-right">{t('Lalu %', 'Prev %')}</th><th className="text-right">{t('Kini %', 'Now %')}</th><th className="text-right">{t('Nilai s.d. kini', 'Value to date')}</th><th /></tr></thead>
          <tbody className="divide-y tabular-nums">
            {rows.map((r) => (
              <tr key={r.i.id}>
                <td className="py-1 pr-2"><input className={`${inputCls} h-8 py-1`} value={r.i.name} onChange={(e) => upd(r.i.id, { name: e.target.value })} aria-label={t('Uraian', 'Item')} /></td>
                <td className="pr-2"><input className={`${inputCls} h-8 w-36 py-1 text-right`} inputMode="numeric" value={r.i.value} onChange={(e) => upd(r.i.id, { value: e.target.value })} aria-label={t('Nilai', 'Value')} /></td>
                <td className="pr-2 text-right text-muted-foreground">{fmt(total ? (r.v / total) * 100 : 0, 2)}%</td>
                <td className="pr-2"><input className={`${inputCls} h-8 w-16 py-1 text-right`} inputMode="decimal" value={r.i.prev} onChange={(e) => upd(r.i.id, { prev: e.target.value })} aria-label={t('Progres lalu', 'Previous progress')} /></td>
                <td className="pr-2"><input className={`${inputCls} h-8 w-16 py-1 text-right ${pct(r.i.now) < pct(r.i.prev) ? 'border-red-500' : ''}`} inputMode="decimal" value={r.i.now} onChange={(e) => upd(r.i.id, { now: e.target.value })} aria-label={t('Progres kini', 'Progress now')} /></td>
                <td className="text-right whitespace-nowrap">{rp(r.now)}</td>
                <td className="pl-2"><button type="button" onClick={() => setS({ ...s, items: s.items.filter((x) => x.id !== r.i.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={() => setS({ ...s, items: [...s.items, { id: rowId(), name: '', value: '', prev: '0', now: '0' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah item', 'Add item')}</button>
      <Stats cols={4}>
        <Stat label={t('Progres kumulatif', 'Overall progress')} value={`${fmt(progNow, 2)}%`} sub={t(`lalu ${fmt(progPrev, 2)}%`, `previous ${fmt(progPrev, 2)}%`)} />
        <Stat label={t('Nilai periode ini', 'This period')} value={rp(period)} />
        <Stat label={t('Potongan UM + retensi', 'DP return + retention')} value={rp(dpBack + ret)} />
        <Stat label={t('Tagihan termin ini', 'This claim')} value={rp(claim)} tone="good" />
      </Stats>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak berita acara', 'Print certificate')}</button>
        <button type="button" onClick={exportXlsx} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Note>{t('Bobot = nilai item ÷ nilai kontrak. Uang muka dikembalikan sebanding nilai tiap termin dan retensi ditahan sampai masa pemeliharaan selesai; aturan persis mengikuti kontrakmu. Berita acara dicetak dalam bahasa Indonesia.', 'Weight = item value ÷ contract value. The down payment is repaid in proportion to each claim and retention is held until the maintenance period ends; follow your contract’s exact terms. The certificate prints in Indonesian.')}</Note>
    </div>
  )
}
