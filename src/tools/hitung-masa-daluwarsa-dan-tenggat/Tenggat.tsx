import { useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import { Note, Warn, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { todayIso } from '@/lib/ledger'
import { locale, useLang, useT } from '@/lib/i18n'
import { holidayName } from '@/tools/kalender/holidays'
import { toIcs } from '@/tools/kalender/events'
import { GROUPS, LIMITS_NEW, LIMITS_OLD, RULES, daysBetween, deadline, limitEnd, type Group } from './tenggat'

// Legal deadlines: pick the kind of case and the date the count starts from
// (judgment pronounced or served), and every deadline of that procedure is
// listed with its legal basis and the days left; working-day deadlines skip
// weekends and national holidays. A second tab gives the limitation period for
// prosecution under the new and the old criminal code. Deadlines can be saved
// to a calendar as an .ics file.

export default function Tenggat() {
  const t = useT()
  const en = useLang() === 'en'
  const [tab, setTab] = useState<'upaya' | 'daluwarsa'>('upaya')
  const [group, setGroup] = useState<Group>('pidana')
  const [start, setStart] = useState(todayIso())
  const [cuti, setCuti] = useState(false)
  const [shift, setShift] = useState(false)
  const [act, setAct] = useState(todayIso())
  const [code, setCode] = useState<'new' | 'old'>('new')
  const [child, setChild] = useState(false)
  const today = todayIso()
  const L = (p: [string, string]) => (en ? p[1] : p[0])
  const long = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const left = (iso: string) => {
    const n = daysBetween(today, iso)
    return n < 0 ? t(`lewat ${-n} hari`, `${-n} days ago`) : n === 0 ? t('hari ini', 'today') : t(`${n} hari lagi`, `${n} days left`)
  }

  const rows = RULES.filter((r) => r.group === group).map((r) => ({ r, d: start ? deadline(start, r.days, !!r.work, { cuti, shift }) : null }))
  const unknown = rows.some((x) => x.d && !x.d.holidaysKnown)
  const ics = () =>
    downloadBlob(
      new Blob([toIcs(rows.filter((x) => x.d).map((x) => ({ id: `${x.r.id}-${x.d!.date}`, date: x.d!.date, time: '', title: `${t('Batas', 'Deadline')}: ${L(x.r.name)}`, note: `${x.r.days} ${x.r.work ? t('hari kerja', 'working days') : t('hari', 'days')} ${t('sejak', 'from')} ${long(start)}. ${x.r.basis}`, yearly: false })))], { type: 'text/calendar' }),
      `tenggat-${group}-${start}.ics`,
    )

  const limits = code === 'new' ? LIMITS_NEW : LIMITS_OLD

  return (
    <div className="space-y-5">
      <Segmented label={t('Hitung', 'Calculate')} value={tab} onChange={setTab} options={[{ value: 'upaya', label: t('Tenggat upaya hukum', 'Court deadlines') }, { value: 'daluwarsa', label: t('Daluwarsa penuntutan', 'Limitation period') }]} />

      {tab === 'upaya' ? (
        <>
          <Segmented label={t('Jenis perkara', 'Case type')} value={group} onChange={setGroup} options={GROUPS.map((g) => ({ value: g.id, label: L(g.name) }))} />
          <label className="block max-w-xs space-y-1 text-xs font-medium text-muted-foreground">
            {t('Tanggal mulai hitung (putusan / pemberitahuan / permohonan)', 'Start date (judgment / service / request)')}
            <input type="date" className={inputCls} value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={shift} onChange={(e) => setShift(e.target.checked)} />{t('Geser ke hari kerja bila hari terakhir libur', 'Move a last day on a holiday to the next working day')}</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={cuti} onChange={(e) => setCuti(e.target.checked)} />{t('Cuti bersama dihitung libur', 'Count joint leave as days off')}</label>
          </div>
          {start && (
            <ul className="divide-y rounded-xl border">
              {rows.map(({ r, d }) => (
                <li key={r.id} className="space-y-0.5 p-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-medium">{L(r.name)}</p>
                    <p className="text-sm tabular-nums"><b>{long(d!.date)}</b> <span className={daysBetween(today, d!.date) < 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'}>· {left(d!.date)}</span></p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {r.days} {r.work ? t('hari kerja', 'working days') : t('hari', 'days')} {t('sejak', 'from')} {L(r.from)} · {r.basis}
                  </p>
                  {d!.offOn && (
                    <p className="text-xs text-amber-700 dark:text-amber-400">
                      {d!.shifted
                        ? t(`Hari terakhir jatuh pada ${d!.offOn === 'weekend' ? 'akhir pekan' : holidayName(d!.offOn, false)}, digeser ke hari kerja berikutnya.`, `The last day falls on ${d!.offOn === 'weekend' ? 'a weekend' : holidayName(d!.offOn, true)}; moved to the next working day.`)
                        : t(`Hari terakhir jatuh pada ${d!.offOn === 'weekend' ? 'akhir pekan' : holidayName(d!.offOn, false)}: ajukan sebelumnya.`, `The last day falls on ${d!.offOn === 'weekend' ? 'a weekend' : holidayName(d!.offOn, true)}: file earlier.`)}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          {unknown && <Warn>{t('Data libur nasional untuk tahun ini belum ada, jadi hari kerja hanya melewati Sabtu–Minggu.', 'There is no public holiday data for this year yet, so working days only skip weekends.')}</Warn>}
          <button type="button" disabled={!start} onClick={ics} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><CalendarPlus className="size-4" />{t('Simpan ke kalender (.ics)', 'Save to calendar (.ics)')}</button>
          <Note>{t('Hari pertama tidak dihitung: tenggat 14 hari sejak 1 Maret berakhir 15 Maret. Perlakuan hari libur bisa berbeda di tiap kepaniteraan, jadi ajukan lebih awal dan pastikan ke pengadilan. Ini alat bantu hitung, bukan nasihat hukum.', 'The start day is not counted: 14 days from 1 March ends on 15 March. Registries may treat holidays differently, so file early and check with the court. A counting aid, not legal advice.')}</Note>
        </>
      ) : (
        <>
          <Segmented label={t('Aturan', 'Code')} value={code} onChange={setCode} options={[{ value: 'new', label: t('KUHP baru (UU 1/2023)', 'New code (UU 1/2023)') }, { value: 'old', label: t('KUHP lama (Pasal 78)', 'Old code (art. 78)') }]} />
          <label className="block max-w-xs space-y-1 text-xs font-medium text-muted-foreground">
            {t('Tanggal tindak pidana dilakukan', 'Date of the offence')}
            <input type="date" className={inputCls} value={act} onChange={(e) => setAct(e.target.value)} />
          </label>
          {code === 'new' && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={child} onChange={(e) => setChild(e.target.checked)} />{t('Pelaku anak (daluwarsa sepertiga)', 'Committed by a child (one third)')}</label>}
          {act && (
            <ul className="divide-y rounded-xl border">
              {limits.map((l) => {
                const end = limitEnd(act, l.years, code === 'new' && child)
                return (
                  <li key={l.id} className="flex flex-wrap items-baseline justify-between gap-2 p-3">
                    <div>
                      <p className="text-sm">{L(l.name)}</p>
                      <p className="text-xs text-muted-foreground">{code === 'new' && child ? t(`${l.years} tahun ÷ 3`, `${l.years} years ÷ 3`) : t(`${l.years} tahun`, `${l.years} years`)}</p>
                    </div>
                    <p className="text-sm tabular-nums"><b>{long(end)}</b> <span className="text-muted-foreground">· {left(end)}</span></p>
                  </li>
                )
              })}
            </ul>
          )}
          <Note>{code === 'new'
            ? t('Pasal 136 UU 1/2023, berlaku sejak 2 Januari 2026; dihitung mulai hari sesudah perbuatan dilakukan (Pasal 137). Daluwarsa bisa tertunda atau terhenti, misalnya oleh tindakan penuntutan, dan ada tindak pidana yang tidak mengenal daluwarsa. Cek juga perubahan undang-undangnya.', 'Art. 136 of UU 1/2023, in force since 2 January 2026; counted from the day after the act (art. 137). The period can be suspended or interrupted, e.g. by prosecution steps, and some offences never lapse. Check later amendments too.')
            : t('Pasal 78 KUHP lama, untuk perbuatan sebelum 2 Januari 2026 (bila aturan baru lebih menguntungkan, yang baru dapat berlaku). Pelaku di bawah 18 tahun: sepertiga lebih ringan (Pasal 78 ayat (2)).', 'Art. 78 of the old code, for acts before 2 January 2026 (the new code may apply where it is more favourable). Offenders under 18: reduced by a third (art. 78(2)).')}</Note>
        </>
      )}
    </div>
  )
}
