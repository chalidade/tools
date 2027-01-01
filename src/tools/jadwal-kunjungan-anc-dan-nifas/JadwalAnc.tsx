import { useState } from 'react'
import { CalendarPlus, Printer } from 'lucide-react'
import { CopyButton } from '@/components/tool/CopyButton'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'
import { FULL_TERM_DAYS, fmtDay, parseDay } from '@/tools/hpl/hpl'

// Visit schedule under Permenkes 21/2021: six antenatal visits (K1 in the
// first trimester, K2–K3 in the second, K4–K6 in the third; a doctor at K1
// and K5), four postnatal visits for the mother (KF1–KF4) and three for the
// newborn (KN1–KN3), as date windows from the LMP/due date and birth date.

type P = [string, string]
const DAY = 86_400_000
interface Visit { code: string; what: P; from: number; to: number; doc?: boolean }
const ANC: { code: string; w: [number, number]; what: P; doc?: boolean }[] = [
  { code: 'K1', w: [0, 12], what: ['Trimester 1 · skrining kesehatan, lab (Hb, golongan darah, HIV, sifilis, hepatitis B), USG', 'Trimester 1 · health screening, labs (Hb, blood group, HIV, syphilis, hepatitis B), ultrasound'], doc: true },
  { code: 'K2', w: [13, 18], what: ['Trimester 2 · timbang, TD, TFU, DJJ, tablet tambah darah', 'Trimester 2 · weight, BP, fundal height, FHR, iron tablets'] },
  { code: 'K3', w: [19, 24], what: ['Trimester 2 · pemantauan, kelas ibu hamil', 'Trimester 2 · check-up, antenatal class'] },
  { code: 'K4', w: [25, 30], what: ['Trimester 3 · pemantauan, tanda bahaya, gerak janin', 'Trimester 3 · check-up, danger signs, fetal movements'] },
  { code: 'K5', w: [31, 35], what: ['Trimester 3 · skrining faktor risiko persalinan, USG, lab ulang', 'Trimester 3 · birth-risk screening, ultrasound, repeat labs'], doc: true },
  { code: 'K6', w: [36, 40], what: ['Trimester 3 · persiapan persalinan (P4K), letak janin', 'Trimester 3 · birth preparedness plan, fetal position'] },
]
const KF: { code: string; d: [number, number]; what: P }[] = [
  { code: 'KF1', d: [0, 2], what: ['6 jam – 2 hari setelah lahir · perdarahan, tanda vital, menyusui', '6 h – 2 days after birth · bleeding, vital signs, breastfeeding'] },
  { code: 'KF2', d: [3, 7], what: ['Hari ke-3–7 · involusi, lokia, tanda infeksi, ASI', 'Day 3–7 · involution, lochia, infection signs, breastfeeding'] },
  { code: 'KF3', d: [8, 28], what: ['Hari ke-8–28 · pemulihan, gizi, kesehatan jiwa', 'Day 8–28 · recovery, nutrition, mental health'] },
  { code: 'KF4', d: [29, 42], what: ['Hari ke-29–42 · konseling KB, penyulit', 'Day 29–42 · contraception counselling, complications'] },
]
const KN: { code: string; d: [number, number]; what: P }[] = [
  { code: 'KN1', d: [0, 2], what: ['6–48 jam · vitamin K, salep mata, HB0, pemeriksaan bayi', '6–48 h · vitamin K, eye ointment, HB0, newborn exam'] },
  { code: 'KN2', d: [3, 7], what: ['Hari ke-3–7 · tali pusat, kuning, menyusu, SHK', 'Day 3–7 · cord, jaundice, feeding, newborn screening'] },
  { code: 'KN3', d: [8, 28], what: ['Hari ke-8–28 · berat badan, imunisasi BCG/polio', 'Day 8–28 · weight, BCG/polio immunisation'] },
]

export default function JadwalAnc() {
  const t = useT()
  const [mode, setMode] = useState<'hpht' | 'hpl'>('hpht')
  const [d, setD] = useState('')
  const [birth, setBirth] = useState('')
  const [name, setName] = useState('')
  const base = parseDay(d)
  const lmp = Number.isNaN(base) ? NaN : mode === 'hpht' ? base : base - FULL_TERM_DAYS * DAY
  const b = parseDay(birth)
  const today = parseDay(todayIso())
  const anc: Visit[] = Number.isNaN(lmp) ? [] : ANC.map((v) => ({ code: v.code, what: v.what, doc: v.doc, from: lmp + v.w[0] * 7 * DAY, to: lmp + (v.w[1] * 7 + 6) * DAY }))
  const post = (list: typeof KF): Visit[] => (Number.isNaN(b) ? [] : list.map((v) => ({ code: v.code, what: v.what, from: b + v.d[0] * DAY, to: b + v.d[1] * DAY })))
  const kf = post(KF)
  const kn = post(KN)
  const due = Number.isNaN(lmp) ? NaN : lmp + FULL_TERM_DAYS * DAY
  const gaDays = Number.isNaN(lmp) ? NaN : Math.round((today - lmp) / DAY)
  const day = (ms: number, y = false) => new Date(ms).toLocaleDateString(locale(), { day: 'numeric', month: 'short', ...(y ? { year: 'numeric' } : {}), timeZone: 'UTC' })
  const range = (v: Visit) => (v.from === v.to ? day(v.from, true) : `${day(v.from)} – ${day(v.to, true)}`)
  const state = (v: Visit) => (today > v.to ? 'past' : today >= v.from ? 'now' : 'next')
  const all = [...anc, ...kf, ...kn]
  const text = [`${t('Jadwal kunjungan', 'Visit schedule')} ${name}`.trim(), !Number.isNaN(due) ? `HPL: ${day(due, true)}` : '', ...all.map((v) => `${v.code}${v.doc ? ` (${t('dokter', 'doctor')})` : ''}: ${range(v)}`)].filter(Boolean).join('\n')
  const ics = () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
    const ev = all.map((v) => `BEGIN:VEVENT\r\nUID:anc-${v.code}-${fmtDay(v.from)}@lab.covatom.com\r\nDTSTAMP:${stamp}\r\nDTSTART;VALUE=DATE:${fmtDay(v.from).replace(/-/g, '')}\r\nSUMMARY:${v.code}${name ? ` ${name}` : ''}${v.doc ? ` (${t('dokter', 'doctor')})` : ''}\r\nDESCRIPTION:${t(...v.what).replace(/[,;]/g, (c) => `\\${c}`)} · ${t('sampai', 'until')} ${fmtDay(v.to)}\r\nEND:VEVENT`).join('\r\n')
    downloadBlob(new Blob([`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//toowl//anc//ID\r\n${ev}\r\nEND:VCALENDAR\r\n`], { type: 'text/calendar' }), 'jadwal-anc-nifas.ics')
  }
  const table = (title: string, list: Visit[]) => (list.length ? `<h2>${escapeHtml(title)}</h2><table><thead><tr><th>${escapeHtml(t('Kunjungan', 'Visit'))}</th><th>${escapeHtml(t('Tanggal', 'Dates'))}</th><th>${escapeHtml(t('Isi', 'Content'))}</th><th>${escapeHtml(t('Tanggal datang', 'Attended'))}</th></tr></thead><tbody>${list.map((v) => `<tr><td><b>${v.code}</b>${v.doc ? ` (${escapeHtml(t('dokter', 'doctor'))})` : ''}</td><td>${escapeHtml(range(v))}</td><td>${escapeHtml(t(...v.what))}</td><td></td></tr>`).join('')}</tbody></table>` : '')
  const print = () => printHtml(t('Jadwal ANC & nifas', 'ANC & postnatal schedule'), `<h1>${escapeHtml(t('Jadwal Kunjungan Kehamilan & Nifas', 'Pregnancy & Postnatal Visit Schedule'))}</h1><p>${escapeHtml([name, Number.isNaN(due) ? '' : `HPL ${day(due, true)}`, Number.isNaN(b) ? '' : `${t('Lahir', 'Born')} ${day(b, true)}`].filter(Boolean).join(' · '))}</p>${table(t('Pemeriksaan kehamilan (ANC)', 'Antenatal care'), anc)}${table(t('Kunjungan nifas (ibu)', 'Postnatal visits (mother)'), kf)}${table(t('Kunjungan neonatal (bayi)', 'Newborn visits'), kn)}`)
  const list = (title: string, vs: Visit[]) => vs.length > 0 && (
    <section className="space-y-1.5">
      <p className="text-sm font-medium">{title}</p>
      {vs.map((v) => { const s = state(v); return (
        <div key={v.code} className={`flex items-start gap-3 rounded-lg border px-3 py-2 text-sm ${s === 'now' ? 'border-brand-2 bg-muted' : s === 'past' ? 'opacity-60' : ''}`}>
          <b className="w-12 shrink-0 font-mono">{v.code}</b>
          <div className="flex-1"><p className="font-medium">{range(v)}{v.doc && <span className="ml-2 rounded bg-brand-fill px-1.5 text-[11px] text-brand-ink">{t('dokter', 'doctor')}</span>}</p><p className="text-xs text-muted-foreground">{t(...v.what)}</p></div>
          <span className="text-xs">{s === 'now' ? t('Sekarang', 'Now') : s === 'past' ? t('Lewat', 'Past') : t(`${Math.round((v.from - today) / DAY)} hari lagi`, `in ${Math.round((v.from - today) / DAY)} days`)}</span>
        </div>) })}
    </section>
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label={t('Dasar', 'Based on')} value={mode} onChange={setMode} options={[{ value: 'hpht', label: 'HPHT' }, { value: 'hpl', label: 'HPL' }]} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{mode === 'hpht' ? t('Hari pertama haid terakhir', 'First day of last period') : t('Hari perkiraan lahir', 'Due date')}<input type="date" className="block h-10 rounded-lg border bg-background px-3 text-sm text-foreground" value={d} onChange={(e) => setD(e.target.value)} /></label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal persalinan (bila sudah)', 'Birth date (if born)')}<input type="date" className="block h-10 rounded-lg border bg-background px-3 text-sm text-foreground" value={birth} onChange={(e) => setBirth(e.target.value)} /></label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Nama ibu (opsional)', 'Mother’s name (optional)')}<input className="block h-10 w-48 rounded-lg border bg-background px-3 text-sm text-foreground" value={name} onChange={(e) => setName(e.target.value)} /></label>
      </div>
      {!Number.isNaN(lmp) && <div className="rounded-xl border p-3 text-sm">HPL <b>{day(due, true)}</b>{gaDays >= 0 && gaDays <= 300 && <> · {t('Usia kehamilan hari ini', 'Gestational age today')} <b>{Math.floor(gaDays / 7)} {t('minggu', 'weeks')} {gaDays % 7} {t('hari', 'days')}</b></>}</div>}
      {!all.length && <p className="text-sm text-muted-foreground">{t('Isi HPHT/HPL untuk jadwal ANC, dan tanggal persalinan untuk jadwal nifas dan neonatal.', 'Enter the LMP or due date for the antenatal schedule, and the birth date for postnatal and newborn visits.')}</p>}
      {list(t('Pemeriksaan kehamilan (minimal 6 kali)', 'Antenatal care (at least 6 visits)'), anc)}
      {list(t('Kunjungan nifas ibu (KF, 4 kali)', 'Postnatal visits for the mother (4)'), kf)}
      {list(t('Kunjungan neonatal (KN, 3 kali)', 'Newborn visits (3)'), kn)}
      {all.length > 0 && <div className="flex flex-wrap gap-2">
        <button type="button" onClick={ics} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><CalendarPlus className="size-4" />{t('Simpan ke kalender (.ics)', 'Add to calendar (.ics)')}</button>
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm"><Printer className="size-4" />{t('Cetak', 'Print')}</button>
        <CopyButton text={text} label={t('Salin untuk WhatsApp', 'Copy for WhatsApp')} variant="outline" />
      </div>}
      <p className="text-xs text-muted-foreground">{t('Rentang minggu tiap kunjungan adalah saran pembagian dalam trimester (TM1 ≤ 12 mgg, TM2 13–24 mgg, TM3 > 24 mgg). Datang lebih cepat bila ada tanda bahaya: perdarahan, sakit kepala hebat, pandangan kabur, bengkak, demam, gerak janin berkurang, ketuban pecah.', 'The week range of each visit is a suggested split within the trimester (T1 ≤ 12 wk, T2 13–24, T3 > 24). Come sooner with danger signs: bleeding, severe headache, blurred vision, swelling, fever, reduced fetal movement, waters breaking.')}</p>
      <MedDisclaimer source="Permenkes RI No. 21 Tahun 2021 tentang Penyelenggaraan Pelayanan Kesehatan Masa Sebelum Hamil, Masa Hamil, Persalinan, dan Masa Sesudah Melahirkan; Buku KIA Kemenkes 2024; WHO ANC recommendations 2016 (minimal 8 kontak)." />
    </div>
  )
}
