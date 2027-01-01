import { useEffect, useState } from 'react'
import { Printer } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Student cards in bulk from one list ("name; ID; class" per line): ID-1
// size student cards (85.6 × 54 mm, 10 per A4) with a photo box and an
// optional QR of the ID, clip-on name badges (90 × 55 mm), or folded desk
// name tents (one per A4, the top half upside down so it reads from both
// sides). Cut lines are dashed; QR is drawn locally.

type Kind = 'kartu' | 'badge' | 'meja'
interface S { kind: Kind; school: string; sub: string; valid: string; color: string; qr: boolean; text: string }
interface P { name: string; id: string; kelas: string }

const SAMPLE = `Adinda Putri Maharani; 2026001; VII-A
Bagas Pratama; 2026002; VII-A
Citra Lestari; 2026003; VII-A
Dimas Saputra; 2026004; VII-B
Eka Wulandari; 2026005; VII-B
Farhan Hidayat; 2026006; VII-B`

const parse = (text: string): P[] => text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [name, id = '', kelas = ''] = l.split(/\s*[;\t|]\s*/); return { name, id, kelas } })

export default function KartuPelajar() {
  const t = useT()
  const [s, setS] = useSaved<S>('kartu-pelajar-dan-nametag', () => ({ kind: 'kartu', school: 'SMP Negeri 1 Harapan', sub: 'Jl. Pendidikan No. 1, Kota Harapan', valid: '2029', color: '#1d4ed8', qr: true, text: SAMPLE }))
  const [qrs, setQrs] = useState<Record<string, string>>({})
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const people = parse(s.text)
  const e = escapeHtml

  useEffect(() => {
    if (s.kind !== 'kartu' || !s.qr) return
    let alive = true
    void (async () => {
      const { qrMatrix, toSvg } = await import('@/tools/qr/render')
      const out: Record<string, string> = {}
      for (const p of people) if (p.id && !out[p.id]) out[p.id] = toSvg(await qrMatrix(p.id, 'M'), { fg: '#000', bg: '#fff', margin: 1, style: 'square', logo: null })
      if (alive) setQrs(out)
    })()
    return () => { alive = false }
  }, [s.kind, s.qr, s.text]) // eslint-disable-line react-hooks/exhaustive-deps

  const card = (p: P) => {
    if (s.kind === 'kartu') return `<div class="k"><div class="h" style="background:${s.color}"><b>${e(s.school)}</b><span>${t('KARTU PELAJAR', 'STUDENT CARD')}</span></div><div class="b"><div class="f">${t('Foto', 'Photo')}<br>2×3</div><div class="i"><b class="n">${e(p.name)}</b><span>${t('NIS', 'ID')}: ${e(p.id)}</span><span>${t('Kelas', 'Class')}: ${e(p.kelas)}</span><span class="v">${t('Berlaku s.d.', 'Valid until')} ${e(s.valid)}</span></div>${s.qr && p.id && qrs[p.id] ? `<div class="q">${qrs[p.id]}</div>` : ''}</div><div class="a" style="background:${s.color}">${e(s.sub)}</div></div>`
    if (s.kind === 'badge') return `<div class="g"><div class="gh" style="background:${s.color}">${e(s.school)}</div><b class="gn">${e(p.name)}</b><span class="gk">${e(p.kelas)}</span></div>`
    const half = (flip: boolean) => `<div class="m${flip ? ' fl' : ''}"><span class="ms" style="color:${s.color}">${e(s.school)}</span><b class="mn">${e(p.name)}</b><span class="mk">${e(p.kelas)}</span></div>`
    return `<div class="tent">${half(true)}<div class="fold"></div>${half(false)}</div>`
  }
  const css = `.k{width:85.6mm;height:54mm;border:1px dashed #999;border-radius:3mm;overflow:hidden;display:flex;flex-direction:column;box-sizing:border-box;break-inside:avoid;font-family:system-ui,sans-serif;color:#000;background:#fff}.h{color:#fff;padding:2mm 3mm;display:flex;flex-direction:column}.h b{font-size:10pt;line-height:1.1}.h span{font-size:7pt;letter-spacing:.15em}.b{flex:1;display:flex;gap:2.5mm;padding:2.5mm 3mm;align-items:center}.f{width:18mm;height:24mm;border:1px solid #bbb;display:grid;place-items:center;text-align:center;font-size:7pt;color:#999;flex:none}.i{flex:1;display:flex;flex-direction:column;gap:.6mm;font-size:7.5pt;min-width:0}.n{font-size:10pt;line-height:1.15}.v{color:#666;font-size:6.5pt}.q{width:16mm;flex:none}.q svg{width:100%;height:auto;display:block}.a{color:#fff;font-size:6pt;padding:1mm 3mm;text-align:center}.g{width:90mm;height:55mm;border:1px dashed #999;border-radius:3mm;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2mm;box-sizing:border-box;break-inside:avoid;position:relative;font-family:system-ui,sans-serif;color:#000;background:#fff;text-align:center;padding:12mm 4mm 4mm}.gh{position:absolute;top:0;left:0;right:0;color:#fff;font-size:9pt;font-weight:700;padding:2mm}.gn{font-size:20pt;line-height:1.1}.gk{font-size:11pt;color:#555}.tent{width:100%;height:265mm;display:flex;flex-direction:column;break-after:page;font-family:system-ui,sans-serif;color:#000;background:#fff}.m{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4mm;text-align:center;padding:0 10mm}.fl{transform:rotate(180deg)}.fold{border-top:1px dashed #999}.ms{font-size:14pt;font-weight:700}.mn{font-size:54pt;line-height:1.05}.mk{font-size:22pt;color:#444}`
  const print = () => printHtml(t('Kartu siswa', 'Student cards'), `<style>@page{margin:${s.kind === 'meja' ? '10mm' : '10mm 8mm'}}.grid{display:grid;grid-template-columns:repeat(2,auto);justify-content:center;gap:${s.kind === 'kartu' ? '1.5mm 4mm' : '0 2mm'}}.foot{display:none}${css}</style>${s.kind === 'meja' ? people.map(card).join('') : `<div class="grid">${people.map(card).join('')}</div>`}`)
  const preview = people[0] ? card(people[0]) : ''

  return (
    <div className="space-y-5">
      <Segmented label={t('Jenis', 'Kind')} value={s.kind} options={[{ value: 'kartu', label: t('kartu pelajar (10/A4)', 'student card (10/A4)') }, { value: 'badge', label: t('nametag dada (10/A4)', 'name badge (10/A4)') }, { value: 'meja', label: t('papan nama meja (lipat)', 'desk name tent (folded)') }]} onChange={(v) => setS({ ...s, kind: v as Kind })} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nama sekolah', 'School name')} numeric={false} value={s.school} onChange={set('school')} />
        <Field label={t('Alamat / keterangan', 'Address / note')} numeric={false} value={s.sub} onChange={set('sub')} />
        <Field label={t('Berlaku sampai', 'Valid until')} numeric={false} value={s.valid} onChange={set('valid')} />
        <label className="space-y-1 text-sm"><span>{t('Warna', 'Colour')}</span><input type="color" className={`${inputCls} p-1`} value={s.color} onChange={(ev) => set('color')(ev.target.value)} /></label>
      </div>
      {s.kind === 'kartu' && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.qr} onChange={(ev) => setS({ ...s, qr: ev.target.checked })} />{t('QR berisi NIS (bisa dipakai untuk absensi QR)', 'QR holding the ID (works with QR attendance)')}</label>}
      <label className="block space-y-1 text-sm"><span>{t(`Data siswa (${people.length}): nama; NIS; kelas — satu per baris, atau tempel tiga kolom dari Excel`, `Students (${people.length}): name; ID; class — one per line, or paste three columns from Excel`)}</span>
        <textarea rows={6} className={`${inputCls} h-auto py-2 font-mono text-xs`} value={s.text} onChange={(ev) => set('text')(ev.target.value)} /></label>
      {preview && <div className="overflow-x-auto rounded-xl border bg-neutral-200 p-4"><style>{css}</style><div className={s.kind === 'meja' ? 'mx-auto w-[150mm] origin-top scale-50' : 'flex justify-center'} style={s.kind === 'meja' ? { height: 140 * 3.78 } : undefined} dangerouslySetInnerHTML={{ __html: preview }} /></div>}
      <button type="button" onClick={print} disabled={!people.length} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-40"><Printer className="size-4" />{t(`Cetak ${people.length} ${s.kind === 'meja' ? 'papan nama' : 'kartu'}`, `Print ${people.length} ${s.kind === 'meja' ? 'name tents' : 'cards'}`)}</button>
      <Note>{t('Cetak dengan skala 100% (bukan "sesuaikan halaman") agar ukuran kartu tepat; potong di garis putus-putus. Papan nama meja: lipat kertas di garis tengah, nama terbaca dari depan dan belakang. Foto ditempel di kotak 2×3.', 'Print at 100% scale (not "fit to page") so the card size is exact; cut along the dashed lines. Desk tents: fold along the middle line and the name reads from both sides. Stick a photo in the 2×3 box.')}</Note>
    </div>
  )
}
