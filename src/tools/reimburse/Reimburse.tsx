import { useEffect, useRef, useState } from 'react'
import { Camera, Download, Loader2, Plus, ScanText, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { imageBytes } from '@/lib/bulk'
import { locale, tr, useT } from '@/lib/i18n'
import { parseNumber, toWords } from '../terbilang/terbilang'
import { CATEGORIES, amountFromInput, dailyAllowance, settlement, totalOf, tripDays, type Category, type Expense } from './calc'
import type { Header, Receipt } from './pdf'

const KEY = 'toowl.reimburse.v1'
const field = 'block w-full rounded-lg border bg-background px-3 py-2 text-sm'
const today = () => new Date().toISOString().slice(0, 10)

interface Draft {
  h: Omit<Header, 'days'>
  rows: Expense[]
  rate: number
}

const EMPTY: Draft['h'] = {
  kind: 'reimburse',
  company: '',
  name: '',
  position: '',
  division: '',
  purpose: '',
  date: today(),
  destination: '',
  from: '',
  to: '',
  advance: 0,
  approver: '',
  finance: '',
}

function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const d = JSON.parse(raw) as Draft
    // Receipt photos are not kept, so the links to them are dropped.
    return { h: { ...EMPTY, ...d.h }, rows: (d.rows ?? []).map((r) => ({ ...r, receipt: -1 })), rate: d.rate ?? 0 }
  } catch {
    return null
  }
}

let nextId = 1

export default function Reimburse() {
  const t = useT()
  const [saved] = useState(loadDraft)
  const [h, setH] = useState<Draft['h']>(saved?.h ?? EMPTY)
  const [rows, setRows] = useState<Expense[]>(() => {
    const r = saved?.rows ?? []
    nextId = r.reduce((m, x) => Math.max(m, x.id), 0) + 1
    return r
  })
  const [rate, setRate] = useState(saved?.rate ?? 0)
  const [receipts, setReceipts] = useState<(Receipt & { url: string })[]>([])
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const pickFor = useRef<number | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ h, rows, rate } satisfies Draft))
    } catch {
      // Private mode or full storage: the form still works, it just is not remembered.
    }
  }, [h, rows, rate])
  useEffect(() => () => receipts.forEach((r) => URL.revokeObjectURL(r.url)), []) // eslint-disable-line react-hooks/exhaustive-deps

  const setField = <K extends keyof Draft['h']>(k: K, v: Draft['h'][K]) => setH((c) => ({ ...c, [k]: v }))
  const patch = (id: number, p: Partial<Expense>) => setRows((c) => c.map((r) => (r.id === id ? { ...r, ...p } : r)))
  const days = tripDays(h.from, h.to)
  const dinas = h.kind === 'dinas'
  const total = totalOf(rows)
  const rp = (n: number) => 'Rp ' + n.toLocaleString(locale())

  function addRow() {
    setRows((c) => [...c, { id: nextId++, date: c[c.length - 1]?.date || h.from || today(), category: 'transport', note: '', amount: 0, receipt: -1 }])
  }

  function applyAllowance() {
    const line = dailyAllowance(days, rate, nextId++)
    if (!line) return
    setRows((c) => [...c.filter((r) => r.category !== 'harian'), { ...line, date: h.from, note: tr(`${days} hari × ${rp(rate)}`, `${days} days × ${rp(rate)}`) }])
  }

  async function attach(id: number, file: File, ocr: boolean) {
    setBusy(`r${id}`)
    setError('')
    try {
      const { bytes, width, height } = await imageBytes(file, { max: 1600, jpeg: true })
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'image/jpeg' }))
      const index = receipts.length
      setReceipts((c) => [...c, { bytes, width, height, url }])
      patch(id, { receipt: index })
      if (ocr) {
        const { prepareReceipt, readReceipt } = await import('../catatan-keuangan/receipt')
        const { page } = await prepareReceipt(file)
        const guess = await readReceipt(page, () => {})
        setRows((c) =>
          c.map((r) =>
            r.id === id
              ? { ...r, date: guess.date ?? r.date, amount: r.amount || guess.total || 0, note: r.note || guess.store || '' }
              : r,
          ),
        )
      }
    } catch {
      setError(t('Foto nota tidak bisa dibaca.', "Couldn't read that receipt photo."))
    }
    setBusy('')
  }

  async function download() {
    setBusy('pdf')
    setError('')
    try {
      const { buildPdf } = await import('./pdf')
      const used = [...new Set(rows.map((r) => r.receipt).filter((i) => i >= 0))].sort((a, b) => a - b)
      // Re-number the attachments so pages follow the rows that use them.
      const remap = new Map(used.map((old, i) => [old, i]))
      const out = await buildPdf(
        { ...h, days },
        rows.map((r) => ({ ...r, receipt: r.receipt >= 0 ? (remap.get(r.receipt) ?? -1) : -1 })),
        used.map((i) => receipts[i]),
      )
      downloadBlob(new Blob([out as BlobPart], { type: 'application/pdf' }), dinas ? tr('perjalanan-dinas.pdf', 'business-trip.pdf') : tr('reimburse.pdf', 'reimbursement.pdf'))
    } catch {
      setError(t('Gagal membuat PDF.', "Couldn't create the PDF."))
    }
    setBusy('')
  }

  function clearAll() {
    receipts.forEach((r) => URL.revokeObjectURL(r.url))
    setReceipts([])
    setRows([])
    setH({ ...EMPTY, date: today() })
    setRate(0)
  }

  const words = (() => {
    const p = parseNumber(String(total))
    return p && total > 0 ? toWords(p, { lang: tr('id', 'en') as 'id' | 'en', currency: true, case: 'sentence' }) : ''
  })()
  const diff = settlement(total, h.advance)
  const input = (label: string, k: 'company' | 'name' | 'position' | 'division' | 'purpose' | 'destination' | 'approver' | 'finance', wide = false) => (
    <label className={`block space-y-1.5 text-sm ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <input value={h[k]} onChange={(e) => setField(k, e.target.value)} className={field} />
    </label>
  )

  return (
    <div className="space-y-6">
      <Segmented
        label={t('Jenis form', 'Form type')}
        value={h.kind}
        onChange={(v) => setField('kind', v)}
        options={[{ value: 'reimburse', label: t('Reimburse biaya', 'Expense claim') }, { value: 'dinas', label: t('Perjalanan dinas', 'Business trip') }]}
      />

      <div className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2">
        {input(t('Perusahaan / instansi (opsional)', 'Company (optional)'), 'company', true)}
        {input(t('Nama pemohon', 'Claimant name'), 'name')}
        {input(t('Jabatan', 'Position'), 'position')}
        {input(t('Divisi', 'Division'), 'division')}
        <label className="block space-y-1.5 text-sm">
          <span className="text-xs font-medium text-muted-foreground">{t('Tanggal pengajuan', 'Date')}</span>
          <input type="date" value={h.date} onChange={(e) => setField('date', e.target.value)} className={field} />
        </label>
        {input(t('Keperluan', 'Purpose'), 'purpose', true)}
        {dinas && (
          <>
            {input(t('Kota tujuan', 'Destination'), 'destination', true)}
            <label className="block space-y-1.5 text-sm">
              <span className="text-xs font-medium text-muted-foreground">{t('Berangkat', 'Departure')}</span>
              <input type="date" value={h.from} onChange={(e) => setField('from', e.target.value)} className={field} />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="text-xs font-medium text-muted-foreground">{t('Pulang', 'Return')}</span>
              <input type="date" value={h.to} onChange={(e) => setField('to', e.target.value)} className={field} />
            </label>
            <div className="flex flex-wrap items-end gap-2 sm:col-span-2">
              <label className="block min-w-40 flex-1 space-y-1.5 text-sm">
                <span className="text-xs font-medium text-muted-foreground">{t(`Uang harian per hari${days ? ` (${days} hari)` : ''}`, `Daily allowance per day${days ? ` (${days} days)` : ''}`)}</span>
                <input inputMode="numeric" value={rate ? rate.toLocaleString(locale()) : ''} onChange={(e) => setRate(amountFromInput(e.target.value))} placeholder="0" className={field} />
              </label>
              <Button variant="outline" onClick={applyAllowance} disabled={!days || !rate}>{t('Masukkan ke daftar biaya', 'Add to expenses')}</Button>
            </div>
          </>
        )}
      </div>

      <input ref={fileRef} type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f && pickFor.current !== null) void attach(pickFor.current, f, /ocr/.test(e.target.dataset.mode ?? '')); e.target.value = '' }} />

      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="space-y-2 rounded-xl border bg-card p-3">
            <div className="grid gap-2 sm:grid-cols-[9rem_10rem_1fr_9rem]">
              <input type="date" value={r.date} onChange={(e) => patch(r.id, { date: e.target.value })} aria-label={t('Tanggal', 'Date')} className={field} />
              <select value={r.category} onChange={(e) => patch(r.id, { category: e.target.value as Category })} aria-label={t('Kategori', 'Category')} className={field}>
                {CATEGORIES.map(([k, id, en]) => <option key={k} value={k}>{t(id, en)}</option>)}
              </select>
              <input value={r.note} onChange={(e) => patch(r.id, { note: e.target.value })} placeholder={t('Keterangan', 'Description')} aria-label={t('Keterangan', 'Description')} className={field} />
              <input inputMode="numeric" value={r.amount ? r.amount.toLocaleString(locale()) : ''} onChange={(e) => patch(r.id, { amount: amountFromInput(e.target.value) })} placeholder="0" aria-label={t('Jumlah (Rp)', 'Amount (Rp)')} className={`${field} text-right`} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {r.receipt >= 0 && receipts[r.receipt] ? (
                <>
                  <img src={receipts[r.receipt].url} alt="" className="h-10 w-10 rounded border object-cover" />
                  <span className="text-xs text-muted-foreground">{t(`Lampiran ${r.receipt + 1}`, `Attachment ${r.receipt + 1}`)}</span>
                  <Button variant="ghost" size="sm" onClick={() => patch(r.id, { receipt: -1 })}>{t('Lepas nota', 'Detach')}</Button>
                </>
              ) : (
                <>
                  <Button variant="outline" size="sm" disabled={!!busy} onClick={() => { pickFor.current = r.id; fileRef.current!.dataset.mode = ''; fileRef.current!.click() }}>
                    <Camera />
                    {t('Foto nota', 'Receipt photo')}
                  </Button>
                  <Button variant="outline" size="sm" disabled={!!busy} onClick={() => { pickFor.current = r.id; fileRef.current!.dataset.mode = 'ocr'; fileRef.current!.click() }}>
                    {busy === `r${r.id}` ? <Loader2 className="animate-spin" /> : <ScanText />}
                    {t('Foto + isi otomatis (OCR)', 'Photo + auto-fill (OCR)')}
                  </Button>
                </>
              )}
              <Button variant="ghost" size="sm" className="ml-auto text-destructive" onClick={() => setRows((c) => c.filter((x) => x.id !== r.id))} aria-label={t('Hapus baris', 'Delete row')}>
                <Trash2 />
              </Button>
            </div>
          </div>
        ))}
        <Button variant="outline" onClick={addRow}>
          <Plus />
          {t('Tambah biaya', 'Add expense')}
        </Button>
      </div>

      <div className="space-y-3 rounded-2xl border bg-card p-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm text-muted-foreground">{t('Total', 'Total')}</span>
          <span className="text-xl font-semibold">{rp(total)}</span>
        </div>
        {words && <p className="text-xs text-muted-foreground">{words}</p>}
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block space-y-1.5 text-sm">
            <span className="text-xs font-medium text-muted-foreground">{t('Uang muka diterima', 'Advance received')}</span>
            <input inputMode="numeric" value={h.advance ? h.advance.toLocaleString(locale()) : ''} onChange={(e) => setField('advance', amountFromInput(e.target.value))} placeholder="0" className={`${field} text-right`} />
          </label>
          {input(t('Nama atasan', 'Approver'), 'approver')}
          {input(t('Nama keuangan', 'Finance'), 'finance')}
        </div>
        {h.advance > 0 && (
          <p className="text-sm">
            {diff >= 0 ? t('Dibayarkan ke pemohon', 'To pay the claimant') : t('Dikembalikan pemohon', 'To be returned by claimant')}: <b>{rp(Math.abs(diff))}</b>
          </p>
        )}
      </div>

      {error && <ErrorNote message={error} />}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void download()} disabled={!!busy || rows.length === 0}>
          {busy === 'pdf' ? <Loader2 className="animate-spin" /> : <Download />}
          {t('Unduh PDF (rekap + lampiran nota)', 'Download PDF (summary + receipts)')}
        </Button>
        <Button variant="ghost" onClick={clearAll}>{t('Kosongkan form', 'Clear form')}</Button>
      </div>
      <p className="text-xs text-muted-foreground">{t('Isian (tanpa foto) diingat di peramban ini saja. Foto nota diproses di perangkatmu dan tidak diunggah.', 'Your entries (not the photos) are remembered in this browser only. Receipt photos are processed on your device and never uploaded.')}</p>
    </div>
  )
}
