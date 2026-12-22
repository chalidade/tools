import { useMemo, useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { MODELS, PRESETS, layout, pieces, type Key, type Model, type Sizes } from './kain'

const LABELS: Record<Key, [string, string]> = {
  lb: ['Lingkar badan', 'Chest'],
  lpg: ['Lingkar pinggang', 'Waist'],
  lp: ['Lingkar panggul', 'Hip'],
  ll: ['Lingkar leher', 'Neck'],
  lbh: ['Lebar bahu', 'Shoulder'],
  lla: ['Lingkar lengan atas', 'Upper arm'],
  pb: ['Panjang baju', 'Top length'],
  pl: ['Panjang lengan', 'Sleeve length'],
  pc: ['Panjang celana', 'Trouser length'],
  pr: ['Panjang rok', 'Skirt length'],
  pg: ['Panjang gamis/dress', 'Dress length'],
}
const WIDTHS = [90, 115, 150]
const toText = (p: Partial<Sizes>) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, String(v)])) as Record<Key, string>

export default function KebutuhanKain() {
  const t = useT()
  const [model, setModel] = useState<Model>('kemeja-pendek')
  const [preset, setPreset] = useState('L')
  const [size, setSize] = useState<Record<Key, string>>(() => ({ ...toText(PRESETS.L), pl: '25' }))
  const [width, setWidth] = useState('115')
  const [qty, setQty] = useState('1')
  const [extra, setExtra] = useState('5')
  const [motif, setMotif] = useState(false)
  const [price, setPrice] = useState('')
  const info = MODELS.find((m) => m.id === model)!

  const pickModel = (m: Model) => {
    setModel(m)
    const s = MODELS.find((x) => x.id === m)!.sleeve
    if (s) setSize((z) => ({ ...z, pl: String(s) }))
  }
  const pickPreset = (p: string) => {
    setPreset(p)
    setSize((z) => ({ ...z, ...toText(PRESETS[p]) }))
  }

  const s = useMemo(() => Object.fromEntries(Object.entries(size).map(([k, v]) => [k, num(v)])) as Sizes, [size])
  const n = Math.max(1, Math.round(num(qty)) || 1)
  const meters = (w: number) => {
    const one = pieces(model, s)
    const all = Array.from({ length: n }, () => one).flat()
    const raw = layout(all, w).length + 10
    return Math.ceil((raw * (1 + num(extra) / 100) * (motif ? 1.1 : 1)) / 10) / 10
  }
  const W = num(width) || 115
  const total = meters(W)
  const one = layout(pieces(model, s), W)

  const scale = 260 / W
  const colors = ['#a3e635', '#38bdf8', '#f472b6', '#fbbf24', '#a78bfa', '#34d399', '#fb7185', '#60a5fa']
  const names = [...new Set(one.placed.map((p) => p.name[0]))]

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-xs font-medium text-muted-foreground">
        {t('Model', 'Style')}
        <select className={inputCls} value={model} onChange={(e) => pickModel(e.target.value as Model)}>
          {MODELS.map((m) => <option key={m.id} value={m.id}>{t(...m.label)}</option>)}
        </select>
      </label>
      <Segmented label={t('Ukuran awal (lalu sesuaikan)', 'Starting size (then adjust)')} value={preset} onChange={pickPreset} options={Object.keys(PRESETS).map((p) => ({ value: p, label: p }))} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {info.keys.map((k) => <Field key={k} label={`${t(...LABELS[k])} (cm)`} value={size[k]} onChange={(v) => setSize({ ...size, [k]: v })} />)}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Lebar kain (cm)', 'Fabric width (cm)')} value={width} onChange={setWidth} hint="90 · 115 · 150" />
        <Field label={t('Jumlah potong', 'Pieces')} value={qty} onChange={setQty} />
        <Field label={t('Cadangan (%)', 'Spare (%)')} value={extra} onChange={setExtra} />
        <Field label={t('Harga kain per meter', 'Price per metre')} value={price} onChange={setPrice} placeholder="35000" />
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={motif} onChange={(e) => setMotif(e.target.checked)} />{t('Kain bermotif/searah (perlu menyamakan motif, +10%)', 'Patterned/one-way fabric (pattern matching, +10%)')}</label>

      <Stats cols={3}>
        <Stat label={t(`Kain lebar ${fmt(W, 0)} cm`, `Fabric ${fmt(W, 0)} cm wide`)} value={`${fmt(total, 1)} m`} sub={n > 1 ? t(`${fmt(total / n, 2)} m per potong`, `${fmt(total / n, 2)} m per piece`) : undefined} />
        <Stat label={t('Perkiraan biaya kain', 'Fabric cost')} value={num(price) ? rp(total * num(price)) : '—'} sub={num(price) && n > 1 ? `${rp((total * num(price)) / n)} / pcs` : undefined} />
        <Stat label={t('Per lebar kain', 'By fabric width')} value={<span className="text-base">{WIDTHS.map((w) => `${w}: ${fmt(meters(w), 1)} m`).join(' · ')}</span>} />
      </Stats>
      {one.tooWide.length > 0 && <p className="text-sm text-amber-600 dark:text-amber-400">{t('Ada pola yang lebih lebar dari kain, perlu sambungan: ', 'Some pieces are wider than the fabric and need a join: ')}{[...new Set(one.tooWide.map((p) => t(...p.name)))].join(', ')}</p>}

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">{t('Perkiraan tata letak pola (1 potong, kain dibentang)', 'Rough layout (1 piece, fabric opened out)')}</p>
        <div className="flex flex-wrap items-start gap-4">
          <svg width={W * scale + 2} height={(one.length + 10) * scale + 2} className="rounded border bg-muted/40" role="img" aria-label={t('Tata letak pola', 'Pattern layout')}>
            {one.placed.map((p, i) => (
              <rect key={i} x={1 + p.x * scale} y={1 + p.y * scale} width={p.w * scale - 1} height={p.h * scale - 1} fill={colors[names.indexOf(p.name[0]) % colors.length]} opacity={0.75} rx={2} />
            ))}
          </svg>
          <ul className="space-y-1 text-xs">
            {names.map((nm, i) => {
              const p = one.placed.find((x) => x.name[0] === nm)!
              const c = one.placed.filter((x) => x.name[0] === nm).length
              return <li key={nm} className="flex items-center gap-2"><span className="size-3 rounded-sm" style={{ background: colors[i % colors.length] }} />{t(...p.name)} {c > 1 ? `×${c}` : ''} <span className="text-muted-foreground">{p.w}×{p.h} cm</span></li>
            })}
            <li className="pt-1 text-muted-foreground">{t('Panjang pola', 'Layout length')}: {one.length} cm + 10 cm</li>
          </ul>
        </div>
      </div>
      <Note>{t('Perkiraan dari pola kotak dengan kampuh dan kelonggaran, disusun tanpa memutar arah serat. Hasil nyata tergantung pola, model kerah/lengan, dan susut kain. Untuk konveksi, beberapa potong disusun bersama sehingga lebih hemat per potong.', 'An estimate from rectangular pieces with seam allowance and ease, laid without turning the grain. Real use depends on the pattern, collar and sleeve style, and shrinkage. For several pieces they are laid together, which saves fabric per piece.')}</Note>
    </div>
  )
}
