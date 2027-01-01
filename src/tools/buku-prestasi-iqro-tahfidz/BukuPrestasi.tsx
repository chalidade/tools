import { useMemo, useState } from 'react'
import { Plus, Printer, Trash2 } from 'lucide-react'
import { Note, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, htmlTable, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { AYAT, SURAH_NAMES, TOTAL_AYAT, memorized } from './quran'

type Kind = 'iqro' | 'ziyadah' | 'murojaah'
type Grade = 'A' | 'B' | 'C'
interface Santri {
  id: string
  name: string
  group: string
}
interface Entry {
  id: string
  santri: string
  date: string
  kind: Kind
  jilid: number
  page: number
  surah: number
  from: number
  to: number
  grade: Grade
  note: string
}
interface Data {
  santri: Santri[]
  entries: Entry[]
}

const GRADES: { v: Grade; label: [string, string] }[] = [
  { v: 'A', label: ['Lancar', 'Fluent'] },
  { v: 'B', label: ['Cukup', 'Fair'] },
  { v: 'C', label: ['Ulang', 'Repeat'] },
]
const KINDS: { v: Kind; label: [string, string] }[] = [
  { v: 'iqro', label: ['Iqro', 'Iqro'] },
  { v: 'ziyadah', label: ['Ziyadah (hafalan baru)', 'New memorization'] },
  { v: 'murojaah', label: ["Muroja'ah", 'Revision'] },
]
const blank = (): Data => ({ santri: [{ id: 'a', name: 'Aisyah', group: 'TPQ A' }, { id: 'b', name: 'Fathan', group: 'Tahfidz' }], entries: [] })

/** Iqro position as one number for charts: jilid + page/32 (≈ pages per jilid). */
const iqroLevel = (e: Entry) => e.jilid + Math.min(e.page, 32) / 32 - 1 / 32

export default function BukuPrestasi() {
  const t = useT()
  const [d, setD] = useSaved<Data>('buku-prestasi-iqro-tahfidz', blank)
  const [sel, setSel] = useState(d.santri[0]?.id ?? '')
  const [form, setForm] = useState<Omit<Entry, 'id' | 'santri'>>({ date: todayIso(), kind: 'iqro', jilid: 1, page: 1, surah: 78, from: 1, to: 10, grade: 'A', note: '' })
  const s = d.santri.find((x) => x.id === sel) ?? d.santri[0]
  const mine = useMemo(() => d.entries.filter((e) => e.santri === s?.id).sort((a, b) => a.date.localeCompare(b.date)), [d.entries, s])
  const mem = useMemo(() => memorized(mine.filter((e) => e.kind === 'ziyadah' && e.grade !== 'C').map((e) => [e.surah, e.from, e.to])), [mine])
  const lastIqro = [...mine].reverse().find((e) => e.kind === 'iqro' && e.grade !== 'C')
  const juzDone = mem.juz.filter((x) => x >= 1).length

  const add = () => {
    if (!s) return
    setD({ ...d, entries: [...d.entries, { ...form, id: rowId(), santri: s.id }] })
    if (form.kind === 'iqro' && form.grade !== 'C') setForm({ ...form, page: form.page + 1 })
    if (form.kind === 'ziyadah' && form.grade !== 'C') {
      const n = AYAT[form.surah - 1]
      if (form.to < n) setForm({ ...form, from: form.to + 1, to: Math.min(n, form.to + 1 + (form.to - form.from)) })
    }
  }
  const label = (e: Entry) => (e.kind === 'iqro' ? `Iqro ${e.jilid} ${t('hal.', 'p.')} ${e.page}` : `${SURAH_NAMES[e.surah - 1]} ${e.from}–${e.to}`)

  const chart = (() => {
    const pts: [string, number][] = []
    if (mine.some((e) => e.kind === 'ziyadah')) {
      const acc: [number, number, number][] = []
      for (const e of mine) {
        if (e.kind !== 'ziyadah' || e.grade === 'C') continue
        acc.push([e.surah, e.from, e.to])
        pts.push([e.date, memorized(acc).count])
      }
      return { pts, unit: t('ayat', 'verses') }
    }
    for (const e of mine) if (e.kind === 'iqro' && e.grade !== 'C') pts.push([e.date, iqroLevel(e)])
    return { pts, unit: '' }
  })()

  const print = () => {
    if (!s) return
    const summary = `<p>${escapeHtml(s.group)} · ${t('Hafalan', 'Memorized')}: ${mem.count} ${t('ayat', 'verses')} (${fmt((mem.count / TOTAL_AYAT) * 100, 1)}%), ${juzDone} juz${lastIqro ? ` · Iqro ${lastIqro.jilid} ${t('hal.', 'p.')} ${lastIqro.page}` : ''}</p>`
    printHtml(
      `${t('Buku prestasi', 'Progress book')} ${s.name}`,
      `<h1>${t('Buku Prestasi', 'Progress Book')}: ${escapeHtml(s.name)}</h1>${summary}` +
        htmlTable(
          [t('Tanggal', 'Date'), t('Jenis', 'Type'), t('Setoran', 'Recited'), t('Nilai', 'Grade'), t('Catatan', 'Note'), t('Paraf', 'Initials')],
          mine.map((e) => [e.date, t(...KINDS.find((k) => k.v === e.kind)!.label), label(e), `${e.grade} · ${t(...GRADES.find((g) => g.v === e.grade)!.label)}`, e.note, '']),
        ),
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {d.santri.map((x) => (
          <button key={x.id} type="button" onClick={() => setSel(x.id)} className={`rounded-full border px-3 py-1.5 text-sm ${s?.id === x.id ? 'bg-brand-fill text-brand-ink border-transparent' : 'hover:bg-muted'}`}>
            {x.name || '—'}
          </button>
        ))}
        <button type="button" onClick={() => { const id = rowId(); setD({ ...d, santri: [...d.santri, { id, name: t('Santri baru', 'New student'), group: '' }] }); setSel(id) }} className="inline-flex items-center gap-1 text-sm text-brand-2">
          <Plus className="size-4" /> {t('Santri', 'Student')}
        </button>
      </div>

      {s && (
        <>
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input className={inputCls} value={s.name} onChange={(e) => setD({ ...d, santri: d.santri.map((x) => (x.id === s.id ? { ...x, name: e.target.value } : x)) })} placeholder={t('Nama santri', 'Student name')} />
            <input className={inputCls} value={s.group} onChange={(e) => setD({ ...d, santri: d.santri.map((x) => (x.id === s.id ? { ...x, group: e.target.value } : x)) })} placeholder={t('Kelompok / halaqah', 'Group')} />
            <button type="button" onClick={() => confirm(t(`Hapus ${s.name} dan semua catatannya?`, `Delete ${s.name} and all records?`)) && setD({ santri: d.santri.filter((x) => x.id !== s.id), entries: d.entries.filter((e) => e.santri !== s.id) })} className="p-2 text-muted-foreground hover:text-foreground" aria-label={t('Hapus santri', 'Delete student')}>
              <Trash2 className="size-4" />
            </button>
          </div>

          <Stats cols={4}>
            <Stat label="Iqro" value={lastIqro ? `${t('Jilid', 'Book')} ${lastIqro.jilid}` : '—'} sub={lastIqro ? `${t('hal.', 'page')} ${lastIqro.page}` : undefined} />
            <Stat label={t('Hafalan', 'Memorized')} value={`${mem.count} ${t('ayat', 'verses')}`} sub={`${fmt((mem.count / TOTAL_AYAT) * 100, 2)}% ${t('dari 6.236', 'of 6,236')}`} />
            <Stat label={t('Juz selesai', 'Juz completed')} value={juzDone} sub={mem.juz[29] > 0 && mem.juz[29] < 1 ? `Juz 30: ${fmt(mem.juz[29] * 100, 0)}%` : undefined} />
            <Stat label={t('Setoran', 'Sessions')} value={mine.length} sub={mine.length ? `${t('terakhir', 'last')} ${mine[mine.length - 1].date}` : undefined} />
          </Stats>

          <div className="space-y-3 rounded-xl border p-4">
            <p className="text-sm font-medium">{t('Catat setoran', 'Record a session')}</p>
            <div className="flex flex-wrap items-end gap-3">
              <input type="date" className={`${inputCls} w-40`} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              <Segmented label="" value={form.kind} onChange={(v) => setForm({ ...form, kind: v })} options={KINDS.map((k) => ({ value: k.v, label: t(...k.label) }))} />
            </div>
            <div className="flex flex-wrap items-end gap-3">
              {form.kind === 'iqro' ? (
                <>
                  <label className="text-xs text-muted-foreground">{t('Jilid', 'Book')}<select className={`${inputCls} w-24`} value={form.jilid} onChange={(e) => setForm({ ...form, jilid: Number(e.target.value), page: 1 })}>{[1, 2, 3, 4, 5, 6].map((j) => <option key={j}>{j}</option>)}</select></label>
                  <label className="text-xs text-muted-foreground">{t('Halaman', 'Page')}<input className={`${inputCls} w-24`} inputMode="numeric" value={form.page} onChange={(e) => setForm({ ...form, page: Math.max(1, num(e.target.value)) })} /></label>
                </>
              ) : (
                <>
                  <label className="text-xs text-muted-foreground">
                    Surah
                    <select className={`${inputCls} w-56`} value={form.surah} onChange={(e) => { const n = Number(e.target.value); setForm({ ...form, surah: n, from: 1, to: Math.min(AYAT[n - 1], 10) }) }}>
                      {SURAH_NAMES.map((nm, i) => <option key={i} value={i + 1}>{i + 1}. {nm} ({AYAT[i]})</option>)}
                    </select>
                  </label>
                  <label className="text-xs text-muted-foreground">{t('Ayat', 'Verse')}<input className={`${inputCls} w-20`} inputMode="numeric" value={form.from} onChange={(e) => setForm({ ...form, from: Math.min(AYAT[form.surah - 1], Math.max(1, num(e.target.value))) })} /></label>
                  <label className="text-xs text-muted-foreground">{t('s.d.', 'to')}<input className={`${inputCls} w-20`} inputMode="numeric" value={form.to} onChange={(e) => setForm({ ...form, to: Math.min(AYAT[form.surah - 1], Math.max(1, num(e.target.value))) })} /></label>
                </>
              )}
              <div className="flex gap-1">
                {GRADES.map((g) => (
                  <button key={g.v} type="button" onClick={() => setForm({ ...form, grade: g.v })} className={`rounded-lg border px-2.5 py-2 text-xs font-medium ${form.grade === g.v ? 'bg-brand-fill text-brand-ink border-transparent' : 'hover:bg-muted'}`}>
                    {t(...g.label)}
                  </button>
                ))}
              </div>
            </div>
            <input className={inputCls} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder={t('Catatan (tajwid, makhraj…)', 'Note (tajwid, pronunciation…)')} />
            <button type="button" onClick={add} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink">
              <Plus className="size-4" /> {t('Simpan setoran', 'Save session')}
            </button>
          </div>

          {chart.pts.length > 1 && <Progress pts={chart.pts} unit={chart.unit} />}

          {mem.count > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">{t('Peta hafalan per juz', 'Memorization by juz')}</p>
              <div className="grid grid-cols-10 gap-1">
                {mem.juz.map((x, j) => (
                  <div key={j} className="relative h-8 overflow-hidden rounded border text-center text-[10px] leading-8" title={`Juz ${j + 1}: ${fmt(x * 100, 0)}%`}>
                    <div className="absolute inset-y-0 left-0 bg-brand-fill/70" style={{ width: `${x * 100}%` }} />
                    <span className="relative">{j + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mine.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{t('Riwayat setoran', 'Session history')}</p>
                <button type="button" onClick={print} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted"><Printer className="size-4" /> {t('Cetak buku', 'Print book')}</button>
              </div>
              <table className="w-full text-sm">
                <tbody>
                  {[...mine].reverse().slice(0, 50).map((e) => (
                    <tr key={e.id} className="border-t">
                      <td className="py-1.5 pr-2 text-xs text-muted-foreground tabular-nums">{e.date}</td>
                      <td className="pr-2">{label(e)}{e.kind === 'murojaah' && <span className="ml-1 text-xs text-muted-foreground">({t("muroja'ah", 'revision')})</span>}{e.note && <span className="block text-xs text-muted-foreground">{e.note}</span>}</td>
                      <td className={`pr-2 text-xs font-medium ${e.grade === 'C' ? 'text-red-500' : 'text-brand-2'}`}>{t(...GRADES.find((g) => g.v === e.grade)!.label)}</td>
                      <td className="w-8 text-right"><button type="button" onClick={() => setD({ ...d, entries: d.entries.filter((x) => x.id !== e.id) })} className="p-1 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Delete')}><Trash2 className="size-3.5" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      <Note>{t('Setoran bernilai "Ulang" tidak dihitung sebagai kemajuan. Data tersimpan di perangkat ini; cetak buku prestasi untuk dibagikan ke wali santri.', 'Sessions graded "Repeat" do not count as progress. Data stays on this device; print the progress book for parents.')}</Note>
    </div>
  )
}

function Progress({ pts, unit }: { pts: [string, number][]; unit: string }) {
  const t = useT()
  const W = 600
  const H = 180
  const P = 28
  const max = Math.max(...pts.map((p) => p[1]))
  const min = unit ? 0 : 1
  const X = (i: number) => P + (i / (pts.length - 1)) * (W - 2 * P)
  const Y = (v: number) => H - P - ((v - min) / (max - min || 1)) * (H - 2 * P)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border bg-background">
      <polyline points={pts.map((p, i) => `${X(i)},${Y(p[1])}`).join(' ')} className="fill-none stroke-brand-2" strokeWidth={2.5} />
      {pts.map((p, i) => <circle key={i} cx={X(i)} cy={Y(p[1])} r={3} className="fill-brand-2" />)}
      <text x={P} y={16} className="fill-muted-foreground text-[11px]">{unit ? `${max} ${unit}` : `${t('Jilid', 'Book')} ${Math.floor(max)}`}</text>
      <text x={P} y={H - 8} className="fill-muted-foreground text-[10px]">{pts[0][0]}</text>
      <text x={W - P} y={H - 8} textAnchor="end" className="fill-muted-foreground text-[10px]">{pts[pts.length - 1][0]}</text>
    </svg>
  )
}
