import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'

// h-index and friends from a citation list: one count per line, or rows
// copied from Google Scholar / a spreadsheet where the last number on a
// line (or a "Cited by N") is the count → h-index, i10-index, g-index,
// total and mean citations, the m-quotient from the first publication
// year, and the sorted citation curve with the h square.

const SAMPLE = `Pengaruh model PjBL terhadap hasil belajar\t2019\t48
Analisis kemampuan literasi sains siswa SMP\t2020\t35
Pengembangan e-modul fisika berbasis inkuiri\t2021\t22
Self-efficacy dan prestasi belajar matematika\t2018\t19
Media pembelajaran interaktif untuk SD\t2022\t12
Evaluasi program PPG dalam jabatan\t2021\t10
Persepsi guru terhadap asesmen diagnostik\t2023\t7
Gamifikasi dalam pembelajaran daring\t2022\t6
Validitas instrumen berpikir kritis\t2024\t3
Studi kasus kelas rangkap\t2024\t1
Tinjauan literatur pembelajaran berdiferensiasi\t2025\t0`

function hIndex(c: number[]) {
  const s = [...c].sort((a, b) => b - a)
  let h = 0
  while (h < s.length && s[h] >= h + 1) h++
  let g = 0, run = 0
  for (let i = 0; i < s.length; i++) { run += s[i]; if (run >= (i + 1) ** 2) g = i + 1 }
  return { sorted: s, h, g, i10: s.filter((x) => x >= 10).length, total: s.reduce((a, b) => a + b, 0) }
}

export default function HIndex() {
  const t = useT()
  const [text, setText] = useState(SAMPLE)
  const [first, setFirst] = useState('2018')
  const [now] = useState(() => new Date().getFullYear())
  const counts = text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const cited = l.match(/(?:cited by|dikutip oleh|disitasi)\s*(\d+)/i)
    if (cited) return +cited[1]
    const nums = l.match(/\d+/g)
    return nums ? +nums[nums.length - 1] : NaN
  }).filter(Number.isFinite)
  const r = hIndex(counts)
  const years = Math.max(1, now - (Number(first) || now) + 1)
  const W = 520, H = 220, n = r.sorted.length, max = Math.max(1, r.sorted[0] ?? 1)
  const x = (i: number) => 40 + (i / Math.max(1, n)) * (W - 50)
  const y = (v: number) => H - 25 - (v / max) * (H - 40)

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-sm"><span>{t('Daftar publikasi: satu per baris, jumlah sitasi = angka terakhir di baris (bisa salin tabel dari Google Scholar atau Excel)', 'Publications: one per line, citations = the last number on the line (copy a table from Google Scholar or Excel)')}</span>
        <textarea rows={8} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={text} onChange={(e) => setText(e.target.value)} /></label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><Field label={t('Tahun publikasi pertama', 'Year of first publication')} value={first} onChange={setFirst} hint={t('untuk m-quotient', 'for the m-quotient')} /></div>
      <Stats cols={4}>
        <Stat label="h-index" value={r.h} tone="good" sub={t(`${r.h} artikel dengan ≥ ${r.h} sitasi`, `${r.h} papers with ≥ ${r.h} citations`)} />
        <Stat label="i10-index" value={r.i10} sub={t('artikel dengan ≥ 10 sitasi', 'papers with ≥ 10 citations')} />
        <Stat label="g-index" value={r.g} sub={t('g artikel teratas punya ≥ g² sitasi', 'top g papers have ≥ g² citations')} />
        <Stat label={t('Total sitasi', 'Total citations')} value={r.total} sub={t(`${n} publikasi · rata-rata ${fmt(n ? r.total / n : 0, 1)}`, `${n} papers · mean ${fmt(n ? r.total / n : 0, 1)}`)} />
      </Stats>
      <Stats cols={2}>
        <Stat label="m-quotient" value={fmt(r.h / years, 2)} sub={t(`h ÷ ${years} tahun sejak publikasi pertama`, `h ÷ ${years} years since the first paper`)} />
        <Stat label={t('Butuh untuk h + 1', 'Needed for h + 1')} value={n ? t(`${r.sorted.slice(0, r.h + 1).reduce((a, c) => a + Math.max(0, r.h + 1 - c), 0) + (n <= r.h ? r.h + 1 : 0)} sitasi lagi`, `${r.sorted.slice(0, r.h + 1).reduce((a, c) => a + Math.max(0, r.h + 1 - c), 0) + (n <= r.h ? r.h + 1 : 0)} more citations`) : '–'} sub={t(`di ${r.h + 1} artikel teratas`, `on the top ${r.h + 1} papers`)} />
      </Stats>
      {n > 0 && <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl border" role="img" aria-label={t('Kurva sitasi', 'Citation curve')}>
        <rect x={x(0)} y={y(Math.min(r.h, max))} width={x(r.h) - x(0)} height={H - 25 - y(Math.min(r.h, max))} className="fill-brand-2/15 stroke-brand-2" strokeDasharray="4 3" />
        {r.sorted.map((c, i) => <rect key={i} x={x(i) + 1} y={y(c)} width={Math.max(1, (W - 50) / n - 2)} height={H - 25 - y(c)} className={i < r.h ? 'fill-brand-2' : 'fill-muted-foreground/40'} />)}
        <line x1="40" x2={W - 10} y1={H - 25} y2={H - 25} className="stroke-muted-foreground" />
        <text x="36" y={y(max) + 4} textAnchor="end" fontSize="10" className="fill-muted-foreground">{max}</text><text x="36" y={H - 22} textAnchor="end" fontSize="10" className="fill-muted-foreground">0</text>
        <text x={x(r.h)} y={H - 8} textAnchor="middle" fontSize="11" className="fill-foreground">h = {r.h}</text>
      </svg>}
      <Note>{t('h-index = jumlah h terbesar sehingga h artikel masing-masing disitasi minimal h kali (Hirsch, 2005). Angkanya bergantung pada sumber sitasi: Google Scholar biasanya lebih tinggi dari Scopus atau Web of Science, jadi sebutkan sumbernya saat melaporkan.', 'h-index = the largest h such that h papers each have at least h citations (Hirsch, 2005). It depends on the citation source: Google Scholar usually reads higher than Scopus or Web of Science, so name the source when reporting.')}</Note>
    </div>
  )
}
