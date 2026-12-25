import { useState } from 'react'
import { FileSpreadsheet, Printer } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { escapeHtml, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Mosque duty roster: Friday khatib, imam and muadzin taken in turn from
// each list for the coming weeks (the khatib can lead the prayer too, as is
// common), with any cell overridable by hand; or a daily roster of imams for
// the five prayers. Print, Excel, or a WhatsApp-ready text.

interface State {
  masjid: string
  khatib: string
  imam: string
  muadzin: string
  sameImam: boolean
  daily: string
  weeks: string
}
const PRAYERS: [string, string][] = [['Subuh', 'Fajr'], ['Zuhur', 'Dhuhr'], ['Asar', 'Asr'], ['Maghrib', 'Maghrib'], ['Isya', 'Isha']]

const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)
const pick = (list: string[], i: number) => (list.length ? list[i % list.length] : '')
function nextFriday(iso: string) {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7))
  return d
}
const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export default function JadwalImam() {
  const t = useT()
  const [s, setS] = useSaved<State>('jadwal-imam-dan-khatib', () => ({ masjid: '', khatib: 'Ust. Ahmad\nUst. Fauzi\nUst. Hasan\nUst. Ridwan', imam: '', muadzin: 'Budi\nSaiful\nYusuf', sameImam: true, daily: 'Ust. Fauzi\nH. Karim\nUst. Hasan', weeks: '8' }))
  const [tab, setTab] = useState<'jumat' | 'daily'>('jumat')
  const [from, setFrom] = useState(todayIso())
  const [shift, setShift] = useState(0)
  const [edits, setEdits] = useState<Record<string, string>>({})
  const n = Math.max(1, Math.min(52, Number(s.weeks) || 1))
  const first = nextFriday(from)
  const set = (k: keyof State) => (v: string) => setS({ ...s, [k]: v })
  const day = (d: Date, o: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) => d.toLocaleDateString(locale(), o)

  const cols: [keyof State, string][] = s.sameImam ? [['khatib', t('Khatib & imam', 'Khatib & imam')], ['muadzin', t('Muadzin', 'Muadhin')]] : [['khatib', t('Khatib', 'Khatib')], ['imam', t('Imam', 'Imam')], ['muadzin', t('Muadzin', 'Muadhin')]]
  const fridays = Array.from({ length: n }, (_, i) => {
    const d = new Date(first)
    d.setDate(d.getDate() + i * 7)
    return { d, cells: cols.map(([k]) => edits[`${isoOf(d)}:${k}`] ?? pick(lines(s[k] as string), i + shift)) }
  })
  const dailyNames = lines(s.daily)
  const days = Array.from({ length: n * 7 }, (_, i) => {
    const d = new Date(`${from}T12:00:00`)
    d.setDate(d.getDate() + i)
    return { d, cells: PRAYERS.map((_, p) => pick(dailyNames, i * PRAYERS.length + p + shift)) }
  })
  const heads = tab === 'jumat' ? [t('Tanggal', 'Date'), ...cols.map((c) => c[1])] : [t('Tanggal', 'Date'), ...PRAYERS.map((p) => t(p[0], p[1]))]
  const rows = (tab === 'jumat' ? fridays : days).map((r) => [day(r.d, tab === 'jumat' ? undefined : { weekday: 'short', day: 'numeric', month: 'short' }), ...r.cells])
  const title = `${tab === 'jumat' ? t('Jadwal Petugas Jumat', 'Friday Duty Roster') : t('Jadwal Imam Rawatib', 'Daily Imam Roster')}${s.masjid ? ` — ${s.masjid}` : ''}`
  const wa = `*${title}*\n\n${rows.map((r) => `${r[0]}\n${r.slice(1).map((c, i) => `• ${heads[i + 1]}: ${c || '-'}`).join('\n')}`).join('\n\n')}`

  return (
    <div className="space-y-5">
      <Segmented label={t('Jadwal', 'Roster')} value={tab} onChange={setTab} options={[{ value: 'jumat', label: t('Petugas Jumat', 'Friday duties') }, { value: 'daily', label: t('Imam 5 waktu', 'Daily imams') }]} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label={t('Nama masjid/musala', 'Mosque name')} numeric={false} value={s.masjid} onChange={set('masjid')} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Mulai dari', 'Starting')}<input type="date" className={inputCls} value={from} onChange={(e) => e.target.value && setFrom(e.target.value)} /></label>
        <Field label={t('Jumlah pekan', 'Weeks')} value={s.weeks} onChange={set('weeks')} />
      </div>
      {tab === 'jumat' ? (
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.sameImam} onChange={(e) => setS({ ...s, sameImam: e.target.checked })} />{t('Khatib sekaligus menjadi imam', 'The khatib also leads the prayer')}</label>
          <div className={`grid gap-3 ${s.sameImam ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
            {cols.map(([k, label]) => (
              <label key={k} className="space-y-1 text-xs font-medium text-muted-foreground">{label} <span className="font-normal">({t('satu nama per baris', 'one name per line')})</span><textarea rows={5} className={inputCls} value={s[k] as string} onChange={(e) => set(k)(e.target.value)} /></label>
            ))}
          </div>
        </div>
      ) : (
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">{t('Imam rawatib (satu nama per baris)', 'Imams (one name per line)')}<textarea rows={4} className={inputCls} value={s.daily} onChange={(e) => set('daily')(e.target.value)} /></label>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setShift(shift + 1)} className="h-9 rounded-lg border px-3 text-sm">{t('Geser giliran', 'Shift turns')}</button>
        <button type="button" onClick={() => printHtml(title, `<h1>${escapeHtml(title)}</h1><table><thead><tr>${heads.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`)} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-fill px-3 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak', 'Print')}</button>
        <button type="button" onClick={() => saveXlsx(`jadwal-${tab}.xlsx`, [{ name: tab === 'jumat' ? 'Jumat' : 'Rawatib', rows: [heads, ...rows] }])} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
        <CopyButton text={wa} label={t('Salin untuk WhatsApp', 'Copy for WhatsApp')} variant="outline" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-sm">
          <thead className="text-left text-xs text-muted-foreground"><tr>{heads.map((h) => <th key={h} className="py-1 pr-2">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {tab === 'jumat'
              ? fridays.map((r) => (
                  <tr key={isoOf(r.d)}>
                    <td className="py-1 pr-2 whitespace-nowrap">{day(r.d, { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    {cols.map(([k], ci) => (
                      <td key={k} className="py-1 pr-2"><input className={`${inputCls} h-8 py-1 ${edits[`${isoOf(r.d)}:${k}`] !== undefined ? 'border-brand-2' : ''}`} value={r.cells[ci]} onChange={(e) => setEdits({ ...edits, [`${isoOf(r.d)}:${k}`]: e.target.value })} aria-label={`${cols[ci][1]} ${isoOf(r.d)}`} /></td>
                    ))}
                  </tr>
                ))
              : days.map((r, i) => <tr key={i}><td className="py-1 pr-2 whitespace-nowrap">{rows[i][0]}</td>{r.cells.map((c, j) => <td key={j} className="py-1 pr-2">{c}</td>)}</tr>)}
          </tbody>
        </table>
      </div>
      <Note>{t('Giliran diambil berurutan dari tiap daftar; daftar yang lebih pendek berulang lebih cepat. Ubah sel mana pun untuk tukar jadwal (sel yang diubah bertanda hijau).', 'Turns go down each list in order; a shorter list repeats sooner. Edit any cell to swap a duty (edited cells are outlined).')}</Note>
    </div>
  )
}
