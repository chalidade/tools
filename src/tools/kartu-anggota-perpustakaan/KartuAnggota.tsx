import { useState } from 'react'
import { Printer, Users } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { drawBarcode, encodeBarcode } from '@/tools/barcode/barcode'

// Library membership cards in bulk: ID-card size (85.6 × 54 mm), 10 per
// A4, each with a Code 128 barcode of the member number that a USB scanner
// reads into any loan system. Members can be typed, pasted from Excel, or
// taken from Peminjaman Buku in this browser.

interface S { lib: string; sub: string; valid: string; color: string; prefix: string; text: string }
interface P { name: string; id: string; info: string }
const SAMPLE = 'Aisyah Putri; A0001; Kelas 5A\nBima Saputra; A0002; Kelas 5B\nCitra Dewi; A0003; Kelas 6A\nDimas Pratama; A0004; Guru'

const parse = (text: string): P[] => text.split(/\r?\n/).map((l) => l.split(/\t|;/).map((c) => c.trim())).filter((c) => c[0]).map(([name, id = '', info = '']) => ({ name, id, info }))

function barcodeSvg(value: string): string {
  const r = encodeBarcode('code128', value)
  if (!r.ok) return ''
  const d = drawBarcode(r.code, { module: 1, height: 28, showText: false, quiet: 4 })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${d.width} ${d.height}" preserveAspectRatio="none" style="width:100%;height:9mm;display:block"><rect width="100%" height="100%" fill="#fff"/>${d.rects.map((x) => `<rect x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" fill="#000"/>`).join('')}</svg>`
}

export default function KartuAnggota() {
  const t = useT()
  const [s, setS] = useSaved<S>('kartu-anggota-perpustakaan', () => ({ lib: 'Perpustakaan SD Negeri 1', sub: 'Jl. Pendidikan No. 1, Kota Harapan', valid: '31 Desember 2027', color: '#0f766e', prefix: 'A', text: SAMPLE }))
  const [msg, setMsg] = useState('')
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const people = parse(s.text).map((p, i) => ({ ...p, id: p.id || `${s.prefix}${String(i + 1).padStart(4, '0')}` }))
  const e = escapeHtml
  const fromLoans = () => {
    try {
      const raw = JSON.parse(localStorage.getItem('peminjaman-buku') ?? 'null') as { members?: { name: string; info: string }[] } | null
      const m = raw?.members?.filter((x) => x.name.trim()) ?? []
      if (!m.length) return setMsg(t('Belum ada anggota di alat Peminjaman Buku.', 'No members in the Library Loans tool yet.'))
      setS({ ...s, text: m.map((x, i) => `${x.name}; ${s.prefix}${String(i + 1).padStart(4, '0')}; ${x.info}`).join('\n') }); setMsg(t(`${m.length} anggota diambil.`, `${m.length} members loaded.`))
    } catch { setMsg(t('Data Peminjaman Buku tidak terbaca.', 'Could not read the Library Loans data.')) }
  }
  const card = (p: P) => `<div class="k"><div class="h" style="background:${s.color}"><b>${e(s.lib)}</b><span>${e(s.sub)}</span></div><div class="t" style="color:${s.color}">${t('KARTU ANGGOTA PERPUSTAKAAN', 'LIBRARY MEMBERSHIP CARD')}</div><div class="b"><div class="f">${t('Foto', 'Photo')}<br>2×3</div><div class="i"><b class="n">${e(p.name)}</b><span>${t('No. anggota', 'Member no.')}: <b>${e(p.id)}</b></span>${p.info ? `<span>${e(p.info)}</span>` : ''}<span class="v">${t('Berlaku s.d.', 'Valid until')} ${e(s.valid)}</span></div></div><div class="bc">${barcodeSvg(p.id)}<div class="bt">${e(p.id)}</div></div></div>`
  const css = `.k{width:85.6mm;height:54mm;border:1px dashed #999;border-radius:3mm;overflow:hidden;display:flex;flex-direction:column;box-sizing:border-box;break-inside:avoid;font-family:system-ui,Arial,sans-serif;color:#000;background:#fff}.h{color:#fff;padding:1.6mm 3mm;display:flex;flex-direction:column;line-height:1.2}.h b{font-size:10px}.h span{font-size:6.5px;opacity:.9}.t{font-size:7px;font-weight:800;letter-spacing:.06em;text-align:center;padding-top:1mm}.b{display:flex;gap:2.5mm;padding:1mm 3mm 0;flex:1;min-height:0}.f{width:15mm;height:20mm;border:1px solid #bbb;font-size:6px;color:#888;display:flex;align-items:center;justify-content:center;text-align:center;flex-shrink:0}.i{display:flex;flex-direction:column;gap:.6mm;font-size:7.5px;min-width:0}.n{font-size:10px;line-height:1.15}.v{color:#555;font-size:6.5px}.bc{padding:0 6mm 1.2mm}.bt{font:600 6.5px monospace;text-align:center;letter-spacing:.15em}`
  const print = () => printHtml(t('Kartu anggota', 'Membership cards'), `<style>@page{margin:10mm 8mm}.grid{display:grid;grid-template-columns:repeat(2,auto);justify-content:center;gap:1.5mm 4mm}.foot{display:none}${css}</style><div class="grid">${people.map(card).join('')}</div>`)
  const bad = people.filter((p) => !encodeBarcode('code128', p.id).ok)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Field label={t('Nama perpustakaan', 'Library name')} numeric={false} value={s.lib} onChange={set('lib')} />
        <Field label={t('Alamat', 'Address')} numeric={false} value={s.sub} onChange={set('sub')} />
        <Field label={t('Berlaku sampai', 'Valid until')} numeric={false} value={s.valid} onChange={set('valid')} />
        <Field label={t('Awalan nomor otomatis', 'Auto number prefix')} numeric={false} value={s.prefix} onChange={set('prefix')} />
        <label className="space-y-1 text-sm"><span>{t('Warna', 'Colour')}</span><input type="color" className={`${inputCls} p-1`} value={s.color} onChange={(ev) => set('color')(ev.target.value)} /></label>
      </div>
      <label className="block space-y-1 text-sm"><span>{t(`Anggota (${people.length}): nama; nomor; keterangan — satu per baris, atau tempel dari Excel. Nomor kosong diisi otomatis.`, `Members (${people.length}): name; number; note — one per line, or paste from Excel. Blank numbers are filled in.`)}</span>
        <textarea rows={6} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={s.text} onChange={(ev) => set('text')(ev.target.value)} /></label>
      <button type="button" onClick={fromLoans} className="inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm"><Users className="size-4" />{t('Ambil anggota dari Peminjaman Buku', 'Load members from Library Loans')}</button>
      {msg && <p className="text-xs text-muted-foreground">{msg}</p>}
      {bad.length > 0 && <p className="text-sm text-red-500">{t(`Nomor tidak bisa dijadikan barcode: ${bad.map((p) => p.id).join(', ')}`, `These numbers can't become barcodes: ${bad.map((p) => p.id).join(', ')}`)}</p>}
      {people[0] && <div className="overflow-x-auto rounded-xl border bg-neutral-200 p-4"><style>{css}</style><div className="flex justify-center" dangerouslySetInnerHTML={{ __html: card(people[0]) }} /></div>}
      <button type="button" onClick={print} disabled={!people.length} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><Printer className="size-4" />{t(`Cetak ${people.length} kartu (10 per A4)`, `Print ${people.length} cards (10 per A4)`)}</button>
      <Note>{t('Barcode Code 128 berisi nomor anggota, terbaca oleh pemindai barcode USB biasa. Cetak dengan skala 100% agar ukuran kartu 85,6 × 54 mm tepat, potong di garis putus-putus, tempel foto 2×3.', 'The Code 128 barcode holds the member number and reads with any USB barcode scanner. Print at 100% scale so the card is exactly 85.6 × 54 mm, cut on the dashed line and stick a 2×3 photo on.')}</Note>
    </div>
  )
}
