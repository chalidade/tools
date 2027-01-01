import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, Warn, dec, fmt } from '@/components/tool/Form'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { Segmented } from '@/components/tool/Segmented'
import { todayIso } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'
import { FULL_TERM_DAYS, parseDay } from '@/tools/hpl/hpl'
import { HADLOCK, RANGE, composite, crlDays, redateThreshold } from './fetal'

// Gestational age from an ultrasound: CRL in the first trimester
// (Robinson), or BPD/HC/AC/FL (Hadlock, each and combined) later → GA on
// the scan day, due date, GA today, and whether the LMP date should be
// replaced by the scan date under ACOG's thresholds.

const DAY = 86_400_000
type K = 'bpd' | 'hc' | 'ac' | 'fl'

export default function UsiaUsg() {
  const t = useT()
  const [mode, setMode] = useState<'crl' | 'bio'>('crl')
  const [scan, setScan] = useState(todayIso())
  const [lmp, setLmp] = useState('')
  const [crl, setCrl] = useState('45')
  const [bio, setBio] = useState<Record<K, string>>({ bpd: '50', hc: '180', ac: '150', fl: '33' })
  const scanMs = parseDay(scan), lmpMs = parseDay(lmp), todayMs = parseDay(todayIso())
  const per = (Object.keys(HADLOCK) as K[]).map((k) => { const mm = dec(bio[k]); return { k, mm, w: mm > 0 ? HADLOCK[k](mm / 10) : NaN } })
  const allFour = per.every((p) => p.mm > 0)
  const gaDays = mode === 'crl' ? crlDays(dec(crl)) : allFour ? composite(per[0].mm / 10, per[1].mm / 10, per[2].mm / 10, per[3].mm / 10) * 7 : (() => { const v = per.filter((p) => p.mm > 0); return v.length ? (v.reduce((a, p) => a + p.w, 0) / v.length) * 7 : NaN })()
  const ga = Math.round(gaDays)
  const wd = (d: number) => (Number.isFinite(d) ? `${Math.floor(d / 7)}${t('mg', 'w')} ${Math.round(d % 7)}${t('h', 'd')}` : '–')
  const date = (ms: number) => (Number.isFinite(ms) ? new Date(ms).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '–')
  const eddUsg = scanMs + (FULL_TERM_DAYS - ga) * DAY
  const gaNow = Number.isFinite(eddUsg) ? Math.round((todayMs - (eddUsg - FULL_TERM_DAYS * DAY)) / DAY) : NaN
  const lmpGa = Number.isFinite(lmpMs) ? Math.round((scanMs - lmpMs) / DAY) : NaN
  const diff = Number.isFinite(lmpGa) ? ga - lmpGa : NaN
  const thr = redateThreshold(ga)
  const redate = Number.isFinite(diff) && Math.abs(diff) > thr
  const range = mode === 'crl' ? [{ k: 'crl' as const, mm: dec(crl) }] : per.filter((p) => p.mm > 0)
  const outOfRange = range.filter((p) => p.mm < RANGE[p.k][0] || p.mm > RANGE[p.k][1])
  const text = t(
    `USG ${date(scanMs)}: ${mode === 'crl' ? `CRL ${fmt(dec(crl), 1)} mm` : per.filter((p) => p.mm > 0).map((p) => `${p.k.toUpperCase()} ${fmt(p.mm, 1)} mm`).join(', ')} → UK ${wd(ga)}, HPL USG ${date(eddUsg)}${Number.isFinite(lmpGa) ? `; UK HPHT ${wd(lmpGa)}, selisih ${fmt(diff, 0)} hari (${redate ? 'pakai tanggal USG' : 'tetap pakai HPHT'})` : ''}.`,
    `Scan ${date(scanMs)}: ${mode === 'crl' ? `CRL ${fmt(dec(crl), 1)} mm` : per.filter((p) => p.mm > 0).map((p) => `${p.k.toUpperCase()} ${fmt(p.mm, 1)} mm`).join(', ')} → GA ${wd(ga)}, EDD by scan ${date(eddUsg)}${Number.isFinite(lmpGa) ? `; GA by LMP ${wd(lmpGa)}, difference ${fmt(diff, 0)} days (${redate ? 'redate by scan' : 'keep LMP dating'})` : ''}.`,
  )

  return (
    <div className="space-y-5">
      <Segmented label={t('Pengukuran', 'Measurement')} value={mode} options={[{ value: 'crl', label: t('CRL (trimester 1)', 'CRL (1st trimester)') }, { value: 'bio', label: t('BPD / HC / AC / FL', 'BPD / HC / AC / FL') }]} onChange={(v) => setMode(v as 'crl' | 'bio')} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Tanggal USG', 'Scan date')} numeric={false} type="date" value={scan} onChange={setScan} />
        <Field label={t('HPHT (opsional)', 'LMP (optional)')} numeric={false} type="date" value={lmp} onChange={setLmp} />
        {mode === 'crl' ? <Field label="CRL (mm)" value={crl} onChange={setCrl} hint={Number.isFinite(crlDays(dec(crl))) ? wd(crlDays(dec(crl))) : ''} />
          : per.map((p) => <Field key={p.k} label={`${p.k.toUpperCase()} (mm)`} value={bio[p.k]} onChange={(v) => setBio({ ...bio, [p.k]: v })} hint={Number.isFinite(p.w) ? wd(p.w * 7) : ''} />)}
      </div>
      {outOfRange.length > 0 && <Warn>{t(`Di luar rentang rumus: ${outOfRange.map((p) => `${p.k.toUpperCase()} ${RANGE[p.k][0]}–${RANGE[p.k][1]} mm`).join(', ')}.`, `Outside the equation's range: ${outOfRange.map((p) => `${p.k.toUpperCase()} ${RANGE[p.k][0]}–${RANGE[p.k][1]} mm`).join(', ')}.`)}</Warn>}
      <Stats cols={3}>
        <Stat label={t('Usia kehamilan saat USG', 'GA at scan')} value={wd(ga)} sub={mode === 'bio' ? (allFour ? t('gabungan Hadlock 4 parameter', 'Hadlock 4-parameter composite') : t('rata-rata parameter yang diisi', 'mean of the parameters given')) : 'Robinson'} />
        <Stat label={t('HPL menurut USG', 'Due date by scan')} value={date(eddUsg)} />
        <Stat label={t('Usia kehamilan hari ini', 'GA today')} value={wd(gaNow)} />
      </Stats>
      {Number.isFinite(lmpGa) && <div className={`rounded-xl border p-3 text-sm ${redate ? 'border-amber-500' : ''}`}>
        <p>{t(`Menurut HPHT: ${wd(lmpGa)} saat USG, HPL ${date(lmpMs + FULL_TERM_DAYS * DAY)}. Selisih USG − HPHT ${fmt(diff, 0)} hari; batas pada usia ini ${thr} hari.`, `By LMP: ${wd(lmpGa)} at the scan, EDD ${date(lmpMs + FULL_TERM_DAYS * DAY)}. Scan − LMP difference ${fmt(diff, 0)} days; the limit at this GA is ${thr} days.`)}</p>
        <p className="mt-1 font-semibold">{redate ? t('Selisih melebihi batas: tanggal taksiran sebaiknya mengikuti USG.', 'Difference exceeds the limit: date the pregnancy by the scan.') : t('Selisih dalam batas: tetap pakai HPHT.', 'Within the limit: keep the LMP dating.')}</p>
      </div>}
      <div className="flex items-start gap-2 rounded-xl border p-3 text-sm"><p className="flex-1">{text}</p><CopyButton text={text} /></div>
      <Note>{t('CRL paling akurat sampai 13 minggu 6 hari (CRL ≤ 84 mm); setelah itu pakai biometri. Batas redating ACOG: < 9 mg 5 hari, 9–13⁶ mg 7 hari, 14–15⁶ mg 7 hari, 16–21⁶ mg 10 hari, 22–27⁶ mg 14 hari, ≥ 28 mg 21 hari. Penanggalan dari USG trimester 3 kurang akurat dan tidak dipakai untuk mengubah HPL dari USG yang lebih awal.', 'CRL is most accurate up to 13w6d (CRL ≤ 84 mm); use biometry after that. ACOG redating limits: < 9w 5 days, 9–13⁶w 7, 14–15⁶w 7, 16–21⁶w 10, 22–27⁶w 14, ≥ 28w 21. Third-trimester dating is less accurate and should not replace an earlier scan\'s EDD.')}</Note>
      <MedDisclaimer source="Robinson HP, Fleming JE. Br J Obstet Gynaecol 1975;82:702–10; Hadlock FP et al. Radiology 1984;152:497–501; ACOG Committee Opinion No. 700, Methods for Estimating the Due Date (2017)." />
    </div>
  )
}
