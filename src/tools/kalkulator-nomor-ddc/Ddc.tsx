import { useState } from 'react'
import { Search } from 'lucide-react'
import { Note, inputCls } from '@/components/tool/Form'
import { CopyButton } from '@/components/tool/CopyButton'
import { useT } from '@/lib/i18n'
import { AREAS, DIVISIONS, STD, SUBJECTS, addStd, divisionOf } from './ddc'

// A pocket DDC guide: find a number by subject (Indonesian or English),
// browse 10 classes × 10 divisions, and build a number with a Table 1
// standard subdivision and, after -09, a Table 2 area — plus the call
// number it gives with the author and title.

export default function Ddc() {
  const t = useT()
  const [q, setQ] = useState('')
  const [cls, setCls] = useState('3')
  const [base, setBase] = useState('370')
  const [std, setStd] = useState('09')
  const [area, setArea] = useState('598')
  const [author, setAuthor] = useState('Tilaar')
  const [title, setTitle] = useState('Pendidikan nasional')
  const qq = q.trim().toLowerCase()
  const hits = qq ? SUBJECTS.filter(([n, i, e]) => n.toLowerCase().startsWith(qq) || i.toLowerCase().includes(qq) || e.toLowerCase().includes(qq)).slice(0, 12) : []
  const built = addStd(base, std, area)
  const num = std ? built : base.trim()
  const call = num ? [num, (author.trim().split(/\s+/).pop() ?? '').replace(/[^\p{L}]/gu, '').slice(0, 3).replace(/^./, (c) => c.toUpperCase()), (title.trim().match(/\p{L}/u)?.[0] ?? '').toLowerCase()].filter(Boolean).join(' ') : ''
  const div = divisionOf(num)

  return (
    <div className="space-y-5">
      <div className="relative"><Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" /><input className={`${inputCls} pl-9`} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Cari subjek: resep, fikih, sejarah Indonesia, pemrograman…', 'Search a subject: cookery, fiqh, history of Indonesia, programming…')} aria-label={t('Cari subjek', 'Search subject')} /></div>
      {qq && <div className="divide-y rounded-xl border">{hits.map(([n, i, e]) => <button key={n + i} type="button" onClick={() => { setBase(n.split(' ').join('')); setQ('') }} className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-muted/40"><span className="w-24 font-mono font-semibold text-brand-2">{n}</span><span className="flex-1">{t(i, e)}</span></button>)}{!hits.length && <p className="p-3 text-sm text-muted-foreground">{t('Tidak ketemu; coba telusuri kelas di bawah.', 'Nothing found; browse the classes below.')}</p>}</div>}
      <div className="space-y-2">
        <div className="text-sm font-medium">{t('Telusuri 10 kelas utama', 'Browse the 10 main classes')}</div>
        <div className="flex flex-wrap gap-1.5">{'0123456789'.split('').map((c) => <button key={c} type="button" onClick={() => setCls(c)} className={`h-9 rounded-lg border px-3 font-mono text-sm ${cls === c ? 'border-brand-2 text-brand-2' : ''}`}>{c}00</button>)}</div>
        <div className="grid gap-1 sm:grid-cols-2">{'0123456789'.split('').map((d) => { const n = `${cls}${d}0`; return <button key={n} type="button" onClick={() => setBase(n)} className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-left text-sm ${base === n ? 'border-brand-2' : ''}`}><span className="font-mono font-semibold">{n}</span><span>{t(...DIVISIONS[n])}</span></button> })}</div>
      </div>
      <div className="space-y-3 rounded-xl border p-3">
        <div className="text-sm font-medium">{t('Rakit nomor', 'Build a number')}</div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-sm"><span>{t('Nomor dasar', 'Base number')}</span><input className={`${inputCls} font-mono`} value={base} onChange={(e) => setBase(e.target.value)} /></label>
          <label className="space-y-1 text-sm"><span>{t('Subdivisi standar (Tabel 1)', 'Standard subdivision (Table 1)')}</span><select className={inputCls} value={std} onChange={(e) => setStd(e.target.value)}><option value="">{t('— tanpa —', '— none —')}</option>{STD.map(([c, i, e]) => <option key={c} value={c}>-{c} {t(i, e)}</option>)}</select></label>
          <label className="space-y-1 text-sm"><span>{t('Wilayah (Tabel 2, setelah -09)', 'Area (Table 2, after -09)')}</span><select className={inputCls} value={area} disabled={std !== '09'} onChange={(e) => setArea(e.target.value)}><option value="">{t('— tanpa —', '— none —')}</option>{AREAS.map(([c, i, e]) => <option key={c} value={c}>-{c} {t(i, e)}</option>)}</select></label>
          <label className="space-y-1 text-sm"><span>{t('Pengarang', 'Author')}</span><input className={inputCls} value={author} onChange={(e) => setAuthor(e.target.value)} /></label>
          <label className="space-y-1 text-sm sm:col-span-2"><span>{t('Judul', 'Title')}</span><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        </div>
        <div className="flex flex-wrap items-center gap-4 rounded-lg bg-muted/30 p-3">
          <div><div className="text-xs text-muted-foreground">{t('Nomor kelas', 'Class number')}</div><div className="font-mono text-2xl font-bold" data-testid="ddc">{num || '—'}</div>{div && <div className="text-xs text-muted-foreground">{t(...div)}</div>}</div>
          <div><div className="text-xs text-muted-foreground">{t('Nomor panggil', 'Call number')}</div><div className="font-mono text-2xl font-bold">{call || '—'}</div></div>
          {num && <CopyButton text={num} />}
        </div>
      </div>
      <Note>{t('Aturan rakit: buang nol di akhir nomor dasar, tambahkan angka subdivisi, titik setelah digit ketiga (370 + 09 + 598 = 370.959 8). Beberapa bagan memakai nol tambahan atau aturan khusus, jadi cocokkan dengan bagan DDC edisi yang dipakai perpustakaanmu. Notasi 2X untuk Islam mengikuti perluasan yang lazim di perpustakaan Indonesia. Nama kelas ditulis ringkas dengan kata-kata kami sendiri.', 'Building rule: drop the base number\'s trailing zeros, append the subdivision, put the point after the third digit (370 + 09 + 598 = 370.959 8). Some schedules use extra zeros or special rules, so check the DDC edition your library uses. The 2X notation for Islam follows the expansion common in Indonesian libraries. Class names are short paraphrases in our own words.')}</Note>
    </div>
  )
}
