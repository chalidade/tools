import { useEffect, useRef, useState } from 'react'
import { Download, Plus, Printer, SkipForward, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { downloadBlob } from '@/lib/download'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { canvasBlob } from '@/lib/image'
import { useT } from '@/lib/i18n'

// The weekly mosque cash report read out before Friday prayer and pinned on
// the notice board: opening balance, the week's income (Friday box, donors,
// transfers) and spending, closing balance. Gives a 1080×1350 poster for
// WhatsApp groups, a printable sheet and a text version. "Next week" carries
// the closing balance forward. The report itself is in Indonesian, as read
// in the mosque.

interface Item {
  id: string
  label: string
  amount: string
}
interface State {
  masjid: string
  from: string
  to: string
  opening: string
  income: Item[]
  expense: Item[]
  treasurer: string
}
const item = (label: string, amount = ''): Item => ({ id: rowId(), label, amount })
const ID_MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const idDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${ID_MONTHS[m - 1]} ${y}`
}
const shiftIso = (iso: string, days: number) => {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const THEMES = { green: { bg: '#0f3d2e', card: '#ffffff', accent: '#c9a227', ink: '#0f3d2e' }, navy: { bg: '#14213d', card: '#ffffff', accent: '#fca311', ink: '#14213d' }, dark: { bg: '#111111', card: '#1d1d1d', accent: '#c6f432', ink: '#f5f5f5' } }

export default function KasMasjid() {
  const t = useT()
  const [s, setS] = useSaved<State>('laporan-kas-masjid-mingguan', () => ({
    masjid: 'Masjid Al-Ikhlas',
    from: shiftIso(todayIso(), -6),
    to: todayIso(),
    opening: '12.450.000',
    income: [item('Kotak amal Jumat', '3.215.000'), item('Infak harian', '845.000'), item('Transfer donatur', '1.500.000')],
    expense: [item('Listrik & air', '1.120.000'), item('Honor khatib', '500.000'), item('Kebersihan', '350.000')],
    treasurer: '',
  }))
  const [theme, setTheme] = useState<keyof typeof THEMES>('green')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inc = s.income.reduce((a, x) => a + num(x.amount), 0)
  const exp = s.expense.reduce((a, x) => a + num(x.amount), 0)
  const closing = num(s.opening) + inc - exp
  const period = s.from === s.to ? idDate(s.to) : `${idDate(s.from)} – ${idDate(s.to)}`

  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const W = 1080
    const H = 1350
    c.width = W
    c.height = H
    const g = c.getContext('2d')!
    const th = THEMES[theme]
    const font = (w: number, px: number) => `${w} ${px}px Geist, system-ui, sans-serif`
    g.fillStyle = th.bg
    g.fillRect(0, 0, W, H)
    g.fillStyle = th.accent
    g.textAlign = 'center'
    g.font = font(600, 30)
    g.fillText('LAPORAN KAS MINGGUAN', W / 2, 110)
    g.fillStyle = '#fff'
    g.font = font(700, s.masjid.length > 22 ? 52 : 64)
    g.fillText(s.masjid || 'Masjid', W / 2, 190)
    g.font = font(400, 30)
    g.fillStyle = 'rgba(255,255,255,.8)'
    g.fillText(period, W / 2, 240)
    // Card
    const x = 70
    const w = W - 140
    let y = 290
    g.fillStyle = th.card
    g.beginPath()
    g.roundRect(x, y, w, H - y - 150, 28)
    g.fill()
    g.textAlign = 'left'
    const ink = th.ink
    const muted = theme === 'dark' ? 'rgba(255,255,255,.55)' : 'rgba(0,0,0,.5)'
    const row = (label: string, value: string, opts: { bold?: boolean; size?: number; color?: string } = {}) => {
      g.font = font(opts.bold ? 700 : 400, opts.size ?? 30)
      g.fillStyle = opts.color ?? ink
      let l = label
      while (g.measureText(l).width > w - 400 && l.length > 3) l = l.slice(0, -2)
      g.fillText(l === label ? l : `${l}…`, x + 50, y)
      g.textAlign = 'right'
      g.fillText(value, x + w - 50, y)
      g.textAlign = 'left'
    }
    const maxRows = 7
    y += 80
    row('Saldo awal', rp(num(s.opening)), { bold: true })
    y += 60
    g.font = font(600, 24)
    g.fillStyle = '#1a8f5a'
    g.fillText('PEMASUKAN', x + 50, y)
    for (const it of s.income.slice(0, maxRows)) {
      y += 46
      row(it.label, rp(num(it.amount)), { size: 28 })
    }
    if (s.income.length > maxRows) { y += 46; row(`+ ${s.income.length - maxRows} lainnya`, rp(s.income.slice(maxRows).reduce((a, i) => a + num(i.amount), 0)), { size: 28, color: muted }) }
    y += 50
    row('Jumlah pemasukan', rp(inc), { bold: true, color: '#1a8f5a', size: 28 })
    y += 64
    g.font = font(600, 24)
    g.fillStyle = '#c0392b'
    g.fillText('PENGELUARAN', x + 50, y)
    for (const it of s.expense.slice(0, maxRows)) {
      y += 46
      row(it.label, rp(num(it.amount)), { size: 28 })
    }
    if (s.expense.length > maxRows) { y += 46; row(`+ ${s.expense.length - maxRows} lainnya`, rp(s.expense.slice(maxRows).reduce((a, i) => a + num(i.amount), 0)), { size: 28, color: muted }) }
    y += 50
    row('Jumlah pengeluaran', rp(exp), { bold: true, color: '#c0392b', size: 28 })
    // Closing band
    const by = H - 150 - 130
    g.fillStyle = th.accent
    g.beginPath()
    g.roundRect(x, by, w, 130, [0, 0, 28, 28])
    g.fill()
    g.fillStyle = theme === 'dark' ? '#111' : th.ink
    g.font = font(600, 30)
    g.fillText('SALDO AKHIR', x + 50, by + 78)
    g.textAlign = 'right'
    g.font = font(800, 52)
    g.fillText(rp(closing), x + w - 50, by + 84)
    g.textAlign = 'center'
    g.fillStyle = 'rgba(255,255,255,.75)'
    g.font = font(400, 26)
    g.fillText(s.treasurer ? `Bendahara: ${s.treasurer}` : 'Jazakumullahu khairan atas infak Bapak/Ibu', W / 2, H - 70)
  }, [s, theme, inc, exp, closing, period])

  const text = `*Laporan Kas ${s.masjid}*\n${period}\n\nSaldo awal: ${rp(num(s.opening))}\n\n*Pemasukan*\n${s.income.map((i) => `• ${i.label}: ${rp(num(i.amount))}`).join('\n')}\nJumlah: ${rp(inc)}\n\n*Pengeluaran*\n${s.expense.map((i) => `• ${i.label}: ${rp(num(i.amount))}`).join('\n')}\nJumlah: ${rp(exp)}\n\n*Saldo akhir: ${rp(closing)}*`
  const tbl = (title: string, items: Item[], total: number) => `<h2>${title}</h2><table><tbody>${items.map((i) => `<tr><td>${escapeHtml(i.label)}</td><td class="n">${rp(num(i.amount))}</td></tr>`).join('')}<tr><td><b>Jumlah</b></td><td class="n"><b>${rp(total)}</b></td></tr></tbody></table>`
  const print = () => printHtml(`Laporan Kas ${s.masjid}`, `<h1>Laporan Kas ${escapeHtml(s.masjid)}</h1><p>${period}</p><p>Saldo awal: <b>${rp(num(s.opening))}</b></p>${tbl('Pemasukan', s.income, inc)}${tbl('Pengeluaran', s.expense, exp)}<h2>Saldo akhir: ${rp(closing)}</h2><p style="margin-top:50px">Bendahara,<br><br><br><br>( ${escapeHtml(s.treasurer || '....................')} )</p>`)
  const save = async () => canvasRef.current && downloadBlob(await canvasBlob(canvasRef.current, 'image/png'), `laporan-kas-${s.to}.png`)
  const next = () => setS({ ...s, opening: String(Math.round(closing)), from: shiftIso(s.to, 1), to: shiftIso(s.to, 7), income: s.income.map((i) => ({ ...i, amount: '' })), expense: s.expense.map((i) => ({ ...i, amount: '' })) })

  const list = (key: 'income' | 'expense', title: string) => (
    <div className="space-y-2">
      <p className="text-sm font-medium">{title}</p>
      {s[key].map((it) => (
        <div key={it.id} className="flex gap-2">
          <input className={inputCls} value={it.label} onChange={(e) => setS({ ...s, [key]: s[key].map((x) => (x.id === it.id ? { ...x, label: e.target.value } : x)) })} aria-label={t('Uraian', 'Item')} />
          <input className={`${inputCls} w-40 text-right`} inputMode="numeric" value={it.amount} onChange={(e) => setS({ ...s, [key]: s[key].map((x) => (x.id === it.id ? { ...x, amount: e.target.value } : x)) })} aria-label={t('Jumlah', 'Amount')} />
          <button type="button" onClick={() => setS({ ...s, [key]: s[key].filter((x) => x.id !== it.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
        </div>
      ))}
      <button type="button" onClick={() => setS({ ...s, [key]: [...s[key], item('')] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah baris', 'Add row')}</button>
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-4">
        <Field label={t('Nama masjid/musala', 'Mosque name')} numeric={false} value={s.masjid} onChange={(v) => setS({ ...s, masjid: v })} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Dari', 'From')}<input type="date" className={inputCls} value={s.from} onChange={(e) => e.target.value && setS({ ...s, from: e.target.value })} /></label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Sampai', 'To')}<input type="date" className={inputCls} value={s.to} onChange={(e) => e.target.value && setS({ ...s, to: e.target.value })} /></label>
        <Field label={t('Saldo awal (Rp)', 'Opening balance (Rp)')} value={s.opening} onChange={(v) => setS({ ...s, opening: v })} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {list('income', t('Pemasukan', 'Income'))}
        {list('expense', t('Pengeluaran', 'Spending'))}
      </div>
      <Stats cols={4}>
        <Stat label={t('Saldo awal', 'Opening')} value={rp(num(s.opening))} />
        <Stat label={t('Pemasukan', 'Income')} value={rp(inc)} tone="good" />
        <Stat label={t('Pengeluaran', 'Spending')} value={rp(exp)} tone="bad" />
        <Stat label={t('Saldo akhir', 'Closing')} value={rp(closing)} />
      </Stats>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,22rem)_1fr]">
        <canvas ref={canvasRef} className="w-full rounded-xl border" aria-label={t('Poster laporan kas', 'Cash report poster')} />
        <div className="space-y-3">
          <Field label={t('Nama bendahara (opsional)', 'Treasurer (optional)')} numeric={false} value={s.treasurer} onChange={(v) => setS({ ...s, treasurer: v })} />
          <Segmented label={t('Warna poster', 'Poster colours')} value={theme} onChange={setTheme} options={[{ value: 'green', label: t('Hijau', 'Green') }, { value: 'navy', label: t('Biru tua', 'Navy') }, { value: 'dark', label: t('Gelap', 'Dark') }]} />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void save()} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Download className="size-4" />{t('Unduh poster PNG', 'Download PNG poster')}</button>
            <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak', 'Print')}</button>
            <CopyButton text={text} label={t('Salin teks WhatsApp', 'Copy WhatsApp text')} variant="outline" />
          </div>
          <button type="button" onClick={next} className="inline-flex items-center gap-2 text-sm underline"><SkipForward className="size-4" />{t('Mulai pekan berikutnya (saldo akhir jadi saldo awal)', 'Start next week (closing becomes opening)')}</button>
        </div>
      </div>
      <Note>{t('Laporan dibuat dalam bahasa Indonesia, sesuai yang dibacakan di masjid. Data tersimpan di perangkat ini; untuk pembukuan lengkap sepanjang tahun, pakai alat Kas.', 'The report is in Indonesian, as read out in the mosque. Data stays on this device; for full-year bookkeeping use the Cash book tool.')}</Note>
    </div>
  )
}
