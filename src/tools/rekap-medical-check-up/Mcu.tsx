import { useState } from 'react'
import { FileSpreadsheet, Printer } from 'lucide-react'
import { Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { FileDrop } from '@/components/tool/FileDrop'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { useT } from '@/lib/i18n'
import { tableFromText, toNumber, type Table } from '@/tools/pembuat-grafik-dari-csv/chart'
import { tableFromFile } from '@/tools/pembuat-grafik-dari-csv/tableFile'

// Medical check-up summary for the company: employees' MCU results pasted
// from Excel or loaded from a file (name, department, age, sex, height,
// weight, blood pressure, glucose, cholesterol, fitness conclusion) →
// counts by fitness category and department, and how many have high BMI,
// blood pressure, glucose or cholesterol, with the list of people to
// follow up → print or Excel. Everything stays on this device.

const SAMPLE = `nama\tbagian\tumur\tjk\ttb\tbb\tsistol\tdiastol\tgula\tkolesterol\tkesimpulan
Andi\tProduksi\t34\tL\t168\t82\t142\t92\t110\t215\tFit dengan catatan
Budi\tProduksi\t28\tL\t172\t65\t118\t76\t95\t180\tFit
Citra\tAdministrasi\t41\tP\t156\t70\t130\t85\t135\t245\tFit dengan catatan
Dewi\tGudang\t25\tP\t160\t52\t110\t70\t88\t170\tFit
Eko\tGudang\t52\tL\t165\t78\t165\t100\t210\t260\tTidak fit sementara`
const COLS: [string, RegExp][] = [['nama', /nama|name/i], ['bagian', /bagian|dept|divisi|unit/i], ['umur', /umur|usia|age/i], ['jk', /^jk|kelamin|sex|gender/i], ['tb', /^tb|tinggi|height/i], ['bb', /^bb|berat|weight/i], ['sistol', /sist|sys/i], ['diastol', /dias/i], ['gula', /gula|glu|gds|gdp/i], ['kol', /kolest|chol/i], ['kes', /kesimpulan|status|fit|hasil/i]]

export default function Mcu() {
  const t = useT()
  // Not saved: health data stays only in this tab's memory.
  const [text, setText] = useState(SAMPLE)
  const [file, setFile] = useState<Table | null>(null)
  const [err, setErr] = useState('')
  const table = file ?? tableFromText(text)
  const idx = Object.fromEntries(COLS.map(([k, re]) => [k, table ? table.header.findIndex((h) => re.test(h.trim())) : -1])) as Record<string, number>
  const people = (table?.rows ?? []).map((r) => {
    const g = (k: string) => (idx[k] >= 0 ? r[idx[k]] ?? '' : '')
    const n = (k: string) => toNumber(g(k))
    const bmi = n('bb') / (n('tb') / 100) ** 2
    return { name: g('nama'), dept: g('bagian') || '-', kes: g('kes').trim() || '-', bmi, sys: n('sistol'), dia: n('diastol'), glu: n('gula'), chol: n('kol') }
  }).filter((p) => p.name)
  const flags = (p: (typeof people)[number]) => [
    p.bmi >= 25 ? `IMT ${fmt(p.bmi, 1)}` : '', p.sys >= 140 || p.dia >= 90 ? `TD ${p.sys}/${p.dia}` : '', p.glu >= 200 ? `Gula ${p.glu}` : '', p.chol >= 240 ? `Kolesterol ${p.chol}` : '',
  ].filter(Boolean)
  const count = (f: (p: (typeof people)[number]) => boolean) => people.filter(f).length
  const pct = (n: number) => (people.length ? `${fmt((n / people.length) * 100, 0)}%` : '–')
  const group = (key: (p: (typeof people)[number]) => string) => Object.entries(people.reduce<Record<string, number>>((a, p) => ({ ...a, [key(p)]: (a[key(p)] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1])
  const byKes = group((p) => p.kes), byDept = group((p) => p.dept)
  const follow = people.filter((p) => flags(p).length || !/^fit$/i.test(p.kes))
  const stats: [string, number][] = [['IMT ≥ 25 (gizi lebih/obesitas)', count((p) => p.bmi >= 25)], ['Tekanan darah ≥ 140/90', count((p) => p.sys >= 140 || p.dia >= 90)], ['Gula darah ≥ 200 mg/dL', count((p) => p.glu >= 200)], ['Kolesterol ≥ 240 mg/dL', count((p) => p.chol >= 240)]]

  const load = async (files: File[]) => { setErr(''); const tb = await tableFromFile(files[0]).catch(() => null); if (tb) setFile(tb); else setErr(t('File tidak bisa dibaca. Pakai CSV atau Excel dengan baris judul.', 'Could not read the file. Use CSV or Excel with a header row.')) }
  const print = () => {
    const e = escapeHtml
    printHtml('Rekap MCU', `<h1>Rekap Medical Check Up</h1><p>${people.length} karyawan</p><h2>Kesimpulan kelaikan kerja</h2><table>${byKes.map(([k, n]) => `<tr><td>${e(k)}</td><td class="n">${n}</td><td class="n">${pct(n)}</td></tr>`).join('')}</table><h2>Temuan</h2><table>${stats.map(([k, n]) => `<tr><td>${k}</td><td class="n">${n}</td><td class="n">${pct(n)}</td></tr>`).join('')}</table><h2>Per bagian</h2><table>${byDept.map(([k, n]) => `<tr><td>${e(k)}</td><td class="n">${n}</td></tr>`).join('')}</table><h2>Perlu tindak lanjut</h2><table><thead><tr><th>Nama</th><th>Bagian</th><th>Kesimpulan</th><th>Temuan</th></tr></thead><tbody>${follow.map((p) => `<tr><td>${e(p.name)}</td><td>${e(p.dept)}</td><td>${e(p.kes)}</td><td>${e(flags(p).join(', '))}</td></tr>`).join('')}</tbody></table>`)
  }
  const xlsx = () => saveXlsx('rekap-mcu.xlsx', [
    { name: 'Rekap', rows: [['Rekap MCU'], [], ['Kesimpulan', 'Jumlah'], ...byKes, [], ['Temuan', 'Jumlah'], ...stats, [], ['Bagian', 'Jumlah'], ...byDept] },
    { name: 'Tindak lanjut', rows: [['Nama', 'Bagian', 'Kesimpulan', 'Temuan'], ...follow.map((p) => [p.name, p.dept, p.kes, flags(p).join(', ')])] },
  ])

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm"><span>{t('Tempel data dari Excel (baris pertama judul kolom)', 'Paste data from Excel (first row = headers)')}</span>
        <textarea className={`${inputCls} min-h-36 font-mono text-xs`} value={text} onChange={(e) => { setFile(null); setText(e.target.value) }} />
      </label>
      <FileDrop accept=".csv,.tsv,.txt,.xlsx,.xls" label={t('Atau buka file CSV / Excel', 'Or open a CSV / Excel file')} onFiles={load} />
      {err && <ErrorNote message={err} />}
      <p className="text-xs text-muted-foreground">{t('Kolom yang dikenali: nama, bagian, umur, jk, tb (cm), bb (kg), sistol, diastol, gula, kolesterol, kesimpulan.', 'Recognised columns: name, department, age, sex, height (cm), weight (kg), systolic, diastolic, glucose, cholesterol, conclusion.')} {file && <button type="button" className="underline" onClick={() => setFile(null)}>{t('pakai teks lagi', 'use the text again')}</button>}</p>
      <Stats cols={4}>
        <Stat label={t('Karyawan', 'Employees')} value={String(people.length)} />
        {stats.slice(0, 3).map(([k, n]) => <Stat key={k} label={k} value={`${n}`} sub={pct(n)} tone={n ? 'bad' : 'good'} />)}
      </Stats>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border"><p className="border-b px-3 py-2 text-sm font-medium">{t('Kesimpulan kelaikan', 'Fitness conclusion')}</p>{byKes.map(([k, n]) => <div key={k} className="flex justify-between px-3 py-1 text-sm"><span>{k}</span><span className="tabular-nums">{n} · {pct(n)}</span></div>)}</div>
        <div className="rounded-lg border"><p className="border-b px-3 py-2 text-sm font-medium">{t('Per bagian', 'By department')}</p>{byDept.map(([k, n]) => <div key={k} className="flex justify-between px-3 py-1 text-sm"><span>{k}</span><span className="tabular-nums">{n}</span></div>)}</div>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <p className="border-b px-3 py-2 text-sm font-medium">{t(`Perlu tindak lanjut (${follow.length})`, `Follow up (${follow.length})`)}</p>
        <table className="w-full text-sm"><tbody className="divide-y">{follow.map((p, i) => <tr key={i}><td className="px-3 py-1">{p.name}</td><td>{p.dept}</td><td>{p.kes}</td><td className="px-3 text-red-500">{flags(p).join(', ')}</td></tr>)}</tbody></table>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak rekap', 'Print summary')}</button>
        <button type="button" onClick={() => void xlsx()} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Note>{t('Batas temuan yang dipakai: IMT ≥ 25 (kriteria Asia-Pasifik), tekanan darah ≥ 140/90 mmHg, gula darah sewaktu ≥ 200 mg/dL, kolesterol total ≥ 240 mg/dL. Ini rekap administratif untuk program K3, bukan diagnosis; keputusan kelaikan kerja tetap dari dokter pemeriksa. Data kesehatan karyawan bersifat rahasia: hanya diolah di memori tab ini dan tidak disimpan.', 'Thresholds: BMI ≥ 25 (Asia-Pacific), blood pressure ≥ 140/90 mmHg, random glucose ≥ 200 mg/dL, total cholesterol ≥ 240 mg/dL. This is an administrative summary for the safety programme, not a diagnosis; fitness decisions stay with the examining doctor. Employee health data is confidential: it is processed in this tab’s memory only and not saved.')}</Note>
    </div>
  )
}
