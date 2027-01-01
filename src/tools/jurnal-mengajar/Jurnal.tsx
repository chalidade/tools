import { useState } from 'react'
import { FileSpreadsheet, Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { escapeHtml, htmlTable, printHtml, saveXlsx, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Teaching journal: one entry per lesson (date, class, subject, lesson
// hours, learning goal, activity, absent students, notes and reflection),
// kept on this device; filtered by month and class, a monthly recap of
// lessons and hours per class and subject, printed or saved to Excel.

interface Entry { id: string; date: string; kelas: string; mapel: string; jp: string; materi: string; kegiatan: string; absen: string; catatan: string }
interface S { guru: string; sekolah: string; entries: Entry[] }

const blank = (prev?: Entry): Entry => ({ id: rowId(), date: todayIso(), kelas: prev?.kelas ?? '', mapel: prev?.mapel ?? '', jp: prev?.jp ?? '2', materi: '', kegiatan: '', absen: '', catatan: '' })

export default function Jurnal() {
  const t = useT()
  const [s, setS] = useSaved<S>('jurnal-mengajar', () => ({
    guru: '', sekolah: '',
    entries: [
      { id: rowId(), date: todayIso(), kelas: '7A', mapel: 'Matematika', jp: '2', materi: 'Bilangan bulat: penjumlahan dan pengurangan', kegiatan: 'Diskusi kelompok dengan garis bilangan, latihan 10 soal', absen: 'Rafi (S)', catatan: 'Sebagian siswa masih bingung tanda negatif; ulang di awal pertemuan berikut.' },
      { id: rowId(), date: todayIso(), kelas: '7B', mapel: 'Matematika', jp: '2', materi: 'Bilangan bulat: penjumlahan dan pengurangan', kegiatan: 'Permainan kartu positif-negatif, latihan mandiri', absen: '', catatan: 'Kelas aktif, target tercapai.' },
    ],
  }))
  const [form, setForm] = useState<Entry>(() => blank(s.entries[0]))
  const [month, setMonth] = useState(todayIso().slice(0, 7))
  const [kelas, setKelas] = useState('')
  const [sure, setSure] = useState('')
  const setF = (k: keyof Entry) => (v: string) => setForm({ ...form, [k]: v })
  const save = () => {
    if (!form.kelas.trim() && !form.materi.trim()) return
    const exists = s.entries.some((e) => e.id === form.id)
    setS({ ...s, entries: exists ? s.entries.map((e) => (e.id === form.id ? form : e)) : [form, ...s.entries] })
    setForm(blank(form))
  }
  const del = (id: string) => { if (sure !== id) { setSure(id); return } setSure(''); setS({ ...s, entries: s.entries.filter((e) => e.id !== id) }) }
  const classes = [...new Set(s.entries.map((e) => e.kelas).filter(Boolean))].sort()
  const shown = s.entries.filter((e) => e.date.startsWith(month) && (!kelas || e.kelas === kelas)).sort((a, b) => b.date.localeCompare(a.date))
  const recap = new Map<string, { n: number; jp: number }>()
  for (const e of shown) { const k = `${e.kelas} · ${e.mapel}`; const r = recap.get(k) ?? { n: 0, jp: 0 }; r.n++; r.jp += num(e.jp); recap.set(k, r) }
  const jp = shown.reduce((a, e) => a + num(e.jp), 0)
  const days = new Set(shown.map((e) => e.date)).size
  const dateText = (d: string) => new Date(d + 'T00:00').toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' })
  const monthText = new Date(month + '-01T00:00').toLocaleDateString(locale(), { month: 'long', year: 'numeric' })
  const head = [t('Tanggal', 'Date'), t('Kelas', 'Class'), t('Mapel', 'Subject'), 'JP', t('Materi / tujuan', 'Topic / goal'), t('Kegiatan', 'Activity'), t('Tidak hadir', 'Absent'), t('Catatan & refleksi', 'Notes & reflection')]
  const rows = [...shown].reverse().map((e) => [e.date, e.kelas, e.mapel, num(e.jp), e.materi, e.kegiatan, e.absen, e.catatan])
  const print = () => printHtml(t('Jurnal mengajar', 'Teaching journal'), `<style>@page{size:A4 landscape}</style><h1>${t('Jurnal Mengajar', 'Teaching Journal')} · ${escapeHtml(monthText)}${kelas ? ` · ${escapeHtml(kelas)}` : ''}</h1><p>${escapeHtml(s.guru)}${s.sekolah ? ` · ${escapeHtml(s.sekolah)}` : ''}</p>${htmlTable(head, rows)}<h2>${t('Rekap', 'Recap')}</h2>${htmlTable([t('Kelas · mapel', 'Class · subject'), t('Pertemuan', 'Lessons'), 'JP'], [...recap].map(([k, r]) => [k, r.n, r.jp]), [], [t('Total', 'Total'), shown.length, jp])}<table style="margin-top:28px;border:0"><tr><td style="border:0;width:60%"></td><td style="border:0;text-align:center">${t('Guru', 'Teacher')}<br><br><br><br>${escapeHtml(s.guru || '(.................................)')}</td></tr></table>`)
  const excel = () => saveXlsx(`jurnal-mengajar-${month}.xlsx`, [{ name: t('Jurnal', 'Journal'), rows: [head, ...rows] }, { name: t('Rekap', 'Recap'), rows: [[t('Kelas · mapel', 'Class · subject'), t('Pertemuan', 'Lessons'), 'JP'], ...[...recap].map(([k, r]) => [k, r.n, r.jp])] }])
  const area = (k: keyof Entry, label: string, ph = '') => (
    <label className="space-y-1 text-sm"><span>{label}</span><textarea rows={2} className={`${inputCls} h-auto py-2`} value={form[k]} placeholder={ph} onChange={(e) => setF(k)(e.target.value)} /></label>
  )

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('Nama guru', 'Teacher')} numeric={false} value={s.guru} onChange={(v) => setS({ ...s, guru: v })} />
        <Field label={t('Sekolah', 'School')} numeric={false} value={s.sekolah} onChange={(v) => setS({ ...s, sekolah: v })} />
      </div>
      <div className="space-y-3 rounded-xl border p-4">
        <p className="text-sm font-medium">{s.entries.some((e) => e.id === form.id) ? t('Ubah catatan', 'Edit entry') : t('Catatan baru', 'New entry')}</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label={t('Tanggal', 'Date')} type="date" numeric={false} value={form.date} onChange={setF('date')} />
          <Field label={t('Kelas', 'Class')} numeric={false} value={form.kelas} onChange={setF('kelas')} placeholder="7A" />
          <Field label={t('Mapel', 'Subject')} numeric={false} value={form.mapel} onChange={setF('mapel')} />
          <Field label={t('Jam pelajaran (JP)', 'Lesson hours')} value={form.jp} onChange={setF('jp')} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {area('materi', t('Materi / tujuan pembelajaran', 'Topic / learning goal'))}
          {area('kegiatan', t('Kegiatan & metode', 'Activity & method'))}
          {area('absen', t('Siswa tidak hadir', 'Absent students'), t('mis. Rafi (S), Nia (I)', 'e.g. Rafi (sick), Nia (excused)'))}
          {area('catatan', t('Catatan, kendala & refleksi', 'Notes, issues & reflection'))}
        </div>
        <button type="button" onClick={save} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Plus className="size-4" />{t('Simpan catatan', 'Save entry')}</button>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-sm"><span>{t('Bulan', 'Month')}</span><input type="month" className={`${inputCls} w-44`} value={month} onChange={(e) => setMonth(e.target.value)} /></label>
        <label className="space-y-1 text-sm"><span>{t('Kelas', 'Class')}</span><select className={`${inputCls} w-36`} value={kelas} onChange={(e) => setKelas(e.target.value)}><option value="">{t('semua', 'all')}</option>{classes.map((c) => <option key={c}>{c}</option>)}</select></label>
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><Printer className="size-4" />{t('Cetak jurnal bulan ini', 'Print this month')}</button>
        <button type="button" onClick={excel} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Stats cols={3}>
        <Stat label={t('Pertemuan', 'Lessons')} value={shown.length} sub={monthText} />
        <Stat label={t('Total jam pelajaran', 'Total lesson hours')} value={`${fmt(jp, 1)} JP`} />
        <Stat label={t('Hari mengajar', 'Teaching days')} value={days} />
      </Stats>
      {recap.size > 0 && <div className="flex flex-wrap gap-2 text-sm">{[...recap].map(([k, r]) => <span key={k} className="rounded-lg border px-2 py-1">{k}: {r.n}× · {fmt(r.jp, 1)} JP</span>)}</div>}
      <div className="space-y-2">
        {shown.map((e) => (
          <div key={e.id} className="rounded-xl border p-3 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium">{dateText(e.date)}</span>
              <span className="rounded bg-muted px-1.5 text-xs">{e.kelas}</span>
              <span className="text-muted-foreground">{e.mapel} · {e.jp} JP</span>
              <span className="flex-1" />
              <button type="button" onClick={() => setForm(e)} className="rounded border px-2 text-xs">{t('Ubah', 'Edit')}</button>
              <button type="button" onClick={() => del(e.id)} onBlur={() => setSure('')} aria-label={t('Hapus', 'Delete')} className="rounded border px-2 text-xs text-red-500">{sure === e.id ? t('Yakin?', 'Sure?') : <Trash2 className="size-3.5" />}</button>
            </div>
            {e.materi && <p className="mt-1">{e.materi}</p>}
            {e.kegiatan && <p className="text-muted-foreground">{e.kegiatan}</p>}
            {e.absen && <p className="text-xs text-red-500">{t('Tidak hadir', 'Absent')}: {e.absen}</p>}
            {e.catatan && <p className="mt-1 text-xs italic text-muted-foreground">{e.catatan}</p>}
          </div>
        ))}
        {!shown.length && <p className="text-sm text-muted-foreground">{t('Belum ada catatan di bulan ini.', 'No entries this month.')}</p>}
      </div>
      <Note>{t('Jurnal tersimpan di perangkat ini saja. Catatan baru meneruskan kelas, mapel dan JP dari catatan terakhir supaya cepat diisi tiap selesai mengajar.', 'The journal stays on this device. A new entry carries over the class, subject and hours from the last one, so it is quick to fill in after each lesson.')}</Note>
    </div>
  )
}
