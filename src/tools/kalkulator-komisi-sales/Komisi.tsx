import { useState } from 'react'
import { FileSpreadsheet, Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { commission, type Mode, type Plan } from './komisi'

/** The scheme as typed, so decimals like "1,5" can be entered. */
interface PlanText {
  mode: Mode
  flatRate: string
  minPct: string
  tiers: { from: string; rate: string }[]
  bonus: string
  bonusAt: string
}
const toPlan = (p: PlanText): Plan => ({ mode: p.mode, flatRate: num(p.flatRate), minPct: num(p.minPct), tiers: p.tiers.map((x) => ({ from: num(x.from), rate: num(x.rate) })), bonus: num(p.bonus), bonusAt: num(p.bonusAt) })

// Sales commission: target, actual sales and a scheme (flat with a minimum,
// slab, or progressive tiers, plus an optional bonus) → commission, the rate it
// works out to, and how much more to sell for the next tier. A team table
// applies the same scheme to every salesperson and exports to Excel.

interface Person {
  id: string
  name: string
  target: string
  sales: string
}
interface State {
  plan: PlanText
  target: string
  sales: string
  team: Person[]
}

const blank = (): State => ({
  plan: { mode: 'slab', flatRate: '2', minPct: '80', tiers: [{ from: '80', rate: '1' }, { from: '100', rate: '1,5' }, { from: '120', rate: '2' }], bonus: '', bonusAt: '110' },
  target: '100.000.000',
  sales: '112.000.000',
  team: [],
})

export default function Komisi() {
  const t = useT()
  const [s, setS] = useSaved<State>('kalkulator-komisi-sales', blank)
  const [person, setPerson] = useState({ name: '', target: '', sales: '' })
  const p = s.plan
  const plan = toPlan(p)
  const setPlan = (x: Partial<PlanText>) => setS({ ...s, plan: { ...p, ...x } })
  const r = commission(num(s.target), num(s.sales), plan)
  const pct = (v: number) => `${fmt(v, 1)}%`

  const add = () => {
    if (!person.name.trim()) return
    setS({ ...s, team: [...s.team, { id: rowId(), ...person, name: person.name.trim() }] })
    setPerson({ name: '', target: person.target, sales: '' })
  }
  const teamRows = s.team.map((x) => ({ x, r: commission(num(x.target), num(x.sales), plan) }))
  const exportXlsx = () =>
    saveXlsx('komisi-sales.xlsx', [
      {
        name: t('Komisi', 'Commission'),
        rows: [
          [t('Nama', 'Name'), 'Target', t('Penjualan', 'Sales'), t('Pencapaian %', 'Achievement %'), t('Komisi', 'Commission'), 'Bonus', 'Total'],
          ...teamRows.map(({ x, r }) => [x.name, num(x.target), num(x.sales), Math.round(r.achievement * 10) / 10, Math.round(r.commission), r.bonus, Math.round(r.total)]),
          [t('Jumlah', 'Total'), null, teamRows.reduce((a, y) => a + num(y.x.sales), 0), null, null, null, Math.round(teamRows.reduce((a, y) => a + y.r.total, 0))],
        ],
        money: [1, 2, 4, 5, 6],
      },
    ])

  return (
    <div className="space-y-5">
      <Segmented<Mode>
        label={t('Skema komisi', 'Scheme')}
        value={p.mode}
        onChange={(mode) => setPlan({ mode })}
        options={[
          { value: 'slab', label: t('Tier (semua penjualan)', 'Slab (whole sale)') },
          { value: 'progressive', label: t('Tier progresif', 'Progressive tiers') },
          { value: 'flat', label: t('Flat', 'Flat') },
        ]}
      />
      {p.mode === 'flat' ? (
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('Komisi (% penjualan)', 'Rate (% of sales)')} value={p.flatRate} onChange={(v) => setPlan({ flatRate: v })} />
          <Field label={t('Minimal pencapaian (%)', 'Minimum achievement (%)')} value={p.minPct} onChange={(v) => setPlan({ minPct: v })} />
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{t('Tier: mulai dari pencapaian (% target) → komisi (% penjualan)', 'Tiers: from achievement (% of target) → rate (% of sales)')}</p>
          {p.tiers.map((x, i) => (
            <div key={i} className="flex items-center gap-2">
              <input className={inputCls} inputMode="decimal" aria-label={t('Mulai dari %', 'From %')} value={x.from} onChange={(e) => setPlan({ tiers: p.tiers.map((y, k) => (k === i ? { ...y, from: e.target.value } : y)) })} />
              <span className="text-sm text-muted-foreground">%→</span>
              <input className={inputCls} inputMode="decimal" aria-label={t('Komisi %', 'Rate %')} value={x.rate} onChange={(e) => setPlan({ tiers: p.tiers.map((y, k) => (k === i ? { ...y, rate: e.target.value } : y)) })} />
              <span className="text-sm text-muted-foreground">%</span>
              <button type="button" onClick={() => setPlan({ tiers: p.tiers.filter((_, k) => k !== i) })} aria-label={t('Hapus tier', 'Remove tier')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
            </div>
          ))}
          <button type="button" onClick={() => setPlan({ tiers: [...p.tiers, { from: String(num(p.tiers.at(-1)?.from ?? '60') + 20), rate: String(num(p.tiers.at(-1)?.rate ?? '0,5') + 0.5).replace('.', ',') }] })} className="inline-flex items-center gap-1 text-sm text-brand-2"><Plus className="size-4" />{t('Tier', 'Tier')}</button>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="Target (Rp)" value={s.target} onChange={(v) => setS({ ...s, target: v })} />
        <Field label={t('Penjualan (Rp)', 'Sales (Rp)')} value={s.sales} onChange={(v) => setS({ ...s, sales: v })} />
        <Field label={t('Bonus tetap (Rp)', 'Fixed bonus (Rp)')} value={p.bonus} onChange={(v) => setPlan({ bonus: v })} placeholder="0" />
        <Field label={t('Bonus mulai (% target)', 'Bonus from (% target)')} value={p.bonusAt} onChange={(v) => setPlan({ bonusAt: v })} />
      </div>

      <Stats cols={4}>
        <Stat label={t('Pencapaian', 'Achievement')} value={pct(r.achievement)} tone={r.achievement >= 100 ? 'good' : undefined} />
        <Stat label={t('Komisi', 'Commission')} value={rp(r.commission)} sub={t(`efektif ${pct(r.effectiveRate)} dari penjualan`, `effective ${pct(r.effectiveRate)} of sales`)} />
        <Stat label="Bonus" value={rp(r.bonus)} />
        <Stat label={t('Total diterima', 'Total payout')} value={rp(r.total)} />
      </Stats>
      {r.next && r.next.need > 0 && (
        <p className="rounded-xl border p-3 text-sm">
          {t(`Tambah penjualan ${rp(r.next.need)} lagi untuk mencapai ${fmt(r.next.at)}% dan komisi ${fmt(r.next.rate)}%.`, `Sell ${rp(r.next.need)} more to reach ${fmt(r.next.at)}% and a ${fmt(r.next.rate)}% rate.`)}
        </p>
      )}
      {r.slices.length > 1 && (
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Rentang penjualan', 'Sales band')}</th><th className="text-right">{t('Tarif', 'Rate')}</th><th className="text-right">{t('Komisi', 'Commission')}</th></tr></thead>
          <tbody className="divide-y">
            {r.slices.map((x, i) => (
              <tr key={i}><td className="py-1 tabular-nums">{rp(x.from)} – {rp(x.to)}</td><td className="text-right">{fmt(x.rate)}%</td><td className="text-right tabular-nums">{rp(x.commission)}</td></tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="space-y-3 rounded-xl border p-4">
        <p className="text-sm font-medium">{t('Tim sales (skema yang sama)', 'Sales team (same scheme)')}</p>
        <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[2fr_1fr_1fr_auto]">
          <Field label={t('Nama', 'Name')} numeric={false} value={person.name} onChange={(v) => setPerson({ ...person, name: v })} />
          <Field label="Target" value={person.target} onChange={(v) => setPerson({ ...person, target: v })} />
          <Field label={t('Penjualan', 'Sales')} value={person.sales} onChange={(v) => setPerson({ ...person, sales: v })} />
          <button type="button" onClick={add} aria-label={t('Tambah', 'Add')} className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-fill px-3 text-brand-ink"><Plus className="size-4" /></button>
        </div>
        {teamRows.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Nama', 'Name')}</th><th className="text-right">{t('Penjualan', 'Sales')}</th><th className="text-right">%</th><th className="text-right">Total</th><th /></tr></thead>
                <tbody className="divide-y">
                  {teamRows.map(({ x, r }) => (
                    <tr key={x.id}>
                      <td className="py-1">{x.name}</td>
                      <td className="text-right tabular-nums">{rp(num(x.sales))}</td>
                      <td className="text-right tabular-nums">{pct(r.achievement)}</td>
                      <td className="text-right font-medium tabular-nums">{rp(r.total)}</td>
                      <td className="text-right"><button type="button" onClick={() => setS({ ...s, team: s.team.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">{t('Total komisi tim', 'Team payout')}: <b>{rp(teamRows.reduce((a, y) => a + y.r.total, 0))}</b></p>
            <button type="button" onClick={exportXlsx} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
          </>
        )}
      </div>
      <Note>{t('Tier (semua penjualan): seluruh penjualan dibayar dengan tarif tier tertinggi yang tercapai. Tier progresif: tiap potongan penjualan dibayar dengan tarif tiernya sendiri, seperti lapisan pajak; tambahkan tier mulai 0% bila penjualan di bawah tier pertama juga dapat komisi. Tersimpan di perangkat ini.', 'Slab: the whole sale is paid at the rate of the highest tier reached. Progressive: each slice of the sale is paid at its own tier rate, like tax brackets; add a tier from 0% if sales below the first tier also earn commission. Saved on this device.')}</Note>
    </div>
  )
}
