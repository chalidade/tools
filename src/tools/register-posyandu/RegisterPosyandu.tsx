import { useState } from 'react'
import { FileSpreadsheet, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, htmlTable, printHtml, saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { ageMonths, blank, monthLabel, isBalita, kbm, shiftMonth, skdn, status, thisMonth, twoT, type Child, type PosyanduData, type Status } from './posyandu'

const TONE: Record<Status, string> = {
  N: 'bg-brand-fill text-brand-ink border-transparent',
  T: 'bg-red-500/20 border-red-500/40',
  O: 'bg-sky-500/20 border-sky-500/40',
  B: 'bg-muted',
  '-': 'text-muted-foreground',
}

export default function RegisterPosyandu() {
  const t = useT()
  const [d, setD] = useSaved<PosyanduData>('register-posyandu', blank)
  const [month, setMonth] = useState(thisMonth())
  const [show, setShow] = useState<'balita' | 'all'>('balita')
  const [form, setForm] = useState({ name: '', sex: 'L' as 'L' | 'P', birth: '', parent: '', kms: true })

  const add = () => {
    if (!form.name.trim() || !form.birth) return
    setD({ ...d, children: [...d.children, { id: rowId(), ...form, name: form.name.trim() }] })
    setForm({ ...form, name: '', birth: '', parent: '' })
  }
  const upd = (id: string, p: Partial<Child>) => setD({ ...d, children: d.children.map((c) => (c.id === id ? { ...c, ...p } : c)) })
  const setW = (id: string, v: string) => {
    const kg = Number(v.replace(',', '.'))
    const cur = { ...d.w[id] }
    if (v.trim() && Number.isFinite(kg) && kg > 0) cur[month] = kg
    else delete cur[month]
    setD({ ...d, w: { ...d.w, [id]: cur } })
  }
  const remove = (id: string) => {
    if (!confirm(t('Hapus anak ini dari register?', 'Remove this child from the register?'))) return
    const w = { ...d.w }
    delete w[id]
    setD({ ...d, children: d.children.filter((c) => c.id !== id), w })
  }

  const list = d.children.filter((c) => show === 'all' || isBalita(c, month)).sort((a, b) => a.name.localeCompare(b.name))
  const r = skdn(d, month)
  const months = Array.from({ length: 12 }, (_, i) => shiftMonth(month, i - 11))
  const statusText: Record<Status, string> = { N: t('Naik', 'Gained'), T: t('Tidak naik', 'No gain'), O: t('Bulan lalu tidak ditimbang', 'Not weighed last month'), B: t('Baru', 'New'), '-': '' }

  const excel = () =>
    saveXlsx(`register-posyandu-${month}.xlsx`, [
      {
        name: 'Register',
        rows: [
          [t('Nama', 'Name'), 'L/P', t('Tgl lahir', 'Born'), t('Orang tua', 'Parent'), 'KMS', ...months.flatMap((m) => [`${m} (kg)`, `${m} N/T`])],
          ...d.children.map((c) => [c.name, c.sex, c.birth, c.parent, c.kms ? t('Ya', 'Yes') : t('Tidak', 'No'), ...months.flatMap((m) => [d.w[c.id]?.[m] ?? null, isBalita(c, m) ? status(d, c, m) : ''])]),
        ],
      },
    ])
  const print = () =>
    printHtml(
      `Register ${month}`,
      `<h1>${t('Register Penimbangan Balita', 'Under-five Weighing Register')}</h1><p>${escapeHtml(d.name || 'Posyandu')} · ${escapeHtml(monthLabel(month))}</p>` +
        htmlTable(
          [t('Nama', 'Name'), 'L/P', t('Umur (bln)', 'Age (mo)'), t('BB lalu', 'Last kg'), t('BB kini', 'Now kg'), 'N/T', t('Ket.', 'Note')],
          list.map((c) => {
            const s = status(d, c, month)
            return [c.name, c.sex, ageMonths(c.birth, month), d.w[c.id]?.[shiftMonth(month, -1)] ?? '', d.w[c.id]?.[month] ?? '', s === '-' ? '' : s, twoT(d, c, month) ? '2T' : '']
          }),
        ) +
        `<h2>SKDN</h2>` +
        htmlTable(['S', 'K', 'D', 'N', 'T', 'O', 'B', '2T'], [[r.S, r.K, r.D, r.N, r.T, r.O, r.B, r.twoT]]),
    )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <Field label={t('Nama posyandu', 'Posyandu name')} numeric={false} value={d.name} onChange={(v) => setD({ ...d, name: v })} className="min-w-48 flex-1" />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Bulan penimbangan', 'Weighing month')}
          <input type="month" className={inputCls} value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
        </label>
      </div>

      <Stats cols={4}>
        <Stat label={t('S · balita', 'S · under five')} value={r.S} />
        <Stat label={t('K · punya KMS/KIA', 'K · has card')} value={r.K} />
        <Stat label={t('D · ditimbang', 'D · weighed')} value={r.D} sub={r.S ? `${Math.round((r.D / r.S) * 100)}% D/S` : undefined} />
        <Stat label={t('N · naik', 'N · gained')} value={r.N} sub={r.D ? `${Math.round((r.N / r.D) * 100)}% N/D` : undefined} tone={r.twoT ? 'bad' : undefined} />
      </Stats>
      {r.twoT > 0 && <p className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm">{t(`${r.twoT} anak dua bulan berturut-turut tidak naik (2T): rujuk ke petugas kesehatan.`, `${r.twoT} child(ren) with no gain two months running (2T): refer to the health worker.`)}</p>}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented label="" value={show} onChange={setShow} options={[{ value: 'balita', label: t('Balita bulan ini', 'Under five this month') }, { value: 'all', label: t('Semua', 'All') }]} />
        <div className="flex gap-2">
          <button type="button" onClick={print} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak', 'Print')}</button>
          <button type="button" onClick={excel} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr><th className="p-2">{t('Nama', 'Name')}</th><th className="p-2">{t('Umur', 'Age')}</th><th className="p-2">{t('BB lalu', 'Last')}</th><th className="p-2">{t('BB bulan ini (kg)', 'This month (kg)')}</th><th className="p-2">N/T</th><th className="p-2">KMS</th><th /></tr>
          </thead>
          <tbody>
            {list.map((c) => {
              const s = status(d, c, month)
              const a = ageMonths(c.birth, month)
              const prev = d.w[c.id]?.[shiftMonth(month, -1)]
              return (
                <tr key={c.id} className="border-t">
                  <td className="p-2"><b>{c.name}</b> <span className="text-xs text-muted-foreground">{c.sex}{c.parent ? ` · ${c.parent}` : ''}</span></td>
                  <td className="p-2 tabular-nums">{a >= 0 ? t(`${a} bln`, `${a} mo`) : '—'}</td>
                  <td className="p-2 tabular-nums">{prev ?? '—'}</td>
                  <td className="p-2"><input inputMode="decimal" className="w-24 rounded-lg border bg-background px-2 py-1" defaultValue={d.w[c.id]?.[month] ?? ''} key={`${c.id}-${month}`} onBlur={(e) => setW(c.id, e.target.value)} placeholder="kg" /></td>
                  <td className="p-2">
                    {s !== '-' && <span title={statusText[s]} className={`inline-block rounded-md border px-2 py-0.5 text-xs font-semibold ${TONE[s]}`}>{s}{twoT(d, c, month) ? ' · 2T' : ''}</span>}
                    {s === 'T' && <span className="block text-[11px] text-muted-foreground">KBM {kbm(a)} g</span>}
                  </td>
                  <td className="p-2"><input type="checkbox" checked={c.kms} onChange={(e) => upd(c.id, { kms: e.target.checked })} aria-label="KMS" /></td>
                  <td className="p-2 text-right"><button type="button" onClick={() => remove(c.id)} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button></td>
                </tr>
              )
            })}
            {!list.length && <tr><td colSpan={7} className="p-4 text-center text-muted-foreground">{t('Belum ada anak. Tambahkan di bawah.', 'No children yet. Add one below.')}</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 rounded-xl border p-4 sm:grid-cols-5">
        <Field label={t('Nama anak', 'Child name')} numeric={false} value={form.name} onChange={(v) => setForm({ ...form, name: v })} className="sm:col-span-2" />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal lahir', 'Date of birth')}<input type="date" className={inputCls} value={form.birth} onChange={(e) => setForm({ ...form, birth: e.target.value })} /></label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">L/P<select className={inputCls} value={form.sex} onChange={(e) => setForm({ ...form, sex: e.target.value as 'L' | 'P' })}><option value="L">{t('Laki-laki', 'Boy')}</option><option value="P">{t('Perempuan', 'Girl')}</option></select></label>
        <Field label={t('Nama ibu/ayah', 'Parent')} numeric={false} value={form.parent} onChange={(v) => setForm({ ...form, parent: v })} />
        <label className="flex items-center gap-2 text-sm sm:col-span-4"><input type="checkbox" checked={form.kms} onChange={(e) => setForm({ ...form, kms: e.target.checked })} />{t('Punya KMS / buku KIA', 'Has a KMS / KIA book')}</label>
        <button type="button" onClick={add} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Tambah', 'Add')}</button>
      </div>

      <Note>
        {t(
          'N = naik sesuai kenaikan berat minimal (KBM) untuk umurnya, T = tidak naik, O = bulan lalu tidak ditimbang, B = baru pertama ditimbang. KBM: 800 g (1 bln), 900 (2), 800 (3), 600 (4), 500 (5), 400 (6–7), 300 (8–10), 200 g (11 bln ke atas). Data disimpan di perangkat ini saja; rekap bulanan ada di Rekap SKDN.',
          'N = gained at least the minimum gain (KBM) for the age, T = no adequate gain, O = not weighed last month, B = first weighing. KBM: 800 g (1 mo), 900 (2), 800 (3), 600 (4), 500 (5), 400 (6–7), 300 (8–10), 200 g (11 mo on). Data stays on this device; the monthly report is in SKDN Report.',
        )}
      </Note>
    </div>
  )
}
