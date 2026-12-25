import { useState } from 'react'
import { Plus, Printer, Trash2, X } from 'lucide-react'
import { Field, Note, inputCls, num } from '@/components/tool/Form'
import { FileDrop } from '@/components/tool/FileDrop'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { decodeImage } from '@/lib/image'
import { escapeHtml, printHtml, todayIso } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Daily site report for a foreman: project details (remembered), weather in
// the morning, midday and afternoon, workforce by trade, materials arriving,
// work done, problems and progress photos with captions → a printable
// report (save as PDF) with signature boxes. Photos are shrunk on the device
// and never uploaded; the day's text is kept as a draft, photos are not.

const WEATHER: [string, string][] = [['Cerah', 'Clear'], ['Berawan', 'Cloudy'], ['Gerimis', 'Drizzle'], ['Hujan', 'Rain'], ['Hujan lebat', 'Heavy rain']]
interface Row {
  id: string
  a: string
  b: string
}
interface Project {
  name: string
  place: string
  owner: string
  contractor: string
  foreman: string
  supervisor: string
  start: string
}
interface Day {
  date: string
  weather: [string, string, string]
  crew: Row[]
  materials: Row[]
  work: string
  issues: string
  progress: string
}
interface Photo {
  id: string
  url: string
  caption: string
}

async function shrink(file: File): Promise<string> {
  const img = await decodeImage(file)
  const k = Math.min(1, 1280 / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * k)
  c.height = Math.round(img.height * k)
  c.getContext('2d')!.drawImage(img.source, 0, 0, c.width, c.height)
  img.close()
  return c.toDataURL('image/jpeg', 0.75)
}

const blankDay = (): Day => ({
  date: todayIso(),
  weather: ['Cerah', 'Cerah', 'Cerah'],
  crew: [{ id: rowId(), a: 'Mandor', b: '1' }, { id: rowId(), a: 'Tukang batu', b: '4' }, { id: rowId(), a: 'Tukang kayu', b: '2' }, { id: rowId(), a: 'Pekerja / kenek', b: '6' }],
  materials: [{ id: rowId(), a: '', b: '' }],
  work: '',
  issues: '',
  progress: '',
})

export default function LaporanHarian() {
  const t = useT()
  const [p, setP] = useSaved<Project>('laporan-harian-proyek', () => ({ name: '', place: '', owner: '', contractor: '', foreman: '', supervisor: '', start: todayIso() }))
  const [d, setD] = useSaved<Day>('laporan-harian-proyek:hari', blankDay)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [error, setError] = useState('')
  const dayNo = Math.max(1, Math.round((new Date(`${d.date}T12:00:00`).getTime() - new Date(`${p.start}T12:00:00`).getTime()) / 86_400_000) + 1)
  const crewTotal = d.crew.reduce((a, r) => a + num(r.b), 0)
  const setRow = (k: 'crew' | 'materials', id: string, patch: Partial<Row>) => setD({ ...d, [k]: d[k].map((r) => (r.id === id ? { ...r, ...patch } : r)) })
  const addPhotos = async (files: File[]) => {
    setError('')
    const out: Photo[] = []
    for (const f of files) {
      try {
        out.push({ id: rowId(), url: await shrink(f), caption: '' })
      } catch {
        setError(t(`Foto ${f.name} tidak bisa dibaca.`, `Couldn’t read ${f.name}.`))
      }
    }
    setPhotos((ps) => [...ps, ...out])
  }
  const dateLong = new Date(`${d.date}T12:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)

  // The report itself is in Indonesian, the language of site paperwork.
  const print = () => {
    const kv = (k: string, v: string) => `<tr><td style="width:32%">${k}</td><td>${escapeHtml(v || '-')}</td></tr>`
    const list = (items: string[]) => (items.length ? `<ol>${items.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ol>` : '<p>-</p>')
    const pics = photos.length ? `<h2>Dokumentasi</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${photos.map((ph, i) => `<figure style="margin:0;break-inside:avoid"><img src="${ph.url}" style="width:100%;height:62mm;object-fit:cover;border:1px solid #999"><figcaption style="font-size:11px">Foto ${i + 1}${ph.caption ? `: ${escapeHtml(ph.caption)}` : ''}</figcaption></figure>`).join('')}</div>` : ''
    printHtml(
      `Laporan Harian ${p.name} ${d.date}`,
      `<h1 style="text-align:center">LAPORAN HARIAN PROYEK</h1><p style="text-align:center">Hari ke-${dayNo} · ${dateLong}</p><table><tbody>${kv('Proyek', p.name)}${kv('Lokasi', p.place)}${kv('Pemilik', p.owner)}${kv('Pelaksana / kontraktor', p.contractor)}</tbody></table>
      <h2>Cuaca</h2><table><thead><tr><th>Pagi</th><th>Siang</th><th>Sore</th></tr></thead><tbody><tr><td>${d.weather.map(escapeHtml).join('</td><td>')}</td></tr></tbody></table>
      <h2>Tenaga kerja (${crewTotal} orang)</h2><table><tbody>${d.crew.filter((r) => r.a).map((r) => `<tr><td>${escapeHtml(r.a)}</td><td class="n">${escapeHtml(r.b)} orang</td></tr>`).join('')}</tbody></table>
      <h2>Bahan masuk</h2>${d.materials.some((r) => r.a) ? `<table><tbody>${d.materials.filter((r) => r.a).map((r) => `<tr><td>${escapeHtml(r.a)}</td><td class="n">${escapeHtml(r.b)}</td></tr>`).join('')}</tbody></table>` : '<p>-</p>'}
      <h2>Pekerjaan yang dilaksanakan</h2>${list(lines(d.work))}<h2>Kendala / catatan</h2>${list(lines(d.issues))}${d.progress ? `<p><b>Progres kumulatif:</b> ${escapeHtml(d.progress)}%</p>` : ''}${pics}
      <table style="margin-top:28px;border:0"><tbody><tr><td style="border:0;text-align:center">Dibuat oleh,<br>Pelaksana/Mandor<br><br><br><br>( ${escapeHtml(p.foreman || '....................')} )</td><td style="border:0;text-align:center">Diperiksa oleh,<br>Pengawas<br><br><br><br>( ${escapeHtml(p.supervisor || '....................')} )</td></tr></tbody></table>`,
    )
  }
  const rowsEditor = (k: 'crew' | 'materials', la: string, lb: string) => (
    <div className="space-y-2">
      {d[k].map((r) => (
        <div key={r.id} className="flex gap-2">
          <input className={inputCls} placeholder={la} value={r.a} onChange={(e) => setRow(k, r.id, { a: e.target.value })} aria-label={la} />
          <input className={`${inputCls} w-36`} placeholder={lb} value={r.b} onChange={(e) => setRow(k, r.id, { b: e.target.value })} aria-label={lb} />
          <button type="button" onClick={() => setD({ ...d, [k]: d[k].filter((x) => x.id !== r.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
        </div>
      ))}
      <button type="button" onClick={() => setD({ ...d, [k]: [...d[k], { id: rowId(), a: '', b: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah baris', 'Add row')}</button>
    </div>
  )

  return (
    <div className="space-y-5">
      <details className="rounded-xl border p-3" open={!p.name}>
        <summary className="cursor-pointer text-sm font-medium">{t('Data proyek (diingat di perangkat ini)', 'Project details (remembered on this device)')}</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label={t('Nama proyek', 'Project')} numeric={false} value={p.name} onChange={(v) => setP({ ...p, name: v })} />
          <Field label={t('Lokasi', 'Location')} numeric={false} value={p.place} onChange={(v) => setP({ ...p, place: v })} />
          <Field label={t('Pemilik', 'Owner')} numeric={false} value={p.owner} onChange={(v) => setP({ ...p, owner: v })} />
          <Field label={t('Kontraktor / pelaksana', 'Contractor')} numeric={false} value={p.contractor} onChange={(v) => setP({ ...p, contractor: v })} />
          <Field label={t('Nama mandor / pelaksana', 'Foreman')} numeric={false} value={p.foreman} onChange={(v) => setP({ ...p, foreman: v })} />
          <Field label={t('Nama pengawas', 'Supervisor')} numeric={false} value={p.supervisor} onChange={(v) => setP({ ...p, supervisor: v })} />
          <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal mulai proyek', 'Project start')}<input type="date" className={inputCls} value={p.start} onChange={(e) => e.target.value && setP({ ...p, start: e.target.value })} /></label>
        </div>
      </details>
      <div className="grid gap-3 sm:grid-cols-4">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Tanggal laporan', 'Report date')}<input type="date" className={inputCls} value={d.date} onChange={(e) => e.target.value && setD({ ...d, date: e.target.value })} /></label>
        {[t('Cuaca pagi', 'Morning'), t('Cuaca siang', 'Midday'), t('Cuaca sore', 'Afternoon')].map((label, i) => (
          <label key={i} className="space-y-1 text-xs font-medium text-muted-foreground">{label}
            <select className={inputCls} value={d.weather[i]} onChange={(e) => { const w = [...d.weather] as Day['weather']; w[i] = e.target.value; setD({ ...d, weather: w }) }}>{WEATHER.map((w) => <option key={w[0]} value={w[0]}>{t(w[0], w[1])}</option>)}</select>
          </label>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{t(`Hari ke-${dayNo} sejak proyek dimulai.`, `Day ${dayNo} of the project.`)}</p>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-2"><p className="text-sm font-medium">{t(`Tenaga kerja (${crewTotal} orang)`, `Workforce (${crewTotal})`)}</p>{rowsEditor('crew', t('Keahlian', 'Trade'), t('Jumlah orang', 'People'))}</div>
        <div className="space-y-2"><p className="text-sm font-medium">{t('Bahan masuk', 'Materials delivered')}</p>{rowsEditor('materials', t('Bahan', 'Material'), t('Jumlah + satuan', 'Qty + unit'))}</div>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Pekerjaan hari ini (satu per baris)', 'Work done today (one per line)')}<textarea rows={5} className={inputCls} value={d.work} onChange={(e) => setD({ ...d, work: e.target.value })} placeholder={t('Pemasangan bata lantai 2 as A–C\nPengecoran kolom K1 6 titik', 'Brickwork level 2, grid A–C\nCast 6 columns K1')} /></label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">{t('Kendala / catatan (satu per baris)', 'Problems / notes (one per line)')}<textarea rows={5} className={inputCls} value={d.issues} onChange={(e) => setD({ ...d, issues: e.target.value })} placeholder={t('Hujan pukul 14.00–15.30, pekerjaan luar berhenti', 'Rain 2–3.30 pm, outdoor work stopped')} /></label>
      </div>
      <div className="w-48"><Field label={t('Progres kumulatif (%)', 'Overall progress (%)')} value={d.progress} onChange={(v) => setD({ ...d, progress: v })} /></div>
      <FileDrop accept="image/*" multiple label={t('Tarik foto progres ke sini', 'Drop progress photos here')} onFiles={(f) => void addPhotos(f)} />
      {error && <ErrorNote message={error} />}
      {photos.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((ph, i) => (
            <div key={ph.id} className="space-y-1">
              <div className="relative"><img src={ph.url} alt={t(`Foto ${i + 1}`, `Photo ${i + 1}`)} className="aspect-[4/3] w-full rounded-lg object-cover" /><button type="button" onClick={() => setPhotos(photos.filter((x) => x.id !== ph.id))} aria-label={t('Hapus foto', 'Remove photo')} className="absolute top-1 right-1 rounded-full bg-background/90 p-1"><X className="size-3.5" /></button></div>
              <input className={`${inputCls} h-8 py-1 text-xs`} placeholder={t('Keterangan foto', 'Caption')} value={ph.caption} onChange={(e) => setPhotos(photos.map((x) => (x.id === ph.id ? { ...x, caption: e.target.value } : x)))} aria-label={t('Keterangan foto', 'Caption')} />
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak / simpan PDF', 'Print / save PDF')}</button>
        <button type="button" onClick={() => { setD({ ...blankDay(), crew: d.crew, date: todayIso() }); setPhotos([]) }} className="h-10 rounded-lg border px-3 text-sm">{t('Laporan baru (tenaga kerja tetap)', 'New report (keep workforce)')}</button>
      </div>
      <Note>{t('Laporan dicetak dalam bahasa Indonesia, sesuai dokumen proyek. Isi teks hari ini tersimpan sebagai draf di perangkat ini; foto tidak disimpan, jadi cetak atau simpan PDF sebelum menutup halaman.', 'The report prints in Indonesian, as site documents are. Today’s text is kept as a draft on this device; photos are not kept, so print or save the PDF before closing the page.')}</Note>
    </div>
  )
}
