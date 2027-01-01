import { Printer } from 'lucide-react'
import { Field, Note, Stat, Stats, dec, fmt, num, rp } from '@/components/tool/Form'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Cabinet and shelf unit: outside size, board thickness, shelves, doors and
// drawers → a cut list (sides, top/bottom, shelves, doors, drawer parts,
// back panel), sheets of 122 × 244 cm by area plus offcut waste, edge
// banding metres, hinges (by door height), drawer runners, handles and
// screws, and the material cost.

interface S { w: string; h: string; d: string; t: string; shelves: string; doors: string; drawers: string; drawerH: string; back: '3' | '9' | '0'; waste: string; pSheet: string; pBack: string; pHinge: string; pRail: string; pHandle: string; pEdge: string }
interface Part { name: string; n: number; a: number; b: number; thin?: boolean }

export default function Lemari() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-lemari-dan-rak', () => ({ w: '120', h: '200', d: '55', t: '18', shelves: '3', doors: '2', drawers: '2', drawerH: '20', back: '3', waste: '15', pSheet: '420000', pBack: '95000', pHinge: '25000', pRail: '85000', pHandle: '20000', pEdge: '3500' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const W = dec(s.w), H = dec(s.h), D = dec(s.d), T = dec(s.t) / 10
  const shelves = Math.round(num(s.shelves)), doors = Math.round(num(s.doors)), drawers = Math.round(num(s.drawers)), dh = dec(s.drawerH)
  const inner = W - 2 * T
  const doorH = Math.max(0, H - drawers * dh)
  const parts: Part[] = [
    { name: t('Samping', 'Side'), n: 2, a: H, b: D },
    { name: t('Atas & bawah', 'Top & bottom'), n: 2, a: inner, b: D },
    ...(shelves ? [{ name: t('Ambalan', 'Shelf'), n: shelves, a: inner, b: D - 2 }] : []),
    ...(doors ? [{ name: t('Daun pintu', 'Door'), n: doors, a: doorH - 0.4, b: W / doors - 0.4 }] : []),
    ...(drawers ? [
      { name: t('Muka laci', 'Drawer front'), n: drawers, a: dh - 0.4, b: W - 0.4 },
      { name: t('Samping laci', 'Drawer side'), n: drawers * 2, a: D - 5, b: dh - 5 },
      { name: t('Depan-belakang laci', 'Drawer front/back'), n: drawers * 2, a: inner - 2.6 - 2 * T, b: dh - 5 },
      { name: t('Dasar laci', 'Drawer bottom'), n: drawers, a: inner - 2.6, b: D - 5, thin: true },
    ] : []),
    ...(s.back !== '0' ? [{ name: t(`Panel belakang ${s.back} mm`, `Back panel ${s.back} mm`), n: 1, a: H, b: W, thin: true }] : []),
  ]
  const ok = W > 0 && H > 0 && D > 0
  const sheetArea = 122 * 244
  const thick = parts.filter((p) => !p.thin).reduce((a, p) => a + p.n * p.a * p.b, 0)
  const thin = parts.filter((p) => p.thin).reduce((a, p) => a + p.n * p.a * p.b, 0)
  const w = 1 + dec(s.waste) / 100
  const sheets = Math.ceil((thick * w) / sheetArea)
  const backSheets = Math.ceil((thin * w) / sheetArea)
  // Edge band on the front edge of the carcass parts and all four edges of doors and drawer fronts.
  const edge = (2 * H + 2 * inner + shelves * inner + doors * 2 * (doorH + W / Math.max(1, doors)) + drawers * 2 * (dh + W)) / 100
  const hingesPer = doorH <= 90 ? 2 : doorH <= 150 ? 3 : doorH <= 200 ? 4 : 5
  const hinges = doors * hingesPer
  const screws = Math.ceil((8 + shelves * 4 + drawers * 12 + hinges * 4) / 50) * 50
  const cost = sheets * num(s.pSheet) + backSheets * num(s.pBack) + hinges * num(s.pHinge) + drawers * num(s.pRail) + (doors + drawers) * num(s.pHandle) + Math.ceil(edge) * num(s.pEdge)
  const print = () => printHtml(t('Daftar potong lemari', 'Cabinet cut list'), `<h1>${t('Daftar potong', 'Cut list')} ${fmt(W, 0)} × ${fmt(H, 0)} × ${fmt(D, 0)} cm</h1><table><thead><tr><th>${t('Bagian', 'Part')}</th><th class="n">${t('Jumlah', 'Qty')}</th><th class="n">${t('Panjang (cm)', 'Length (cm)')}</th><th class="n">${t('Lebar (cm)', 'Width (cm)')}</th></tr></thead><tbody>${parts.map((p) => `<tr><td>${escapeHtml(p.name)}</td><td class="n">${p.n}</td><td class="n">${fmt(p.a, 1)}</td><td class="n">${fmt(p.b, 1)}</td></tr>`).join('')}</tbody></table><p>${t(`Papan ${s.t} mm: ${sheets} lembar · panel tipis: ${backSheets} lembar · edging ${fmt(edge, 1)} m · engsel ${hinges} · rel laci ${drawers} pasang`, `${s.t} mm board: ${sheets} sheets · thin panel: ${backSheets} · edging ${fmt(edge, 1)} m · hinges ${hinges} · runners ${drawers} pairs`)}</p>`)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Lebar luar (cm)', 'Outside width (cm)')} value={s.w} onChange={set('w')} />
        <Field label={t('Tinggi (cm)', 'Height (cm)')} value={s.h} onChange={set('h')} />
        <Field label={t('Dalam (cm)', 'Depth (cm)')} value={s.d} onChange={set('d')} />
        <Field label={t('Tebal papan (mm)', 'Board thickness (mm)')} value={s.t} onChange={set('t')} hint={t('multipleks/blockboard 18', 'plywood/blockboard 18')} />
        <Field label={t('Ambalan', 'Shelves')} value={s.shelves} onChange={set('shelves')} />
        <Field label={t('Daun pintu', 'Doors')} value={s.doors} onChange={set('doors')} />
        <Field label={t('Laci', 'Drawers')} value={s.drawers} onChange={set('drawers')} />
        <Field label={t('Tinggi laci (cm)', 'Drawer height (cm)')} value={s.drawerH} onChange={set('drawerH')} />
        <label className="block space-y-1 text-sm"><span>{t('Panel belakang', 'Back panel')}</span>
          <select className="h-10 w-full rounded-lg border bg-background px-2" value={s.back} onChange={(e) => setS({ ...s, back: e.target.value as S['back'] })}>
            <option value="3">{t('Tripleks/HDF 3 mm', 'Hardboard 3 mm')}</option><option value="9">{t('Multipleks 9 mm', 'Plywood 9 mm')}</option><option value="0">{t('Tanpa', 'None')}</option>
          </select>
        </label>
        <Field label={t('Sisa potong (%)', 'Offcut waste (%)')} value={s.waste} onChange={set('waste')} />
      </div>
      <details className="rounded-lg border p-3">
        <summary className="cursor-pointer text-sm font-medium">{t('Harga', 'Prices')}</summary>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {([['pSheet', t('Papan per lembar', 'Board per sheet')], ['pBack', t('Panel tipis per lembar', 'Thin panel per sheet')], ['pHinge', t('Engsel', 'Hinge')], ['pRail', t('Rel laci per pasang', 'Runner pair')], ['pHandle', t('Handle', 'Handle')], ['pEdge', t('Edging per m', 'Edging per m')]] as [keyof S, string][]).map(([k, l]) => <Field key={k} label={l} value={s[k]} onChange={set(k)} />)}
        </div>
      </details>
      {ok && (
        <>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm tabular-nums">
              <thead className="bg-muted/50 text-left text-xs"><tr><th className="px-2 py-1.5">{t('Bagian', 'Part')}</th><th className="text-right">{t('Jumlah', 'Qty')}</th><th className="px-2 text-right">{t('Ukuran potong (cm)', 'Cut size (cm)')}</th></tr></thead>
              <tbody className="divide-y">{parts.map((p) => <tr key={p.name}><td className="px-2 py-1">{p.name}</td><td className="text-right">{p.n}</td><td className="px-2 text-right">{fmt(p.a, 1)} × {fmt(p.b, 1)}</td></tr>)}</tbody>
            </table>
          </div>
          <Stats cols={4}>
            <Stat label={t(`Papan ${s.t} mm`, `${s.t} mm board`)} value={t(`${sheets} lembar`, `${sheets} sheets`)} tone="good" sub="122 × 244 cm" />
            <Stat label={t('Panel tipis', 'Thin panel')} value={t(`${backSheets} lembar`, `${backSheets} sheets`)} />
            <Stat label={t('Edging (list tepi)', 'Edge banding')} value={`${fmt(edge, 1)} m`} />
            <Stat label={t('Engsel', 'Hinges')} value={String(hinges)} sub={doors ? t(`${hingesPer} per pintu`, `${hingesPer} per door`) : undefined} />
            <Stat label={t('Rel laci', 'Drawer runners')} value={t(`${drawers} pasang`, `${drawers} pairs`)} sub={t(`panjang ±${Math.floor((D - 5) / 5) * 5} cm`, `≈ ${Math.floor((D - 5) / 5) * 5} cm long`)} />
            <Stat label={t('Handle', 'Handles')} value={String(doors + drawers)} />
            <Stat label={t('Sekrup', 'Screws')} value={`±${screws}`} />
            <Stat label={t('Biaya bahan', 'Material cost')} value={rp(cost)} />
          </Stats>
          <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak daftar potong', 'Print cut list')}</button>
        </>
      )}
      <Note>{t('Jumlah lembar dihitung dari luas ditambah sisa potong, bukan dari tata letak potong; potongan panjang (samping 200 cm) bisa menambah lembar. Laci memakai rel samping dengan celah 1,3 cm per sisi. Ukuran pintu untuk pintu tutup penuh (overlay) dengan celah 2 mm.', 'Sheets come from area plus offcut waste, not a nesting layout; long parts (200 cm sides) can add a sheet. Drawers use side runners with a 1.3 cm gap per side. Door sizes are for full overlay with a 2 mm gap.')}</Note>
    </div>
  )
}
