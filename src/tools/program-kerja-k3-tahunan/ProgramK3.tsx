import { FileSpreadsheet, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Annual safety programme: activities with owner and the months they are
// planned in; tap a planned month again to mark it done → realisation per
// activity, per month and for the year, the current month's to-do, and a
// printable / Excel plan-vs-actual calendar.

type Cell = 0 | 1 | 2 // none, planned, done
interface Act { id: string; name: string; pic: string; m: Cell[] }
interface S { year: string; company: string; acts: Act[] }
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const plan = (ms: number[]): Cell[] => Array.from({ length: 12 }, (_, i) => (ms.includes(i) ? 1 : 0))
const all = plan([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
// Sample: planned months before this one marked done, so the example shows a realisation.
const past = (m: Cell[], skip: number[] = []): Cell[] => m.map((c, i) => (c === 1 && i < new Date().getMonth() && !skip.includes(i) ? 2 : c))

export default function ProgramK3() {
  const t = useT()
  const [s, setS] = useSaved<S>('program-kerja-k3-tahunan', () => ({ year: String(new Date().getFullYear()), company: 'PT Maju Selamat', acts: [
    { id: rowId(), name: 'Rapat P2K3', pic: 'Sekretaris P2K3', m: past(all) },
    { id: rowId(), name: 'Safety patrol / inspeksi tempat kerja', pic: 'Ahli K3', m: past(all, [3, 7]) },
    { id: rowId(), name: 'Inspeksi dan refill APAR', pic: 'Tim tanggap darurat', m: past(plan([2, 8])) },
    { id: rowId(), name: 'Simulasi evakuasi kebakaran', pic: 'Tim tanggap darurat', m: past(plan([5]), [5]) },
    { id: rowId(), name: 'Pengukuran lingkungan kerja (bising, cahaya, iklim)', pic: 'Ahli K3', m: past(plan([3])) },
    { id: rowId(), name: 'Medical check up karyawan', pic: 'HRD / dokter perusahaan', m: past(plan([7])) },
    { id: rowId(), name: 'Pelatihan K3 dan induksi', pic: 'Ahli K3', m: past(plan([1, 4, 7, 10])) },
    { id: rowId(), name: 'Laporan P2K3 ke Disnaker', pic: 'Sekretaris P2K3', m: past(plan([2, 5, 8, 11])) },
  ] }))
  const cur = new Date().getFullYear() === Number(s.year) ? new Date().getMonth() : -1
  const cycle = (a: Act, i: number) => setS({ ...s, acts: s.acts.map((x) => (x.id === a.id ? { ...x, m: x.m.map((c, j) => (j === i ? (((c + 1) % 3) as Cell) : c)) } : x)) })
  const planned = s.acts.reduce((n, a) => n + a.m.filter((c) => c > 0).length, 0)
  const done = s.acts.reduce((n, a) => n + a.m.filter((c) => c === 2).length, 0)
  const dueSoFar = cur < 0 ? planned : s.acts.reduce((n, a) => n + a.m.slice(0, cur + 1).filter((c) => c > 0).length, 0)
  const doneSoFar = cur < 0 ? done : s.acts.reduce((n, a) => n + a.m.slice(0, cur + 1).filter((c) => c === 2).length, 0)
  const pctOf = (d: number, p: number) => (p ? (d / p) * 100 : 0)
  const month = (i: number) => { const p = s.acts.filter((a) => a.m[i] > 0).length; const d = s.acts.filter((a) => a.m[i] === 2).length; return { p, d } }
  const todo = cur >= 0 ? s.acts.filter((a) => a.m[cur] === 1) : []

  const print = () => {
    const e = escapeHtml
    const cell = (c: Cell) => (c === 2 ? '<td style="background:#0a8a3a;color:#fff;text-align:center">✔</td>' : c === 1 ? '<td style="background:#ffe08a;text-align:center">○</td>' : '<td></td>')
    printHtml(`Program K3 ${s.year}`, `<style>@page{size:A4 landscape}td,th{border:1px solid #bbb!important;font-size:10px}</style><h1>Program kerja K3 ${e(s.year)} · ${e(s.company)}</h1><p>○ rencana · ✔ terlaksana · realisasi ${fmt(pctOf(done, planned), 0)}% dari ${planned} kegiatan</p><table><thead><tr><th>No</th><th>Kegiatan</th><th>PIC</th>${MONTHS.map((m) => `<th>${m}</th>`).join('')}<th class="n">%</th></tr></thead><tbody>${s.acts.map((a, i) => `<tr><td>${i + 1}</td><td>${e(a.name)}</td><td>${e(a.pic)}</td>${a.m.map(cell).join('')}<td class="n">${fmt(pctOf(a.m.filter((c) => c === 2).length, a.m.filter((c) => c > 0).length), 0)}</td></tr>`).join('')}<tr><td></td><td colspan="2"><b>Realisasi per bulan</b></td>${MONTHS.map((_, i) => { const { p, d } = month(i); return `<td class="n">${p ? fmt(pctOf(d, p), 0) + '%' : ''}</td>` }).join('')}<td class="n"><b>${fmt(pctOf(done, planned), 0)}%</b></td></tr></tbody></table>`)
  }
  const xlsx = () => saveXlsx(`program-k3-${s.year}.xlsx`, [{ name: 'Program K3', rows: [[`Program kerja K3 ${s.year}`], [], ['No', 'Kegiatan', 'PIC', ...MONTHS, 'Realisasi %'], ...s.acts.map((a, i) => [i + 1, a.name, a.pic, ...a.m.map((c) => (c === 2 ? 'Selesai' : c === 1 ? 'Rencana' : '')), Math.round(pctOf(a.m.filter((c) => c === 2).length, a.m.filter((c) => c > 0).length))])] }])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Tahun', 'Year')} value={s.year} onChange={(v) => setS({ ...s, year: v })} />
        <Field label={t('Perusahaan', 'Company')} numeric={false} value={s.company} onChange={(v) => setS({ ...s, company: v })} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Realisasi tahun ini', 'Year realisation')} value={`${fmt(pctOf(done, planned), 0)}%`} sub={t(`${done} dari ${planned} rencana`, `${done} of ${planned} planned`)} />
        <Stat label={t('Sampai bulan ini', 'Up to this month')} value={`${fmt(pctOf(doneSoFar, dueSoFar), 0)}%`} tone={pctOf(doneSoFar, dueSoFar) >= 90 ? 'good' : 'bad'} sub={t(`${doneSoFar} dari ${dueSoFar}`, `${doneSoFar} of ${dueSoFar}`)} />
        <Stat label={t('Kegiatan', 'Activities')} value={String(s.acts.length)} />
        <Stat label={t('Belum selesai bulan ini', 'Open this month')} value={String(todo.length)} tone={todo.length ? 'bad' : 'good'} sub={todo.slice(0, 2).map((a) => a.name).join(', ')} />
      </Stats>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-2 py-1.5 text-left">{t('Kegiatan', 'Activity')}</th><th className="text-left">PIC</th>{MONTHS.map((m, i) => <th key={m} className={`w-9 ${i === cur ? 'text-brand-2' : ''}`}>{t(m, MONTHS_EN[i])}</th>)}<th className="px-2 text-right">%</th><th /></tr></thead>
          <tbody className="divide-y">
            {s.acts.map((a) => (
              <tr key={a.id}>
                <td className="px-2 py-1"><input className={`${inputCls} h-8 min-w-44 py-1 text-sm`} value={a.name} onChange={(e) => setS({ ...s, acts: s.acts.map((x) => (x.id === a.id ? { ...x, name: e.target.value } : x)) })} aria-label={t('Kegiatan', 'Activity')} /></td>
                <td><input className={`${inputCls} h-8 min-w-28 py-1 text-sm`} value={a.pic} onChange={(e) => setS({ ...s, acts: s.acts.map((x) => (x.id === a.id ? { ...x, pic: e.target.value } : x)) })} aria-label="PIC" /></td>
                {a.m.map((c, i) => <td key={i} className="text-center"><button type="button" onClick={() => cycle(a, i)} aria-label={`${a.name} ${MONTHS[i]}: ${c === 2 ? t('selesai', 'done') : c === 1 ? t('rencana', 'planned') : t('kosong', 'none')}`} className={`size-7 rounded text-xs ${c === 2 ? 'bg-brand-fill text-brand-ink' : c === 1 ? `border-2 ${i < cur ? 'border-red-500' : 'border-brand-2'}` : 'border border-dashed opacity-40'}`}>{c === 2 ? '✔' : c === 1 ? '○' : ''}</button></td>)}
                <td className="px-2 text-right tabular-nums">{fmt(pctOf(a.m.filter((c) => c === 2).length, a.m.filter((c) => c > 0).length), 0)}</td>
                <td className="pr-2"><button type="button" onClick={() => setS({ ...s, acts: s.acts.filter((x) => x.id !== a.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button></td>
              </tr>
            ))}
            <tr className="bg-muted/30 text-xs"><td className="px-2 py-1" colSpan={2}>{t('Realisasi per bulan', 'Per month')}</td>{MONTHS.map((_, i) => { const { p, d } = month(i); return <td key={i} className="text-center tabular-nums">{p ? `${fmt(pctOf(d, p), 0)}%` : ''}</td> })}<td /><td /></tr>
          </tbody>
        </table>
      </div>
      <button type="button" onClick={() => setS({ ...s, acts: [...s.acts, { id: rowId(), name: '', pic: '', m: plan([]) }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah kegiatan', 'Add activity')}</button>
      <p className="text-xs text-muted-foreground">{t('Ketuk kotak bulan: kosong → ○ rencana → ✔ terlaksana → kosong. Rencana yang lewat bulannya dan belum terlaksana bergaris merah.', 'Tap a month: empty → ○ planned → ✔ done → empty. Past planned months not done have a red outline.')}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak (A4 mendatar)', 'Print (A4 landscape)')}</button>
        <button type="button" onClick={() => void xlsx()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Note>{t('Contoh kegiatan mengikuti program K3 yang umum (rapat P2K3 bulanan, laporan P2K3 triwulan ke Disnaker); sesuaikan dengan kebutuhan perusahaan. Data tersimpan di perangkat ini.', 'Sample activities follow a typical safety programme (monthly safety committee meetings, quarterly committee reports to the labour office); adapt them to your company. Data is saved on this device.')}</Note>
    </div>
  )
}
