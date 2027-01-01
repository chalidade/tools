import { useRef, useState } from 'react'
import { Camera, FileSpreadsheet, Printer, ScanLine } from 'lucide-react'
import { Note, Stat, Stats, fmt, inputCls, rp } from '@/components/tool/Form'
import { FileDrop } from '@/components/tool/FileDrop'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { tableFromFile } from '@/tools/pembuat-grafik-dari-csv/tableFile'
import { tableFromText, toNumber, type Table } from '@/tools/pembuat-grafik-dari-csv/chart'
import { CameraScanner } from '@/tools/qr/QrReader'

// Stock take: the system stock (code, name, quantity, optional price)
// pasted or opened from Excel/CSV; count by scanning barcodes (a USB/Bluetooth
// scanner types into the box, or the phone camera) or typing quantities →
// physical vs system per item, shortages and overages with their value,
// codes not in the system, and an Excel or printed report. Counts are kept
// on this device until cleared.

interface Item { code: string; name: string; sys: number; price: number }
interface S { text: string; counts: Record<string, number>; unknown: Record<string, number>; step: string; filter: 'all' | 'diff' | 'todo'; date: string }
const SAMPLE = `kode\tnama\tstok\tharga
8991002101234\tKopi bubuk 200 g\t48\t18500
8992388101011\tTeh celup isi 25\t60\t7500
8996001600146\tGula pasir 1 kg\t35\t17000
8998009010231\tMinyak goreng 2 L\t24\t38000
8993175531110\tMie instan goreng\t120\t3100`

function parse(tb: Table | null): Item[] {
  if (!tb) return []
  const find = (re: RegExp) => tb.header.findIndex((h) => re.test(h.trim()))
  const c = find(/kode|code|sku|barcode|plu/i), n = find(/nama|name|barang|item|desc/i), q = find(/stok|stock|qty|jumlah|sistem|system/i), p = find(/harga|price|hpp|cost|nilai/i)
  return tb.rows.map((r) => ({ code: (r[c < 0 ? 0 : c] ?? '').trim(), name: (r[n < 0 ? 1 : n] ?? '').trim(), sys: toNumber(r[q < 0 ? 2 : q] ?? '') || 0, price: p >= 0 ? toNumber(r[p] ?? '') || 0 : 0 })).filter((x) => x.code)
}

export default function StockOpname() {
  const t = useT()
  const [s, setS] = useSaved<S>('stock-opname', () => ({ text: SAMPLE, counts: {}, unknown: {}, step: '1', filter: 'all', date: todayIso() }))
  const [code, setCode] = useState('')
  const [last, setLast] = useState<string>('')
  const [cam, setCam] = useState(false)
  const [sure, setSure] = useState(false)
  const box = useRef<HTMLInputElement>(null)
  const items = parse(tableFromText(s.text))
  const byCode = new Map(items.map((i) => [i.code, i]))
  const add = (raw: string, qty = Math.max(1, Number(s.step) || 1)) => {
    const k = raw.trim()
    if (!k) return
    if (byCode.has(k)) { setS((p) => ({ ...p, counts: { ...p.counts, [k]: (p.counts[k] ?? 0) + qty } })); setLast(`${byCode.get(k)!.name}: ${(s.counts[k] ?? 0) + qty}`) }
    else { setS((p) => ({ ...p, unknown: { ...p.unknown, [k]: (p.unknown[k] ?? 0) + qty } })); setLast(t(`${k}: tidak ada di data sistem`, `${k}: not in the system list`)) }
    navigator.vibrate?.(40)
  }
  const rows = items.map((i) => { const phys = s.counts[i.code]; const counted = phys !== undefined; const diff = (phys ?? 0) - i.sys; return { ...i, phys: phys ?? 0, counted, diff, value: diff * i.price } })
  const shown = rows.filter((r) => (s.filter === 'diff' ? r.counted && r.diff !== 0 : s.filter === 'todo' ? !r.counted : true))
  const done = rows.filter((r) => r.counted).length
  const short = rows.filter((r) => r.counted && r.diff < 0), overs = rows.filter((r) => r.counted && r.diff > 0)
  const shortVal = short.reduce((a, r) => a + r.value, 0), overVal = overs.reduce((a, r) => a + r.value, 0)
  const unknown = Object.entries(s.unknown)
  const load = async (files: File[]) => { const tb = await tableFromFile(files[0]).catch(() => null); if (tb) setS({ ...s, text: [tb.header, ...tb.rows].map((r) => r.join('\t')).join('\n') }) }
  const reset = () => { if (!sure) { setSure(true); return } setSure(false); setS({ ...s, counts: {}, unknown: {}, date: todayIso() }) }
  const xlsx = () => saveXlsx(`stock-opname-${s.date}.xlsx`, [
    { name: 'Opname', rows: [['Kode', 'Nama', 'Stok sistem', 'Stok fisik', 'Selisih', 'Harga', 'Nilai selisih'], ...rows.map((r) => [r.code, r.name, r.sys, r.counted ? r.phys : '', r.counted ? r.diff : '', r.price, r.counted ? r.value : ''])] },
    { name: 'Di luar sistem', rows: [['Kode', 'Jumlah'], ...unknown] },
  ])
  const print = () => {
    const e = escapeHtml
    const diffRows = rows.filter((r) => r.counted && r.diff !== 0)
    printHtml(`Stock opname ${s.date}`, `<h1>Berita Acara Stock Opname</h1><p>Tanggal ${e(s.date)} · ${done} dari ${rows.length} item dihitung · kurang ${rp(-shortVal)} · lebih ${rp(overVal)}</p><h2>Item dengan selisih</h2><table><thead><tr><th>Kode</th><th>Nama</th><th class="n">Sistem</th><th class="n">Fisik</th><th class="n">Selisih</th><th class="n">Nilai</th></tr></thead><tbody>${diffRows.map((r) => `<tr><td>${e(r.code)}</td><td>${e(r.name)}</td><td class="n">${fmt(r.sys, 0)}</td><td class="n">${fmt(r.phys, 0)}</td><td class="n">${r.diff > 0 ? '+' : ''}${fmt(r.diff, 0)}</td><td class="n">${rp(r.value)}</td></tr>`).join('')}</tbody></table>${unknown.length ? `<h2>Kode tidak ada di sistem</h2><table>${unknown.map(([k, v]) => `<tr><td>${e(k)}</td><td class="n">${v}</td></tr>`).join('')}</table>` : ''}${rows.some((r) => !r.counted) ? `<h2>Belum dihitung</h2><p style="color:#000">${rows.filter((r) => !r.counted).map((r) => e(`${r.code} ${r.name}`)).join(', ')}</p>` : ''}<table style="margin-top:28px"><tr><td style="border:0;text-align:center">Petugas hitung<br><br><br><br>( ................ )</td><td style="border:0;text-align:center">Kepala gudang<br><br><br><br>( ................ )</td></tr></table>`)
  }

  return (
    <div className="space-y-5">
      <details className="rounded-lg border p-3" open={!items.length}>
        <summary className="cursor-pointer text-sm font-medium">{t(`Data stok sistem (${items.length} item)`, `System stock (${items.length} items)`)}</summary>
        <div className="mt-3 space-y-2">
          <textarea className={`${inputCls} min-h-32 font-mono text-xs`} value={s.text} onChange={(e) => setS({ ...s, text: e.target.value })} aria-label={t('Data stok sistem', 'System stock')} />
          <FileDrop accept=".csv,.tsv,.txt,.xlsx,.xls" label={t('Atau buka file CSV / Excel', 'Or open a CSV / Excel file')} onFiles={load} />
          <p className="text-xs text-muted-foreground">{t('Kolom: kode/barcode, nama, stok, harga (opsional). Baris pertama judul kolom.', 'Columns: code/barcode, name, stock, price (optional). First row = headers.')}</p>
        </div>
      </details>
      <div className="space-y-2 rounded-lg border p-3">
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1"><ScanLine className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><input ref={box} autoFocus className={`${inputCls} pl-9 font-mono`} value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => { if (e.key !== 'Enter') return; e.preventDefault(); add(code); setCode(''); box.current?.focus() }} placeholder={t('Scan barcode atau ketik kode, lalu Enter', 'Scan a barcode or type a code, then Enter')} aria-label={t('Kode barang', 'Item code')} /></div>
          <input className={`${inputCls} w-16 max-w-16 text-center`} inputMode="numeric" value={s.step} onChange={(e) => setS({ ...s, step: e.target.value.replace(/\D/g, '') })} aria-label={t('Jumlah per scan', 'Qty per scan')} title={t('jumlah per scan', 'qty per scan')} />
          <button type="button" onClick={() => setCam(!cam)} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Camera className="size-4" /><span className="hidden sm:inline">{t('Kamera', 'Camera')}</span></button>
        </div>
        {last && <p className="text-sm font-medium text-brand-2">{last}</p>}
        {cam && <CameraScanner onFound={(scan) => add(scan.text)} />}
      </div>
      <Stats cols={4}>
        <Stat label={t('Sudah dihitung', 'Counted')} value={`${done} / ${rows.length}`} />
        <Stat label={t('Item kurang', 'Short items')} value={String(short.length)} sub={rp(shortVal)} tone={short.length ? 'bad' : 'good'} />
        <Stat label={t('Item lebih', 'Over items')} value={String(overs.length)} sub={rp(overVal)} />
        <Stat label={t('Kode di luar sistem', 'Codes not in system')} value={String(unknown.length)} tone={unknown.length ? 'bad' : 'good'} />
      </Stats>
      <Segmented label={t('Tampilkan', 'Show')} value={s.filter} options={[{ value: 'all', label: t('semua', 'all') }, { value: 'diff', label: t('ada selisih', 'with differences') }, { value: 'todo', label: t('belum dihitung', 'not counted') }]} onChange={(v) => setS({ ...s, filter: v as S['filter'] })} />
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[620px] text-sm">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-2 py-1.5 text-left">{t('Kode', 'Code')}</th><th className="text-left">{t('Nama', 'Name')}</th><th className="text-right">{t('Sistem', 'System')}</th><th>{t('Fisik', 'Physical')}</th><th className="text-right">{t('Selisih', 'Diff')}</th><th className="px-2 text-right">{t('Nilai', 'Value')}</th></tr></thead>
          <tbody className="divide-y">{shown.map((r) => (
            <tr key={r.code}>
              <td className="px-2 py-1 font-mono text-xs">{r.code}</td><td>{r.name}</td><td className="text-right tabular-nums">{fmt(r.sys, 0)}</td>
              <td className="text-center"><input className={`${inputCls} mx-auto h-8 w-20 max-w-20 py-0 text-right`} inputMode="numeric" value={r.counted ? String(r.phys) : ''} onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); const counts = { ...s.counts }; if (v === '') delete counts[r.code]; else counts[r.code] = Number(v); setS({ ...s, counts }) }} aria-label={t(`Fisik ${r.name}`, `Physical ${r.name}`)} /></td>
              <td className={`text-right tabular-nums ${!r.counted ? 'text-muted-foreground' : r.diff < 0 ? 'text-red-500' : r.diff > 0 ? 'text-amber-500' : 'text-green-500'}`}>{r.counted ? `${r.diff > 0 ? '+' : ''}${fmt(r.diff, 0)}` : '–'}</td>
              <td className="px-2 text-right tabular-nums">{r.counted && r.price ? rp(r.value) : ''}</td>
            </tr>))}
            {unknown.map(([k, v]) => <tr key={k} className="bg-red-500/5"><td className="px-2 py-1 font-mono text-xs">{k}</td><td className="text-red-500">{t('tidak ada di sistem', 'not in system')}</td><td className="text-right">0</td><td className="text-center tabular-nums">{v}</td><td className="text-right text-amber-500">+{v}</td><td /></tr>)}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak berita acara', 'Print report')}</button>
        <button type="button" onClick={() => void xlsx()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
        <button type="button" onClick={reset} onBlur={() => setSure(false)} className="inline-flex h-10 items-center rounded-lg border px-3 text-sm text-red-500">{sure ? t('Yakin? Semua hitungan dihapus', 'Sure? All counts are cleared') : t('Mulai opname baru', 'New stock take')}</button>
      </div>
      <Note>{t('Scanner barcode USB/Bluetooth bekerja seperti keyboard: arahkan kursor ke kotak scan lalu pindai. Kamera HP juga bisa (tekan Kamera, pindai satu per satu). Hitungan tersimpan di perangkat ini sampai Mulai opname baru; data tidak dikirim ke mana pun.', 'USB/Bluetooth barcode scanners act as a keyboard: put the cursor in the scan box and scan. A phone camera works too (press Camera, scan one at a time). Counts are saved on this device until New stock take; nothing is sent anywhere.')}</Note>
    </div>
  )
}
