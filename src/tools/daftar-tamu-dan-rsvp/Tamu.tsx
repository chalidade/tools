import { useState } from 'react'
import { Check, FileSpreadsheet, MessageCircle, Printer, Trash2, UserPlus } from 'lucide-react'
import { Field, Note, Stat, Stats, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { waNumber } from '@/tools/nota-laundry/receipt'
import { CameraScanner } from '@/tools/qr/QrReader'

// Guest list for weddings and events: groups, personal WhatsApp invitations,
// RSVP status and party size, printable QR cards, and check-in at the door
// by scanning the guest's QR with the camera or searching the name.

type Rsvp = 'belum' | 'hadir' | 'tidak'
interface Guest {
  id: string
  name: string
  phone: string
  group: string
  pax: number
  rsvp: Rsvp
  arrived?: string // ISO time
}
interface List {
  event: string
  link: string
  message: string
  guests: Guest[]
}

const CODE = 'TAMU:'

export default function Tamu() {
  const t = useT()
  const [l, setL] = useSaved<List>('daftar-tamu-dan-rsvp', () => ({
    event: '',
    link: '',
    message: 'Assalamualaikum {nama}, dengan hormat kami mengundang Bapak/Ibu/Saudara/i ke acara {acara}. Detail acara: {link}\nMohon konfirmasi kehadiran dengan membalas pesan ini. Terima kasih 🙏',
    guests: [],
  }))
  const [tab, setTab] = useState<'daftar' | 'checkin' | 'undangan'>('daftar')
  const [q, setQ] = useState('')
  const [group, setGroup] = useState('')
  const [paste, setPaste] = useState('')
  const [last, setLast] = useState<{ g?: Guest; text: string } | null>(null)
  const groups = [...new Set(l.guests.map((g) => g.group).filter(Boolean))].sort()
  const list = l.guests.filter((g) => (!group || g.group === group) && `${g.name} ${g.phone} ${g.group}`.toLowerCase().includes(q.toLowerCase()))
  const upd = (id: string, p: Partial<Guest>) => setL((cur) => ({ ...cur, guests: cur.guests.map((g) => (g.id === id ? { ...g, ...p } : g)) }))
  const sum = (f: (g: Guest) => boolean) => l.guests.filter(f).reduce((a, g) => a + g.pax, 0)
  const time = (iso: string) => new Date(iso).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })

  const addLines = () => {
    const add = paste
      .split('\n')
      .map((line) => line.split(/[,;\t]/).map((s) => s.trim()))
      .filter((p) => p[0])
      .map(([name, phone = '', grp = '', pax = '']) => ({ id: rowId(), name, phone, group: grp, pax: Math.max(1, Math.round(num(pax)) || 1), rsvp: 'belum' as Rsvp }))
    setL({ ...l, guests: [...l.guests, ...add] })
    setPaste('')
  }
  const invite = (g: Guest) => {
    const text = l.message.replaceAll('{nama}', g.name).replaceAll('{acara}', l.event || t('kami', 'our event')).replaceAll('{link}', l.link ? `${l.link}${l.link.includes('?') ? '&' : '?'}to=${encodeURIComponent(g.name)}` : '')
    return `https://wa.me/${waNumber(g.phone)}?text=${encodeURIComponent(text)}`
  }
  const checkIn = (g: Guest) => {
    if (g.arrived) setLast({ g, text: t(`${g.name} sudah check-in jam ${time(g.arrived)}`, `${g.name} already checked in at ${time(g.arrived)}`) })
    else {
      upd(g.id, { arrived: new Date().toISOString(), rsvp: 'hadir' })
      setLast({ g, text: t(`Selamat datang, ${g.name}!`, `Welcome, ${g.name}!`) })
    }
  }
  const onScan = (text: string) => {
    const g = text.startsWith(CODE) ? l.guests.find((x) => x.id === text.slice(CODE.length)) : undefined
    if (g) checkIn(g)
    else setLast({ text: t('QR tidak dikenal di daftar tamu ini.', 'This QR is not on this guest list.') })
  }
  async function cards() {
    const { qrMatrix, toSvg } = await import('@/tools/qr/render')
    const items = await Promise.all(
      list.map(async (g) => {
        const svg = toSvg(await qrMatrix(CODE + g.id, 'M'), { fg: '#000', bg: '#fff', margin: 2, style: 'square', logo: null })
        return `<div class="c"><div class="q">${svg}</div><b>${escapeHtml(g.name)}</b><span>${escapeHtml(g.group)}${g.pax > 1 ? ` · ${g.pax} ${t('orang', 'people')}` : ''}</span></div>`
      }),
    )
    printHtml(
      t('Kartu QR tamu', 'Guest QR cards'),
      `<style>.g{display:grid;grid-template-columns:repeat(4,1fr);gap:6mm}.c{border:1px dashed #999;border-radius:4px;padding:3mm;text-align:center;break-inside:avoid;display:flex;flex-direction:column;gap:1mm}.q svg{width:100%;height:auto}.c span{color:#555;font-size:10px}</style><h1>${escapeHtml(l.event || t('Daftar tamu', 'Guest list'))}</h1><div class="g">${items.join('')}</div>`,
    )
  }
  const excel = () =>
    saveXlsx(`tamu-${todayIso()}.xlsx`, [
      { name: t('Tamu', 'Guests'), rows: [[t('Nama', 'Name'), 'HP', t('Grup', 'Group'), t('Jumlah', 'Party'), 'RSVP', t('Datang', 'Arrived')], ...l.guests.map((g) => [g.name, g.phone, g.group, g.pax, g.rsvp, g.arrived ? time(g.arrived) : null])] },
    ])
  const RSVP: Record<Rsvp, [string, string]> = { belum: ['Belum jawab', 'No reply'], hadir: ['Hadir', 'Coming'], tidak: ['Tidak hadir', 'Not coming'] }

  return (
    <div className="space-y-5">
      <Stats cols={4}>
        <Stat label={t('Diundang', 'Invited')} value={sum(() => true)} sub={t(`${l.guests.length} undangan`, `${l.guests.length} invitations`)} />
        <Stat label={t('Konfirmasi hadir', 'Confirmed')} value={sum((g) => g.rsvp === 'hadir')} tone="good" />
        <Stat label={t('Belum jawab', 'No reply')} value={sum((g) => g.rsvp === 'belum')} />
        <Stat label={t('Sudah datang', 'Arrived')} value={sum((g) => !!g.arrived)} />
      </Stats>
      <Segmented label={t('Menu', 'Menu')} value={tab} onChange={setTab} options={[{ value: 'daftar', label: t('Daftar tamu', 'Guests') }, { value: 'checkin', label: 'Check-in' }, { value: 'undangan', label: t('Pesan undangan', 'Invitation') }]} />

      {tab === 'daftar' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <input className={`${inputCls} min-w-48 flex-1`} placeholder={t('Cari nama…', 'Search name…')} value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="h-11 rounded-xl border bg-background px-2 text-sm" value={group} onChange={(e) => setGroup(e.target.value)} aria-label={t('Grup', 'Group')}>
              <option value="">{t('Semua grup', 'All groups')}</option>
              {groups.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>
          <ul className="divide-y rounded-xl border text-sm">
            {list.map((g) => (
              <li key={g.id} className="flex flex-wrap items-center gap-2 p-2">
                <span className="min-w-36 flex-1">{g.name}{g.arrived && <Check className="ml-1 inline size-3.5 text-emerald-500" />}<span className="block text-xs text-muted-foreground">{[g.group, g.phone].filter(Boolean).join(' · ')}</span></span>
                <input inputMode="numeric" className="h-9 w-14 rounded-lg border bg-background px-2 text-center" value={g.pax} onChange={(e) => upd(g.id, { pax: Math.max(1, Math.round(num(e.target.value)) || 1) })} aria-label={t('Jumlah orang', 'Party size')} />
                <select className="h-9 rounded-lg border bg-background px-2" value={g.rsvp} onChange={(e) => upd(g.id, { rsvp: e.target.value as Rsvp })} aria-label="RSVP">{(Object.keys(RSVP) as Rsvp[]).map((r) => <option key={r} value={r}>{t(...RSVP[r])}</option>)}</select>
                {g.phone && <a href={invite(g)} target="_blank" rel="noopener noreferrer" aria-label={t('Kirim undangan WA', 'Send WhatsApp invite')} className="inline-flex size-9 items-center justify-center rounded-lg border"><MessageCircle className="size-4" /></a>}
                <button type="button" onClick={() => setL({ ...l, guests: l.guests.filter((x) => x.id !== g.id) })} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" /></button>
              </li>
            ))}
            {!list.length && <li className="p-4 text-center text-muted-foreground">{t('Belum ada tamu.', 'No guests yet.')}</li>}
          </ul>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Tambah tamu: satu per baris, "Nama, No HP, Grup, Jumlah orang"', 'Add guests: one per line, "Name, Phone, Group, Party size"')}
            <textarea rows={3} className={inputCls} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={'Budi Santoso, 081234567890, Keluarga, 2\nRina, , Teman kantor'} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={addLines} disabled={!paste.trim()} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink disabled:opacity-50"><UserPlus className="size-4" />{t('Tambah', 'Add')}</button>
            <button type="button" onClick={cards} disabled={!list.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><Printer className="size-4" />{t('Cetak kartu QR', 'Print QR cards')}</button>
            <button type="button" onClick={excel} disabled={!l.guests.length} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><FileSpreadsheet className="size-4" />Excel</button>
          </div>
        </div>
      )}

      {tab === 'checkin' && (
        <div className="space-y-4">
          {last && <div className={`rounded-xl border p-4 text-center ${last.g ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-red-500/40 bg-red-500/10'}`}><p className="text-2xl font-bold">{last.text}</p>{last.g && <p className="text-sm text-muted-foreground">{[last.g.group, `${last.g.pax} ${t('orang', 'people')}`].filter(Boolean).join(' · ')}</p>}</div>}
          <CameraScanner onFound={(s) => onScan(s.text)} />
          <input className={inputCls} placeholder={t('…atau cari nama tamu', '…or search a guest name')} value={q} onChange={(e) => setQ(e.target.value)} />
          {q.trim() && (
            <ul className="divide-y rounded-xl border text-sm">
              {list.slice(0, 8).map((g) => (
                <li key={g.id} className="flex items-center gap-2 p-2"><span className="flex-1">{g.name} <span className="text-xs text-muted-foreground">{g.group}</span></span>{g.arrived ? <span className="text-xs text-emerald-600 dark:text-emerald-400">{time(g.arrived)}</span> : <button type="button" onClick={() => { checkIn(g); setQ('') }} className="h-9 rounded-lg bg-brand-fill px-3 text-xs font-medium text-brand-ink">Check-in</button>}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === 'undangan' && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t('Nama acara', 'Event name')} numeric={false} value={l.event} onChange={(v) => setL({ ...l, event: v })} placeholder={t('Pernikahan Ani & Budi', 'Ani & Budi wedding')} />
            <Field label={t('Link undangan digital (opsional)', 'Digital invitation link (optional)')} numeric={false} value={l.link} onChange={(v) => setL({ ...l, link: v })} hint={t('nama tamu ditambahkan sebagai ?to=', 'the guest name is added as ?to=')} />
          </div>
          <label className="block space-y-1 text-xs font-medium text-muted-foreground">
            {t('Template pesan: {nama}, {acara}, {link}', 'Message template: {nama} (name), {acara} (event), {link}')}
            <textarea rows={5} className={inputCls} value={l.message} onChange={(e) => setL({ ...l, message: e.target.value })} />
          </label>
          <p className="text-xs text-muted-foreground">{t('Tombol WhatsApp di daftar tamu membuka pesan ini dengan nama masing-masing tamu.', 'The WhatsApp button in the guest list opens this message with each guest name.')}</p>
        </div>
      )}
      <Note>{t('Daftar tamu tersimpan di perangkat ini. Untuk check-in di beberapa pintu, gunakan satu perangkat per daftar atau gabungkan lewat Excel.', 'The guest list stays on this device. For several doors, use one device per list or merge through Excel.')}</Note>
    </div>
  )
}
