import { useMemo, useState } from 'react'
import { Printer } from 'lucide-react'
import { Field, Note, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, htmlTable, printHtml } from '@/lib/ledger'
import { useT } from '@/lib/i18n'
import { blank, monthLabel, pct, shiftMonth, skdn, thisMonth, type PosyanduData, type Skdn } from '../register-posyandu/posyandu'

// Monthly SKDN report: S (all under-fives), K (with a KMS/KIA book),
// D (weighed), N (gained enough). Reads the Register Posyandu data kept on
// this device, or takes the four numbers typed in.

function readRegister(): PosyanduData {
  try {
    const raw = localStorage.getItem('register-posyandu')
    if (raw) return { ...blank(), ...JSON.parse(raw) }
  } catch {
    /* blocked or bad JSON */
  }
  return blank()
}

export default function RekapSkdn() {
  const t = useT()
  const reg = useMemo(readRegister, [])
  const [src, setSrc] = useState<'reg' | 'manual'>(reg.children.length ? 'reg' : 'manual')
  const [month, setMonth] = useState(thisMonth())
  const [m, setM] = useState({ S: '', K: '', D: '', N: '' })
  const [name, setName] = useState(reg.name)

  const r: Skdn = src === 'reg' ? skdn(reg, month) : { S: num(m.S), K: num(m.K), D: num(m.D), N: num(m.N), T: 0, O: 0, B: 0, twoT: 0 }
  const rows: [string, string, number, number][] = [
    ['K/S', t('Cakupan program (punya KMS/KIA)', 'Programme coverage (has card)'), r.K, r.S],
    ['D/S', t('Partisipasi masyarakat (ditimbang)', 'Community participation (weighed)'), r.D, r.S],
    ['N/D', t('Keberhasilan penimbangan (naik)', 'Weighing success (gained)'), r.N, r.D],
    ['N/S', t('Keberhasilan program', 'Programme success'), r.N, r.S],
    ['D/K', t('Kelangsungan penimbangan', 'Continuity of weighing'), r.D, r.K],
  ]
  const trend = src === 'reg' ? Array.from({ length: 6 }, (_, i) => shiftMonth(month, i - 5)).map((mm) => ({ mm, s: skdn(reg, mm) })) : []
  const p = (a: number, b: number) => `${pct(a, b).toFixed(1).replace('.', t(',', '.'))}%`

  const print = () =>
    printHtml(
      `SKDN ${month}`,
      `<h1>${t('Laporan SKDN', 'SKDN Report')}</h1><p>${escapeHtml(name || 'Posyandu')} · ${escapeHtml(monthLabel(month))}</p>` +
        htmlTable(['S', 'K', 'D', 'N', ...(src === 'reg' ? ['T', 'O', 'B', '2T'] : [])], [[r.S, r.K, r.D, r.N, ...(src === 'reg' ? [r.T, r.O, r.B, r.twoT] : [])]]) +
        `<h2>${t('Indikator', 'Indicators')}</h2>` +
        htmlTable([t('Indikator', 'Indicator'), t('Arti', 'Meaning'), '%'], rows.map(([k, label, a, b]) => [k, label, p(a, b)])) +
        (trend.length ? `<h2>${t('6 bulan terakhir', 'Last 6 months')}</h2>` + htmlTable([t('Bulan', 'Month'), 'S', 'K', 'D', 'N', 'D/S', 'N/D'], trend.map(({ mm, s }) => [monthLabel(mm), s.S, s.K, s.D, s.N, p(s.D, s.S), p(s.N, s.D)])) : ''),
    )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Sumber data', 'Data source')} value={src} onChange={setSrc} options={[{ value: 'reg', label: t('Register Posyandu', 'Posyandu Register') }, { value: 'manual', label: t('Isi manual', 'Type in') }]} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Bulan', 'Month')}<input type="month" className={inputCls} value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} /></label>
        <Field label={t('Nama posyandu', 'Posyandu name')} numeric={false} value={name} onChange={setName} className="min-w-48 flex-1" />
      </div>
      {src === 'reg' && !reg.children.length && <Note>{t('Register Posyandu di perangkat ini masih kosong. Isi dulu di tool Register Posyandu, atau pilih isi manual.', 'The Posyandu Register on this device is empty. Fill it in first, or type the numbers in.')}</Note>}
      {src === 'manual' && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label={t('S · jumlah balita', 'S · under-fives')} value={m.S} onChange={(v) => setM({ ...m, S: v })} />
          <Field label={t('K · punya KMS/KIA', 'K · has card')} value={m.K} onChange={(v) => setM({ ...m, K: v })} />
          <Field label={t('D · ditimbang', 'D · weighed')} value={m.D} onChange={(v) => setM({ ...m, D: v })} />
          <Field label={t('N · naik', 'N · gained')} value={m.N} onChange={(v) => setM({ ...m, N: v })} />
        </div>
      )}

      <div className="grid grid-cols-4 gap-2 text-center">
        {(['S', 'K', 'D', 'N'] as const).map((k) => (
          <div key={k} className="rounded-xl border p-3"><p className="font-mono text-xs text-muted-foreground">{k}</p><p className="text-3xl font-bold tabular-nums">{r[k]}</p></div>
        ))}
      </div>
      {src === 'reg' && <p className="text-sm text-muted-foreground">T {r.T} · O {r.O} · B {r.B} · <span className={r.twoT ? 'font-semibold text-red-500' : ''}>2T {r.twoT}</span></p>}

      <div className="space-y-3">
        {rows.map(([k, label, a, b]) => (
          <div key={k}>
            <div className="flex justify-between text-sm"><span><b className="font-mono">{k}</b> · {label}</span><span className="tabular-nums">{p(a, b)}</span></div>
            <div className="mt-1 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-brand-fill" style={{ width: `${Math.min(100, pct(a, b))}%` }} /></div>
          </div>
        ))}
      </div>

      {trend.length > 0 && (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm tabular-nums">
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground"><tr><th className="p-2">{t('Bulan', 'Month')}</th><th className="p-2">S</th><th className="p-2">K</th><th className="p-2">D</th><th className="p-2">N</th><th className="p-2">D/S</th><th className="p-2">N/D</th></tr></thead>
            <tbody>{trend.map(({ mm, s }) => <tr key={mm} className="border-t"><td className="p-2">{monthLabel(mm)}</td><td className="p-2">{s.S}</td><td className="p-2">{s.K}</td><td className="p-2">{s.D}</td><td className="p-2">{s.N}</td><td className="p-2">{p(s.D, s.S)}</td><td className="p-2">{p(s.N, s.D)}</td></tr>)}</tbody>
          </table>
        </div>
      )}

      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak laporan', 'Print report')}</button>
      <Note>{t('Indikator dihitung dari angka S, K, D, N bulan itu. Target cakupan mengikuti puskesmas/dinas kesehatan setempat.', 'Indicators come from that month’s S, K, D and N. Coverage targets follow your local health centre.')}</Note>
    </div>
  )
}
