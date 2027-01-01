import { useState } from 'react'
import { CalendarPlus, FileDown, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react'
import { Note, Stat, Stats, inputCls } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Expiry tracker for safety items: fire extinguishers (refill and
// inspection), operator licences (SIO), equipment certificates (SILO,
// SIA), calibrations, first-aid kits, permits and training certificates →
// status by days left (expired, due within the reminder window, valid),
// filters, "renewed" to roll the date on by the item's period, and CSV,
// calendar (.ics) and print exports. Data stays on this device.

interface Item { id: string; name: string; cat: string; loc: string; ref: string; exp: string; months: string }
const CATS: [string, string, string][] = [
  ['apar', 'APAR', 'Extinguisher'], ['sio', 'SIO / lisensi operator', 'Operator licence'], ['silo', 'SILO / SIA alat', 'Equipment certificate'],
  ['kalibrasi', 'Kalibrasi alat ukur', 'Calibration'], ['p3k', 'Kotak P3K', 'First-aid kit'], ['izin', 'Izin / dokumen', 'Permit / document'],
  ['pelatihan', 'Sertifikat pelatihan', 'Training certificate'], ['lain', 'Lainnya', 'Other'],
]
const DAY = 86_400_000
const daysLeft = (iso: string, today: string) => Math.round((new Date(`${iso}T12:00`).getTime() - new Date(`${today}T12:00`).getTime()) / DAY)
const addMonths = (iso: string, m: number) => { const d = new Date(`${iso}T12:00`); d.setMonth(d.getMonth() + m); return d.toISOString().slice(0, 10) }

export default function MasaBerlaku() {
  const t = useT()
  const [s, setS] = useSaved<{ warn: string; items: Item[] }>('pengingat-masa-berlaku', () => ({ warn: '30', items: [
    { id: rowId(), name: 'APAR powder 6 kg', cat: 'apar', loc: 'Gudang A', ref: 'APAR-01', exp: addMonths(todayIso(), 1), months: '12' },
    { id: rowId(), name: 'SIO forklift – Budi', cat: 'sio', loc: 'Logistik', ref: '', exp: addMonths(todayIso(), 8), months: '60' },
    { id: rowId(), name: 'SILO forklift FL-02', cat: 'silo', loc: 'Logistik', ref: '', exp: addMonths(todayIso(), -1), months: '12' },
  ] }))
  const [filter, setFilter] = useState('all')
  const today = todayIso()
  const warn = Math.max(0, parseInt(s.warn) || 0)
  const status = (it: Item) => { const d = daysLeft(it.exp, today); return d < 0 ? 'exp' : d <= warn ? 'soon' : 'ok' }
  const sorted = [...s.items].filter((it) => it.exp).sort((a, b) => a.exp.localeCompare(b.exp)).concat(s.items.filter((it) => !it.exp))
  const shown = sorted.filter((it) => filter === 'all' || (filter === 'exp' || filter === 'soon' || filter === 'ok' ? it.exp && status(it) === filter : it.cat === filter))
  const count = (k: string) => s.items.filter((it) => it.exp && status(it) === k).length
  const upd = (id: string, p: Partial<Item>) => setS({ ...s, items: s.items.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const catName = (k: string) => { const c = CATS.find((x) => x[0] === k) ?? CATS[CATS.length - 1]; return t(c[1], c[2]) }
  const q = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
  const csv = () => downloadBlob(new Blob(['\ufeffnama,kategori,lokasi,nomor,berlaku_sampai,periode_bulan,sisa_hari\n' + sorted.map((it) => [it.name, catName(it.cat), it.loc, it.ref, it.exp, it.months, it.exp ? String(daysLeft(it.exp, today)) : ''].map(q).join(',')).join('\n')], { type: 'text/csv' }), 'masa-berlaku.csv')
  const ics = () => {
    const esc = (v: string) => v.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, '\\n')
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)
    const ev = sorted.filter((it) => it.exp).map((it) => { const dt = it.exp.replace(/-/g, ''); return `BEGIN:VEVENT\r\nUID:${it.id}-${dt}@toowl\r\nDTSTAMP:${stamp}Z\r\nDTSTART;VALUE=DATE:${dt}\r\nSUMMARY:${esc(`Habis berlaku: ${it.name}`)}\r\nDESCRIPTION:${esc([catName(it.cat), it.loc, it.ref].filter(Boolean).join(' · '))}\r\nBEGIN:VALARM\r\nTRIGGER:-P${warn}D\r\nACTION:DISPLAY\r\nDESCRIPTION:${esc(it.name)}\r\nEND:VALARM\r\nEND:VEVENT` }).join('\r\n')
    downloadBlob(new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//toowl//masa-berlaku//ID\r\n${ev}\r\nEND:VCALENDAR\r\n`], { type: 'text/calendar' }), 'masa-berlaku.ics')
  }
  const print = () => printHtml('Daftar masa berlaku', `<h1>Daftar masa berlaku alat & sertifikat</h1><p>Per ${new Date(`${today}T12:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p><table><thead><tr><th>Nama</th><th>Kategori</th><th>Lokasi</th><th>Nomor</th><th>Berlaku s.d.</th><th class="n">Sisa hari</th><th>Status</th></tr></thead><tbody>${shown.map((it) => { const d = it.exp ? daysLeft(it.exp, today) : null; return `<tr><td>${escapeHtml(it.name)}</td><td>${escapeHtml(catName(it.cat))}</td><td>${escapeHtml(it.loc)}</td><td>${escapeHtml(it.ref)}</td><td>${it.exp ? new Date(`${it.exp}T12:00`).toLocaleDateString('id-ID') : '-'}</td><td class="n">${d ?? ''}</td><td>${d === null ? '' : d < 0 ? '<b>KEDALUWARSA</b>' : d <= warn ? 'Segera' : 'Berlaku'}</td></tr>` }).join('')}</tbody></table>`)
  const chip = (k: string, label: string) => <button key={k} type="button" onClick={() => setFilter(k)} className={`rounded-full border px-3 py-1 text-sm ${filter === k ? 'border-brand-2 text-brand-2' : ''}`}>{label}</button>

  return (
    <div className="space-y-5">
      <Stats cols={3}>
        <Stat label={t('Kedaluwarsa', 'Expired')} value={String(count('exp'))} tone={count('exp') ? 'bad' : 'good'} />
        <Stat label={t(`Habis dalam ${warn} hari`, `Due within ${warn} days`)} value={String(count('soon'))} tone={count('soon') ? 'bad' : undefined} />
        <Stat label={t('Masih berlaku', 'Valid')} value={String(count('ok'))} tone="good" />
      </Stats>
      <div className="flex flex-wrap items-center gap-2">
        {chip('all', t('Semua', 'All'))}{chip('exp', t('Kedaluwarsa', 'Expired'))}{chip('soon', t('Segera', 'Due soon'))}{chip('ok', t('Berlaku', 'Valid'))}
        <select className="h-8 rounded-full border bg-background px-2 text-sm" value={CATS.some((c) => c[0] === filter) ? filter : ''} onChange={(e) => setFilter(e.target.value || 'all')} aria-label={t('Kategori', 'Category')}>
          <option value="">{t('Kategori…', 'Category…')}</option>{CATS.map(([k, id, en]) => <option key={k} value={k}>{t(id, en)}</option>)}
        </select>
        <label className="ml-auto flex items-center gap-2 text-sm">{t('Ingatkan', 'Remind')}<input className={`${inputCls} h-8 w-16 max-w-16 py-1 text-right`} inputMode="numeric" value={s.warn} onChange={(e) => setS({ ...s, warn: e.target.value })} />{t('hari sebelum', 'days before')}</label>
      </div>
      <div className="space-y-2">
        {shown.map((it) => {
          const d = it.exp ? daysLeft(it.exp, today) : null
          const st = it.exp ? status(it) : 'none'
          return (
            <div key={it.id} className={`flex flex-wrap items-center gap-2 rounded-lg border p-2 ${st === 'exp' ? 'border-red-500/60' : st === 'soon' ? 'border-amber-500/60' : ''}`}>
              <input className={`${inputCls} h-9 min-w-0 flex-[2] basis-44 py-1 text-sm font-medium`} value={it.name} onChange={(e) => upd(it.id, { name: e.target.value })} placeholder={t('Nama alat / dokumen', 'Item / document')} aria-label={t('Nama', 'Name')} />
              <select className="h-9 rounded-lg border bg-background px-2 text-sm" value={it.cat} onChange={(e) => upd(it.id, { cat: e.target.value })} aria-label={t('Kategori', 'Category')}>{CATS.map(([k, id, en]) => <option key={k} value={k}>{t(id, en)}</option>)}</select>
              <input className={`${inputCls} h-9 min-w-0 flex-1 basis-24 py-1 text-sm`} value={it.loc} onChange={(e) => upd(it.id, { loc: e.target.value })} placeholder={t('Lokasi / pemilik', 'Location / holder')} aria-label={t('Lokasi', 'Location')} />
              <input className={`${inputCls} h-9 min-w-0 flex-1 basis-20 py-1 text-sm`} value={it.ref} onChange={(e) => upd(it.id, { ref: e.target.value })} placeholder={t('Nomor', 'Number')} aria-label={t('Nomor', 'Number')} />
              <input type="date" className={`${inputCls} h-9 max-w-40 py-1 text-sm`} value={it.exp} onChange={(e) => upd(it.id, { exp: e.target.value })} aria-label={t('Berlaku sampai', 'Valid until')} />
              <label className="flex items-center gap-1 text-xs text-muted-foreground"><input className={`${inputCls} h-9 w-14 max-w-14 py-1 text-right text-sm`} inputMode="numeric" value={it.months} onChange={(e) => upd(it.id, { months: e.target.value })} aria-label={t('Periode (bulan)', 'Period (months)')} />{t('bln', 'mo')}</label>
              <span className={`w-28 text-right text-sm font-medium tabular-nums ${st === 'exp' ? 'text-red-500' : st === 'soon' ? 'text-amber-500' : 'text-muted-foreground'}`}>{d === null ? '–' : d < 0 ? t(`lewat ${-d} hari`, `${-d} days ago`) : d === 0 ? t('hari ini', 'today') : t(`${d} hari lagi`, `in ${d} days`)}</span>
              <button type="button" title={t(`Sudah diperbarui (+${it.months} bulan)`, `Renewed (+${it.months} months)`)} onClick={() => upd(it.id, { exp: addMonths(it.exp && it.exp > today ? it.exp : today, parseInt(it.months) || 12) })} aria-label={t('Sudah diperbarui', 'Renewed')} className="text-muted-foreground hover:text-brand-2"><RotateCcw className="size-4" /></button>
              <button type="button" onClick={() => setS({ ...s, items: s.items.filter((x) => x.id !== it.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
            </div>
          )
        })}
        <button type="button" onClick={() => setS({ ...s, items: [...s.items, { id: rowId(), name: '', cat: 'apar', loc: '', ref: '', exp: '', months: '12' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah item', 'Add item')}</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak daftar', 'Print list')}</button>
        <button type="button" onClick={ics} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><CalendarPlus className="size-4" />{t('Ke kalender (.ics)', 'To calendar (.ics)')}</button>
        <button type="button" onClick={csv} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileDown className="size-4" />CSV</button>
      </div>
      <Note>{t('Tombol putar menandai item sudah diperbarui dan memajukan tanggal sesuai periodenya (APAR umumnya 12 bulan, SIO 5 tahun, SILO/riksa uji alat angkat 1 tahun; ikuti surat keterangan yang berlaku). Data hanya tersimpan di perangkat ini; ekspor CSV sebagai cadangan dan impor .ics ke kalender agar ponsel mengingatkan.', 'The renew button marks an item renewed and moves its date on by its period (extinguishers usually 12 months, operator licences 5 years, lifting equipment inspection 1 year; follow the certificate in force). Data stays on this device only; export CSV as a backup and import the .ics so your phone reminds you.')}</Note>
    </div>
  )
}
