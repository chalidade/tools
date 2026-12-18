import { useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { todayIso } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'

// Return dates for injectable contraception, per WHO Medical Eligibility /
// Selected Practice Recommendations: DMPA (3-monthly) every 3 months (13
// weeks), can be given up to 4 weeks late (16 weeks from the last shot)
// without extra protection; combined monthly injectables (e.g. Cyclofem)
// every 4 weeks, up to 7 days early or late.

const add = (iso: string, days: number) => {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + days)
  return d
}
const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export default function KbSuntik() {
  const t = useT()
  const [kind, setKind] = useState<'3' | '1'>('3')
  const [date, setDate] = useState(todayIso())
  const [count, setCount] = useState(4)
  const due = kind === '3' ? 91 : 28
  const early = kind === '3' ? 14 : 7
  const late = kind === '3' ? 28 : 7
  const long = (d: Date) => d.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const visits = Array.from({ length: count }, (_, i) => add(date, due * (i + 1)))
  const today = new Date()
  const daysTo = Math.round((visits[0].getTime() - today.getTime()) / 86400000)

  const ics = () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
    const ev = visits
      .map((d, i) => `BEGIN:VEVENT\r\nUID:kb-${isoOf(d)}-${i}@lab.covatom.com\r\nDTSTAMP:${stamp}\r\nDTSTART;VALUE=DATE:${isoOf(d).replace(/-/g, '')}\r\nSUMMARY:${t('Jadwal suntik KB', 'Contraceptive injection due')}\r\nBEGIN:VALARM\r\nTRIGGER:-P1D\r\nACTION:DISPLAY\r\nDESCRIPTION:${t('Besok jadwal suntik KB', 'Injection due tomorrow')}\r\nEND:VALARM\r\nEND:VEVENT`)
      .join('\r\n')
    downloadBlob(new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//toowl//kb//ID\r\n${ev}\r\nEND:VCALENDAR\r\n`], { type: 'text/calendar' }), 'jadwal-kb-suntik.ics')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Jenis suntik', 'Injection type')} value={kind} onChange={setKind} options={[{ value: '3', label: t('3 bulan (DMPA)', '3-monthly (DMPA)') }, { value: '1', label: t('1 bulan (kombinasi)', 'Monthly (combined)') }]} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal suntik terakhir', 'Last injection')}<input type="date" className="block rounded-xl border bg-background px-3 py-2 text-base text-foreground" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      </div>
      <div className="rounded-xl border p-4">
        <p className="text-xs text-muted-foreground">{t('Kembali suntik', 'Next injection')}</p>
        <p className="text-2xl font-bold">{long(visits[0])}</p>
        <p className="text-sm text-muted-foreground">{daysTo > 0 ? t(`${daysTo} hari lagi`, `in ${daysTo} days`) : daysTo === 0 ? t('Hari ini', 'Today') : t(`Sudah lewat ${-daysTo} hari`, `${-daysTo} days overdue`)}</p>
        <p className="mt-2 text-sm">
          {t('Masih bisa diberikan', 'Can still be given')}: <b>{add(date, due - early).toLocaleDateString(locale(), { day: 'numeric', month: 'short' })}</b> – <b>{add(date, due + late).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })}</b>
          {kind === '3' ? t(' (hingga 4 minggu terlambat tanpa perlindungan tambahan).', ' (up to 4 weeks late without backup).') : t(' (7 hari lebih awal atau terlambat).', ' (7 days early or late).')}
        </p>
        {daysTo < -late && <p className="mt-2 text-sm font-medium text-red-500">{t('Lewat batas: pastikan tidak hamil sebelum suntik dan gunakan kondom 7 hari.', 'Past the window: rule out pregnancy before injecting and use condoms for 7 days.')}</p>}
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">{t('Jadwal berikutnya', 'Upcoming schedule')}</p>
          <select className="rounded-lg border bg-background px-2 py-1 text-sm" value={count} onChange={(e) => setCount(Number(e.target.value))}>{[4, 8, 12].map((n) => <option key={n} value={n}>{n}×</option>)}</select>
        </div>
        <ol className="space-y-1 text-sm">{visits.map((d, i) => <li key={i} className="flex justify-between border-t py-1"><span>{i + 1}.</span><span>{long(d)}</span></li>)}</ol>
        <button type="button" onClick={ics} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><CalendarPlus className="size-4" /> {t('Simpan ke kalender (.ics)', 'Add to calendar (.ics)')}</button>
      </div>
      <MedDisclaimer source={t('WHO Selected Practice Recommendations for Contraceptive Use (2016) dan pedoman pelayanan KB Kemenkes/BKKBN. Ikuti tanggal di kartu KB dari bidan/dokter.', 'WHO Selected Practice Recommendations for Contraceptive Use (2016) and Indonesian family-planning guidance. Follow the date on the clinic card.')} />
    </div>
  )
}
