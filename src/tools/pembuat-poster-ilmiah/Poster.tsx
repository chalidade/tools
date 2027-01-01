import { ImagePlus, Plus, Printer, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Conference poster builder: A0/A1/A2 portrait or landscape, a coloured
// title band (logos, title, authors, affiliation), sections flowing in 2–4
// columns with text and an optional picture each. The poster is laid out
// at its real size in millimetres, previewed scaled down and printed at
// that page size, so "Save as PDF" gives a print-ready file. Pictures stay
// in this tab only; the text is saved in the browser.

const SIZES = { A0: [841, 1189], A1: [594, 841], A2: [420, 594] } as const
type Size = keyof typeof SIZES
interface Sec { id: string; head: string; body: string }
interface S { size: Size; land: boolean; cols: number; color: string; title: string; authors: string; affil: string; secs: Sec[] }

const SAMPLE = (): Sec[] => [
  ['Pendahuluan', 'Kemampuan berpikir kritis siswa sekolah dasar masih rendah. Project Based Learning (PjBL) memberi siswa masalah nyata untuk diselesaikan secara berkelompok.\nPenelitian ini menguji pengaruh PjBL terhadap kemampuan berpikir kritis siswa kelas V.'],
  ['Metode', 'Kuasi-eksperimen, nonequivalent control group design.\n• Sampel: 64 siswa (32 eksperimen, 32 kontrol)\n• Instrumen: tes uraian berpikir kritis, 10 butir (r = .82)\n• Analisis: uji-t sampel independen, α = .05'],
  ['Hasil', 'Rata-rata posttest kelas eksperimen 81,4 (SD 7,2) dan kelas kontrol 72,6 (SD 8,1).\nt(62) = 4,59; p < .001; d = 1,15 (efek besar).'],
  ['Pembahasan', 'Tahap merancang dan mempresentasikan proyek mendorong siswa mengevaluasi argumen dan bukti. Temuan ini sejalan dengan penelitian sebelumnya di jenjang SMP.'],
  ['Kesimpulan', 'PjBL berpengaruh signifikan terhadap kemampuan berpikir kritis siswa kelas V. Guru disarankan memakai proyek bertema lingkungan sekitar.'],
  ['Daftar Pustaka', 'Facione, P. A. (2015). Critical thinking: What it is and why it counts. Insight Assessment.\nThomas, J. W. (2000). A review of research on project-based learning. Autodesk Foundation.'],
].map(([head, body]) => ({ id: rowId(), head, body }))

function posterHtml(s: S, imgs: Record<string, string>, logos: string[]) {
  const [w0, h0] = SIZES[s.size]
  const [W, H] = s.land ? [h0, w0] : [w0, h0]
  const u = Math.min(W, H) / 841 // 1 at A0 short side
  const mm = (x: number) => `${(x * u).toFixed(2)}mm`
  const para = (b: string) => b.split('\n').filter((l) => l.trim()).map((l) => `<p style="margin:0 0 ${mm(4)}">${escapeHtml(l)}</p>`).join('')
  return `<div style="width:${W}mm;height:${H}mm;box-sizing:border-box;background:#fff;color:#111;font-family:Geist,system-ui,sans-serif;display:flex;flex-direction:column;overflow:hidden">
<div style="background:${s.color};color:#fff;padding:${mm(22)} ${mm(30)};display:flex;align-items:center;gap:${mm(20)}">
${logos.map((l) => `<img src="${l}" style="height:${mm(70)};width:auto;background:#fff;border-radius:${mm(4)};padding:${mm(4)}">`).join('')}
<div style="flex:1;text-align:center"><div style="font-size:${mm(30)};font-weight:700;line-height:1.15">${escapeHtml(s.title)}</div><div style="font-size:${mm(13)};margin-top:${mm(8)}">${escapeHtml(s.authors)}</div><div style="font-size:${mm(10)};margin-top:${mm(4)};opacity:.85">${escapeHtml(s.affil)}</div></div></div>
<div style="flex:1;padding:${mm(24)} ${mm(30)};column-count:${s.cols};column-gap:${mm(24)};column-fill:balance;font-size:${mm(9.5)};line-height:1.4">
${s.secs.map((x) => `<div style="break-inside:avoid;margin-bottom:${mm(16)}"><div style="font-size:${mm(15)};font-weight:700;color:${s.color};border-bottom:${mm(1.5)} solid ${s.color};padding-bottom:${mm(3)};margin-bottom:${mm(7)}">${escapeHtml(x.head)}</div>${para(x.body)}${imgs[x.id] ? `<img src="${imgs[x.id]}" style="width:100%;margin-top:${mm(4)}">` : ''}</div>`).join('')}
</div></div>`
}

export default function Poster() {
  const t = useT()
  const [s, setS] = useSaved<S>('pembuat-poster-ilmiah', () => ({ size: 'A0', land: false, cols: 2, color: '#0f4c81', title: 'Pengaruh Project Based Learning terhadap Kemampuan Berpikir Kritis Siswa Kelas V Sekolah Dasar', authors: 'Ayu Lestari¹, Rina Kusuma¹', affil: '¹ Program Studi PGSD, Universitas Contoh · ayu@contoh.ac.id', secs: SAMPLE() }))
  const [imgs, setImgs] = useState<Record<string, string>>({})
  const [logos, setLogos] = useState<string[]>([])
  const box = useRef<HTMLDivElement>(null)
  const [boxW, setBoxW] = useState(600)
  useEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setBoxW(el.clientWidth)); ro.observe(el); return () => ro.disconnect() }, [])
  const [w0, h0] = SIZES[s.size]
  const [W, H] = s.land ? [h0, w0] : [w0, h0]
  const scale = boxW / (W * 3.7795)
  const read = (f: File) => new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(f) })
  const setSec = (id: string, p: Partial<Sec>) => setS({ ...s, secs: s.secs.map((x) => (x.id === id ? { ...x, ...p } : x)) })
  const html = posterHtml(s, imgs, logos)
  const print = () => printHtml(s.title, `<style>@page{size:${W}mm ${H}mm;margin:0}html,body{margin:0;padding:0}.foot{display:none}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style>${html}`)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Ukuran', 'Size')} value={s.size} options={(Object.keys(SIZES) as Size[]).map((k) => ({ value: k, label: k }))} onChange={(v) => setS({ ...s, size: v as Size })} />
        <Segmented label={t('Arah', 'Orientation')} value={s.land ? 'l' : 'p'} options={[{ value: 'p', label: t('Potret', 'Portrait') }, { value: 'l', label: t('Lanskap', 'Landscape') }]} onChange={(v) => setS({ ...s, land: v === 'l' })} />
        <Segmented label={t('Kolom', 'Columns')} value={String(s.cols)} options={['2', '3', '4'].map((c) => ({ value: c, label: c }))} onChange={(v) => setS({ ...s, cols: +v })} />
        <label className="flex h-10 items-center gap-2 text-sm">{t('Warna', 'Colour')}<input type="color" value={s.color} onChange={(e) => setS({ ...s, color: e.target.value })} className="h-8 w-10 rounded border" /></label>
      </div>
      <Field label={t('Judul', 'Title')} numeric={false} value={s.title} onChange={(v) => setS({ ...s, title: v })} />
      <div className="grid gap-3 sm:grid-cols-2"><Field label={t('Penulis', 'Authors')} numeric={false} value={s.authors} onChange={(v) => setS({ ...s, authors: v })} /><Field label={t('Afiliasi & kontak', 'Affiliation & contact')} numeric={false} value={s.affil} onChange={(v) => setS({ ...s, affil: v })} /></div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border px-3"><ImagePlus className="size-4" />{t('Logo kampus / konferensi', 'University / conference logo')}<input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setLogos([...logos, await read(f)]); e.target.value = '' }} /></label>
        {logos.map((l, i) => <span key={i} className="relative"><img src={l} alt="" className="h-9 rounded border" /><button type="button" onClick={() => setLogos(logos.filter((_, k) => k !== i))} aria-label={t('Hapus logo', 'Remove logo')} className="absolute -top-2 -right-2 rounded-full bg-background p-0.5 shadow"><X className="size-3" /></button></span>)}
      </div>
      <div className="space-y-3">{s.secs.map((x) => (
        <div key={x.id} className="space-y-2 rounded-xl border p-3">
          <div className="flex items-center gap-2">
            <input className={`${inputCls} min-w-0 flex-1 font-semibold`} value={x.head} onChange={(e) => setSec(x.id, { head: e.target.value })} aria-label={t('Judul bagian', 'Section heading')} />
            <label className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-lg border px-2 text-xs"><ImagePlus className="size-4" />{imgs[x.id] ? t('Ganti gambar', 'Replace picture') : t('Gambar', 'Picture')}<input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const d = await read(f); setImgs((m) => ({ ...m, [x.id]: d })) } e.target.value = '' }} /></label>
            {imgs[x.id] && <button type="button" onClick={() => setImgs((m) => { const n = { ...m }; delete n[x.id]; return n })} aria-label={t('Hapus gambar', 'Remove picture')} className="rounded border p-2"><X className="size-4" /></button>}
            <button type="button" onClick={() => setS({ ...s, secs: s.secs.filter((y) => y.id !== x.id) })} aria-label={t('Hapus bagian', 'Delete section')} className="rounded border p-2 text-red-500"><Trash2 className="size-4" /></button>
          </div>
          <textarea rows={3} className={`${inputCls} h-auto py-2`} value={x.body} onChange={(e) => setSec(x.id, { body: e.target.value })} aria-label={t('Isi', 'Body')} />
        </div>))}
        <button type="button" onClick={() => setS({ ...s, secs: [...s.secs, { id: rowId(), head: t('Bagian baru', 'New section'), body: '' }] })} className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Bagian', 'Section')}</button>
      </div>
      <div ref={box} className="overflow-hidden rounded-xl border bg-muted/40" style={{ height: H * 3.7795 * scale }}>
        <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: `${W}mm` }} dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t(`Cetak / simpan PDF ${s.size}`, `Print / save ${s.size} PDF`)}</button>
      <Note>{t(`Poster disusun pada ukuran aslinya (${W} × ${H} mm). Di jendela cetak pilih "Simpan sebagai PDF"; ukuran kertas mengikuti poster. Bila isi tidak muat, tambah kolom, persingkat teks, atau pakai ukuran lebih besar. Gambar tidak ikut tersimpan setelah halaman ditutup.`, `The poster is laid out at its real size (${W} × ${H} mm). In the print dialog choose "Save as PDF"; the paper size follows the poster. If it overflows, add a column, shorten the text or pick a bigger size. Pictures are not kept after the page closes.`)}</Note>
    </div>
  )
}
