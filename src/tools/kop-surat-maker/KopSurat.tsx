import { useState } from 'react'
import { FileDown, FileText, Plus, Trash2, X } from 'lucide-react'
import { ErrorNote } from '@/components/tool/ErrorNote'
import { Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { decodeImage, newCanvas } from '@/lib/image'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { kopDocx, kopPdf, type Kop } from './kop'

// Letterhead maker: logo(s) and identity lines → Word (in the page header,
// so it repeats) and PDF, with a single or double rule under it.

async function toPng(file: File) {
  const img = await decodeImage(file)
  const k = Math.min(1, 400 / Math.max(img.width, img.height))
  const c = newCanvas(img.width * k, img.height * k)
  c.getContext('2d')!.drawImage(img.source, 0, 0, c.width, c.height)
  img.close()
  return c.toDataURL('image/png')
}

export default function KopSurat() {
  const t = useT()
  const [k, setK] = useSaved<Kop>('kop-surat-maker', () => ({
    logo: '',
    logoRight: '',
    layout: 'kiri',
    lines: [
      { text: 'PEMERINTAH KABUPATEN CONTOH', size: 14, bold: true },
      { text: 'DINAS PENDIDIKAN', size: 16, bold: true },
      { text: 'SMP NEGERI 1 CONTOH', size: 18, bold: true },
      { text: 'Jl. Merdeka No. 1, Contoh 12345 · Telp. (021) 123456', size: 10, bold: false },
      { text: 'Email: info@sekolah.sch.id · Website: sekolah.sch.id', size: 10, bold: false },
    ],
    rule: 'ganda',
    color: '#000000',
  }))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const setLine = (i: number, p: Partial<Kop['lines'][number]>) => setK({ ...k, lines: k.lines.map((l, j) => (j === i ? { ...l, ...p } : l)) })
  const pick = (side: 'logo' | 'logoRight') => async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      setK({ ...k, [side]: await toPng(f) })
      setError('')
    } catch {
      setError(t('Logo tidak bisa dibaca sebagai gambar.', 'The logo could not be read as an image.'))
    }
  }
  const save = async (kind: 'docx' | 'pdf') => {
    setBusy(true)
    try {
      downloadBlob(kind === 'docx' ? await kopDocx(k) : await kopPdf(k), `kop-surat.${kind}`)
    } finally {
      setBusy(false)
    }
  }
  const logoBox = (side: 'logo' | 'logoRight', label: string) => (
    <div className="flex items-center gap-2">
      {k[side] ? <img src={k[side]} alt="" className="size-12 rounded border bg-white object-contain p-0.5" /> : <span className="flex size-12 items-center justify-center rounded border border-dashed text-[10px] text-muted-foreground">logo</span>}
      <label className="inline-flex h-9 cursor-pointer items-center rounded-lg border px-3 text-sm">{label}<input type="file" accept="image/*" className="hidden" onChange={pick(side)} /></label>
      {k[side] && <button type="button" onClick={() => setK({ ...k, [side]: '' })} aria-label={t('Hapus logo', 'Remove logo')} className="text-muted-foreground"><X className="size-4" /></button>}
    </div>
  )
  const ruleCss = k.rule === 'ganda' ? `3px double ${k.color}` : k.rule === 'tunggal' ? `1.5px solid ${k.color}` : 'none'
  const logoImg = (src: string) => (src ? <img src={src} alt="" style={{ height: 64, width: 'auto' }} /> : <span style={{ width: 64 }} />)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        {logoBox('logo', t('Logo kiri / utama', 'Main logo'))}
        {k.layout === 'kiri' && logoBox('logoRight', t('Logo kanan (opsional)', 'Right logo (optional)'))}
      </div>
      {error && <ErrorNote message={error} />}
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Tata letak', 'Layout')} value={k.layout} onChange={(v) => setK({ ...k, layout: v })} options={[{ value: 'kiri', label: t('Logo di samping', 'Logo beside') }, { value: 'tengah', label: t('Logo di atas', 'Logo above') }]} />
        <Segmented label={t('Garis bawah', 'Rule')} value={k.rule} onChange={(v) => setK({ ...k, rule: v })} options={[{ value: 'ganda', label: t('Ganda', 'Double') }, { value: 'tunggal', label: t('Tunggal', 'Single') }, { value: 'tidak', label: t('Tanpa', 'None') }]} />
        <label className="space-y-2 text-xs font-medium text-muted-foreground"><span className="block">{t('Warna', 'Colour')}</span><input type="color" value={k.color} onChange={(e) => setK({ ...k, color: e.target.value })} className="size-9 cursor-pointer rounded" /></label>
      </div>
      <div className="space-y-2">
        {k.lines.map((l, i) => (
          <div key={i} className="flex items-center gap-2">
            <input className={`${inputCls} py-1.5`} value={l.text} onChange={(e) => setLine(i, { text: e.target.value })} aria-label={t(`Baris ${i + 1}`, `Line ${i + 1}`)} />
            <input inputMode="numeric" className={`${inputCls} w-16 py-1.5 text-center`} value={l.size} onChange={(e) => setLine(i, { size: Math.min(36, Math.max(6, Number(e.target.value) || 10)) })} aria-label={t('Ukuran huruf', 'Font size')} />
            <button type="button" onClick={() => setLine(i, { bold: !l.bold })} aria-pressed={l.bold} className={`h-9 w-9 shrink-0 rounded-lg border font-bold ${l.bold ? 'bg-muted' : 'opacity-50'}`}>B</button>
            <button type="button" onClick={() => setK({ ...k, lines: k.lines.filter((_, j) => j !== i) })} aria-label={t('Hapus baris', 'Remove line')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setK({ ...k, lines: [...k.lines, { text: '', size: 10, bold: false }] })} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><Plus className="size-3.5" />{t('Baris', 'Line')}</button>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white p-6 text-black">
        <div style={{ fontFamily: "'Times New Roman', serif", color: k.color, minWidth: 520 }}>
          {k.layout === 'tengah' && k.logo && <div style={{ textAlign: 'center' }}><img src={k.logo} alt="" style={{ height: 64, display: 'inline-block' }} /></div>}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {k.layout === 'kiri' && logoImg(k.logo)}
            <div style={{ flex: 1, textAlign: 'center', lineHeight: 1.2 }}>{k.lines.filter((l) => l.text.trim()).map((l, i) => <div key={i} style={{ fontSize: l.size * 1.33, fontWeight: l.bold ? 700 : 400 }}>{l.text}</div>)}</div>
            {k.layout === 'kiri' && logoImg(k.logoRight)}
          </div>
          <div style={{ borderBottom: ruleCss, marginTop: 6, height: 3 }} />
        </div>
        <div className="mt-6 space-y-2 opacity-20">{[80, 95, 90, 60].map((w) => <div key={w} className="h-2 rounded bg-black" style={{ width: `${w}%` }} />)}</div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => save('docx')} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50"><FileDown className="size-4" />Word (.docx)</button>
        <button type="button" disabled={busy} onClick={() => save('pdf')} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm disabled:opacity-50"><FileText className="size-4" />PDF</button>
      </div>
      <Note>{t('Di Word, kop ada di header sehingga muncul di setiap halaman; tinggal ketik isi surat. Logo diperkecil dan disimpan di perangkat ini. PDF memakai huruf Times bawaan.', 'In Word the letterhead sits in the page header, so it repeats on every page; just type the letter. The logo is scaled down and kept on this device. The PDF uses the built-in Times font.')}</Note>
    </div>
  )
}
