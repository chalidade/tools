import { Download, MessageCircle, Plus, Printer, Trash2, Users } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { amountWords } from '@/tools/kwitansi/pdf'
import { waNumber } from '@/tools/nota-laundry/receipt'

// Monthly tuition bills for a private tutor or small bimbel: each student
// has a package (fixed monthly fee, or price per session × sessions), the
// month's sessions can be read from "Jadwal & Absen Murid Les", and each
// bill becomes an invoice + receipt (with the amount in words) to print or
// a WhatsApp message to send. Paid status is kept per month.

type Mode = 'paket' | 'sesi'
interface Stu { id: string; name: string; parent: string; phone: string; level: string; mode: Mode; price: string; sessions: string; extra: string; discount: string }
interface S { biz: string; addr: string; bank: string; month: string; due: string; stus: Stu[]; paid: Record<string, string> }

const thisMonth = () => new Date().toISOString().slice(0, 7)
const blankStu = (p: Partial<Stu> = {}): Stu => ({ id: rowId(), name: '', parent: '', phone: '', level: '', mode: 'paket', price: '0', sessions: '8', extra: '0', discount: '0', ...p })

export default function TagihanSpp() {
  const t = useT()
  const [s, setS] = useSaved<S>('tagihan-spp-les', () => ({
    biz: 'Bimbel Cerdas Ceria', addr: 'Jl. Melati No. 12, Bandung · 0812-3456-7890', bank: 'BCA 1234567890 a.n. Rina Wulandari', month: thisMonth(), due: '10', paid: {},
    stus: [
      blankStu({ name: 'Raka Pratama', parent: 'Bu Sari', phone: '081234567801', level: 'SD kelas 5 · Matematika', mode: 'paket', price: '350.000', sessions: '8' }),
      blankStu({ name: 'Nadia Putri', parent: 'Pak Budi', phone: '081234567802', level: 'SMP kelas 8 · B. Inggris', mode: 'sesi', price: '60.000', sessions: '6', extra: '25.000' }),
      blankStu({ name: 'Fikri Ramadhan', parent: 'Bu Lina', phone: '081234567803', level: 'SMA kelas 12 · UTBK', mode: 'paket', price: '750.000', sessions: '12', discount: '50.000' }),
    ],
  }))
  const total = (x: Stu) => Math.max(0, (x.mode === 'paket' ? num(x.price) : num(x.price) * (Number(x.sessions) || 0)) + num(x.extra) - num(x.discount))
  const key = (x: Stu) => `${s.month}:${x.id}`
  const monthName = new Date(`${s.month}-01T12:00`).toLocaleDateString(locale(), { month: 'long', year: 'numeric' })
  const dueDate = new Date(`${s.month}-${String(Math.min(28, Math.max(1, Number(s.due) || 10))).padStart(2, '0')}T12:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })
  const invNo = (x: Stu) => `INV/${s.month.replace('-', '')}/${String(s.stus.indexOf(x) + 1).padStart(3, '0')}`
  const billed = s.stus.reduce((a, x) => a + total(x), 0)
  const got = s.stus.filter((x) => s.paid[key(x)]).reduce((a, x) => a + total(x), 0)
  const upd = (id: string, p: Partial<Stu>) => setS({ ...s, stus: s.stus.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const fromAbsen = () => {
    try {
      const raw = JSON.parse(localStorage.getItem('jadwal-dan-absen-murid-les') ?? 'null') as { students: { id: string; name: string; subject: string; phone: string; fee: number }[]; marks: { student: string; date: string; status: string }[]; alpaCounts: boolean } | null
      if (!raw?.students?.length) { window.alert(t('Belum ada data di Jadwal & Absen Murid Les.', 'No data in Tutoring Schedule & Attendance yet.')); return }
      const stus = [...s.stus]
      for (const m of raw.students) {
        const n = raw.marks.filter((k) => k.student === m.id && k.date.startsWith(s.month) && (k.status === 'hadir' || (raw.alpaCounts && k.status === 'alpa'))).length
        const ex = stus.find((x) => x.name.trim().toLowerCase() === m.name.trim().toLowerCase())
        if (ex) Object.assign(ex, { mode: 'sesi', price: String(m.fee), sessions: String(n) })
        else stus.push(blankStu({ name: m.name, phone: m.phone, level: m.subject, mode: 'sesi', price: String(m.fee), sessions: String(n) }))
      }
      setS({ ...s, stus: stus.map((x) => ({ ...x })) })
    } catch { /* bad data */ }
  }
  const lines = (x: Stu) => [
    [x.mode === 'paket' ? t(`Paket les ${monthName} (${x.sessions} pertemuan)`, `Tutoring package ${monthName} (${x.sessions} sessions)`) : t(`Les ${x.sessions} pertemuan × ${rp(num(x.price))}`, `${x.sessions} sessions × ${rp(num(x.price))}`), x.mode === 'paket' ? num(x.price) : num(x.price) * (Number(x.sessions) || 0)],
    ...(num(x.extra) ? [[t('Modul / biaya tambahan', 'Workbook / extra'), num(x.extra)]] : []),
    ...(num(x.discount) ? [[t('Potongan', 'Discount'), -num(x.discount)]] : []),
  ] as [string, number][]
  const money = (n: number) => (n < 0 ? `−${rp(-n)}` : rp(n))
  const doc = (x: Stu) => `<div style="border:1px solid #333;padding:14px 18px;margin-bottom:10mm;break-inside:avoid"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div style="font-size:17px;font-weight:700">${escapeHtml(s.biz)}</div><div style="font-size:11px;color:#555">${escapeHtml(s.addr)}</div></div><div style="text-align:right"><div style="font-size:15px;font-weight:700">${s.paid[key(x)] ? escapeHtml(t('KWITANSI', 'RECEIPT')) : escapeHtml(t('TAGIHAN', 'INVOICE'))}</div><div style="font-size:11px">${invNo(x)}</div></div></div><table style="margin:10px 0 4px;border:none"><tr><td style="border:none;padding:1px 8px 1px 0">${escapeHtml(t('Murid', 'Student'))}</td><td style="border:none;padding:1px 0">: <b>${escapeHtml(x.name)}</b> (${escapeHtml(x.level)})</td></tr><tr><td style="border:none;padding:1px 8px 1px 0">${escapeHtml(t('Orang tua', 'Parent'))}</td><td style="border:none;padding:1px 0">: ${escapeHtml(x.parent)}</td></tr></table><table><thead><tr><th>${escapeHtml(t('Uraian', 'Item'))}</th><th class="n">${escapeHtml(t('Jumlah', 'Amount'))}</th></tr></thead><tbody>${lines(x).map(([a, b]) => `<tr><td>${escapeHtml(a)}</td><td class="n">${escapeHtml(money(b))}</td></tr>`).join('')}</tbody><tfoot><tr><td>Total</td><td class="n">${escapeHtml(rp(total(x)))}</td></tr></tfoot></table><p style="margin:4px 0;font-style:italic;color:#000">${escapeHtml(t('Terbilang', 'In words'))}: ${escapeHtml(amountWords(total(x)))}</p>${s.paid[key(x)] ? `<p style="color:#000">${escapeHtml(t(`Lunas pada ${new Date(`${s.paid[key(x)]}T12:00`).toLocaleDateString(locale())}. Terima kasih.`, `Paid on ${new Date(`${s.paid[key(x)]}T12:00`).toLocaleDateString(locale())}. Thank you.`))}</p>` : `<p style="color:#000">${escapeHtml(t(`Mohon dibayar paling lambat ${dueDate}`, `Please pay by ${dueDate}`))}${s.bank ? ` · ${escapeHtml(s.bank)}` : ''}</p>`}<div style="text-align:right;margin-top:6px;font-size:11px">${escapeHtml(t('Hormat kami', 'Sincerely'))},<br><br><br>${escapeHtml(s.biz)}</div></div>`
  const print = (list: Stu[]) => printHtml(`${t('Tagihan', 'Invoices')} ${monthName}`, list.map(doc).join(''))
  const wa = (x: Stu) => { const msg = t(`Assalamu'alaikum ${x.parent || 'Bapak/Ibu'}, berikut tagihan les ${x.name} bulan ${monthName}:\n${lines(x).map(([a, b]) => `• ${a}: ${money(b)}`).join('\n')}\nTotal: *${rp(total(x))}*\nMohon dibayar paling lambat ${dueDate}${s.bank ? ` ke ${s.bank}` : ''}. Terima kasih 🙏\n— ${s.biz}`, `Hello ${x.parent || ''}, here is ${x.name}'s tutoring bill for ${monthName}:\n${lines(x).map(([a, b]) => `• ${a}: ${money(b)}`).join('\n')}\nTotal: *${rp(total(x))}*\nPlease pay by ${dueDate}${s.bank ? ` to ${s.bank}` : ''}. Thank you!\n— ${s.biz}`); window.open(`https://wa.me/${waNumber(x.phone)}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener') }
  const excel = () => saveXlsx(`tagihan-les-${s.month}.xlsx`, [{ name: monthName, rows: [[t('No. tagihan', 'Invoice no.'), t('Murid', 'Student'), t('Orang tua', 'Parent'), t('Jenjang', 'Level'), t('Pertemuan', 'Sessions'), 'Total', t('Status', 'Status'), t('Tanggal bayar', 'Paid on')], ...s.stus.map((x) => [invNo(x), x.name, x.parent, x.level, Number(x.sessions) || 0, total(x), s.paid[key(x)] ? t('Lunas', 'Paid') : t('Belum', 'Unpaid'), s.paid[key(x)] ?? ''])], money: [5] }])

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Nama les / bimbel', 'Tutoring business')} numeric={false} value={s.biz} onChange={(v) => setS({ ...s, biz: v })} />
        <Field label={t('Alamat & kontak', 'Address & contact')} numeric={false} value={s.addr} onChange={(v) => setS({ ...s, addr: v })} />
        <Field label={t('Rekening pembayaran', 'Payment account')} numeric={false} value={s.bank} onChange={(v) => setS({ ...s, bank: v })} />
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-44"><Field label={t('Bulan tagihan', 'Billing month')} type="month" numeric={false} value={s.month} onChange={(v) => setS({ ...s, month: v })} /></div>
        <div className="w-36"><Field label={t('Jatuh tempo (tgl)', 'Due (day)')} value={s.due} onChange={(v) => setS({ ...s, due: v })} /></div>
        <button type="button" onClick={fromAbsen} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Users className="size-4" />{t('Ambil pertemuan dari Absen Murid Les', 'Take sessions from Tutoring Attendance')}</button>
      </div>
      <Stats cols={3}>
        <Stat label={t('Total tagihan', 'Total billed')} value={rp(billed)} sub={t(`${s.stus.length} murid · ${monthName}`, `${s.stus.length} students · ${monthName}`)} />
        <Stat label={t('Sudah dibayar', 'Paid')} value={rp(got)} tone="good" sub={`${s.stus.filter((x) => s.paid[key(x)]).length} ${t('murid', 'students')}`} />
        <Stat label={t('Belum dibayar', 'Outstanding')} value={rp(billed - got)} tone={billed - got ? 'bad' : 'good'} />
      </Stats>
      <div className="space-y-2">{s.stus.map((x) => (
        <div key={x.id} className={`space-y-2 rounded-xl border p-3 ${s.paid[key(x)] ? 'border-emerald-500/50' : ''}`}>
          <div className="flex flex-wrap items-center gap-2">
            <input className={`${inputCls} min-w-0 flex-1 basis-40 font-medium`} value={x.name} placeholder={t('Nama murid', 'Student')} onChange={(e) => upd(x.id, { name: e.target.value })} aria-label={t('Nama murid', 'Student')} />
            <input className={`${inputCls} min-w-0 flex-1 basis-40`} value={x.level} placeholder={t('Jenjang · mapel', 'Level · subject')} onChange={(e) => upd(x.id, { level: e.target.value })} aria-label={t('Jenjang', 'Level')} />
            <span className="w-32 text-right font-mono font-semibold">{rp(total(x))}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input className={`${inputCls} w-32 max-w-32`} value={x.parent} placeholder={t('Orang tua', 'Parent')} onChange={(e) => upd(x.id, { parent: e.target.value })} aria-label={t('Orang tua', 'Parent')} />
            <input className={`${inputCls} w-36 max-w-36`} value={x.phone} placeholder="08…" inputMode="tel" onChange={(e) => upd(x.id, { phone: e.target.value })} aria-label="WhatsApp" />
            <Segmented label="" value={x.mode} options={[{ value: 'paket', label: t('paket/bulan', 'monthly') }, { value: 'sesi', label: t('per sesi', 'per session') }]} onChange={(v) => upd(x.id, { mode: v as Mode })} />
            <label className="flex items-center gap-1">{x.mode === 'paket' ? t('harga paket', 'package') : t('per sesi', 'per session')}<input className={`${inputCls} w-28 max-w-28 text-right`} value={x.price} inputMode="numeric" onChange={(e) => upd(x.id, { price: e.target.value })} /></label>
            <label className="flex items-center gap-1">{t('pertemuan', 'sessions')}<input className={`${inputCls} w-14 max-w-14`} value={x.sessions} inputMode="numeric" onChange={(e) => upd(x.id, { sessions: e.target.value })} /></label>
            <label className="flex items-center gap-1">{t('tambahan', 'extra')}<input className={`${inputCls} w-24 max-w-24 text-right`} value={x.extra} inputMode="numeric" onChange={(e) => upd(x.id, { extra: e.target.value })} /></label>
            <label className="flex items-center gap-1">{t('potongan', 'discount')}<input className={`${inputCls} w-24 max-w-24 text-right`} value={x.discount} inputMode="numeric" onChange={(e) => upd(x.id, { discount: e.target.value })} /></label>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <label className="flex items-center gap-1"><input type="checkbox" checked={!!s.paid[key(x)]} onChange={(e) => { const p = { ...s.paid }; if (e.target.checked) p[key(x)] = new Date().toISOString().slice(0, 10); else delete p[key(x)]; setS({ ...s, paid: p }) }} />{s.paid[key(x)] ? t(`Lunas ${s.paid[key(x)]}`, `Paid ${s.paid[key(x)]}`) : t('Tandai lunas', 'Mark paid')}</label>
            <button type="button" onClick={() => print([x])} className="inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs"><Printer className="size-3.5" />{s.paid[key(x)] ? t('Kwitansi', 'Receipt') : t('Tagihan', 'Invoice')}</button>
            <button type="button" onClick={() => wa(x)} disabled={!x.phone} className="inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs disabled:opacity-40"><MessageCircle className="size-3.5" />WhatsApp</button>
            <button type="button" onClick={() => setS({ ...s, stus: s.stus.filter((y) => y.id !== x.id) })} aria-label={t('Hapus', 'Delete')} className="ml-auto p-1 text-red-500"><Trash2 className="size-4" /></button>
          </div>
        </div>))}
        <button type="button" onClick={() => setS({ ...s, stus: [...s.stus, blankStu()] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Murid', 'Student')}</button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => print(s.stus.filter((x) => !s.paid[key(x)]))} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak semua tagihan belum lunas', 'Print all unpaid invoices')}</button>
        <button type="button" onClick={() => void excel()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Download className="size-4" />Excel</button>
      </div>
      <Note>{t('Centang "lunas" untuk mengubah tagihan menjadi kwitansi. Status lunas disimpan per bulan, jadi bulan baru mulai dari "belum". Tombol WhatsApp membuka chat dengan pesan tagihan siap kirim; data tetap di peramban ini.', 'Tick "paid" to turn the invoice into a receipt. Paid status is kept per month, so a new month starts unpaid. The WhatsApp button opens a chat with the bill ready to send; data stays in this browser.')}</Note>
    </div>
  )
}
