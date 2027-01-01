import { Printer } from 'lucide-react'
import { Field, Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useLang, useT } from '@/lib/i18n'
import { CodePicker } from './CodePicker'
import { H, P, PICTOS, pictoSvg, suggestPictos, suggestSignal, type Picto } from './ghs'
import { labelHtml } from './label'

// GHS chemical label: product name, hazard statements (H), precautionary
// statements (P), pictograms suggested from the H codes (and toggleable),
// signal word, supplier and emergency number → labels to print, 1, 2, 4
// or 8 to an A4 page.

interface S { name: string; ident: string; h: string[]; p: string[]; pictos: Picto[] | null; signal: string; supplier: string; phone: string; per: '1' | '2' | '4' | '8' }

export default function LabelGhs() {
  const t = useT()
  const en = useLang() === 'en'
  const [s, setS] = useSaved<S>('label-ghs-bahan-kimia', () => ({ name: 'Etanol 96%', ident: 'CAS 64-17-5', h: ['H225', 'H319'], p: ['P210', 'P233', 'P280', 'P305+P351+P338', 'P403+P235'], pictos: null, signal: '', supplier: 'PT Maju Selamat, Jl. Industri No. 1', phone: '119', per: '2' }))
  const pictos = s.pictos ?? suggestPictos(s.h)
  const signal = s.signal || suggestSignal(s.h)
  const togglePicto = (p: Picto) => setS({ ...s, pictos: pictos.includes(p) ? pictos.filter((x) => x !== p) : [...pictos, p].sort() as Picto[] })
  const data = { ...s, pictos, signal }
  const print = () => {
    const per = Number(s.per)
    const cols = per >= 4 ? 2 : 1, rows = per === 1 ? 1 : per === 2 ? 2 : per === 4 ? 2 : 4
    const scale = per === 1 ? 1.6 : per === 2 ? 1.15 : per === 4 ? 0.8 : 0.6
    printHtml(`Label GHS ${s.name}`, `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},${Math.floor(265 / rows)}mm);gap:4mm">${Array.from({ length: per }, () => labelHtml(data, scale)).join('')}</div>`)
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Nama bahan', 'Product name')} numeric={false} value={s.name} onChange={(v) => setS({ ...s, name: v })} />
        <Field label={t('Identitas (CAS, kadar)', 'Identity (CAS, strength)')} numeric={false} value={s.ident} onChange={(v) => setS({ ...s, ident: v })} />
        <Field label={t('Pemasok / pemilik', 'Supplier / owner')} numeric={false} value={s.supplier} onChange={(v) => setS({ ...s, supplier: v })} />
        <Field label={t('Telepon darurat', 'Emergency phone')} numeric={false} value={s.phone} onChange={(v) => setS({ ...s, phone: v })} />
      </div>
      <CodePicker label={t('Pernyataan bahaya (H)', 'Hazard statements (H)')} list={H} value={s.h} onChange={(h) => setS({ ...s, h })} />
      <CodePicker label={t('Pernyataan kehati-hatian (P)', 'Precautionary statements (P)')} list={P} value={s.p} onChange={(p) => setS({ ...s, p })} />
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Piktogram', 'Pictograms')} <span className="font-normal text-muted-foreground">{s.pictos ? <button type="button" className="underline" onClick={() => setS({ ...s, pictos: null })}>{t('ikuti kode H lagi', 'follow the H codes again')}</button> : t('(otomatis dari kode H, ketuk untuk mengubah)', '(from the H codes, tap to change)')}</span></p>
        <div className="flex flex-wrap gap-2">{(Object.keys(PICTOS) as Picto[]).map((p) => (
          <button key={p} type="button" role="checkbox" aria-checked={pictos.includes(p)} onClick={() => togglePicto(p)} className={`flex w-20 flex-col items-center rounded-lg border p-1 text-[10px] ${pictos.includes(p) ? 'border-brand-2 bg-white text-black' : 'opacity-40'}`}>
            <span className="size-14" dangerouslySetInnerHTML={{ __html: pictoSvg(p, 56) }} />{en ? PICTOS[p].en : PICTOS[p].id}
          </button>
        ))}</div>
      </div>
      <div className="flex flex-wrap items-end gap-4">
        <label className="block space-y-1 text-sm"><span>{t('Kata sinyal', 'Signal word')}</span>
          <select className="h-10 rounded-lg border bg-background px-2" value={s.signal} onChange={(e) => setS({ ...s, signal: e.target.value })}>
            <option value="">{t(`Otomatis (${signal || '–'})`, `Automatic (${signal || '–'})`)}</option><option value="Bahaya">Bahaya (Danger)</option><option value="Peringatan">Peringatan (Warning)</option>
          </select>
        </label>
        <Segmented label={t('Label per A4', 'Labels per A4')} value={s.per} options={['1', '2', '4', '8'].map((v) => ({ value: v, label: v }))} onChange={(v) => setS({ ...s, per: v as S['per'] })} />
        <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak label', 'Print labels')}</button>
      </div>
      <div className="max-w-xl rounded-lg bg-white p-2" style={{ height: 300 }} dangerouslySetInnerHTML={{ __html: labelHtml(data, 1) }} />
      <Note>{t('Label dicetak dalam bahasa Indonesia. Kode H/P dan piktogram harus mengikuti SDS dari pemasok; saran piktogram dan kata sinyal di sini hanya bantuan. Daftar memuat kode yang paling sering dipakai, bukan seluruh GHS.', 'Labels print in Indonesian. H/P codes and pictograms must follow the supplier’s SDS; the pictogram and signal suggestions here are only a help. The list holds the most common codes, not all of GHS.')}</Note>
    </div>
  )
}
