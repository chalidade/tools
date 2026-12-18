import { useState } from 'react'
import { Printer } from 'lucide-react'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'
import { KEMENKES } from './schedule'

const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + n)
  return d
}

export default function Imunisasi() {
  const t = useT()
  const [s, setS] = useSaved('jadwal-imunisasi-anak', () => ({ name: '', birth: new Date().toISOString().slice(0, 10), done: {} as Record<string, boolean>, girl: true }))
  const [showAll, setShowAll] = useState(false)
  const today = new Date()
  const rows = KEMENKES.filter((d) => s.girl || !d.vaccine.startsWith('HPV')).map((d, i) => ({ ...d, key: `${i}:${d.vaccine}`, date: addDays(s.birth, d.ageDays) }))
  const status = (r: (typeof rows)[number]) => (s.done[r.key] ? 'done' : r.date.getTime() < today.getTime() - 86400000 ? 'late' : r.date.getTime() - today.getTime() < 14 * 86400000 ? 'soon' : 'later')
  const next = rows.find((r) => !s.done[r.key] && status(r) !== 'late')
  const late = rows.filter((r) => status(r) === 'late').length
  const fmtD = (d: Date) => d.toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' })
  const shown = showAll ? rows : rows.filter((r) => r.ageDays <= 2 * 365.25 || status(r) !== 'later' || s.done[r.key])

  const print = () =>
    printHtml(
      t('Jadwal imunisasi', 'Immunisation schedule'),
      `<h1>${t('Jadwal Imunisasi', 'Immunisation Schedule')} ${escapeHtml(s.name)}</h1><p>${t('Lahir', 'Born')}: ${fmtD(new Date(`${s.birth}T12:00:00`))}</p><table><tr><th>${t('Usia', 'Age')}</th><th>${t('Vaksin', 'Vaccine')}</th><th>${t('Tanggal anjuran', 'Due date')}</th><th>${t('Tanggal diberikan', 'Given on')}</th><th>${t('Paraf', 'Initials')}</th></tr>${rows.map((r) => `<tr><td>${escapeHtml(t(...r.age))}</td><td>${escapeHtml(r.vaccine)}</td><td>${fmtD(r.date)}</td><td>${s.done[r.key] ? '✓' : ''}</td><td></td></tr>`).join('')}</table>`,
    )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <input className="w-56 rounded-xl border bg-background px-3 py-2" value={s.name} onChange={(e) => setS({ ...s, name: e.target.value })} placeholder={t('Nama anak', 'Child’s name')} />
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal lahir', 'Date of birth')}<input type="date" className="block rounded-xl border bg-background px-3 py-2 text-base text-foreground" value={s.birth} onChange={(e) => setS({ ...s, birth: e.target.value })} /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.girl} onChange={(e) => setS({ ...s, girl: e.target.checked })} />{t('Anak perempuan (HPV)', 'Girl (HPV)')}</label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border p-4">
          <p className="text-xs text-muted-foreground">{t('Imunisasi berikutnya', 'Next vaccination')}</p>
          {next ? <><p className="text-lg font-semibold">{fmtD(next.date)}</p><p className="text-sm">{rows.filter((r) => !s.done[r.key] && r.ageDays === next.ageDays).map((r) => r.vaccine).join(', ')}</p></> : <p className="text-lg font-semibold">—</p>}
        </div>
        <div className={`rounded-xl border p-4 ${late ? 'border-amber-500/50 bg-amber-500/10' : ''}`}>
          <p className="text-xs text-muted-foreground">{t('Terlewat / belum dicentang', 'Overdue / not ticked')}</p>
          <p className="text-lg font-semibold">{late}</p>
          {late > 0 && <p className="text-xs">{t('Imunisasi kejar masih bisa diberikan; tanyakan ke puskesmas/posyandu.', 'Catch-up doses can still be given; ask the clinic.')}</p>}
        </div>
      </div>
      <table className="w-full text-sm">
        <thead className="text-xs text-muted-foreground"><tr><th className="w-8" /><th className="py-1 text-left font-medium">{t('Usia', 'Age')}</th><th className="text-left font-medium">{t('Vaksin', 'Vaccine')}</th><th className="text-right font-medium">{t('Tanggal', 'Date')}</th></tr></thead>
        <tbody>
          {shown.map((r) => {
            const st = status(r)
            return (
              <tr key={r.key} className={`border-t ${st === 'late' ? 'text-amber-600 dark:text-amber-400' : st === 'soon' ? 'font-medium' : ''} ${st === 'done' ? 'text-muted-foreground line-through' : ''}`}>
                <td><input type="checkbox" checked={!!s.done[r.key]} onChange={(e) => setS({ ...s, done: { ...s.done, [r.key]: e.target.checked } })} aria-label={t('Sudah diberikan', 'Given')} /></td>
                <td className="py-1.5">{t(...r.age)}</td>
                <td>{r.vaccine}{r.note && <span className="block text-xs text-muted-foreground no-underline">{t(...r.note)}</span>}</td>
                <td className="text-right tabular-nums">{fmtD(r.date)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="flex gap-2">
        {!showAll && <button type="button" onClick={() => setShowAll(true)} className="h-10 rounded-lg border px-4 text-sm hover:bg-muted">{t('Tampilkan jadwal usia sekolah', 'Show school-age doses')}</button>}
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" /> {t('Cetak', 'Print')}</button>
      </div>
      <MedDisclaimer source={t('Program imunisasi rutin Kemenkes RI (Permenkes 12/2017 dan penambahan PCV, rotavirus, IPV-2, HPV). IDAI menganjurkan vaksin tambahan (influenza, varisela, hepatitis A, tifoid, dengue). Ikuti jadwal di Buku KIA dan arahan petugas.', 'Indonesia’s routine programme (Permenkes 12/2017 plus PCV, rotavirus, IPV-2, HPV). The paediatric society (IDAI) adds optional vaccines. Follow the MCH handbook and your health worker.')} />
    </div>
  )
}
