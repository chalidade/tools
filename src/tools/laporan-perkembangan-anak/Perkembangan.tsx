import { useState } from 'react'
import { Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'
import { FRAMEWORKS, LEVELS, narrative, type Level } from './indikator'

// PAUD / kindergarten progress report: school, class, semester and
// teacher; a list of children; for each child the indicators of every
// element rated BB / MB / BSH / BSB → a narrative paragraph per element
// (strengths first, then what to practise) plus the teacher's own note,
// printed as an A4 report with signature lines.

interface Child { id: string; name: string; marks: Record<string, Level | ''>; notes: Record<string, string> }
interface S { fw: 'merdeka' | 'k13'; school: string; cls: string; sem: string; year: string; teacher: string; head: string; children: Child[]; cur: string }
const blank = (name: string): Child => ({ id: rowId(), name, marks: {}, notes: {} })

export default function Perkembangan() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('laporan-perkembangan-anak', () => { const c = [blank('Aisyah'), blank('Bima')]; return { fw: 'merdeka', school: 'TK Tunas Ceria', cls: 'B1', sem: '1', year: '2026/2027', teacher: '', head: '', children: c, cur: c[0].id } })
  const [newName, setNewName] = useState('')
  const groups = FRAMEWORKS[s.fw]
  const child = s.children.find((c) => c.id === s.cur) ?? s.children[0]
  const key = (g: string, i: number) => `${s.fw}:${g}:${i}`
  const setChild = (c: Child) => setS({ ...s, children: s.children.map((x) => (x.id === c.id ? c : x)) })
  const text = (c: Child, g: (typeof groups)[number]) => [narrative(c.name || '…', g.items, g.items.map((_, i) => c.marks[key(g.id, i)] ?? ''), en), c.notes[`${s.fw}:${g.id}`] ?? ''].filter(Boolean).join(' ')
  const filled = (c: Child) => groups.reduce((a, g) => a + g.items.filter((_, i) => c.marks[key(g.id, i)]).length, 0)
  const total = groups.reduce((a, g) => a + g.items.length, 0)

  const print = (all: boolean) => {
    const e = escapeHtml
    const list = all ? s.children : child ? [child] : []
    printHtml(t('Laporan perkembangan anak', 'Child progress report'), `<style>.r{break-after:page}.r:last-child{break-after:auto}</style>${list.map((c) => `<div class="r"><h1 style="text-align:center">${t('LAPORAN PERKEMBANGAN ANAK', 'CHILD PROGRESS REPORT')}</h1><p style="text-align:center">${e(s.school)}</p><table><tr><th style="width:25%">${t('Nama', 'Name')}</th><td>${e(c.name)}</td><th style="width:20%">${t('Kelompok', 'Class')}</th><td>${e(s.cls)}</td></tr><tr><th>Semester</th><td>${e(s.sem)}</td><th>${t('Tahun ajaran', 'School year')}</th><td>${e(s.year)}</td></tr></table>${groups.map((g) => `<h2>${e(t(g.name[0], g.name[1]))}</h2><p style="color:#000;text-align:justify">${e(text(c, g)) || '-'}</p>`).join('')}<table style="margin-top:26px"><tr><td style="border:0;text-align:center">${t('Orang tua/wali', 'Parent/guardian')}<br><br><br><br>( ................ )</td><td style="border:0;text-align:center">${t('Guru kelas', 'Class teacher')}<br><br><br><br>( ${e(s.teacher || '................')} )</td><td style="border:0;text-align:center">${t('Kepala sekolah', 'Head teacher')}<br><br><br><br>( ${e(s.head || '................')} )</td></tr></table></div>`).join('')}`)
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Nama sekolah', 'School')} numeric={false} value={s.school} onChange={(v) => setS({ ...s, school: v })} />
        <Field label={t('Kelompok', 'Class')} numeric={false} value={s.cls} onChange={(v) => setS({ ...s, cls: v })} />
        <Field label="Semester" numeric={false} value={s.sem} onChange={(v) => setS({ ...s, sem: v })} />
        <Field label={t('Tahun ajaran', 'School year')} numeric={false} value={s.year} onChange={(v) => setS({ ...s, year: v })} />
        <Field label={t('Guru kelas', 'Class teacher')} numeric={false} value={s.teacher} onChange={(v) => setS({ ...s, teacher: v })} />
        <Field label={t('Kepala sekolah', 'Head teacher')} numeric={false} value={s.head} onChange={(v) => setS({ ...s, head: v })} />
      </div>
      <Segmented label={t('Kerangka', 'Framework')} value={s.fw} options={[{ value: 'merdeka', label: t('Kurikulum Merdeka (3 elemen)', 'Kurikulum Merdeka (3 elements)') }, { value: 'k13', label: t('K13 (6 aspek)', 'K13 (6 aspects)') }]} onChange={(v) => setS({ ...s, fw: v as S['fw'] })} />
      <div className="flex flex-wrap items-center gap-1.5">
        {s.children.map((c) => <button key={c.id} type="button" onClick={() => setS({ ...s, cur: c.id })} className={`h-9 rounded-lg border px-3 text-sm ${child?.id === c.id ? 'bg-brand-fill text-brand-ink' : ''}`}>{c.name || '…'} <span className="text-xs opacity-60">{filled(c)}/{total}</span></button>)}
        <form className="flex gap-1" onSubmit={(e) => { e.preventDefault(); if (!newName.trim()) return; const c = blank(newName.trim()); setS({ ...s, children: [...s.children, c], cur: c.id }); setNewName('') }}>
          <input className={`${inputCls} h-9 w-36 max-w-36 py-1`} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={t('nama anak', 'child name')} aria-label={t('Nama anak baru', 'New child name')} />
          <button type="submit" className="inline-flex h-9 items-center rounded-lg border px-2" aria-label={t('Tambah anak', 'Add child')}><Plus className="size-4" /></button>
        </form>
      </div>
      {child && <>
        <div className="flex items-center gap-2"><input className={`${inputCls} max-w-xs`} value={child.name} onChange={(e) => setChild({ ...child, name: e.target.value })} aria-label={t('Nama anak', 'Child name')} /><button type="button" onClick={() => { const rest = s.children.filter((x) => x.id !== child.id); setS({ ...s, children: rest, cur: rest[0]?.id ?? '' }) }} className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-red-500"><Trash2 className="size-3.5" />{t('hapus anak', 'remove child')}</button></div>
        {groups.map((g) => (
          <div key={g.id} className="space-y-2 rounded-lg border p-3">
            <p className="font-medium">{t(g.name[0], g.name[1])}</p>
            {g.items.map((it, i) => { const k = key(g.id, i); const m = child.marks[k] ?? ''; return (
              <div key={k} className="flex flex-wrap items-center gap-2"><p className="min-w-0 flex-1 basis-56 text-sm">{t(it[0], it[1])}</p>
                <div className="flex gap-1">{LEVELS.map(([lv, id, enl]) => <button key={lv} type="button" title={t(id, enl)} onClick={() => setChild({ ...child, marks: { ...child.marks, [k]: m === lv ? '' : lv } })} className={`h-8 w-12 rounded-md border text-xs font-semibold ${m === lv ? (lv === 'BB' ? 'border-red-500 bg-red-500/20' : lv === 'MB' ? 'border-amber-500 bg-amber-500/20' : 'border-green-500 bg-green-500/20') : ''}`}>{lv}</button>)}</div>
              </div>) })}
            <input className={`${inputCls} h-9 py-1 text-sm`} value={child.notes[`${s.fw}:${g.id}`] ?? ''} onChange={(e) => setChild({ ...child, notes: { ...child.notes, [`${s.fw}:${g.id}`]: e.target.value } })} placeholder={t('catatan guru (ditambahkan di akhir paragraf)', 'teacher note (added to the paragraph)')} aria-label={t('Catatan guru', 'Teacher note')} />
            <p className="rounded-md bg-muted/40 p-2 text-sm italic">{text(child, g) || t('Pilih penilaian untuk membuat narasi.', 'Rate the indicators to build the narrative.')}</p>
          </div>
        ))}
      </>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => print(false)} disabled={!child} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50"><Printer className="size-4" />{t(`Cetak rapor ${child?.name ?? ''}`, `Print ${child?.name ?? ''}’s report`)}</button>
        <button type="button" onClick={() => print(true)} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t(`Cetak semua (${s.children.length} anak)`, `Print all (${s.children.length} children)`)}</button>
      </div>
      <p className="text-xs text-muted-foreground">{LEVELS.map(([lv, id, enl]) => `${lv} = ${t(id, enl)}`).join(' · ')}</p>
      <Note>{t('Indikator di sini contoh dengan kata-kata sendiri, mengikuti pembagian elemen Kurikulum Merdeka PAUD atau aspek K13; sesuaikan dengan STPPA dan modul ajar sekolah. Narasi bisa disunting lewat catatan guru. Data anak tersimpan di perangkat ini saja.', 'The indicators are examples in our own words, following the Kurikulum Merdeka PAUD elements or the K13 aspects; adapt them to your school’s standards and plans. Add to the narrative with the teacher note. Children’s data stays on this device.')}</Note>
    </div>
  )
}
