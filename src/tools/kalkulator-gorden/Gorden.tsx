import { Plus, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Curtains: each window's width and height, heading style (fullness),
// fabric width (wide 280 cm run sideways, or 150 cm in panels) and an
// optional sheer → fabric metres, rail length, rings or hooks, sewing and
// cost per window and in total.

interface Win { id: string; name: string; w: string; h: string }
interface S { wins: Win[]; style: string; fabric: '280' | '150'; vitrase: '0' | '1'; pFab: string; pVit: string; pRail: string; pRing: string; pSew: string }
const STYLE: Record<string, [string, string, number, number]> = {
  smokering: ['Smokering (ring)', 'Eyelet (rings)', 2, 15],
  kupu: ['Lipit kupu-kupu (pinch pleat)', 'Pinch pleat', 2.5, 10],
  lipit: ['Lipit biasa', 'Pencil pleat', 2.2, 8],
  wave: ['Wave / S-fold', 'Wave', 2.2, 8],
}

// Rounds up, ignoring float noise (5.6 / 1.4 = 4.000000000000001).
const up = (x: number) => Math.ceil(x - 1e-9)

export default function Gorden() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-gorden', () => ({ wins: [{ id: rowId(), name: 'Ruang tamu', w: '2.4', h: '2.6' }, { id: rowId(), name: 'Kamar', w: '1.5', h: '2.2' }], style: 'smokering', fabric: '280', vitrase: '1', pFab: '85000', pVit: '55000', pRail: '65000', pRing: '2500', pSew: '25000' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const [, , full, gap] = STYLE[s.style]
  const rows = s.wins.map((w) => {
    const rail = up((dec(w.w) + 0.3) * 10) / 10 // 15 cm past each side
    const flat = rail * full + 0.2 // side hems
    const drop = dec(w.h) + 0.3 // top and bottom hems
    let fab: number
    let panels = 0
    if (s.fabric === '280') { fab = drop <= 2.7 ? flat : up(flat / 2.7) * drop; if (drop > 2.7) panels = up(flat / 2.7) }
    else { panels = up(flat / 1.4); fab = panels * drop }
    fab = up(fab * 10) / 10
    const units = up((rail * full) / (gap / 100) / 2) * 2
    return { w, rail, fab, panels, units }
  })
  const sum = (f: (r: (typeof rows)[number]) => number) => rows.reduce((a, r) => a + f(r), 0)
  const fab = sum((r) => r.fab), rail = sum((r) => r.rail), units = sum((r) => r.units)
  const vit = s.vitrase === '1' ? fab : 0
  const cost = fab * num(s.pFab) + vit * num(s.pVit) + rail * num(s.pRail) * (s.vitrase === '1' ? 2 : 1) + units * num(s.pRing) * (s.vitrase === '1' ? 2 : 1) + (fab + vit) * num(s.pSew)

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        {s.wins.map((w) => (
          <div key={w.id} className="flex flex-wrap items-center gap-2">
            <input className={`${inputCls} h-9 min-w-0 flex-1 basis-32 py-1 text-sm`} value={w.name} onChange={(e) => setS({ ...s, wins: s.wins.map((x) => (x.id === w.id ? { ...x, name: e.target.value } : x)) })} aria-label={t('Jendela', 'Window')} />
            <input className={`${inputCls} h-9 max-w-20 py-1 text-right text-sm`} inputMode="decimal" value={w.w} onChange={(e) => setS({ ...s, wins: s.wins.map((x) => (x.id === w.id ? { ...x, w: e.target.value } : x)) })} aria-label={t('Lebar (m)', 'Width (m)')} placeholder={t('lebar', 'width')} />
            <span className="text-sm text-muted-foreground">×</span>
            <input className={`${inputCls} h-9 max-w-20 py-1 text-right text-sm`} inputMode="decimal" value={w.h} onChange={(e) => setS({ ...s, wins: s.wins.map((x) => (x.id === w.id ? { ...x, h: e.target.value } : x)) })} aria-label={t('Tinggi (m)', 'Height (m)')} placeholder={t('tinggi', 'height')} />
            <span className="text-sm text-muted-foreground">m</span>
            <button type="button" onClick={() => setS({ ...s, wins: s.wins.filter((x) => x.id !== w.id) })} aria-label={t('Hapus', 'Delete')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, wins: [...s.wins, { id: rowId(), name: '', w: '', h: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah jendela', 'Add window')}</button>
        <p className="text-xs text-muted-foreground">{t('Lebar = lebar bukaan jendela; tinggi = dari rel sampai ujung bawah gorden.', 'Width = window opening; height = from rail to the curtain’s bottom.')}</p>
      </div>
      <div className="flex flex-wrap gap-4">
        <label className="block space-y-1 text-sm"><span>{t('Model', 'Heading')}</span>
          <select className="h-10 rounded-lg border bg-background px-2" value={s.style} onChange={(e) => setS({ ...s, style: e.target.value })}>
            {Object.entries(STYLE).map(([k, [id, en, f]]) => <option key={k} value={k}>{t(id, en)} · {f}×</option>)}
          </select>
        </label>
        <Segmented label={t('Lebar kain', 'Fabric width')} value={s.fabric} options={[{ value: '280', label: t('280 cm (dipakai menyamping)', '280 cm (railroaded)') }, { value: '150', label: t('150 cm (disambung)', '150 cm (panels)') }]} onChange={set('fabric')} />
        <Segmented label={t('Vitrase', 'Sheer')} value={s.vitrase} options={[{ value: '0', label: t('Tidak', 'No') }, { value: '1', label: t('Ya, rel ganda', 'Yes, double rail') }]} onChange={set('vitrase')} />
      </div>
      <details className="rounded-lg border p-3">
        <summary className="cursor-pointer text-sm font-medium">{t('Harga', 'Prices')}</summary>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Field label={t('Kain per m', 'Fabric per m')} value={s.pFab} onChange={set('pFab')} />
          <Field label={t('Vitrase per m', 'Sheer per m')} value={s.pVit} onChange={set('pVit')} />
          <Field label={t('Rel per m', 'Rail per m')} value={s.pRail} onChange={set('pRail')} />
          <Field label={t('Ring/hook per biji', 'Ring/hook each')} value={s.pRing} onChange={set('pRing')} />
          <Field label={t('Jahit per m kain', 'Sewing per m')} value={s.pSew} onChange={set('pSew')} />
        </div>
      </details>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm tabular-nums">
          <thead className="bg-muted/50 text-left text-xs"><tr><th className="px-2 py-1.5">{t('Jendela', 'Window')}</th><th className="text-right">{t('Rel', 'Rail')}</th><th className="text-right">{t('Kain', 'Fabric')}</th><th className="px-2 text-right">{s.style === 'smokering' ? t('Ring', 'Rings') : 'Hook'}</th></tr></thead>
          <tbody className="divide-y">{rows.map((r) => <tr key={r.w.id}><td className="px-2 py-1">{r.w.name || '–'}</td><td className="text-right">{fmt(r.rail, 1)} m</td><td className="text-right">{fmt(r.fab, 1)} m{r.panels ? t(` (${r.panels} lembar)`, ` (${r.panels} panels)`) : ''}</td><td className="px-2 text-right">{r.units}</td></tr>)}</tbody>
        </table>
      </div>
      <Stats cols={4}>
        <Stat label={t('Kain gorden', 'Curtain fabric')} value={`${fmt(fab, 1)} m`} tone="good" sub={vit ? t(`+ vitrase ${fmt(vit, 1)} m`, `+ sheer ${fmt(vit, 1)} m`) : undefined} />
        <Stat label={t('Rel', 'Rail')} value={`${fmt(rail * (s.vitrase === '1' ? 2 : 1), 1)} m`} />
        <Stat label={s.style === 'smokering' ? t('Ring', 'Rings') : 'Hook'} value={String(units * (s.vitrase === '1' ? 2 : 1))} />
        <Stat label={t('Total biaya', 'Total cost')} value={rp(cost)} />
      </Stats>
      <Note>{t('Rel dilebihkan 15 cm di tiap sisi jendela. Kain 280 cm dipakai menyamping (tanpa sambungan) bila tinggi gorden ≤ 2,7 m; di atas itu dihitung per lembar. Kelipatan kain (fullness) bisa diganti dengan memilih model.', 'Rails run 15 cm past each side. 280 cm fabric is railroaded (seamless) when the drop is ≤ 2.7 m; taller drops are counted in panels. Fullness follows the heading you pick.')}</Note>
    </div>
  )
}
