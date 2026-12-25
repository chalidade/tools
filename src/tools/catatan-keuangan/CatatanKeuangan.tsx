import { useEffect, useMemo, useRef, useState } from 'react'
import { Camera, FileSpreadsheet, Image as ImageIcon, Minus, Pencil, Plus, Printer, Search, Settings2, Trash2, X } from 'lucide-react'
import { BackupBar } from '@/components/tool/BackupBar'
import { Segmented } from '@/components/tool/Segmented'
import { Field, inputCls, num, rp } from '@/components/tool/Form'
import { htmlTable, printHtml, saveXlsx, todayIso, escapeHtml } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { defaultSettings, deleteTx, keepSettings, lastMonths, listTx, loadSettings, monthOf, newId, saveSettings, saveTx, summarize, walletBalances, type Settings, type Tx, type TxType } from './books'
import { CAN_READ, prepareReceipt, readReceipt, type ReceiptGuess } from './receipt'

const TOOL = 'catatan-keuangan'

interface Draft {
  id?: string
  createdAt?: number
  type: TxType
  amount: string
  date: string
  category: string
  wallet: string
  note: string
  photo?: Blob
}

const monthLabel = (m: string) => new Date(`${m}-01T00:00:00`).toLocaleDateString(locale(), { month: 'long', year: 'numeric' })

export default function CatatanKeuangan() {
  const t = useT()
  const [txs, setTxs] = useState<Tx[]>([])
  const [settings, setSettingsState] = useState<Settings>(loadSettings)
  const [month, setMonth] = useState(() => todayIso().slice(0, 7))
  const [draft, setDraft] = useState<Draft | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | TxType>('all')
  const [cat, setCat] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [viewing, setViewing] = useState<string | null>(null)

  const reload = () => listTx().then(setTxs)
  useEffect(() => {
    void reload()
  }, [])
  const setSettings = (s: Settings) => {
    setSettingsState(s)
    saveSettings(s)
  }

  const inMonth = useMemo(() => txs.filter((x) => monthOf(x.date) === month).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt), [txs, month])
  const sum = summarize(inMonth)
  const wallets = walletBalances(txs)
  const trend = lastMonths(txs, month)
  const shown = inMonth.filter((x) => (filter === 'all' || x.type === filter) && (!cat || x.category === cat) && (!query || `${x.note} ${x.category} ${x.wallet} ${x.amount}`.toLowerCase().includes(query.toLowerCase())))

  const newDraft = (type: TxType): Draft => ({ type, amount: '', date: month === todayIso().slice(0, 7) ? todayIso() : `${month}-01`, category: settings.categories[type][0] ?? '', wallet: settings.wallets[0] ?? '', note: '' })

  async function save(d: Draft) {
    const amount = num(d.amount)
    if (!(amount > 0)) return
    keepSettings(settings)
    await saveTx({ id: d.id ?? newId(), createdAt: d.createdAt ?? Date.now(), type: d.type, amount, date: d.date || todayIso(), category: d.category, wallet: d.wallet, note: d.note.trim(), photo: d.photo })
    setDraft(null)
    setMonth(monthOf(d.date || todayIso()))
    await reload()
  }

  async function remove(id: string) {
    if (!window.confirm(t('Hapus transaksi ini?', 'Delete this entry?'))) return
    await deleteTx(id)
    await reload()
  }

  async function exportXlsx(all: boolean) {
    const list = (all ? txs : inMonth).slice().sort((a, b) => a.date.localeCompare(b.date))
    await saveXlsx(all ? 'catatan-keuangan.xlsx' : `catatan-keuangan-${month}.xlsx`, [
      {
        name: t('Transaksi', 'Entries'),
        rows: [[t('Tanggal', 'Date'), t('Jenis', 'Type'), t('Kategori', 'Category'), t('Dompet', 'Wallet'), t('Catatan', 'Note'), t('Pemasukan', 'Income'), t('Pengeluaran', 'Spending')], ...list.map((x) => [x.date, x.type === 'in' ? t('Masuk', 'In') : t('Keluar', 'Out'), x.category, x.wallet, x.note, x.type === 'in' ? x.amount : null, x.type === 'out' ? x.amount : null])],
        money: [5, 6],
      },
      {
        name: t('Per kategori', 'By category'),
        rows: [[t('Kategori', 'Category'), t('Pengeluaran', 'Spending'), 'Budget'], ...[...summarize(list).byCategory].sort((a, b) => b[1] - a[1]).map(([c, v]) => [c, v, settings.budgets[c] ?? null])],
        money: [1, 2],
      },
    ])
  }

  function print() {
    const rows = inMonth.slice().reverse().map((x) => [x.date, x.category, x.note, x.type === 'in' ? x.amount : null, x.type === 'out' ? x.amount : null])
    const cats = [...sum.byCategory].sort((a, b) => b[1] - a[1]).map(([c, v]) => [c, v, settings.budgets[c] ?? null])
    printHtml(
      `${t('Catatan Keuangan', 'Money Diary')} ${monthLabel(month)}`,
      `<h1>${escapeHtml(t('Catatan Keuangan', 'Money Diary'))} · ${escapeHtml(monthLabel(month))}</h1><p>${escapeHtml(`${t('Pemasukan', 'Income')} ${rp(sum.income)} · ${t('Pengeluaran', 'Spending')} ${rp(sum.spending)} · ${t('Selisih', 'Net')} ${rp(sum.income - sum.spending)}`)}</p><h2>${escapeHtml(t('Per kategori', 'By category'))}</h2>${htmlTable([t('Kategori', 'Category'), t('Pengeluaran', 'Spending'), 'Budget'], cats, [1, 2])}<h2>${escapeHtml(t('Transaksi', 'Entries'))}</h2>${htmlTable([t('Tanggal', 'Date'), t('Kategori', 'Category'), t('Catatan', 'Note'), t('Masuk', 'In'), t('Keluar', 'Out')], rows, [3, 4], ['', '', t('Total', 'Total'), sum.income, sum.spending])}`,
    )
  }

  const maxCat = Math.max(1, ...sum.byCategory.values(), ...Object.values(settings.budgets))
  const maxTrend = Math.max(1, ...trend.flatMap((m) => [m.income, m.spending]))

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Bulan', 'Month')}
          <input type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} className={inputCls} />
        </label>
        <div className="ml-auto flex flex-wrap gap-2">
          <button type="button" onClick={() => setDraft(newDraft('out'))} className="inline-flex items-center gap-1 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            <Minus className="size-4" /> {t('Pengeluaran', 'Spending')}
          </button>
          <button type="button" onClick={() => setDraft(newDraft('in'))} className="inline-flex items-center gap-1 rounded-xl border px-4 py-2 text-sm font-medium hover:bg-muted">
            <Plus className="size-4" /> {t('Pemasukan', 'Income')}
          </button>
          <ReceiptButton onDraft={(g, photo) => setDraft({ ...newDraft('out'), amount: g.total ? String(g.total) : '', date: g.date ?? todayIso(), note: [g.store, g.items.length ? g.items.map((i) => i.name).slice(0, 6).join(', ') : ''].filter(Boolean).join(': '), photo })} />
        </div>
      </div>

      {draft && <TxForm key={`${draft.id ?? 'new'}-${draft.type}-${draft.amount}-${draft.date}-${draft.note}-${draft.photo?.size ?? 0}`} draft={draft} settings={settings} onCancel={() => setDraft(null)} onSave={save} />}

      <div className="grid gap-3 rounded-xl border bg-muted/40 p-4 sm:grid-cols-3">
        <div>
          <p className="text-xs text-muted-foreground">{t('Pemasukan', 'Income')}</p>
          <p className="text-2xl font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">{rp(sum.income)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{t('Pengeluaran', 'Spending')}</p>
          <p className="text-2xl font-semibold tabular-nums text-red-600 dark:text-red-400">{rp(sum.spending)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{t('Selisih bulan ini', 'Net this month')}</p>
          <p className="text-2xl font-semibold tabular-nums">{rp(sum.income - sum.spending)}</p>
        </div>
        {wallets.size > 0 && (
          <p className="text-xs text-muted-foreground sm:col-span-3">
            {t('Saldo dompet', 'Wallet balances')}: {[...wallets].map(([w, v]) => `${w} ${rp(v)}`).join(' · ')}
          </p>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">{t('Pengeluaran per kategori & budget', 'Spending by category & budget')}</h3>
          {settings.categories.out
            .filter((c) => sum.byCategory.get(c) || settings.budgets[c])
            .concat([...sum.byCategory.keys()].filter((c) => !settings.categories.out.includes(c)))
            .map((c) => {
              const v = sum.byCategory.get(c) ?? 0
              const b = settings.budgets[c]
              const ratio = b ? v / b : 0
              return (
                <button type="button" key={c} onClick={() => setCat(cat === c ? '' : c)} className={cn('block w-full text-left', cat === c && 'rounded-md ring-2 ring-ring')}>
                  <div className="flex justify-between text-xs">
                    <span>{c}</span>
                    <span className={cn('tabular-nums', ratio > 1 && 'font-semibold text-red-600 dark:text-red-400', ratio > 0.8 && ratio <= 1 && 'text-amber-600')}>
                      {rp(v)}
                      {b ? ` / ${rp(b)}` : ''}
                    </span>
                  </div>
                  <div className="relative mt-1 h-2 rounded bg-muted">
                    <div className={cn('h-2 rounded', ratio > 1 ? 'bg-red-500' : ratio > 0.8 ? 'bg-amber-500' : 'bg-primary')} style={{ width: `${Math.min(100, (v / (b || maxCat)) * 100)}%` }} />
                  </div>
                </button>
              )
            })}
          {sum.byCategory.size === 0 && <p className="text-sm text-muted-foreground">{t('Belum ada pengeluaran bulan ini.', 'No spending this month yet.')}</p>}
          {Object.entries(settings.budgets).some(([c, b]) => b > 0 && (sum.byCategory.get(c) ?? 0) > b) && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {t('Melewati budget', 'Over budget')}:{' '}
              {Object.entries(settings.budgets)
                .filter(([c, b]) => b > 0 && (sum.byCategory.get(c) ?? 0) > b)
                .map(([c]) => c)
                .join(', ')}
            </p>
          )}
        </section>
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">{t('6 bulan terakhir', 'Last 6 months')}</h3>
          <div className="flex h-40 items-end gap-2">
            {trend.map((m) => (
              <button type="button" key={m.month} onClick={() => setMonth(m.month)} className="flex h-full flex-1 flex-col justify-end" title={`${monthLabel(m.month)}: +${rp(m.income)} / -${rp(m.spending)}`}>
                <div className="flex flex-1 items-end justify-center gap-0.5">
                  <div className="w-1/3 rounded-t bg-emerald-500" style={{ height: `${(m.income / maxTrend) * 100}%` }} />
                  <div className="w-1/3 rounded-t bg-red-500" style={{ height: `${(m.spending / maxTrend) * 100}%` }} />
                </div>
                <span className={cn('mt-1 text-center text-[10px]', m.month === month ? 'font-bold' : 'text-muted-foreground')}>{new Date(`${m.month}-01T00:00:00`).toLocaleDateString(locale(), { month: 'short' })}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            <span className="mr-1 inline-block size-2 rounded-sm bg-emerald-500" /> {t('masuk', 'in')} <span className="ml-3 mr-1 inline-block size-2 rounded-sm bg-red-500" /> {t('keluar', 'out')}
          </p>
        </section>
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-48 flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Cari catatan, kategori, jumlah', 'Search notes, category, amount')} className={`${inputCls} pl-9`} />
          </div>
          <Segmented
            label=""
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: t('Semua', 'All') },
              { value: 'out', label: t('Keluar', 'Out') },
              { value: 'in', label: t('Masuk', 'In') },
            ]}
          />
          {cat && (
            <button type="button" onClick={() => setCat('')} className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-xs">
              {cat} <X className="size-3" />
            </button>
          )}
        </div>
        <ul className="divide-y rounded-xl border">
          {shown.map((x) => (
            <li key={x.id} className="flex items-center gap-3 px-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{x.note || x.category}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(`${x.date}T00:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' })} · {x.category} · {x.wallet}
                </p>
              </div>
              {x.photo && (
                <button type="button" aria-label={t('Lihat nota', 'View receipt')} onClick={() => setViewing(x.id)} className="rounded p-1 text-muted-foreground hover:bg-muted">
                  <ImageIcon className="size-4" />
                </button>
              )}
              <span className={cn('text-sm font-semibold tabular-nums', x.type === 'in' ? 'text-emerald-600 dark:text-emerald-400' : '')}>
                {x.type === 'in' ? '+' : '−'}
                {rp(x.amount)}
              </span>
              <button type="button" aria-label={t('Ubah', 'Edit')} onClick={() => setDraft({ ...x, amount: String(x.amount) })} className="rounded p-1 text-muted-foreground hover:bg-muted">
                <Pencil className="size-4" />
              </button>
              <button type="button" aria-label={t('Hapus', 'Delete')} onClick={() => void remove(x.id)} className="rounded p-1 text-muted-foreground hover:bg-muted">
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
          {shown.length === 0 && <li className="p-4 text-sm text-muted-foreground">{t('Tidak ada transaksi.', 'No entries.')}</li>}
        </ul>
      </section>

      {viewing && <PhotoView blob={txs.find((x) => x.id === viewing)?.photo} onClose={() => setViewing(null)} />}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void exportXlsx(false)} className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
          <FileSpreadsheet className="size-4" /> {t('Excel bulan ini', 'Excel, this month')}
        </button>
        <button type="button" onClick={() => void exportXlsx(true)} disabled={!txs.length} className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted disabled:opacity-50">
          <FileSpreadsheet className="size-4" /> {t('Excel semua', 'Excel, everything')}
        </button>
        <button type="button" onClick={print} className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
          <Printer className="size-4" /> {t('Cetak / PDF', 'Print / PDF')}
        </button>
        <button type="button" onClick={() => setShowSettings((v) => !v)} className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm hover:bg-muted">
          <Settings2 className="size-4" /> {t('Kategori, dompet & budget', 'Categories, wallets & budgets')}
        </button>
      </div>
      {showSettings && <SettingsForm settings={settings} onChange={setSettings} />}

      <BackupBar
        tool={TOOL}
        hasData={txs.length > 0}
        getData={() => ({ settings, txs })}
        onRestore={async (d: { settings: Settings; txs: Tx[] }) => {
          for (const x of txs) await deleteTx(x.id)
          for (const x of d.txs ?? []) await saveTx(x)
          setSettings(d.settings ?? defaultSettings())
          await reload()
        }}
      />
      <p className="text-xs text-muted-foreground">{t('Semua data dan foto nota hanya tersimpan di browser ini, tidak dikirim ke mana pun.', 'All entries and receipt photos stay in this browser and are never uploaded.')}</p>
    </div>
  )
}

function ReceiptButton({ onDraft }: { onDraft: (g: ReceiptGuess, photo: Blob) => void }) {
  const t = useT()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState<number | null>(null)
  const [err, setErr] = useState('')

  async function go(file: File | undefined) {
    if (!file) return
    setErr('')
    setBusy(0)
    try {
      const { page, photo } = await prepareReceipt(file)
      const g = await readReceipt(page, setBusy)
      onDraft(g, photo)
    } catch {
      setErr(t('Foto tidak bisa dibaca. Coba foto lebih terang dan lurus.', 'Could not read the photo. Try a brighter, straighter shot.'))
    } finally {
      setBusy(null)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <>
      <button type="button" disabled={busy !== null} onClick={() => input.current?.click()} className="inline-flex items-center gap-1 rounded-xl border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-60">
        <Camera className="size-4" /> {busy !== null ? t(`Membaca nota… ${Math.round(busy * 100)}%`, `Reading… ${Math.round(busy * 100)}%`) : CAN_READ ? t('Foto nota', 'Scan receipt') : t('Foto nota', 'Add a receipt photo')}
      </button>
      <input ref={input} type="file" accept="image/*" capture="environment" hidden onChange={(e) => void go(e.target.files?.[0])} />
      {err && <p className="w-full text-sm text-red-600">{err}</p>}
    </>
  )
}

function TxForm({ draft, settings, onCancel, onSave }: { draft: Draft; settings: Settings; onCancel: () => void; onSave: (d: Draft) => void }) {
  const t = useT()
  const [d, setD] = useState(draft)
  const url = useMemo(() => (d.photo ? URL.createObjectURL(d.photo) : ''), [d.photo])
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  const cats = settings.categories[d.type].includes(d.category) || !d.category ? settings.categories[d.type] : [...settings.categories[d.type], d.category]

  return (
    <form
      className="space-y-4 rounded-xl border p-4"
      onSubmit={(e) => {
        e.preventDefault()
        onSave(d)
      }}
    >
      <Segmented
        label={t('Jenis', 'Type')}
        value={d.type}
        onChange={(type) => setD({ ...d, type, category: settings.categories[type][0] ?? '' })}
        options={[
          { value: 'out', label: t('Pengeluaran', 'Spending') },
          { value: 'in', label: t('Pemasukan', 'Income') },
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('Jumlah (Rp)', 'Amount (Rp)')} value={d.amount} onChange={(amount) => setD({ ...d, amount })} placeholder="25.000" />
        <Field label={t('Tanggal', 'Date')} type="date" value={d.date} onChange={(date) => setD({ ...d, date })} />
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Kategori', 'Category')}
          <select value={d.category} onChange={(e) => setD({ ...d, category: e.target.value })} className={inputCls}>
            {cats.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Dompet/rekening', 'Wallet/account')}
          <select value={d.wallet} onChange={(e) => setD({ ...d, wallet: e.target.value })} className={inputCls}>
            {(settings.wallets.includes(d.wallet) || !d.wallet ? settings.wallets : [...settings.wallets, d.wallet]).map((w) => (
              <option key={w}>{w}</option>
            ))}
          </select>
        </label>
        <Field label={t('Catatan', 'Note')} value={d.note} onChange={(note) => setD({ ...d, note })} numeric={false} className="sm:col-span-2" />
      </div>
      {url && (
        <div className="flex items-start gap-3">
          <img src={url} alt={t('Foto nota', 'Receipt photo')} className="max-h-48 rounded border" />
          <div className="space-y-2 text-xs text-muted-foreground">
            {CAN_READ && <p>{t('Cek jumlah dan tanggal hasil baca nota sebelum disimpan.', 'Check the amount and date read from the receipt before saving.')}</p>}
            <button type="button" onClick={() => setD({ ...d, photo: undefined })} className="underline">
              {t('Jangan simpan foto', 'Don’t keep the photo')}
            </button>
          </div>
        </div>
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={!(num(d.amount) > 0)} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
          {t('Simpan', 'Save')}
        </button>
        <button type="button" onClick={onCancel} className="rounded-xl border px-4 py-2 text-sm hover:bg-muted">
          {t('Batal', 'Cancel')}
        </button>
      </div>
    </form>
  )
}

function PhotoView({ blob, onClose }: { blob?: Blob; onClose: () => void }) {
  const t = useT()
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : ''), [blob])
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )
  if (!url) return null
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <img src={url} alt={t('Foto nota', 'Receipt photo')} className="max-h-full max-w-full rounded" />
      <button type="button" aria-label={t('Tutup', 'Close')} className="absolute right-4 top-4 rounded-full bg-background p-2">
        <X className="size-5" />
      </button>
    </div>
  )
}

function SettingsForm({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  const t = useT()
  const lines = (s: string) => [...new Set(s.split('\n').map((x) => x.trim()).filter(Boolean))]
  return (
    <section className="grid gap-4 rounded-xl border p-4 md:grid-cols-3">
      <label className="block space-y-1 text-xs font-medium text-muted-foreground">
        {t('Kategori pengeluaran (satu per baris)', 'Spending categories (one per line)')}
        <textarea rows={8} defaultValue={settings.categories.out.join('\n')} onBlur={(e) => onChange({ ...settings, categories: { ...settings.categories, out: lines(e.target.value) } })} className={inputCls} />
      </label>
      <label className="block space-y-1 text-xs font-medium text-muted-foreground">
        {t('Kategori pemasukan', 'Income categories')}
        <textarea rows={4} defaultValue={settings.categories.in.join('\n')} onBlur={(e) => onChange({ ...settings, categories: { ...settings.categories, in: lines(e.target.value) } })} className={inputCls} />
        <span className="block pt-2">{t('Dompet/rekening', 'Wallets/accounts')}</span>
        <textarea rows={3} defaultValue={settings.wallets.join('\n')} onBlur={(e) => onChange({ ...settings, wallets: lines(e.target.value) })} className={inputCls} />
      </label>
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">{t('Budget bulanan per kategori (Rp)', 'Monthly budget per category (Rp)')}</p>
        {settings.categories.out.map((c) => (
          <label key={c} className="flex items-center gap-2 text-sm">
            <span className="flex-1 truncate">{c}</span>
            <input
              inputMode="numeric"
              defaultValue={settings.budgets[c] ? String(settings.budgets[c]) : ''}
              onBlur={(e) => {
                const budgets = { ...settings.budgets }
                const v = num(e.target.value)
                if (v > 0) budgets[c] = v
                else delete budgets[c]
                onChange({ ...settings, budgets })
              }}
              className={`${inputCls} w-32 py-1 text-sm`}
              placeholder="—"
            />
          </label>
        ))}
      </div>
    </section>
  )
}
