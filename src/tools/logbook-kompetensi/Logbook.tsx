import { useState } from 'react'
import { FileSpreadsheet, Plus, Printer, Trash2 } from 'lucide-react'
import { Stat, Stats, fmt, dec } from '@/components/tool/Form'
import { escapeHtml, htmlTable, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'
import { rowId, useSaved } from '@/lib/use-saved'

// A nurse's (or midwife's) competency logbook: each procedure done, training
// or seminar attended, with who verified it and SKP credits, summed per
// category and year for a portfolio or SIP renewal. Kept in this browser;
// export to Excel or print.

interface Entry { id: string; date: string; what: string; cat: string; qty: number; place: string; by: string; skp: number; note: string }
interface State { name: string; unit: string; target: string; list: Entry[] }
type P = [string, string]
const CATS: P[] = [['Keperawatan dasar', 'Basic nursing'], ['Medikal bedah', 'Medical-surgical'], ['Gawat darurat / ICU', 'Emergency / ICU'], ['Maternitas / kebidanan', 'Maternity / midwifery'], ['Anak', 'Paediatrics'], ['Jiwa', 'Mental health'], ['Komunitas', 'Community'], ['Pelatihan / seminar', 'Training / seminar'], ['Lainnya', 'Other']]
const COMMON = ['Pemasangan infus', 'Pengambilan darah vena', 'Pemasangan kateter urin', 'Pemasangan NGT', 'Perawatan luka', 'Injeksi IM/IV/SC', 'Pemeriksaan EKG', 'Suction', 'Resusitasi jantung paru (RJP)', 'Pemberian transfusi darah', 'Pertolongan persalinan normal', 'Pemeriksaan ANC', 'Pemasangan AKDR/implan', 'Edukasi pasien & keluarga', 'Pelatihan BTCLS', 'Seminar / webinar']
const inp = 'h-9 w-full rounded-lg border bg-background px-2 text-sm'
const blank = (): Omit<Entry, 'id'> => ({ date: todayIso(), what: '', cat: CATS[0][0], qty: 1, place: '', by: '', skp: 0, note: '' })

export default function Logbook() {
  const t = useT()
  const [st, setSt] = useSaved<State>('logbook-kompetensi', () => ({ name: '', unit: '', target: '', list: [] }))
  const [f, setF] = useState(blank)
  const [year, setYear] = useState('all')
  const set = (p: Partial<State>) => setSt({ ...st, ...p })
  const years = [...new Set(st.list.map((e) => e.date.slice(0, 4)))].sort().reverse()
  const shown = st.list.filter((e) => year === 'all' || e.date.startsWith(year)).sort((a, b) => b.date.localeCompare(a.date))
  const byCat = CATS.map((c) => ({ c, n: shown.filter((e) => e.cat === c[0]).reduce((s, e) => s + e.qty, 0) })).filter((x) => x.n)
  const skp = shown.reduce((s, e) => s + e.skp, 0)
  const target = dec(st.target)
  const catName = (id: string) => t(...(CATS.find((c) => c[0] === id) ?? [id, id]))
  const add = () => {
    if (!f.what.trim()) return
    set({ list: [...st.list, { ...f, id: rowId(), what: f.what.trim() }] })
    setF({ ...blank(), date: f.date, cat: f.cat, place: f.place, by: f.by })
  }
  const head = [t('Tanggal', 'Date'), t('Kegiatan / tindakan', 'Activity / procedure'), t('Kategori', 'Category'), t('Jumlah', 'Count'), t('Tempat', 'Place'), t('Verifikator', 'Verified by'), 'SKP', t('Catatan', 'Notes')]
  const rows = shown.map((e) => [e.date, e.what, catName(e.cat), e.qty, e.place, e.by, e.skp || '', e.note])
  const xlsx = () => saveXlsx(`logbook-kompetensi${year === 'all' ? '' : `-${year}`}.xlsx`, [{ name: 'Logbook', rows: [head, ...rows] }, { name: t('Ringkasan', 'Summary'), rows: [[t('Kategori', 'Category'), t('Jumlah', 'Count')], ...byCat.map((x) => [t(...x.c), x.n]), ['SKP', skp]] }])
  const print = () => printHtml(t('Logbook kompetensi', 'Competency logbook'), `<style>@page{size:A4 landscape}.sig{margin-top:30px;display:flex;justify-content:flex-end}.sig div{width:220px;text-align:center}</style><h1>${escapeHtml(t('Logbook Kompetensi', 'Competency Logbook'))}</h1><p>${escapeHtml(st.name)} · ${escapeHtml(st.unit)} · ${escapeHtml(year === 'all' ? t('Semua tahun', 'All years') : year)}</p>${htmlTable(head, rows)}<h2>${escapeHtml(t('Ringkasan', 'Summary'))}</h2><p>${byCat.map((x) => `${escapeHtml(t(...x.c))}: <b>${x.n}</b>`).join(' · ')} · SKP: <b>${fmt(skp, 1)}</b></p><div class="sig"><div>${escapeHtml(new Date().toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' }))}<br>${escapeHtml(t('Mengetahui,', 'Acknowledged by,'))}<br><br><br><br>(................................)</div></div>`)

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Nama', 'Name')}<input className={inp} value={st.name} onChange={(e) => set({ name: e.target.value })} /></label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Unit / fasilitas', 'Unit / facility')}<input className={inp} value={st.unit} onChange={(e) => set({ unit: e.target.value })} /></label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Target SKP (opsional)', 'SKP target (optional)')}<input className={inp} inputMode="decimal" value={st.target} onChange={(e) => set({ target: e.target.value })} /></label>
      </div>
      <form className="space-y-2 rounded-xl border p-3" onSubmit={(e) => { e.preventDefault(); add() }}>
        <div className="grid gap-2 sm:grid-cols-[9rem_1fr_12rem]">
          <input type="date" className={inp} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} aria-label={t('Tanggal', 'Date')} />
          <input className={inp} list="logbook-common" value={f.what} onChange={(e) => setF({ ...f, what: e.target.value })} placeholder={t('Tindakan / kegiatan', 'Procedure / activity')} aria-label={t('Tindakan', 'Procedure')} />
          <select className={inp} value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })} aria-label={t('Kategori', 'Category')}>{CATS.map((c) => <option key={c[0]} value={c[0]}>{t(...c)}</option>)}</select>
        </div>
        <datalist id="logbook-common">{COMMON.map((c) => <option key={c} value={c} />)}</datalist>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-[5rem_1fr_1fr_5rem_1fr_auto]">
          <input className={inp} inputMode="numeric" value={f.qty || ''} onChange={(e) => setF({ ...f, qty: Math.max(0, Math.round(dec(e.target.value))) })} placeholder={t('Jml', 'Qty')} aria-label={t('Jumlah', 'Count')} />
          <input className={inp} value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} placeholder={t('Tempat', 'Place')} aria-label={t('Tempat', 'Place')} />
          <input className={inp} value={f.by} onChange={(e) => setF({ ...f, by: e.target.value })} placeholder={t('Verifikator / pembimbing', 'Verified by / supervisor')} aria-label={t('Verifikator', 'Verified by')} />
          <input className={inp} inputMode="decimal" value={f.skp || ''} onChange={(e) => setF({ ...f, skp: dec(e.target.value) })} placeholder="SKP" aria-label="SKP" />
          <input className={inp} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder={t('Catatan / no. sertifikat', 'Notes / certificate no.')} aria-label={t('Catatan', 'Notes')} />
          <button type="submit" className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Catat', 'Log')}</button>
        </div>
      </form>
      <div className="flex flex-wrap items-center gap-2">
        <select className="h-9 rounded-lg border bg-background px-2 text-sm" value={year} onChange={(e) => setYear(e.target.value)} aria-label={t('Tahun', 'Year')}><option value="all">{t('Semua tahun', 'All years')}</option>{years.map((y) => <option key={y}>{y}</option>)}</select>
        <button type="button" disabled={!shown.length} onClick={xlsx} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm disabled:opacity-40"><FileSpreadsheet className="size-4" />Excel</button>
        <button type="button" disabled={!shown.length} onClick={print} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm disabled:opacity-40"><Printer className="size-4" />{t('Cetak', 'Print')}</button>
      </div>
      <Stats cols={3}>
        <Stat label={t('Kegiatan tercatat', 'Entries')} value={shown.length} sub={t(`${shown.reduce((s, e) => s + e.qty, 0)} tindakan`, `${shown.reduce((s, e) => s + e.qty, 0)} procedures`)} />
        <Stat label="SKP" value={fmt(skp, 1)} sub={target ? t(`dari target ${fmt(target, 1)} (${fmt(Math.min(100, (skp / target) * 100), 0)}%)`, `of ${fmt(target, 1)} target (${fmt(Math.min(100, (skp / target) * 100), 0)}%)`) : undefined} tone={target && skp >= target ? 'good' : undefined} />
        <Stat label={t('Kategori terbanyak', 'Top category')} value={byCat.length ? t(...[...byCat].sort((a, b) => b.n - a.n)[0].c) : '—'} />
      </Stats>
      {byCat.length > 0 && <div className="space-y-1">{byCat.map((x) => { const max = Math.max(...byCat.map((y) => y.n)); return <div key={x.c[0]} className="flex items-center gap-2 text-xs"><span className="w-40 shrink-0">{t(...x.c)}</span><div className="h-3 flex-1 rounded bg-muted"><div className="h-3 rounded bg-brand-fill" style={{ width: `${(x.n / max) * 100}%` }} /></div><b className="w-8 text-right">{x.n}</b></div> })}</div>}
      {shown.length > 0 && (
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">{t('Tanggal', 'Date')}</th><th>{t('Kegiatan', 'Activity')}</th><th>{t('Kategori', 'Category')}</th><th>{t('Jml', 'Qty')}</th><th>{t('Verifikator', 'Verified by')}</th><th>SKP</th><th /></tr></thead>
          <tbody>{shown.map((e) => <tr key={e.id} className="border-t"><td className="py-1.5 whitespace-nowrap">{new Date(e.date).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: '2-digit' })}</td><td>{e.what}{e.place && <span className="text-muted-foreground"> · {e.place}</span>}</td><td className="text-xs">{catName(e.cat)}</td><td>{e.qty}</td><td className="text-xs">{e.by}</td><td>{e.skp || ''}</td><td><button type="button" onClick={() => set({ list: st.list.filter((x) => x.id !== e.id) })} aria-label={t('Hapus', 'Delete')}><Trash2 className="size-4 text-muted-foreground" /></button></td></tr>)}</tbody></table></div>
      )}
      <p className="text-xs text-muted-foreground">{t('Tersimpan hanya di browser ini; ekspor Excel secara berkala sebagai cadangan. Sejak UU 17/2023 STR berlaku seumur hidup, sedangkan SKP tetap dikumpulkan untuk perpanjangan SIP; cek ketentuan terbaru di Plataran Sehat / SATUSEHAT SDMK.', 'Stored only in this browser; export to Excel now and then as a backup. Since Law 17/2023 Indonesian registration (STR) is for life, while SKP credits are still collected to renew the practice licence (SIP); check the latest rules on Plataran Sehat / SATUSEHAT SDMK.')}</p>
    </div>
  )
}
