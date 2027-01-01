import { useState } from 'react'
import { FileSpreadsheet, Plus, Printer, X } from 'lucide-react'
import { Field, Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'

// Character observation: the 8 graduate-profile dimensions (Permendikdasmen
// 13/2025) or the 6 Profil Pelajar Pancasila dimensions, each with a few
// observable behaviours in our own words; every student gets a level per
// dimension plus an anecdotal note, a description is written from the
// strongest and weakest dimensions, and the class recap counts levels.

type Fw = 'lulusan' | 'p5'
type Lv = 0 | 1 | 2 | 3
interface Kid { id: string; name: string; marks: Record<string, Lv>; note: string }
interface S { fw: Fw; kelas: string; periode: string; kids: Kid[] }
type Dim = { id: string; name: [string, string]; look: [string, string] }

const DIMS: Record<Fw, Dim[]> = {
  lulusan: [
    { id: 'iman', name: ['Keimanan dan ketakwaan', 'Faith and devotion'], look: ['beribadah tertib, jujur, santun, peduli sesama dan lingkungan', 'worships regularly, honest, polite, cares for others and nature'] },
    { id: 'warga', name: ['Kewargaan', 'Citizenship'], look: ['menaati aturan kelas, menghargai perbedaan, ikut menjaga kebersihan sekolah', 'follows class rules, respects differences, helps keep the school clean'] },
    { id: 'nalar', name: ['Penalaran kritis', 'Critical reasoning'], look: ['bertanya, memeriksa informasi, memberi alasan atas pendapat', 'asks questions, checks information, gives reasons for opinions'] },
    { id: 'kreatif', name: ['Kreativitas', 'Creativity'], look: ['mencoba cara baru, mengusulkan gagasan, menghasilkan karya sendiri', 'tries new ways, proposes ideas, makes original work'] },
    { id: 'kolab', name: ['Kolaborasi', 'Collaboration'], look: ['bekerja sama dalam kelompok, berbagi tugas, membantu teman', 'works in groups, shares tasks, helps friends'] },
    { id: 'mandiri', name: ['Kemandirian', 'Independence'], look: ['menyelesaikan tugas tanpa disuruh, mengatur waktu, bertanggung jawab', 'finishes tasks unprompted, manages time, takes responsibility'] },
    { id: 'sehat', name: ['Kesehatan', 'Health'], look: ['menjaga kebersihan diri, aktif bergerak, memilih makanan sehat', 'keeps clean, stays active, chooses healthy food'] },
    { id: 'komun', name: ['Komunikasi', 'Communication'], look: ['menyampaikan pendapat dengan jelas, mendengarkan, menulis runtut', 'speaks clearly, listens, writes in order'] },
  ],
  p5: [
    { id: 'iman', name: ['Beriman, bertakwa kepada Tuhan YME, dan berakhlak mulia', 'Faithful and of noble character'], look: ['beribadah tertib, jujur, santun, peduli sesama dan lingkungan', 'worships regularly, honest, polite, cares for others and nature'] },
    { id: 'bineka', name: ['Berkebinekaan global', 'Global diversity'], look: ['menghargai budaya dan pendapat yang berbeda', 'respects other cultures and views'] },
    { id: 'gotong', name: ['Bergotong royong', 'Mutual cooperation'], look: ['bekerja sama, berbagi, peduli pada kelompok', 'cooperates, shares, cares for the group'] },
    { id: 'mandiri', name: ['Mandiri', 'Independent'], look: ['mengatur diri, bertanggung jawab atas tugas', 'self-directed, responsible for tasks'] },
    { id: 'nalar', name: ['Bernalar kritis', 'Critical thinking'], look: ['bertanya, menganalisis, memberi alasan', 'asks, analyses, gives reasons'] },
    { id: 'kreatif', name: ['Kreatif', 'Creative'], look: ['menghasilkan gagasan dan karya orisinal', 'produces original ideas and work'] },
  ],
}
const LV: [string, string, string][] = [['BB', 'Belum berkembang', 'Not yet'], ['MB', 'Mulai berkembang', 'Emerging'], ['BSH', 'Berkembang sesuai harapan', 'As expected'], ['SB', 'Sangat berkembang', 'Exceeding']]

function describe(k: Kid, dims: Dim[], en: boolean) {
  const rated = dims.filter((d) => k.marks[d.id] !== undefined)
  if (!rated.length) return ''
  const name = (d: Dim) => (en ? d.name[1] : d.name[0]).toLowerCase()
  const top = rated.filter((d) => k.marks[d.id] === 3)
  const ok = rated.filter((d) => k.marks[d.id] === 2)
  const low = rated.filter((d) => k.marks[d.id] <= 1)
  const join = (xs: Dim[]) => { const n = xs.map(name); return n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} ${en ? 'and' : 'dan'} ${n[n.length - 1]}` }
  const first = k.name.split(' ')[0]
  const parts: string[] = []
  if (en) {
    if (top.length) parts.push(`${first} stands out in ${join(top)}.`)
    if (ok.length) parts.push(`${top.length ? 'Also' : first} develops as expected in ${join(ok)}.`)
    if (low.length) parts.push(`Needs more guidance and practice in ${join(low)}.`)
  } else {
    if (top.length) parts.push(`Ananda ${first} menonjol dalam ${join(top)}.`)
    if (ok.length) parts.push(`${top.length ? 'Ananda juga' : `Ananda ${first}`} berkembang sesuai harapan dalam ${join(ok)}.`)
    if (low.length) parts.push(`Perlu bimbingan dan pembiasaan lebih lanjut dalam ${join(low)}.`)
  }
  return [parts.join(' '), k.note.trim()].filter(Boolean).join(' ')
}

export default function Sikap() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('penilaian-sikap-dan-karakter', () => ({ fw: 'lulusan', kelas: 'VIII-A', periode: 'Semester Ganjil 2026/2027', kids: [
    { id: rowId(), name: 'Adinda Putri', marks: { iman: 3, warga: 2, nalar: 3, kreatif: 2, kolab: 3, mandiri: 2, sehat: 2, komun: 3 }, note: 'Sering memimpin diskusi kelompok dengan sabar.' },
    { id: rowId(), name: 'Bagas Pratama', marks: { iman: 2, warga: 1, nalar: 2, kolab: 2, mandiri: 1 }, note: '' },
    { id: rowId(), name: 'Citra Lestari', marks: {}, note: '' },
  ] as Kid[] }))
  const [at, setAt] = useState(0)
  const [newName, setNewName] = useState('')
  const dims = DIMS[s.fw]
  const k = s.kids[Math.min(at, s.kids.length - 1)]
  const setKid = (patch: Partial<Kid>) => k && setS({ ...s, kids: s.kids.map((x) => (x.id === k.id ? { ...x, ...patch } : x)) })
  const add = () => { const n = newName.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean); if (!n.length) return; setS({ ...s, kids: [...s.kids, ...n.map((name) => ({ id: rowId(), name, marks: {}, note: '' }))] }); setNewName('') }
  const lvl = (i: Lv | undefined) => (i === undefined ? '' : LV[i][0])
  const head = [t('Nama', 'Name'), ...dims.map((d) => t(...d.name)), t('Deskripsi', 'Description')]
  const rows = s.kids.map((x) => [x.name, ...dims.map((d) => lvl(x.marks[d.id])), describe(x, dims, en)])
  const e = escapeHtml
  const print = (all: boolean) => printHtml(t('Penilaian sikap & karakter', 'Character assessment'), (all ? s.kids : k ? [k] : []).map((x) => `<section style="break-inside:avoid;margin-bottom:18px"><h1>${e(x.name)}</h1><p>${e(s.kelas)} · ${e(s.periode)}</p><table>${dims.map((d) => `<tr><td style="width:45%">${e(t(...d.name))}</td>${LV.map((l, i) => `<td style="text-align:center;${x.marks[d.id] === i ? 'font-weight:700;background:#e5e5e5' : 'color:#aaa'}">${l[0]}</td>`).join('')}</tr>`).join('')}</table><p style="color:#000">${e(describe(x, dims, en))}</p></section>`).join('') + `<p>${LV.map((l) => `${l[0]} = ${en ? l[2] : l[1]}`).join(' · ')}</p>`)
  const excel = () => saveXlsx(`sikap-${s.kelas}.xlsx`, [{ name: t('Sikap', 'Character'), rows: [head, ...rows] }])

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('Kelas', 'Class')} numeric={false} value={s.kelas} onChange={(v) => setS({ ...s, kelas: v })} />
        <Field label={t('Periode', 'Period')} numeric={false} value={s.periode} onChange={(v) => setS({ ...s, periode: v })} />
      </div>
      <Segmented label={t('Kerangka', 'Framework')} value={s.fw} options={[{ value: 'lulusan', label: t('8 dimensi profil lulusan (2025)', '8 graduate-profile dimensions (2025)') }, { value: 'p5', label: t('6 dimensi Profil Pelajar Pancasila', '6 Pancasila student profile dimensions') }]} onChange={(v) => setS({ ...s, fw: v as Fw })} />
      <div className="flex flex-wrap gap-1.5">
        {s.kids.map((x, i) => { const n = dims.filter((d) => x.marks[d.id] !== undefined).length; return <button key={x.id} type="button" onClick={() => setAt(i)} className={`h-9 rounded-lg border px-3 text-sm ${x.id === k?.id ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{x.name} <span className="text-xs opacity-60">{n}/{dims.length}</span></button> })}
      </div>
      <div className="flex gap-2"><input className="h-10 min-w-0 flex-1 rounded-lg border bg-background px-3 text-sm" value={newName} placeholder={t('Tambah siswa (bisa beberapa, pisah koma atau baris)', 'Add students (several, comma or line separated)')} onChange={(ev) => setNewName(ev.target.value)} onKeyDown={(ev) => ev.key === 'Enter' && add()} />
        <button type="button" onClick={add} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah', 'Add')}</button></div>
      {k && (
        <div className="space-y-3 rounded-xl border p-4">
          <div className="flex items-center gap-2"><p className="font-medium">{k.name}</p><span className="flex-1" />
            <button type="button" onClick={() => { setS({ ...s, kids: s.kids.filter((x) => x.id !== k.id) }); setAt(0) }} aria-label={t('Hapus siswa', 'Remove student')} className="text-muted-foreground"><X className="size-4" /></button></div>
          {dims.map((d) => (
            <div key={d.id} className="flex flex-wrap items-center gap-2 border-t pt-2">
              <div className="min-w-0 flex-1 basis-60"><p className="text-sm">{t(...d.name)}</p><p className="text-xs text-muted-foreground">{t(...d.look)}</p></div>
              <div className="flex gap-1">{LV.map((l, i) => <button key={l[0]} type="button" title={en ? l[2] : l[1]} onClick={() => setKid({ marks: { ...k.marks, [d.id]: i as Lv } })} className={`h-8 w-12 rounded-md border text-xs font-medium ${k.marks[d.id] === i ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{l[0]}</button>)}</div>
            </div>
          ))}
          <label className="block space-y-1 border-t pt-2 text-sm"><span>{t('Catatan anekdot (kejadian yang diamati)', 'Anecdotal note (what was observed)')}</span><textarea rows={2} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" value={k.note} onChange={(ev) => setKid({ note: ev.target.value })} /></label>
          {describe(k, dims, en) && <p className="rounded-lg bg-muted/50 p-3 text-sm italic">{describe(k, dims, en)}</p>}
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border"><table className="w-full text-xs">
        <thead><tr className="bg-muted/50"><th className="p-2 text-left">{t('Rekap kelas', 'Class recap')}</th>{LV.map((l) => <th key={l[0]} className="p-2">{l[0]}</th>)}</tr></thead>
        <tbody>{dims.map((d) => <tr key={d.id} className="border-t"><td className="p-2">{t(...d.name)}</td>{LV.map((l, i) => <td key={l[0]} className="p-2 text-center tabular-nums">{s.kids.filter((x) => x.marks[d.id] === i).length || ''}</td>)}</tr>)}</tbody>
      </table></div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => print(false)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t(`Cetak ${k?.name ?? ''}`, `Print ${k?.name ?? ''}`)}</button>
        <button type="button" onClick={() => print(true)} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t(`Cetak semua (${s.kids.length})`, `Print all (${s.kids.length})`)}</button>
        <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Note>{t('Delapan dimensi profil lulusan mengikuti Permendikdasmen 13/2025; contoh perilaku ditulis sendiri sebagai panduan pengamatan, sesuaikan dengan sekolahmu. BB/MB/BSH/SB = belum, mulai, sesuai harapan, sangat berkembang.', 'The eight graduate-profile dimensions follow Permendikdasmen 13/2025; the example behaviours are our own observation guide, adjust them to your school. BB/MB/BSH/SB = not yet, emerging, as expected, exceeding.')}</Note>
    </div>
  )
}
