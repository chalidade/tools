import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, Warn, fmt, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// A rough SNBP picture for counsellors and students: (1) is the student
// inside the school's eligible quota (by accreditation, more with complete
// e-Rapor), ranked by the average of all subjects in semesters 1–5; and
// (2) how tight each chosen study programme was (applicants per seat).
// Quotas follow the SNBP 2027 announcement and stay editable.

type Akr = 'A' | 'B' | 'C'
interface Prodi { id: string; name: string; seats: string; applicants: string }
interface S { akr: Akr; erapor: boolean; quota: string; students: string; rank: string; prodi: Prodi[] }

const QUOTA: Record<Akr, [number, number]> = { A: [40, 40], B: [30, 35], C: [20, 25] }

export default function Snbp() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-peluang-snbp', () => ({
    akr: 'A', erapor: true, quota: '', students: '320', rank: '96',
    prodi: [
      { id: rowId(), name: 'Pendidikan Matematika – Universitas Negeri A', seats: '40', applicants: '820' },
      { id: rowId(), name: 'Ilmu Komputer – Universitas B', seats: '60', applicants: '2400' },
      { id: rowId(), name: 'Agribisnis – Universitas C', seats: '45', applicants: '310' },
    ],
  }))
  const pct = s.quota.trim() ? Number(s.quota.replace(',', '.')) || 0 : QUOTA[s.akr][s.erapor ? 1 : 0]
  const N = Math.floor(Number(s.students) || 0)
  const R = Math.floor(Number(s.rank) || 0)
  const eligible = Math.floor((N * pct) / 100 + 1e-9)
  const inside = R > 0 && R <= eligible
  const topPct = N ? (R / N) * 100 : NaN
  const setP = (id: string, patch: Partial<Prodi>) => setS({ ...s, prodi: s.prodi.map((p) => (p.id === id ? { ...p, ...patch } : p)) })
  const level = (ratio: number) => (ratio <= 3 ? [t('Longgar', 'Wide open'), 'text-emerald-600 dark:text-emerald-400'] : ratio <= 10 ? [t('Sedang', 'Moderate'), 'text-amber-600 dark:text-amber-400'] : ratio <= 25 ? [t('Ketat', 'Tight'), 'text-orange-600 dark:text-orange-400'] : [t('Sangat ketat', 'Very tight'), 'text-red-600 dark:text-red-400'])

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h3 className="font-semibold">{t('1. Masuk siswa eligible?', '1. Is the student eligible?')}</h3>
        <div className="flex flex-wrap items-end gap-4">
          <Segmented label={t('Akreditasi sekolah', 'School accreditation')} value={s.akr} options={[{ value: 'A', label: 'A' }, { value: 'B', label: 'B' }, { value: 'C', label: t('C / lainnya', 'C / other') }]} onChange={(v) => setS({ ...s, akr: v as Akr })} />
          <label className="flex h-10 items-center gap-2 text-sm"><input type="checkbox" checked={s.erapor} onChange={(e) => setS({ ...s, erapor: e.target.checked })} />{t('Sekolah mengisi e-Rapor lengkap di PDSS', 'School filled in complete e-Rapor in PDSS')}</label>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label={t('Jumlah siswa kelas XII', 'Grade 12 students')} value={s.students} onChange={(v) => setS({ ...s, students: v })} />
          <Field label={t('Peringkat paralel siswa', 'Student’s school-wide rank')} value={s.rank} onChange={(v) => setS({ ...s, rank: v })} hint={t('rata-rata semua mapel semester 1–5', 'mean of all subjects, semesters 1–5')} />
          <Field label={t('Kuota (%) – kosongkan = otomatis', 'Quota (%) – empty = automatic')} value={s.quota} onChange={(v) => setS({ ...s, quota: v })} placeholder={String(QUOTA[s.akr][s.erapor ? 1 : 0])} />
        </div>
        <Stats cols={3}>
          <Stat label={t('Kuota eligible', 'Eligible quota')} value={`${fmt(pct, 0)}%`} sub={t(`${eligible} dari ${N} siswa`, `${eligible} of ${N} students`)} />
          <Stat label={t('Posisi siswa', 'Student position')} value={R ? `#${R}` : '–'} sub={Number.isFinite(topPct) ? t(`${fmt(topPct, 1)}% teratas`, `top ${fmt(topPct, 1)}%`) : ''} />
          <Stat label={t('Status', 'Status')} value={!R || !N ? '–' : inside ? t('Masuk', 'Inside') : t('Di luar kuota', 'Outside')} tone={!R || !N ? undefined : inside ? 'good' : 'bad'} sub={!R || !N ? '' : inside ? t(`aman ${eligible - R} peringkat`, `${eligible - R} places to spare`) : t(`kurang ${R - eligible} peringkat`, `${R - eligible} places short`)} />
        </Stats>
        {inside && eligible - R <= Math.max(2, eligible * 0.05) && <Warn>{t('Posisi dekat batas. Sekolah boleh menambahkan prestasi dalam pemeringkatan, jadi urutan akhir bisa bergeser.', 'Close to the cut-off. Schools may add achievements to the ranking, so the final order can shift.')}</Warn>}
      </section>
      <section className="space-y-3">
        <h3 className="font-semibold">{t('2. Keketatan prodi pilihan', '2. How tight are the chosen programmes')}</h3>
        <p className="text-sm text-muted-foreground">{t('Isi daya tampung dan jumlah peminat SNBP tahun lalu dari laman resmi kampus atau snpmb.id.', 'Enter last year’s SNBP seats and applicants from the university’s page or snpmb.id.')}</p>
        <div className="space-y-2">{s.prodi.map((p) => {
          const seats = Number(p.seats) || 0, ap = Number(p.applicants) || 0
          const ratio = seats ? ap / seats : NaN
          const [lab, cls] = Number.isFinite(ratio) ? level(ratio) : ['–', '']
          return (
            <div key={p.id} className="flex flex-wrap items-center gap-2 rounded-xl border p-2">
              <input className={`${inputCls} min-w-0 flex-1 basis-60`} value={p.name} onChange={(e) => setP(p.id, { name: e.target.value })} aria-label={t('Prodi', 'Programme')} />
              <label className="flex items-center gap-1 text-xs">{t('daya tampung', 'seats')}<input className={`${inputCls} w-20 max-w-20`} inputMode="numeric" value={p.seats} onChange={(e) => setP(p.id, { seats: e.target.value })} /></label>
              <label className="flex items-center gap-1 text-xs">{t('peminat', 'applicants')}<input className={`${inputCls} w-24 max-w-24`} inputMode="numeric" value={p.applicants} onChange={(e) => setP(p.id, { applicants: e.target.value })} /></label>
              <div className="w-44 text-sm"><span className={`font-semibold ${cls}`}>{lab}</span>{Number.isFinite(ratio) && <span className="text-muted-foreground"> · 1 : {fmt(ratio, 1)} ({fmt(100 / ratio, 1)}%)</span>}</div>
              <button type="button" onClick={() => setS({ ...s, prodi: s.prodi.filter((x) => x.id !== p.id) })} aria-label={t('Hapus', 'Delete')} className="p-1 text-red-500"><Trash2 className="size-4" /></button>
            </div>)
        })}
          <button type="button" onClick={() => setS({ ...s, prodi: [...s.prodi, { id: rowId(), name: '', seats: '', applicants: '' }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Prodi', 'Programme')}</button>
        </div>
      </section>
      <Note>{t('Gambaran kasar, bukan prediksi kelulusan. Kuota eligible SNBP 2027: akreditasi A maks. 40%, B maks. 30% (35% bila e-Rapor lengkap), C dan lainnya maks. 20% (25% bila e-Rapor lengkap). Peringkat memakai rata-rata semua mapel semester 1–5 dan sekolah dapat menambahkan prestasi. Kelulusan juga ditentukan nilai mapel pendukung prodi, portofolio dan kebijakan tiap kampus. Cek aturan terbaru di snpmb.id.', 'A rough picture, not an admission forecast. SNBP 2027 eligible quotas: accreditation A up to 40%, B up to 30% (35% with complete e-Rapor), C and others up to 20% (25% with complete e-Rapor). Ranking uses the mean of all subjects in semesters 1–5 and schools may add achievements. Admission also weighs supporting subjects, portfolios and each university’s policy. Check the latest rules at snpmb.id.')}</Note>
    </div>
  )
}
