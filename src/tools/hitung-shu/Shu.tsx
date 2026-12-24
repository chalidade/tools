import { useState } from 'react'
import { ClipboardPaste, FileSpreadsheet, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { parseCsv } from '@/lib/csv'
import { useT } from '@/lib/i18n'

// Cooperative surplus (SHU) split: the year's SHU is divided by the shares
// set in the bylaws/annual meeting (reserve, member capital service, member
// business service, boards, staff, education, social). The members' two
// parts are then shared by each member's savings (capital service) and by
// their transactions (business service).

interface Alloc {
  id: string
  label: string
  pct: string
  kind: 'jm' | 'ju' | 'other'
}
interface Member {
  id: string
  name: string
  saving: string
  trade: string
}
interface State {
  shu: string
  allocs: Alloc[]
  members: Member[]
}

const blankAllocs = (): Alloc[] => [
  { id: rowId(), label: 'Cadangan', pct: '30', kind: 'other' },
  { id: rowId(), label: 'Jasa modal (simpanan anggota)', pct: '20', kind: 'jm' },
  { id: rowId(), label: 'Jasa usaha (transaksi anggota)', pct: '25', kind: 'ju' },
  { id: rowId(), label: 'Dana pengurus & pengawas', pct: '10', kind: 'other' },
  { id: rowId(), label: 'Dana karyawan', pct: '5', kind: 'other' },
  { id: rowId(), label: 'Dana pendidikan', pct: '5', kind: 'other' },
  { id: rowId(), label: 'Dana sosial', pct: '5', kind: 'other' },
]

export default function Shu() {
  const t = useT()
  const [s, setS] = useSaved<State>('hitung-shu', () => ({
    shu: '48.000.000',
    allocs: blankAllocs(),
    members: [
      { id: rowId(), name: 'Andi', saving: '2.400.000', trade: '15.000.000' },
      { id: rowId(), name: 'Bunga', saving: '1.800.000', trade: '9.500.000' },
      { id: rowId(), name: 'Citra', saving: '3.000.000', trade: '4.200.000' },
    ],
  }))
  const [paste, setPaste] = useState('')
  const shu = num(s.shu)
  const pctSum = s.allocs.reduce((a, x) => a + num(x.pct), 0)
  const pool = (k: 'jm' | 'ju') => s.allocs.filter((a) => a.kind === k).reduce((a, x) => a + (shu * num(x.pct)) / 100, 0)
  const jm = pool('jm')
  const ju = pool('ju')
  const totSaving = s.members.reduce((a, m) => a + num(m.saving), 0)
  const totTrade = s.members.reduce((a, m) => a + num(m.trade), 0)
  const rows = s.members.map((m) => {
    const a = totSaving ? (jm * num(m.saving)) / totSaving : 0
    const b = totTrade ? (ju * num(m.trade)) / totTrade : 0
    return { m, jm: Math.round(a), ju: Math.round(b), total: Math.round(a) + Math.round(b) }
  })
  const per = (pool: number, base: number) => (base ? (pool / base) * 100 : 0)
  const setA = (id: string, patch: Partial<Alloc>) => setS({ ...s, allocs: s.allocs.map((a) => (a.id === id ? { ...a, ...patch } : a)) })
  const setM = (id: string, patch: Partial<Member>) => setS({ ...s, members: s.members.map((m) => (m.id === id ? { ...m, ...patch } : m)) })
  const importPaste = () => {
    const parsed = parseCsv(paste.trim())
      .filter((r) => r[0]?.trim() && (num(r[1] ?? '') || num(r[2] ?? '')))
      .map((r) => ({ id: rowId(), name: r[0].trim(), saving: r[1] ?? '', trade: r[2] ?? '' }))
    if (parsed.length) {
      setS({ ...s, members: parsed })
      setPaste('')
    }
  }
  const exportXlsx = () =>
    saveXlsx('pembagian-shu.xlsx', [
      { name: t('Alokasi', 'Allocation'), rows: [[t('Pos', 'Item'), '%', t('Jumlah', 'Amount')], ...s.allocs.map((a) => [a.label, num(a.pct), Math.round((shu * num(a.pct)) / 100)]), ['Total', pctSum, Math.round((shu * pctSum) / 100)]], money: [2] },
      { name: t('Anggota', 'Members'), rows: [[t('Nama', 'Name'), t('Simpanan', 'Savings'), t('Transaksi', 'Transactions'), t('Jasa modal', 'Capital service'), t('Jasa usaha', 'Business service'), t('SHU diterima', 'SHU received')], ...rows.map((r) => [r.m.name, num(r.m.saving), num(r.m.trade), r.jm, r.ju, r.total]), ['Total', totSaving, totTrade, rows.reduce((a, r) => a + r.jm, 0), rows.reduce((a, r) => a + r.ju, 0), rows.reduce((a, r) => a + r.total, 0)]], money: [1, 2, 3, 4, 5] },
    ])
  const print = () =>
    printHtml(
      t('Pembagian SHU', 'SHU Distribution'),
      `<h1>${t('Pembagian SHU', 'SHU Distribution')}</h1><p>SHU: <b>${rp(shu)}</b></p><h2>${t('Alokasi', 'Allocation')}</h2><table><tbody>${s.allocs.map((a) => `<tr><td>${escapeHtml(a.label)}</td><td class="n">${fmt(num(a.pct))}%</td><td class="n">${rp((shu * num(a.pct)) / 100)}</td></tr>`).join('')}</tbody></table><h2>${t('SHU per anggota', 'SHU per member')}</h2><table><thead><tr><th>${t('Nama', 'Name')}</th><th class="n">${t('Simpanan', 'Savings')}</th><th class="n">${t('Transaksi', 'Transactions')}</th><th class="n">${t('Jasa modal', 'Capital')}</th><th class="n">${t('Jasa usaha', 'Business')}</th><th class="n">${t('Total', 'Total')}</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${escapeHtml(r.m.name)}</td><td class="n">${rp(num(r.m.saving))}</td><td class="n">${rp(num(r.m.trade))}</td><td class="n">${rp(r.jm)}</td><td class="n">${rp(r.ju)}</td><td class="n"><b>${rp(r.total)}</b></td></tr>`).join('')}</tbody></table>`,
    )

  return (
    <div className="space-y-5">
      <div className="w-64"><Field label={t('SHU tahun buku (Rp)', 'Year’s SHU (Rp)')} value={s.shu} onChange={(v) => setS({ ...s, shu: v })} /></div>
      <div className="space-y-2 rounded-xl border p-4">
        <p className="text-sm font-medium">{t('Alokasi SHU (sesuai AD/ART atau keputusan RAT)', 'SHU allocation (per bylaws or annual meeting)')}</p>
        {s.allocs.map((a) => (
          <div key={a.id} className="grid grid-cols-[1fr_5rem_8rem_7.5rem_auto] items-center gap-2 text-sm">
            <input className={inputCls} value={a.label} onChange={(e) => setA(a.id, { label: e.target.value })} aria-label={t('Pos', 'Item')} />
            <input className={`${inputCls} text-right`} inputMode="decimal" value={a.pct} onChange={(e) => setA(a.id, { pct: e.target.value })} aria-label="%" />
            <select className={inputCls} value={a.kind} onChange={(e) => setA(a.id, { kind: e.target.value as Alloc['kind'] })} aria-label={t('Dibagi ke anggota', 'Shared to members')}>
              <option value="other">{t('Tidak dibagi', 'Kept')}</option>
              <option value="jm">{t('Jasa modal', 'Capital service')}</option>
              <option value="ju">{t('Jasa usaha', 'Business service')}</option>
            </select>
            <span className="text-right tabular-nums">{rp((shu * num(a.pct)) / 100)}</span>
            <button type="button" onClick={() => setS({ ...s, allocs: s.allocs.filter((x) => x.id !== a.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => setS({ ...s, allocs: [...s.allocs, { id: rowId(), label: '', pct: '0', kind: 'other' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah pos', 'Add item')}</button>
          <span className={`text-sm ${Math.abs(pctSum - 100) > 0.001 ? 'font-medium text-red-600' : 'text-muted-foreground'}`}>{t('Jumlah', 'Total')} {fmt(pctSum)}%{Math.abs(pctSum - 100) > 0.001 && t(' (harus 100%)', ' (should be 100%)')}</span>
        </div>
      </div>
      <Stats cols={4}>
        <Stat label={t('Pos jasa modal', 'Capital service pool')} value={rp(jm)} />
        <Stat label={t('Pos jasa usaha', 'Business service pool')} value={rp(ju)} />
        <Stat label={t('Per Rp100 simpanan', 'Per Rp100 of savings')} value={rp(per(jm, totSaving))} sub={`${fmt(per(jm, totSaving), 2)}%`} />
        <Stat label={t('Per Rp100 transaksi', 'Per Rp100 of trade')} value={rp(per(ju, totTrade))} sub={`${fmt(per(ju, totTrade), 2)}%`} />
      </Stats>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Anggota', 'Member')}</th><th className="text-right">{t('Simpanan', 'Savings')}</th><th className="text-right">{t('Transaksi setahun', 'Year’s transactions')}</th><th className="text-right">{t('Jasa modal', 'Capital')}</th><th className="text-right">{t('Jasa usaha', 'Business')}</th><th className="text-right">{t('SHU diterima', 'SHU')}</th><th /></tr></thead>
          <tbody className="divide-y tabular-nums">
            {rows.map((r) => (
              <tr key={r.m.id}>
                <td className="py-1 pr-2"><input className={`${inputCls} h-8 py-1`} value={r.m.name} onChange={(e) => setM(r.m.id, { name: e.target.value })} aria-label={t('Nama', 'Name')} /></td>
                <td className="pr-2"><input className={`${inputCls} h-8 py-1 text-right`} inputMode="numeric" value={r.m.saving} onChange={(e) => setM(r.m.id, { saving: e.target.value })} aria-label={t('Simpanan', 'Savings')} /></td>
                <td className="pr-2"><input className={`${inputCls} h-8 py-1 text-right`} inputMode="numeric" value={r.m.trade} onChange={(e) => setM(r.m.id, { trade: e.target.value })} aria-label={t('Transaksi', 'Transactions')} /></td>
                <td className="text-right whitespace-nowrap">{rp(r.jm)}</td>
                <td className="text-right whitespace-nowrap">{rp(r.ju)}</td>
                <td className="text-right font-semibold whitespace-nowrap pl-2">{rp(r.total)}</td>
                <td className="text-right"><button type="button" onClick={() => setS({ ...s, members: s.members.filter((x) => x.id !== r.m.id) })} aria-label={t('Hapus anggota', 'Delete member')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setS({ ...s, members: [...s.members, { id: rowId(), name: '', saving: '', trade: '' }] })} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah anggota', 'Add member')}</button>
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak', 'Print')}</button>
        <button type="button" onClick={exportXlsx} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <details className="rounded-xl border p-3 text-sm">
        <summary className="cursor-pointer">{t('Tempel daftar anggota dari Excel', 'Paste the member list from Excel')}</summary>
        <div className="mt-2 space-y-2">
          <p className="text-xs text-muted-foreground">{t('Tiga kolom: nama, simpanan, transaksi. Menggantikan daftar di atas.', 'Three columns: name, savings, transactions. Replaces the list above.')}</p>
          <textarea rows={5} className={inputCls} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={'Andi\t2400000\t15000000\nBunga\t1800000\t9500000'} />
          <button type="button" onClick={importPaste} disabled={!paste.trim()} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><ClipboardPaste className="size-4" />{t('Pakai daftar ini', 'Use this list')}</button>
        </div>
      </details>
      <Note>{t('Jasa modal dibagi sebanding simpanan tiap anggota (biasanya simpanan pokok + wajib), jasa usaha sebanding transaksinya dengan koperasi (pembelian, penjualan, atau jasa pinjaman yang dibayar). Persentase tiap pos ditetapkan AD/ART dan RAT koperasimu.', 'Capital service is shared by each member’s savings (usually principal + compulsory), business service by their transactions with the cooperative (purchases, sales, or loan interest paid). Each item’s share is set by your cooperative’s bylaws and annual meeting.')}</Note>
    </div>
  )
}
