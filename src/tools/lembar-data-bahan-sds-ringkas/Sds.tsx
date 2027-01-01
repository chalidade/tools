import { Printer } from 'lucide-react'
import { Field, Note, inputCls } from '@/components/tool/Form'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { CodePicker } from '@/tools/label-ghs-bahan-kimia/CodePicker'
import { H, P, pictoSvg, suggestPictos, suggestSignal } from '@/tools/label-ghs-bahan-kimia/ghs'
import { labelHtml } from '@/tools/label-ghs-bahan-kimia/label'

// Short safety data sheet: the parts of a supplier's SDS a worker needs at
// the point of use (identity, hazards with GHS pictograms, first aid,
// fire, spill, handling and storage, PPE, emergency contact) → a one-page
// A4 summary to post by the work area, with a GHS label to stick on the
// container at the bottom.

interface S { name: string; cas: string; use: string; supplier: string; phone: string; h: string[]; p: string[]; eyes: string; skin: string; inhale: string; swallow: string; fire: string; spill: string; store: string; ppe: string; date: string }

export default function Sds() {
  const t = useT()
  const [s, setS] = useSaved<S>('lembar-data-bahan-sds-ringkas', () => ({
    name: 'Etanol 96%', cas: '64-17-5', use: 'Pelarut, pembersih', supplier: 'PT Kimia Contoh', phone: '119', h: ['H225', 'H319'], p: ['P210', 'P233', 'P280', 'P305+P351+P338', 'P403+P235'],
    eyes: 'Bilas dengan air mengalir minimal 15 menit sambil membuka kelopak mata. Lepas lensa kontak bila mudah. Bila iritasi berlanjut, ke dokter.',
    skin: 'Lepas pakaian yang terkena. Cuci kulit dengan sabun dan air.',
    inhale: 'Pindahkan ke udara segar. Bila sesak atau pusing berlanjut, cari pertolongan medis.',
    swallow: 'Bilas mulut. Jangan dipaksa muntah. Segera cari pertolongan medis.',
    fire: 'Media: busa tahan alkohol, CO₂, serbuk kimia kering. Jangan semprot air langsung. Uap dapat menyala balik.',
    spill: 'Jauhkan sumber api, beri ventilasi, serap dengan pasir atau absorben tidak mudah terbakar, masukkan wadah tertutup.',
    store: 'Wadah tertutup rapat, tempat sejuk berventilasi, jauh dari panas, api dan oksidator. Dilarang merokok.',
    ppe: 'Kacamata pengaman, sarung tangan nitril, jas lab. Ventilasi lokal bila uap tinggi.', date: '',
  }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const pictos = suggestPictos(s.h)
  const signal = suggestSignal(s.h)
  const print = () => {
    const e = escapeHtml
    const row = (k: string, v: string) => `<tr><td style="width:24%;font-weight:600;vertical-align:top">${k}</td><td>${e(v).replace(/\n/g, '<br>')}</td></tr>`
    printHtml(`SDS ringkas ${s.name}`, `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #000;padding-bottom:6px"><div><div style="font-size:11px">LEMBAR DATA KESELAMATAN BAHAN · RINGKAS</div><div style="font-size:22px;font-weight:800">${e(s.name)}</div><div>CAS ${e(s.cas)} · ${e(s.use)}</div></div><div style="text-align:right">${pictos.map((p) => pictoSvg(p, 62)).join('')}${signal ? `<div style="font-size:18px;font-weight:900">${signal.toUpperCase()}</div>` : ''}</div></div>
      <h2>Bahaya</h2><p style="color:#000">${s.h.map((c) => `<b>${c}</b> ${e(H.find((x) => x[0] === c)?.[1] ?? '')}`).join('<br>')}</p>
      <h2>Pertolongan pertama</h2><table>${row('Mata', s.eyes)}${row('Kulit', s.skin)}${row('Terhirup', s.inhale)}${row('Tertelan', s.swallow)}</table>
      <h2>Kebakaran, tumpahan, penyimpanan</h2><table>${row('Pemadaman', s.fire)}${row('Tumpahan', s.spill)}${row('Penanganan & penyimpanan', s.store)}${row('APD', s.ppe)}</table>
      <h2>Kehati-hatian</h2><p style="color:#000">${s.p.map((c) => `<b>${c}</b> ${e(P.find((x) => x[0] === c)?.[1] ?? '')}`).join('<br>')}</p>
      <p style="color:#000;border:2px solid #000;padding:6px;font-size:13px"><b>Darurat:</b> ${e(s.phone)} · Pemasok: ${e(s.supplier)}${s.date ? ` · SDS asli tanggal ${e(s.date)}` : ''}</p>
      <div style="margin-top:10px;height:70mm;width:120mm;border:1px dashed #999;padding:2mm">${labelHtml({ name: s.name, ident: `CAS ${s.cas}`, h: s.h, p: s.p.slice(0, 4), pictos, signal, supplier: s.supplier, phone: s.phone }, 0.62)}</div>`)
  }
  const area = (k: keyof S, l: string) => <label className="block space-y-1 text-sm"><span>{l}</span><textarea className={`${inputCls} min-h-16`} value={s[k] as string} onChange={(e) => setS({ ...s, [k]: e.target.value })} /></label>

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Nama bahan', 'Product name')} numeric={false} value={s.name} onChange={set('name')} />
        <Field label={t('Nomor CAS', 'CAS number')} numeric={false} value={s.cas} onChange={set('cas')} />
        <Field label={t('Kegunaan', 'Use')} numeric={false} value={s.use} onChange={set('use')} />
        <Field label={t('Pemasok', 'Supplier')} numeric={false} value={s.supplier} onChange={set('supplier')} />
        <Field label={t('Telepon darurat', 'Emergency phone')} numeric={false} value={s.phone} onChange={set('phone')} />
        <Field label={t('Tanggal SDS asli', 'Original SDS date')} numeric={false} value={s.date} onChange={set('date')} />
      </div>
      <CodePicker label={t('Pernyataan bahaya (H), bagian 2 SDS', 'Hazard statements (H), SDS section 2')} list={H} value={s.h} onChange={(h) => setS({ ...s, h })} />
      <div className="flex flex-wrap items-center gap-2">{pictos.map((p) => <span key={p} className="size-14 rounded bg-white" dangerouslySetInnerHTML={{ __html: pictoSvg(p, 56) }} />)}{signal && <b className="text-lg">{signal.toUpperCase()}</b>}</div>
      <div className="grid gap-3 sm:grid-cols-2">
        {area('eyes', t('Terkena mata (bagian 4)', 'Eyes (section 4)'))}{area('skin', t('Terkena kulit', 'Skin'))}{area('inhale', t('Terhirup', 'Inhaled'))}{area('swallow', t('Tertelan', 'Swallowed'))}
        {area('fire', t('Pemadaman kebakaran (bagian 5)', 'Firefighting (section 5)'))}{area('spill', t('Penanganan tumpahan (bagian 6)', 'Spills (section 6)'))}{area('store', t('Penanganan & penyimpanan (bagian 7)', 'Handling & storage (section 7)'))}{area('ppe', t('APD (bagian 8)', 'PPE (section 8)'))}
      </div>
      <CodePicker label={t('Pernyataan kehati-hatian (P)', 'Precautionary statements (P)')} list={P} value={s.p} onChange={(p) => setS({ ...s, p })} />
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak SDS ringkas + label', 'Print short SDS + label')}</button>
      <Note>{t('Ringkasan ini membantu pekerja di lokasi, bukan pengganti SDS lengkap 16 bagian dari pemasok, yang tetap wajib tersedia. Salin isinya dari SDS asli; contoh etanol hanya ilustrasi. Dicetak dalam bahasa Indonesia.', 'This summary helps workers at the point of use; it does not replace the supplier’s full 16-section SDS, which must still be available. Copy the content from the original SDS; the ethanol example is only an illustration. Prints in Indonesian.')}</Note>
    </div>
  )
}
