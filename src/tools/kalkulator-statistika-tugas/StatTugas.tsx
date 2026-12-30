import { useState } from 'react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { parseNumbers } from '@/lib/stats'
import { grouped, parseClasses, single, type Line } from './steps'

// Statistics homework with the working shown: single data or a grouped
// frequency table → mean, median, mode, quartiles, range, variance and
// standard deviation, each with its formula filled in.

function Lines({ lines }: { lines: Line[] }) {
  return <table className="w-full text-sm"><tbody>{lines.map((l) => <tr key={l.label} className="border-b align-top"><td className="py-1.5 pr-3 font-medium whitespace-nowrap">{l.label}</td><td className="py-1.5 pr-3 font-mono text-xs text-muted-foreground">{l.formula}</td><td className="py-1.5 text-right font-mono font-semibold whitespace-nowrap">= {l.result}</td></tr>)}</tbody></table>
}

export default function StatTugas() {
  const t = useT()
  const [mode, setMode] = useState<'tunggal' | 'kelompok'>('tunggal')
  const [sample, setSample] = useState(false)
  const [data, setData] = useState('7 8 6 9 7 5 8 7 6 9 8 7')
  const [table, setTable] = useState('41-50 3\n51-60 6\n61-70 10\n71-80 12\n81-90 6\n91-100 3')
  const xs = parseNumbers(data)
  const s = single(xs, sample)
  const g = grouped(parseClasses(table), sample)
  const f = (v: number) => (Number.isFinite(v) ? Number(v.toFixed(2)).toString().replace('.', ',') : '–')

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Jenis data', 'Data type')} value={mode} options={[{ value: 'tunggal', label: t('Data tunggal', 'Single data') }, { value: 'kelompok', label: t('Data kelompok', 'Grouped data') }]} onChange={(v) => setMode(v as 'tunggal' | 'kelompok')} />
        <Segmented label={t('Ragam dibagi', 'Variance divides by')} value={sample ? 's' : 'p'} options={[{ value: 'p', label: t('n (populasi)', 'n (population)') }, { value: 's', label: t('n − 1 (sampel)', 'n − 1 (sample)') }]} onChange={(v) => setSample(v === 's')} />
      </div>
      {mode === 'tunggal' ? <>
        <label className="block space-y-1 text-sm"><span>{t('Data (pisahkan dengan spasi, koma atau baris baru)', 'Data (separated by spaces, commas or new lines)')}</span><textarea rows={3} className={`${inputCls} h-auto py-2 font-mono`} value={data} onChange={(e) => setData(e.target.value)} /></label>
        {xs.length ? <>
          <p className="text-sm"><span className="text-muted-foreground">{t('Data terurut', 'Sorted')}:</span> <span className="font-mono">{s.sorted.map(f).join(', ')}</span></p>
          <Lines lines={s.lines.map((l) => ({ ...l, label: t(l.label, ({ Modus: 'Mode', Jangkauan: 'Range', 'Jangkauan antarkuartil': 'Interquartile range', 'Simpangan rata-rata': 'Mean deviation', 'Ragam (s²)': 'Variance (s²)', 'Simpangan baku (s)': 'Standard deviation (s)' } as Record<string, string>)[l.label] ?? l.label) }))} />
        </> : <ErrorNote message={t('Masukkan minimal satu angka.', 'Enter at least one number.')} />}
      </> : <>
        <label className="block space-y-1 text-sm"><span>{t('Tabel frekuensi: satu kelas per baris, "batas bawah-batas atas frekuensi" (mis. 41-50 3)', 'Frequency table: one class per line, "lower-upper frequency" (e.g. 41-50 3)')}</span><textarea rows={6} className={`${inputCls} h-auto py-2 font-mono`} value={table} onChange={(e) => setTable(e.target.value)} /></label>
        {g ? <>
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead><tr className="border-b text-xs text-muted-foreground"><th className="p-1 text-left">{t('Kelas', 'Class')}</th><th className="p-1 text-right">f</th><th className="p-1 text-right">x ({t('titik tengah', 'midpoint')})</th><th className="p-1 text-right">f·x</th><th className="p-1 text-right">Tb</th><th className="p-1 text-right">{t('fk', 'cum f')}</th></tr></thead>
            <tbody>{g.rows.map((c) => <tr key={c.lo} className="border-b font-mono"><td className="p-1">{f(c.lo)}–{f(c.hi)}</td><td className="p-1 text-right">{c.f}</td><td className="p-1 text-right">{f(c.x)}</td><td className="p-1 text-right">{f(c.fx)}</td><td className="p-1 text-right">{f(c.tb)}</td><td className="p-1 text-right">{c.fk}</td></tr>)}
              <tr className="font-mono font-semibold"><td className="p-1">Σ</td><td className="p-1 text-right">{g.n}</td><td /><td className="p-1 text-right">{f(g.sfx)}</td><td /><td /></tr></tbody>
          </table></div>
          <Lines lines={g.lines.map((l) => ({ ...l, label: t(l.label, ({ 'Panjang kelas (p)': 'Class width (p)', Modus: 'Mode', 'Ragam (s²)': 'Variance (s²)', 'Simpangan baku (s)': 'Standard deviation (s)' } as Record<string, string>)[l.label] ?? l.label) }))} />
          <p className="text-xs text-muted-foreground">{t('Tb = tepi bawah kelas (batas bawah − 0,5 satuan), F = frekuensi kumulatif sebelum kelas itu, f = frekuensi kelas itu, d1/d2 = selisih frekuensi kelas modus dengan kelas sebelum/sesudahnya.', 'Tb = lower class boundary (lower limit − half a unit), F = cumulative frequency before that class, f = its frequency, d1/d2 = the modal class frequency minus the class before/after.')}</p>
        </> : <ErrorNote message={t('Masukkan minimal dua kelas, mis. "41-50 3".', 'Enter at least two classes, e.g. "41-50 3".')} />}
      </>}
      <Note>{t('Kuartil data tunggal memakai letak ¼(n+1) dan ¾(n+1) dengan interpolasi, seperti di banyak buku SMA; buku lain bisa memakai cara median-bagian sehingga hasilnya sedikit beda. Salin langkahnya ke buku tugas sebagai cara pengerjaan.', 'Single-data quartiles use positions ¼(n+1) and ¾(n+1) with interpolation, as many school books do; others split at the median, giving slightly different values. Copy the steps as your working.')}</Note>
    </div>
  )
}
