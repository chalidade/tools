import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { Field, Note, Stat, Stats, Warn, fmt, inputCls, num } from '@/components/tool/Form'
import { tr, useT } from '@/lib/i18n'
import { mean, needed, parseScores, weighted, type Part } from './grades'

const KEY = 'nilai-rapor:v1'

interface PartForm {
  name: string
  weight: string
  scores: string
}

interface Saved {
  parts: PartForm[]
  kkm: string
  subjects: { name: string; scores: string[] }[]
}

// Built when first loaded (not at module load), so the starting names follow the language.
const defaults = (): Saved => ({
  parts: [
    { name: tr('Tugas/harian', 'Daily/assignments'), weight: '40', scores: '' },
    { name: tr('UTS', 'Mid-term'), weight: '30', scores: '' },
    { name: tr('UAS', 'Final exam'), weight: '30', scores: '' },
  ],
  kkm: '75',
  subjects: (tr('Pendidikan Agama|PPKn|Bahasa Indonesia|Matematika|Bahasa Inggris', 'Religion|Civics|Indonesian|Mathematics|English').split('|')).map((name) => ({ name, scores: Array(6).fill('') })),
})

function load(): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null
    if (v && Array.isArray(v.parts) && Array.isArray(v.subjects)) return v
  } catch {
    // ignore
  }
  return defaults()
}

export default function NilaiRapor() {
  const t = useT()
  const [tab, setTab] = useState<'mapel' | 'rapor'>('mapel')
  const [data, setData] = useState<Saved>(load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
    } catch {
      // storage blocked
    }
  }, [data])

  return (
    <div className="space-y-6">
      <Segmented
        label={t('Hitung', 'Calculate')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'mapel', label: t('Nilai satu mapel', 'One subject') },
          { value: 'rapor', label: t('Rata-rata rapor (SNBP)', 'Report average (SNBP)') },
        ]}
      />
      {tab === 'mapel' ? <Subject data={data} setData={setData} /> : <Report data={data} setData={setData} />}
      <p className="text-xs text-muted-foreground">{t('Nilai tersimpan di perangkat ini saja.', 'Scores are kept on this device only.')}</p>
    </div>
  )
}

function Subject({ data, setData }: { data: Saved; setData: (d: Saved) => void }) {
  const t = useT()
  const parts: Part[] = data.parts.map((p) => ({ name: p.name, weight: num(p.weight), scores: parseScores(p.scores) }))
  const avg = weighted(parts)
  const kkm = num(data.kkm)
  const lastIndex = parts.length - 1
  const need = kkm > 0 ? needed(parts, lastIndex, kkm) : null
  const totalW = parts.reduce((s, p) => s + p.weight, 0)
  const setPart = (i: number, patch: Partial<PartForm>) => setData({ ...data, parts: data.parts.map((p, j) => (j === i ? { ...p, ...patch } : p)) })

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        {data.parts.map((p, i) => (
          <div key={i} className="grid grid-cols-[1fr_5rem_2fr_auto] items-end gap-2">
            <Field label={t('Komponen', 'Part')} value={p.name} onChange={(v) => setPart(i, { name: v })} numeric={false} />
            <Field label={t('Bobot %', 'Weight %')} value={p.weight} onChange={(v) => setPart(i, { weight: v })} />
            <Field label={t('Nilai (pisahkan spasi)', 'Scores (space-separated)')} value={p.scores} onChange={(v) => setPart(i, { scores: v })} placeholder="80 75 90" />
            <button type="button" aria-label={t('Hapus', 'Remove')} onClick={() => setData({ ...data, parts: data.parts.filter((_, j) => j !== i) })} className="mb-1 rounded-md p-2 text-muted-foreground hover:bg-muted">
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
        <button type="button" onClick={() => setData({ ...data, parts: [...data.parts, { name: '', weight: '', scores: '' }] })} className="inline-flex items-center gap-1 text-sm text-primary">
          <Plus className="size-4" /> {t('Tambah komponen', 'Add part')}
        </button>
      </div>
      {totalW > 0 && Math.abs(totalW - 100) > 0.01 && <p className="text-xs text-muted-foreground">{t(`Total bobot ${fmt(totalW)}%; dihitung sebanding.`, `Weights add up to ${fmt(totalW)}%; scaled proportionally.`)}</p>}
      <Field label={t('Target / KKM', 'Target / pass mark')} value={data.kkm} onChange={(v) => setData({ ...data, kkm: v })} className="max-w-40" />

      <Stats cols={2}>
        <Stat label={t('Nilai akhir sekarang', 'Current final score')} value={avg === null ? '—' : fmt(avg, 2)} tone={avg !== null && kkm > 0 ? (avg >= kkm ? 'good' : 'bad') : undefined} sub={parts[lastIndex]?.scores.length ? undefined : t(`belum termasuk ${parts[lastIndex]?.name || 'komponen terakhir'}`, `without ${parts[lastIndex]?.name || 'the last part'} yet`)} />
        <Stat
          label={t(`${parts[lastIndex]?.name || 'Ujian akhir'} minimal agar mencapai ${fmt(kkm)}`, `${parts[lastIndex]?.name || 'Final exam'} needed for ${fmt(kkm)}`)}
          value={need === null ? '—' : need <= 0 ? t('Sudah aman', 'Already there') : fmt(Math.ceil(need * 10) / 10, 1)}
          tone={need !== null && need > 100 ? 'bad' : undefined}
        />
      </Stats>
      {need !== null && need > 100 && <Warn>{t('Nilai yang dibutuhkan lebih dari 100. Tanyakan ke guru soal remedial atau tugas tambahan.', 'The score needed is over 100. Ask the teacher about a retake or extra work.')}</Warn>}
    </div>
  )
}

function Report({ data, setData }: { data: Saved; setData: (d: Saved) => void }) {
  const t = useT()
  const [semesters, setSemesters] = useState(5)
  const subs = data.subjects
  const val = (s: string) => {
    const n = num(s)
    return s.trim() && n >= 0 ? n : NaN
  }
  const perSem = Array.from({ length: semesters }, (_, i) => mean(subs.map((s) => val(s.scores[i] ?? '')).filter(Number.isFinite)))
  const perSub = subs.map((s) => mean(s.scores.slice(0, semesters).map(val).filter(Number.isFinite)))
  const all = mean(subs.flatMap((s) => s.scores.slice(0, semesters).map(val)).filter(Number.isFinite))
  const setScore = (r: number, c: number, v: string) =>
    setData({ ...data, subjects: subs.map((s, i) => (i === r ? { ...s, scores: s.scores.map((x, j) => (j === c ? v : x)) } : s)) })

  return (
    <div className="space-y-4">
      <Segmented
        label={t('Semester dihitung', 'Semesters counted')}
        value={semesters}
        onChange={setSemesters}
        options={[
          { value: 5, label: t('1–5 (SNBP)', '1–5 (SNBP)') },
          { value: 6, label: '1–6' },
        ]}
      />
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[36rem] text-sm tabular-nums">
          <thead className="bg-muted text-xs text-muted-foreground">
            <tr>
              <th className="px-2 py-2 text-left font-medium">{t('Mata pelajaran', 'Subject')}</th>
              {Array.from({ length: semesters }, (_, i) => (
                <th key={i} className="px-1 py-2 font-medium">
                  S{i + 1}
                </th>
              ))}
              <th className="px-2 py-2 text-right font-medium">{t('Rata-rata', 'Average')}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {subs.map((s, r) => (
              <tr key={r} className="border-t">
                <td className="px-2 py-1">
                  <input value={s.name} onChange={(e) => setData({ ...data, subjects: subs.map((x, i) => (i === r ? { ...x, name: e.target.value } : x)) })} className={`${inputCls} py-1 text-sm`} aria-label={t('Mata pelajaran', 'Subject')} />
                </td>
                {Array.from({ length: semesters }, (_, c) => (
                  <td key={c} className="px-1 py-1">
                    <input inputMode="decimal" value={s.scores[c] ?? ''} onChange={(e) => setScore(r, c, e.target.value)} className={`${inputCls} w-16 px-2 py-1 text-center text-sm`} aria-label={`${s.name} S${c + 1}`} />
                  </td>
                ))}
                <td className="px-2 py-1 text-right font-medium">{Number.isFinite(perSub[r]) ? fmt(perSub[r]) : '—'}</td>
                <td>
                  <button type="button" aria-label={t('Hapus', 'Remove')} onClick={() => setData({ ...data, subjects: subs.filter((_, i) => i !== r) })} className="rounded p-1 text-muted-foreground hover:bg-muted">
                    <Trash2 className="size-4" />
                  </button>
                </td>
              </tr>
            ))}
            <tr className="border-t bg-muted/40 font-medium">
              <td className="px-2 py-2">{t('Rata-rata semester', 'Semester average')}</td>
              {perSem.map((v, i) => (
                <td key={i} className="px-1 py-2 text-center">
                  {Number.isFinite(v) ? fmt(v) : '—'}
                </td>
              ))}
              <td className="px-2 py-2 text-right">{Number.isFinite(all) ? fmt(all) : '—'}</td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>
      <button type="button" onClick={() => setData({ ...data, subjects: [...subs, { name: '', scores: Array(6).fill('') }] })} className="inline-flex items-center gap-1 text-sm text-primary">
        <Plus className="size-4" /> {t('Tambah mapel', 'Add subject')}
      </button>
      <Stats cols={2}>
        <Stat label={t(`Rata-rata rapor semester 1–${semesters}`, `Report average, semesters 1–${semesters}`)} value={Number.isFinite(all) ? fmt(all) : '—'} />
        <Stat label={t('Tren', 'Trend')} value={trend(perSem, t)} />
      </Stats>
      <Note>
        {t(
          'SNBP memakai nilai rapor semester 1–5 (SMA/MA) atau 1–5 dari 6 semester (SMK), dengan pemeringkatan oleh sekolah. Bobot tiap kampus dan prodi berbeda, jadi rata-rata ini untuk gambaran saja. Pelengkap Hitung IPK.',
          'SNBP (Indonesia’s report-card university admission) uses semesters 1–5, ranked by the school. Each campus and programme weighs things differently, so treat this average as a guide. Pairs with the GPA calculator.',
        )}
      </Note>
    </div>
  )
}

function trend(xs: number[], t: (a: string, b: string) => string) {
  const v = xs.filter(Number.isFinite)
  if (v.length < 2) return '—'
  const d = v[v.length - 1] - v[0]
  return d > 0.5 ? t('Naik ↑', 'Rising ↑') : d < -0.5 ? t('Turun ↓', 'Falling ↓') : t('Stabil', 'Steady')
}
