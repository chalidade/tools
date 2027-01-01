import { useState } from 'react'
import { FileSpreadsheet, Printer } from 'lucide-react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml, saveXlsx } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { ALL, AREAS, URGENT, decode, encode } from './items'

// Problem checklist (DCM-style) for counsellors: a student ticks the
// statements that fit them (64 in 8 areas, our own wording), sees their
// areas, and hands the counsellor a short code or a printout; the
// counsellor pastes the class's codes for a recap per student and area,
// the most ticked items, students to call first; or prints a blank form.

type Mode = 'isi' | 'rekap' | 'cetak'

export default function Dcm() {
  const t = useT()
  const [mode, setMode] = useState<Mode>('isi')
  const [name, setName] = useState('')
  const [kelas, setKelas] = useState('')
  const [ticks, setTicks] = useState<Set<number>>(new Set())
  const [codes, setCodes] = useSaved<string>('daftar-cek-masalah-dcm', () => [encode('Adinda P.', '8A', new Set([0, 2, 26, 49, 50, 52, 56, 57])), encode('Bagas P.', '8A', new Set([8, 9, 13, 16, 17, 21, 23, 33, 34, 36, 38, 48, 51, 54])), encode('Citra L.', '8A', new Set([32, 35, 41, 43, 44, 47]))].join('\n'))
  const toggle = (i: number) => { const n = new Set(ticks); if (n.has(i)) n.delete(i); else n.add(i); setTicks(n) }
  const perArea = (ts: Set<number>) => AREAS.map((_, ai) => [...ts].filter((i) => i >> 3 === ai).length)
  const code = encode(name || '-', kelas || '-', ticks)
  const e = escapeHtml
  const rows = codes.split('\n').map((l) => decode(l)).filter((x): x is NonNullable<ReturnType<typeof decode>> => !!x)
  const bad = codes.split('\n').filter((l) => l.trim() && !decode(l)).length
  const classArea = AREAS.map((_, ai) => rows.reduce((a, r) => a + perArea(r.ticks)[ai], 0))
  const itemCount = ALL.map((it) => ({ ...it, n: rows.filter((r) => r.ticks.has(it.idx)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n)
  const priority = rows.map((r) => ({ r, score: r.ticks.size + (URGENT.some((u) => r.ticks.has(u)) ? 100 : 0), heavy: AREAS.filter((_, ai) => perArea(r.ticks)[ai] >= 4).map((a) => t(...a.name)) })).sort((a, b) => b.score - a.score)
  const printMine = () => printHtml(t('Daftar cek masalah', 'Problem checklist'), `<h1>${t('Daftar Cek Masalah', 'Problem Checklist')}</h1><p>${e(name)} · ${e(kelas)} · ${ticks.size} ${t('pernyataan dicentang', 'items ticked')}</p>${AREAS.map((a, ai) => { const its = a.items.map((it, ii) => [ai * 8 + ii, it] as const).filter(([i]) => ticks.has(i)); return its.length ? `<h2>${e(t(...a.name))} (${its.length})</h2><ul>${its.map(([i, it]) => `<li>${i + 1}. ${e(t(...it))}</li>`).join('')}</ul>` : '' }).join('')}<p style="font-family:monospace;color:#000">${e(code)}</p>`)
  const printBlank = () => printHtml(t('Angket daftar cek masalah', 'Problem checklist form'), `<style>.it{display:flex;gap:6px;padding:2px 0;border-bottom:1px dotted #ccc}.b{width:11px;height:11px;border:1px solid #000;flex:none;margin-top:1px}.cols{columns:2;column-gap:10mm}h2{break-after:avoid}</style><h1>${t('Daftar Cek Masalah', 'Problem Checklist')}</h1><p style="color:#000">${t('Nama', 'Name')}: ……………………………… ${t('Kelas', 'Class')}: ………… ${t('Tanggal', 'Date')}: …………</p><p>${t('Centang pernyataan yang sesuai dengan keadaanmu akhir-akhir ini. Jawaban dijaga kerahasiaannya oleh guru BK.', 'Tick the statements that fit you lately. Your answers are kept confidential by the counsellor.')}</p><div class="cols">${AREAS.map((a, ai) => `<h2>${e(t(...a.name))}</h2>${a.items.map((it, ii) => `<div class="it"><span class="b"></span><span>${ai * 8 + ii + 1}. ${e(t(...it))}</span></div>`).join('')}`).join('')}</div>`)
  const excel = () => saveXlsx('rekap-dcm.xlsx', [
    { name: t('Per siswa', 'Per student'), rows: [[t('Nama', 'Name'), t('Kelas', 'Class'), ...AREAS.map((a) => t(...a.name)), t('Jumlah', 'Total'), t('Butir', 'Items')], ...rows.map((r) => [r.name, r.kelas, ...perArea(r.ticks), r.ticks.size, [...r.ticks].map((i) => i + 1).join(', ')])] },
    { name: t('Per butir', 'Per item'), rows: [['No', t('Bidang', 'Area'), t('Pernyataan', 'Statement'), t('Siswa', 'Students')], ...itemCount.map((x) => [x.idx + 1, t(...AREAS[x.area].name), t(...x.text), x.n])] },
  ])

  return (
    <div className="space-y-5">
      <Segmented label={t('Mode', 'Mode')} value={mode} options={[{ value: 'isi', label: t('siswa mengisi', 'student fills in') }, { value: 'rekap', label: t('rekap guru BK', 'counsellor recap') }, { value: 'cetak', label: t('angket kertas', 'paper form') }]} onChange={(v) => setMode(v as Mode)} />
      {mode === 'isi' && <>
        <div className="grid grid-cols-2 gap-3"><Field label={t('Nama', 'Name')} numeric={false} value={name} onChange={setName} /><Field label={t('Kelas', 'Class')} numeric={false} value={kelas} onChange={setKelas} /></div>
        <p className="text-sm text-muted-foreground">{t('Centang pernyataan yang sesuai dengan keadaanmu akhir-akhir ini. Tidak ada jawaban benar atau salah.', 'Tick the statements that fit you lately. There are no right or wrong answers.')}</p>
        {AREAS.map((a, ai) => (
          <div key={a.id} className="rounded-xl border p-3">
            <p className="mb-1 text-sm font-medium">{t(...a.name)} <span className="text-xs text-muted-foreground">({perArea(ticks)[ai]})</span></p>
            <div className="grid gap-1 sm:grid-cols-2">{a.items.map((it, ii) => { const i = ai * 8 + ii; return <label key={i} className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={ticks.has(i)} onChange={() => toggle(i)} /><span>{i + 1}. {t(...it)}</span></label> })}</div>
          </div>
        ))}
        {ticks.size > 0 && <div className="space-y-2 rounded-xl border p-3">
          <p className="text-sm font-medium">{t(`Kamu mencentang ${ticks.size} pernyataan.`, `You ticked ${ticks.size} statements.`)}</p>
          <div className="flex flex-wrap gap-1.5 text-xs">{AREAS.map((a, ai) => perArea(ticks)[ai] > 0 && <span key={a.id} className="rounded border px-2 py-0.5">{t(...a.name)}: {perArea(ticks)[ai]}</span>)}</div>
          {URGENT.some((u) => ticks.has(u)) && <p className="rounded-lg bg-amber-500/15 p-2 text-sm text-amber-700 dark:text-amber-400">{t('Terima kasih sudah jujur. Ceritakan perasaanmu kepada guru BK, wali kelas atau orang dewasa yang kamu percaya secepatnya — kamu tidak sendirian.', 'Thank you for being honest. Please talk to your counsellor, homeroom teacher or an adult you trust soon — you are not alone.')}</p>}
          <p className="text-xs text-muted-foreground">{t('Kirim kode ini ke guru BK (atau cetak):', 'Send this code to your counsellor (or print):')}</p>
          <div className="flex items-center gap-2"><code className="min-w-0 flex-1 truncate rounded bg-muted px-2 py-1 text-xs">{code}</code><CopyButton text={code} /></div>
          <button type="button" onClick={printMine} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak jawabanku', 'Print my answers')}</button>
        </div>}
      </>}
      {mode === 'rekap' && <>
        <label className="block space-y-1 text-sm"><span>{t(`Kode jawaban siswa, satu per baris (${rows.length} terbaca${bad ? `, ${bad} tidak valid` : ''})`, `Student codes, one per line (${rows.length} read${bad ? `, ${bad} invalid` : ''})`)}</span>
          <textarea rows={5} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={codes} onChange={(ev) => setCodes(ev.target.value)} /></label>
        <Stats cols={3}>
          <Stat label={t('Siswa', 'Students')} value={rows.length} />
          <Stat label={t('Rata-rata butir per siswa', 'Average items per student')} value={rows.length ? (rows.reduce((a, r) => a + r.ticks.size, 0) / rows.length).toFixed(1) : '–'} />
          <Stat label={t('Bidang terbanyak', 'Top area')} value={rows.length ? t(...AREAS[classArea.indexOf(Math.max(...classArea))].name) : '–'} />
        </Stats>
        <div className="overflow-x-auto rounded-xl border"><table className="w-full text-xs">
          <thead><tr className="bg-muted/50"><th className="p-2 text-left">{t('Prioritas · nama', 'Priority · name')}</th>{AREAS.map((a) => <th key={a.id} className="p-2">{t(...a.name)}</th>)}<th className="p-2">Σ</th></tr></thead>
          <tbody>{priority.map(({ r }, k) => { const pa = perArea(r.ticks); const urgent = URGENT.some((u) => r.ticks.has(u)); return <tr key={k} className="border-t"><td className="p-2">{k + 1}. {r.name} <span className="text-muted-foreground">{r.kelas}</span>{urgent && <span className="ml-1 rounded bg-red-500/20 px-1 text-red-500">{t('segera', 'urgent')}</span>}</td>{pa.map((n, ai) => <td key={ai} className={`p-2 text-center tabular-nums ${n >= 4 ? 'bg-red-500/15 font-bold text-red-500' : n >= 2 ? 'bg-amber-500/10' : ''}`}>{n || ''}</td>)}<td className="p-2 text-center font-medium">{r.ticks.size}</td></tr> })}
            <tr className="border-t-2 font-medium"><td className="p-2">{t('Kelas', 'Class')}</td>{classArea.map((n, ai) => <td key={ai} className="p-2 text-center">{n}</td>)}<td className="p-2 text-center">{classArea.reduce((a, b) => a + b, 0)}</td></tr></tbody>
        </table></div>
        <div className="space-y-1"><p className="text-sm font-medium">{t('Butir paling banyak dicentang', 'Most ticked statements')}</p>{itemCount.slice(0, 10).map((x) => <p key={x.idx} className="text-sm"><span className="mr-2 inline-block w-8 rounded bg-muted text-center text-xs tabular-nums">{x.n}</span>{x.idx + 1}. {t(...x.text)} <span className="text-xs text-muted-foreground">· {t(...AREAS[x.area].name)}</span></p>)}</div>
        <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><FileSpreadsheet className="size-4" />{t('Rekap Excel', 'Recap to Excel')}</button>
      </>}
      {mode === 'cetak' && <div className="space-y-3"><p className="text-sm">{t('64 pernyataan dalam 8 bidang, dua kolom, untuk diisi di kertas. Hasilnya bisa diketik lewat mode "siswa mengisi" untuk dapat kodenya.', '64 statements in 8 areas, two columns, to fill in on paper. Type the answers into "student fills in" to get the code.')}</p>
        <button type="button" onClick={printBlank} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak angket kosong', 'Print blank form')}</button></div>}
      <Note>{t('Pernyataan ditulis sendiri untuk situs ini, terinspirasi bentuk daftar cek masalah yang biasa dipakai BK, bukan salinan instrumen berhak cipta. Bidang dengan 4 centang atau lebih ditandai merah; butir tentang perundungan dan keinginan mengakhiri hidup selalu diprioritaskan. Kode jawaban tidak dikirim ke mana pun oleh situs ini.', 'The statements were written for this site, inspired by the problem checklists counsellors use, not copied from a copyrighted instrument. Areas with 4 or more ticks are marked red; the items on bullying and not wanting to live always go first. This site sends the codes nowhere.')}</Note>
    </div>
  )
}
