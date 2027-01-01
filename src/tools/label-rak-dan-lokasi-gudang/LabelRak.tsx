import { Printer } from 'lucide-react'
import { Field, Note, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { drawBarcode, drawingToSvg, encodeBarcode } from '@/tools/barcode/barcode'

// Warehouse location labels: zone, rack range, level range and bin range
// with a separator → every location code (e.g. A-01-2-03), each printed as
// a label with the big code, a Code 128 barcode and an arrow for the level,
// 2, 3 or 4 columns on A4; or a free list of codes.

interface S { mode: 'gen' | 'list'; zone: string; r0: string; r1: string; l0: string; l1: string; b0: string; b1: string; sep: string; list: string; cols: '2' | '3' | '4'; arrow: 'none' | 'up' | 'down' }
const pad = (n: number, w: number) => String(n).padStart(w, '0')

export default function LabelRak() {
  const t = useT()
  const [s, setS] = useSaved<S>('label-rak-dan-lokasi-gudang', () => ({ mode: 'gen', zone: 'A', r0: '1', r1: '3', l0: '1', l1: '3', b0: '1', b1: '2', sep: '-', list: 'A-01-1-01\nA-01-1-02\nB-02-3-05', cols: '3', arrow: 'down' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const range = (a: string, b: string) => { const x = num(a), y = Math.max(num(a), num(b)); return Array.from({ length: Math.min(200, y - x + 1) }, (_, i) => x + i) }
  const codes = s.mode === 'list'
    ? s.list.split('\n').map((x) => x.trim()).filter(Boolean)
    : range(s.r0, s.r1).flatMap((r) => range(s.l0, s.l1).flatMap((l) => (s.b1.trim() ? range(s.b0, s.b1).map((b) => [s.zone, pad(r, 2), String(l), pad(b, 2)].filter(Boolean).join(s.sep)) : [[s.zone, pad(r, 2), String(l)].filter(Boolean).join(s.sep)])))
  const shown = codes.slice(0, 1000)
  const svg = (code: string) => { const r = encodeBarcode('code128', code); return r.ok ? drawingToSvg(drawBarcode(r.code, { module: 2, height: 60, showText: false, quiet: 6 })) : '' }
  const arrow = s.arrow === 'up' ? '▲' : s.arrow === 'down' ? '▼' : ''
  const label = (c: string) => `<div class="lb"><div class="cd">${arrow ? `<span class="ar">${arrow}</span>` : ''}${escapeHtml(c)}</div><div class="bc">${svg(c)}</div></div>`
  const print = () => printHtml(t('Label rak', 'Rack labels'), `<style>.g{display:grid;grid-template-columns:repeat(${s.cols},1fr);gap:4mm}.lb{border:1.5px solid #000;padding:3mm;break-inside:avoid;text-align:center}.cd{font:800 ${s.cols === '2' ? 30 : s.cols === '3' ? 22 : 17}px/1.1 system-ui,sans-serif;letter-spacing:.03em;color:#000}.ar{margin-right:6px}.bc svg{width:100%;height:14mm}</style><div class="g">${shown.map(label).join('')}</div>`)

  return (
    <div className="space-y-5">
      <Segmented label={t('Sumber kode', 'Codes from')} value={s.mode} options={[{ value: 'gen', label: t('buat dari rentang', 'generate from ranges') }, { value: 'list', label: t('daftar sendiri', 'my own list') }]} onChange={(v) => setS({ ...s, mode: v as S['mode'] })} />
      {s.mode === 'gen' ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label={t('Zona / area', 'Zone / area')} numeric={false} value={s.zone} onChange={set('zone')} />
          <Field label={t('Pemisah', 'Separator')} numeric={false} value={s.sep} onChange={set('sep')} />
          <Field label={t('Rak dari', 'Rack from')} value={s.r0} onChange={set('r0')} />
          <Field label={t('Rak sampai', 'Rack to')} value={s.r1} onChange={set('r1')} />
          <Field label={t('Tingkat dari', 'Level from')} value={s.l0} onChange={set('l0')} />
          <Field label={t('Tingkat sampai', 'Level to')} value={s.l1} onChange={set('l1')} />
          <Field label={t('Bin dari', 'Bin from')} value={s.b0} onChange={set('b0')} />
          <Field label={t('Bin sampai (kosong = tanpa bin)', 'Bin to (empty = no bin)')} value={s.b1} onChange={set('b1')} />
        </div>
      ) : (
        <label className="block space-y-1 text-sm"><span>{t('Satu kode per baris', 'One code per line')}</span><textarea className="min-h-32 w-full rounded-lg border bg-background p-3 font-mono text-sm" value={s.list} onChange={(e) => set('list')(e.target.value)} /></label>
      )}
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Kolom per A4', 'Columns per A4')} value={s.cols} options={[{ value: '2', label: '2' }, { value: '3', label: '3' }, { value: '4', label: '4' }]} onChange={(v) => setS({ ...s, cols: v as S['cols'] })} />
        <Segmented label={t('Panah tingkat', 'Level arrow')} value={s.arrow} options={[{ value: 'none', label: t('tanpa', 'none') }, { value: 'up', label: t('▲ rak di atas label', '▲ shelf above') }, { value: 'down', label: t('▼ rak di bawah label', '▼ shelf below') }]} onChange={(v) => setS({ ...s, arrow: v as S['arrow'] })} />
      </div>
      <p className="text-sm text-muted-foreground">{t(`${codes.length} label`, `${codes.length} labels`)}{codes.length > 1000 && t(' (dicetak 1.000 pertama)', ' (first 1,000 printed)')}</p>
      <div className="grid grid-cols-2 gap-2 rounded-lg bg-white p-3 text-black sm:grid-cols-3">
        {shown.slice(0, 6).map((c) => <div key={c} className="border-2 border-black p-2 text-center"><p className="text-xl font-extrabold">{arrow && <span className="mr-1">{arrow}</span>}{c}</p><div className="[&_svg]:h-12 [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: svg(c) }} /></div>)}
      </div>
      <button type="button" onClick={print} disabled={!codes.length} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink disabled:opacity-50"><Printer className="size-4" />{t(`Cetak ${Math.min(codes.length, 1000)} label`, `Print ${Math.min(codes.length, 1000)} labels`)}</button>
      <Note>{t('Format umum kode lokasi: zona-rak-tingkat-bin, misalnya A-01-2-03 = zona A, rak 01, tingkat 2, bin 03. Barcode Code 128 bisa dibaca scanner gudang biasa. Cetak di kertas stiker atau laminating, lalu tempel di balok rak.', 'A common location format is zone-rack-level-bin, e.g. A-01-2-03 = zone A, rack 01, level 2, bin 03. The Code 128 barcode reads with any warehouse scanner. Print on sticker paper or laminate, then fix to the rack beam.')}</Note>
    </div>
  )
}
