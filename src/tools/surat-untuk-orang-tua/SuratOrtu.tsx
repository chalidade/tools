import { useState } from 'react'
import { Printer } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { locale, useT } from '@/lib/i18n'

// Letters to parents: a letterhead, a template (meeting invitation, activity
// notice, activity permission with a tear-off reply slip, summons, holiday
// notice) filled with date, time, place and event; the body is editable and
// {nama}/{kelas} placeholders are merged for every student in the list, so
// one print gives one letter per student.

type Tpl = 'rapat' | 'kegiatan' | 'izin' | 'panggilan' | 'libur'
interface S { school: string; address: string; contact: string; tpl: Tpl; nomor: string; perihal: string; date: string; hari: string; waktu: string; tempat: string; acara: string; body: string; signer: string; role: string; nip: string; students: string; slip: boolean }

const TPL: Record<Tpl, { name: [string, string]; perihal: string; body: string; slip?: boolean }> = {
  rapat: { name: ['Undangan rapat orang tua', 'Parent meeting invitation'], perihal: 'Undangan Rapat Orang Tua/Wali Murid', body: 'Dengan hormat,\n\nSehubungan dengan {acara}, kami mengundang Bapak/Ibu orang tua/wali dari ananda {nama} kelas {kelas} untuk hadir pada:\n\n{jadwal}\n\nMengingat pentingnya acara tersebut, kami mohon Bapak/Ibu dapat hadir tepat waktu. Atas perhatian dan kehadirannya kami ucapkan terima kasih.' },
  kegiatan: { name: ['Pemberitahuan kegiatan', 'Activity notice'], perihal: 'Pemberitahuan Kegiatan', body: 'Dengan hormat,\n\nKami beritahukan bahwa sekolah akan melaksanakan {acara} yang diikuti oleh ananda {nama} kelas {kelas}, pada:\n\n{jadwal}\n\nKami mohon Bapak/Ibu dapat membantu mempersiapkan keperluan ananda. Demikian pemberitahuan ini, atas perhatian dan kerja samanya kami ucapkan terima kasih.' },
  izin: { name: ['Izin kegiatan (dengan balasan)', 'Activity permission (with reply)'], perihal: 'Permohonan Izin Kegiatan', slip: true, body: 'Dengan hormat,\n\nDalam rangka {acara}, kami memohon izin Bapak/Ibu agar ananda {nama} kelas {kelas} dapat mengikuti kegiatan tersebut, yang akan dilaksanakan pada:\n\n{jadwal}\n\nSelama kegiatan, siswa didampingi oleh guru pembimbing. Mohon Bapak/Ibu mengisi dan mengembalikan surat balasan di bawah kepada wali kelas. Atas perhatian dan izinnya kami ucapkan terima kasih.' },
  panggilan: { name: ['Panggilan orang tua', 'Parent summons'], perihal: 'Panggilan Orang Tua/Wali', body: 'Dengan hormat,\n\nDalam rangka membicarakan perkembangan belajar dan {acara} ananda {nama} kelas {kelas}, kami mohon Bapak/Ibu orang tua/wali dapat datang ke sekolah pada:\n\n{jadwal}\n\nKehadiran Bapak/Ibu sangat kami harapkan demi kebaikan ananda. Atas perhatiannya kami ucapkan terima kasih.' },
  libur: { name: ['Pemberitahuan libur', 'Holiday notice'], perihal: 'Pemberitahuan Libur Sekolah', body: 'Dengan hormat,\n\nBersama ini kami beritahukan bahwa dalam rangka {acara}, kegiatan belajar mengajar diliburkan pada {tanggal}. Ananda {nama} kelas {kelas} kembali masuk sekolah seperti biasa sesuai jadwal.\n\nKami mohon Bapak/Ibu tetap mendampingi ananda belajar di rumah. Demikian pemberitahuan ini, atas perhatiannya kami ucapkan terima kasih.' },
}

export default function SuratOrtu() {
  const t = useT()
  const [s, setS] = useSaved<S>('surat-untuk-orang-tua', () => ({ school: 'SD Negeri 2 Harapan', address: 'Jl. Merdeka No. 10, Kota Harapan', contact: 'Telp. (021) 555-0102 · sdn2harapan@example.sch.id', tpl: 'rapat', nomor: '421.2/045/SD/XII/2026', perihal: TPL.rapat.perihal, date: '', hari: 'Sabtu, 9 Januari 2027', waktu: '08.00 – 10.00 WIB', tempat: 'Aula sekolah', acara: 'pembagian rapor dan program semester genap', body: TPL.rapat.body, signer: 'Siti Rahmawati, S.Pd.', role: 'Kepala Sekolah', nip: '19780512 200212 2 004', students: 'Adinda Putri; 4A\nBagas Pratama; 4A\nCitra Lestari; 4A', slip: false }))
  const [preview, setPreview] = useState(0)
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const pick = (tpl: Tpl) => setS({ ...s, tpl, perihal: TPL[tpl].perihal, body: TPL[tpl].body, slip: !!TPL[tpl].slip })
  const kids = s.students.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [nama, kelas = ''] = l.split(/\s*[;\t|]\s*/); return { nama, kelas } })
  const list = kids.length ? kids : [{ nama: '……………………', kelas: '……' }]
  const dateText = s.date ? new Date(s.date + 'T00:00').toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' }) : new Date().toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })
  const e = escapeHtml
  const jadwal = `<table style="width:auto;margin:4px 0 4px 24px">${[['Hari, tanggal', s.hari], ['Waktu', s.waktu], ['Tempat', s.tempat], ['Acara', s.acara]].filter(([, v]) => v).map(([a, b]) => `<tr><td style="border:0;padding:1px 12px 1px 0">${a}</td><td style="border:0;padding:1px">: ${e(b)}</td></tr>`).join('')}</table>`
  const letter = (k: { nama: string; kelas: string }) => {
    const body = e(s.body).replace(/\{nama\}/g, `<b>${e(k.nama)}</b>`).replace(/\{kelas\}/g, e(k.kelas)).replace(/\{acara\}/g, e(s.acara)).replace(/\{tanggal\}/g, e(s.hari)).split(/\n{2,}/).map((p) => (p.trim() === '{jadwal}' ? jadwal : `<p style="color:#000;text-align:justify;margin:0 0 8px">${p.replace(/\n/g, '<br>')}</p>`)).join('')
    const slip = s.slip ? `<div style="margin-top:18px;border-top:1px dashed #000;padding-top:8px"><p style="text-align:center;color:#000"><b>SURAT BALASAN</b></p><p style="color:#000">Saya orang tua/wali dari ${e(k.nama)} kelas ${e(k.kelas)} menyatakan <b>mengizinkan / tidak mengizinkan*</b> anak saya mengikuti ${e(s.acara)}.</p><table style="border:0"><tr><td style="border:0;width:60%"><small>*coret yang tidak perlu</small></td><td style="border:0;text-align:center">……………, ……………………<br>Orang tua/wali,<br><br><br>(……………………………)</td></tr></table></div>` : ''
    return `<section style="break-after:page;font-size:12.5px;color:#000"><div style="display:flex;flex-direction:column;align-items:center;border-bottom:3px double #000;padding-bottom:6px;margin-bottom:12px"><b style="font-size:18px">${e(s.school.toUpperCase())}</b><span>${e(s.address)}</span><small>${e(s.contact)}</small></div><table style="width:auto;border:0;margin-bottom:10px">${[['Nomor', s.nomor], ['Lampiran', '-'], ['Perihal', s.perihal]].map(([a, b]) => `<tr><td style="border:0;padding:1px 12px 1px 0">${a}</td><td style="border:0;padding:1px">: ${a === 'Perihal' ? `<b>${e(b)}</b>` : e(b)}</td></tr>`).join('')}</table><p style="color:#000">Yth. Bapak/Ibu Orang Tua/Wali dari <b>${e(k.nama)}</b><br>Kelas ${e(k.kelas)}<br>di tempat</p>${body}<table style="border:0;margin-top:14px"><tr><td style="border:0;width:55%"></td><td style="border:0;text-align:center">${e(s.address.split(',').pop()?.trim() ?? '')}, ${e(dateText)}<br>${e(s.role)}<br><br><br><br><b><u>${e(s.signer)}</u></b>${s.nip ? `<br>NIP ${e(s.nip)}` : ''}</td></tr></table>${slip}</section>`
  }
  const print = () => printHtml(s.perihal, `<style>.foot{display:none}</style>${list.map(letter).join('')}`)
  const shown = list[Math.min(preview, list.length - 1)]

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">{(Object.keys(TPL) as Tpl[]).map((k) => <button key={k} type="button" onClick={() => pick(k)} className={`h-9 rounded-lg border px-3 text-sm ${s.tpl === k ? 'border-brand-2 bg-brand-fill text-brand-ink' : ''}`}>{t(...TPL[k].name)}</button>)}</div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Nama sekolah', 'School')} numeric={false} value={s.school} onChange={set('school')} />
        <Field label={t('Alamat (kota di akhir)', 'Address (city last)')} numeric={false} value={s.address} onChange={set('address')} />
        <Field label={t('Telepon / email', 'Phone / email')} numeric={false} value={s.contact} onChange={set('contact')} />
        <Field label={t('Nomor surat', 'Reference no.')} numeric={false} value={s.nomor} onChange={set('nomor')} />
        <Field label={t('Perihal', 'Subject')} numeric={false} value={s.perihal} onChange={set('perihal')} />
        <Field label={t('Tanggal surat', 'Letter date')} type="date" numeric={false} value={s.date} onChange={set('date')} />
        <Field label={t('Hari, tanggal acara', 'Event day & date')} numeric={false} value={s.hari} onChange={set('hari')} />
        <Field label={t('Waktu', 'Time')} numeric={false} value={s.waktu} onChange={set('waktu')} />
        <Field label={t('Tempat', 'Place')} numeric={false} value={s.tempat} onChange={set('tempat')} />
        <div className="col-span-2 sm:col-span-3"><Field label={t('Acara / keperluan', 'Event / purpose')} numeric={false} value={s.acara} onChange={set('acara')} /></div>
        <Field label={t('Penanda tangan', 'Signed by')} numeric={false} value={s.signer} onChange={set('signer')} />
        <Field label={t('Jabatan', 'Position')} numeric={false} value={s.role} onChange={set('role')} />
        <Field label="NIP" numeric={false} value={s.nip} onChange={set('nip')} />
      </div>
      <label className="block space-y-1 text-sm"><span>{t('Isi surat — {nama}, {kelas}, {acara}, {tanggal} diisi otomatis; baris {jadwal} menjadi tabel hari, waktu, tempat', 'Body — {nama}, {kelas}, {acara}, {tanggal} are filled in; a {jadwal} line becomes the day/time/place table')}</span>
        <textarea rows={9} className={`${inputCls} h-auto py-2 text-sm`} value={s.body} onChange={(ev) => set('body')(ev.target.value)} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.slip} onChange={(ev) => setS({ ...s, slip: ev.target.checked })} />{t('Tambahkan surat balasan (izin) untuk digunting', 'Add a tear-off reply slip (permission)')}</label>
      <label className="block space-y-1 text-sm"><span>{t(`Siswa (${kids.length}): nama; kelas — satu surat per siswa`, `Students (${kids.length}): name; class — one letter each`)}</span>
        <textarea rows={4} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={s.students} onChange={(ev) => set('students')(ev.target.value)} /></label>
      <div className="flex flex-wrap items-center gap-2 text-sm"><span className="text-muted-foreground">{t('Pratinjau', 'Preview')}:</span>{list.slice(0, 8).map((k, i) => <button key={i} type="button" onClick={() => setPreview(i)} className={`rounded-md border px-2 py-0.5 ${i === preview ? 'border-brand-2' : ''}`}>{k.nama.split(' ')[0]}</button>)}</div>
      <div className="overflow-x-auto rounded-xl border bg-neutral-200 p-4"><div className="mx-auto w-[190mm] max-w-full bg-white p-8 text-black shadow" dangerouslySetInnerHTML={{ __html: letter(shown) }} /></div>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t(`Cetak ${list.length} surat`, `Print ${list.length} letters`)}</button>
      <Note>{t('Templat ditulis dalam bahasa surat dinas sekolah; ubah isinya sesuai kebutuhan. Setiap siswa mendapat satu halaman.', 'Templates use formal Indonesian school-letter wording; edit as needed. Each student gets one page.')}</Note>
    </div>
  )
}
