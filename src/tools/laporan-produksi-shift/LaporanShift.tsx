import { FileSpreadsheet, MessageCircle, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Shift production report: date, shift, line and leader; per product the
// target, actual output and rejects; downtime with reason and minutes; and
// notes → achievement, reject rate, downtime total and its largest causes,
// printed on one A4 page, saved to Excel or sent as WhatsApp text.

interface Prod { id: string; name: string; target: string; actual: string; reject: string }
interface Down { id: string; reason: string; min: string }
interface S { date: string; shift: string; line: string; leader: string; ops: string; prods: Prod[]; downs: Down[]; notes: string }

export default function LaporanShift() {
  const t = useT()
  const [s, setS] = useSaved<S>('laporan-produksi-shift', () => ({ date: todayIso(), shift: '1', line: 'Line A', leader: 'Budi', ops: '12', prods: [
    { id: rowId(), name: 'Bracket BR-01', target: '1200', actual: '1130', reject: '18' }, { id: rowId(), name: 'Cover CV-22', target: '800', actual: '820', reject: '6' },
  ], downs: [{ id: rowId(), reason: 'Ganti dies', min: '35' }, { id: rowId(), reason: 'Tunggu material', min: '20' }], notes: '' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const tot = s.prods.reduce((a, p) => ({ target: a.target + dec(p.target), actual: a.actual + dec(p.actual), reject: a.reject + dec(p.reject) }), { target: 0, actual: 0, reject: 0 })
  const good = tot.actual - tot.reject
  const ach = tot.target ? tot.actual / tot.target : 0
  const rej = tot.actual ? tot.reject / tot.actual : 0
  const down = s.downs.reduce((a, d) => a + dec(d.min), 0)
  const downs = [...s.downs].filter((d) => d.reason.trim() || dec(d.min)).sort((a, b) => dec(b.min) - dec(a.min))
  const pct = (x: number) => `${fmt(x * 100, 1)}%`
  const updP = (id: string, k: keyof Prod, v: string) => setS({ ...s, prods: s.prods.map((p) => (p.id === id ? { ...p, [k]: v } : p)) })
  const updD = (id: string, k: keyof Down, v: string) => setS({ ...s, downs: s.downs.map((d) => (d.id === id ? { ...d, [k]: v } : d)) })
  const dateLabel = new Date(`${s.date}T00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  const print = () => {
    const e = escapeHtml
    printHtml(`Laporan produksi ${s.date}`, `<h1>Laporan Produksi Shift</h1><p>${e(dateLabel)} · Shift ${e(s.shift)} · ${e(s.line)} · Leader: ${e(s.leader)} · Operator: ${e(s.ops)}</p>
<table><thead><tr><th>Produk</th><th class="n">Target</th><th class="n">Aktual</th><th class="n">Capaian</th><th class="n">Reject</th><th class="n">Baik</th></tr></thead><tbody>${s.prods.map((p) => `<tr><td>${e(p.name)}</td><td class="n">${fmt(dec(p.target), 0)}</td><td class="n">${fmt(dec(p.actual), 0)}</td><td class="n">${dec(p.target) ? pct(dec(p.actual) / dec(p.target)) : '–'}</td><td class="n">${fmt(dec(p.reject), 0)}</td><td class="n">${fmt(dec(p.actual) - dec(p.reject), 0)}</td></tr>`).join('')}</tbody><tfoot><tr><td>Total</td><td class="n">${fmt(tot.target, 0)}</td><td class="n">${fmt(tot.actual, 0)}</td><td class="n">${pct(ach)}</td><td class="n">${fmt(tot.reject, 0)} (${pct(rej)})</td><td class="n">${fmt(good, 0)}</td></tr></tfoot></table>
<h2>Downtime (${fmt(down, 0)} menit)</h2><table><thead><tr><th>Penyebab</th><th class="n">Menit</th></tr></thead><tbody>${downs.map((d) => `<tr><td>${e(d.reason)}</td><td class="n">${fmt(dec(d.min), 0)}</td></tr>`).join('')}</tbody></table>
${s.notes.trim() ? `<h2>Catatan</h2><p style="white-space:pre-wrap;color:#000">${e(s.notes)}</p>` : ''}
<table style="margin-top:28px"><tr><td style="border:0;text-align:center;width:50%">Dibuat oleh<br><br><br><br>( ${e(s.leader)} )</td><td style="border:0;text-align:center">Diketahui<br><br><br><br>( ................................ )</td></tr></table>`)
  }
  const xlsx = () => saveXlsx(`laporan-produksi-${s.date}-shift${s.shift}.xlsx`, [{ name: 'Produksi', rows: [['Laporan produksi shift'], ['Tanggal', s.date, 'Shift', s.shift, 'Line', s.line, 'Leader', s.leader], [], ['Produk', 'Target', 'Aktual', 'Reject', 'Baik'], ...s.prods.map((p) => [p.name, dec(p.target), dec(p.actual), dec(p.reject), dec(p.actual) - dec(p.reject)]), ['Total', tot.target, tot.actual, tot.reject, good], [], ['Downtime', 'Menit'], ...downs.map((d) => [d.reason, dec(d.min)]), ['Total', down]] }])
  const wa = () => {
    const text = [`*Laporan Produksi* ${dateLabel}`, `Shift ${s.shift} · ${s.line} · ${s.leader}`, '', ...s.prods.map((p) => `• ${p.name}: ${fmt(dec(p.actual), 0)}/${fmt(dec(p.target), 0)} (${dec(p.target) ? pct(dec(p.actual) / dec(p.target)) : '–'}), reject ${fmt(dec(p.reject), 0)}`), '', `Total: ${fmt(tot.actual, 0)}/${fmt(tot.target, 0)} (${pct(ach)}), reject ${pct(rej)}`, `Downtime: ${fmt(down, 0)} menit${downs.length ? ` (${downs.map((d) => `${d.reason} ${fmt(dec(d.min), 0)}`).join(', ')})` : ''}`, s.notes.trim() ? `\nCatatan: ${s.notes.trim()}` : ''].join('\n')
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={s.date} onChange={set('date')} />
        <Field label="Shift" numeric={false} value={s.shift} onChange={set('shift')} />
        <Field label={t('Line / area', 'Line / area')} numeric={false} value={s.line} onChange={set('line')} />
        <Field label="Leader" numeric={false} value={s.leader} onChange={set('leader')} />
        <Field label={t('Jumlah operator', 'Operators')} value={s.ops} onChange={set('ops')} />
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-2 py-1.5 text-left">{t('Produk', 'Product')}</th><th>Target</th><th>{t('Aktual', 'Actual')}</th><th>Reject</th><th>{t('Capaian', 'Achieved')}</th><th /></tr></thead>
          <tbody className="divide-y">{s.prods.map((p) => { const a = dec(p.target) ? dec(p.actual) / dec(p.target) : 0; return (
            <tr key={p.id}>
              <td className="px-2 py-1"><input className={`${inputCls} h-8 py-1`} value={p.name} onChange={(e) => updP(p.id, 'name', e.target.value)} aria-label={t('Produk', 'Product')} /></td>
              {(['target', 'actual', 'reject'] as const).map((k) => <td key={k} className="px-1"><input className={`${inputCls} h-8 w-24 max-w-24 py-1 text-right`} inputMode="numeric" value={p[k]} onChange={(e) => updP(p.id, k, e.target.value)} aria-label={k} /></td>)}
              <td className={`px-2 text-right tabular-nums ${a >= 1 ? 'text-green-500' : 'text-red-500'}`}>{dec(p.target) ? pct(a) : ''}</td>
              <td className="pr-2"><button type="button" onClick={() => setS({ ...s, prods: s.prods.filter((x) => x.id !== p.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button></td>
            </tr>) })}</tbody>
        </table>
      </div>
      <button type="button" onClick={() => setS({ ...s, prods: [...s.prods, { id: rowId(), name: '', target: '', actual: '', reject: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah produk', 'Add product')}</button>
      <Stats cols={4}>
        <Stat label={t('Capaian', 'Achievement')} value={pct(ach)} sub={`${fmt(tot.actual, 0)} / ${fmt(tot.target, 0)}`} tone={ach >= 1 ? 'good' : 'bad'} />
        <Stat label={t('Produk baik', 'Good output')} value={fmt(good, 0)} />
        <Stat label="Reject" value={pct(rej)} sub={`${fmt(tot.reject, 0)} pcs`} tone={rej <= 0.01 ? 'good' : 'bad'} />
        <Stat label="Downtime" value={`${fmt(down, 0)} ${t('menit', 'min')}`} sub={downs[0]?.reason} />
      </Stats>
      <div className="space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">Downtime</p>
        {s.downs.map((d) => (
          <div key={d.id} className="flex items-center gap-2">
            <input className={`${inputCls} min-w-0 flex-1`} value={d.reason} onChange={(e) => updD(d.id, 'reason', e.target.value)} placeholder={t('penyebab', 'reason')} aria-label={t('Penyebab', 'Reason')} />
            <input className={`${inputCls} w-24 max-w-24 shrink-0 text-right`} inputMode="numeric" value={d.min} onChange={(e) => updD(d.id, 'min', e.target.value)} placeholder={t('menit', 'min')} aria-label={t('Menit', 'Minutes')} />
            <button type="button" onClick={() => setS({ ...s, downs: s.downs.filter((x) => x.id !== d.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, downs: [...s.downs, { id: rowId(), reason: '', min: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah downtime', 'Add downtime')}</button>
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Catatan / kendala', 'Notes / issues')}</span><textarea className={`${inputCls} min-h-20`} value={s.notes} onChange={(e) => set('notes')(e.target.value)} /></label>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / PDF', 'Print / PDF')}</button>
        <button type="button" onClick={() => void xlsx()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
        <button type="button" onClick={wa} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><MessageCircle className="size-4" />WhatsApp</button>
      </div>
      <Note>{t('Laporan tersimpan di perangkat ini sampai diganti; untuk shift berikutnya ubah tanggal, shift dan angkanya. Teks WhatsApp dibuka di aplikasi WhatsApp tanpa dikirim otomatis.', 'The report is saved on this device until you change it; for the next shift change the date, shift and numbers. The WhatsApp text opens in WhatsApp and is not sent automatically.')}</Note>
    </div>
  )
}
