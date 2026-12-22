import { Plus, Trash2 } from 'lucide-react'
import { Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Butcher's/kitchen yield test: gross weight bought, trim and waste removed,
// cooking loss, and the price paid give the usable weight, yield %, the real
// cost per usable kg and the cost of one portion.

interface Row {
  id: string
  name: string
  gross: string // kg bought
  price: string // per kg bought
  trim: string // kg trimmed (bones, skin, peel)
  cook: string // % lost in cooking
  portion: string // g per portion
}

const calc = (r: Row) => {
  const gross = num(r.gross)
  const clean = Math.max(0, gross - num(r.trim))
  const cooked = clean * (1 - Math.min(100, num(r.cook)) / 100)
  const cost = gross * num(r.price)
  const yieldPct = gross ? (cooked / gross) * 100 : 0
  const perKg = cooked ? cost / cooked : 0
  const portions = num(r.portion) ? (cooked * 1000) / num(r.portion) : 0
  return { gross, clean, cooked, cost, yieldPct, perKg, portions, perPortion: portions ? cost / portions : 0 }
}
const blank = (name = '', gross = '', price = '', trim = '', cook = '', portion = ''): Row => ({ id: rowId(), name, gross, price, trim, cook, portion })

export default function Yield() {
  const t = useT()
  const [rows, setRows] = useSaved<Row[]>('yield-dan-susut-bahan', () => [blank('Ayam utuh', '1,2', '38000', '0,35', '25', '120'), blank('Daging sapi has dalam', '1', '140000', '0,08', '30', '150'), blank('Bawang merah', '1', '40000', '0,12', '', '')])
  const upd = (id: string, k: keyof Row, v: string) => setRows(rows.map((r) => (r.id === id ? { ...r, [k]: v } : r)))
  const total = rows.reduce((a, r) => { const c = calc(r); return { cost: a.cost + c.cost, gross: a.gross + c.gross, cooked: a.cooked + c.cooked } }, { cost: 0, gross: 0, cooked: 0 })
  const cols: [keyof Row, string, string][] = [
    ['gross', t('Berat beli (kg)', 'Bought (kg)'), '1'],
    ['price', t('Harga/kg beli', 'Price/kg'), '38000'],
    ['trim', t('Buang (kg)', 'Trim (kg)'), '0,3'],
    ['cook', t('Susut masak %', 'Cook loss %'), '25'],
    ['portion', t('Porsi (g)', 'Portion (g)'), '120'],
  ]

  return (
    <div className="space-y-5">
      {rows.map((r) => {
        const c = calc(r)
        return (
          <div key={r.id} className="space-y-2 rounded-xl border p-3">
            <div className="flex items-center gap-2">
              <input className={`${inputCls} py-1.5 font-medium`} value={r.name} placeholder={t('Nama bahan', 'Ingredient')} onChange={(e) => upd(r.id, 'name', e.target.value)} />
              <button type="button" onClick={() => setRows(rows.filter((x) => x.id !== r.id))} aria-label={t('Hapus', 'Remove')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {cols.map(([k, label, ph]) => (
                <label key={k} className="space-y-1 text-xs font-medium text-muted-foreground">{label}<input inputMode="decimal" className={`${inputCls} py-1.5`} value={r[k]} placeholder={ph} onChange={(e) => upd(r.id, k, e.target.value)} /></label>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              <p><span className="text-xs text-muted-foreground">{t('Berat bersih/matang', 'Usable weight')}</span><br /><b>{fmt(c.cooked, 3)} kg</b></p>
              <p><span className="text-xs text-muted-foreground">Yield</span><br /><b className={c.yieldPct && c.yieldPct < 50 ? 'text-amber-600 dark:text-amber-400' : ''}>{fmt(c.yieldPct, 1)}%</b></p>
              <p><span className="text-xs text-muted-foreground">{t('Harga per kg bersih', 'Cost per usable kg')}</span><br /><b>{c.perKg ? rp(c.perKg) : '—'}</b></p>
              <p><span className="text-xs text-muted-foreground">{t('Porsi & biaya/porsi', 'Portions & cost each')}</span><br /><b>{c.portions ? `${fmt(Math.floor(c.portions), 0)} × ${rp(c.perPortion)}` : '—'}</b></p>
            </div>
          </div>
        )
      })}
      <button type="button" onClick={() => setRows([...rows, blank()])} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><Plus className="size-4" />{t('Tambah bahan', 'Add ingredient')}</button>
      <Stats cols={3}>
        <Stat label={t('Total belanja', 'Total spent')} value={rp(total.cost)} />
        <Stat label={t('Yield gabungan', 'Overall yield')} value={total.gross ? `${fmt((total.cooked / total.gross) * 100, 1)}%` : '—'} sub={`${fmt(total.gross, 2)} → ${fmt(total.cooked, 2)} kg`} />
        <Stat label={t('Nilai yang hilang', 'Value lost')} value={rp(total.gross ? total.cost * (1 - total.cooked / total.gross) : 0)} tone="bad" />
      </Stats>
      <Note>{t('Yield = berat siap saji ÷ berat beli. Timbang sendiri bagian yang dibuang dan berat setelah dimasak beberapa kali untuk angka susut yang andal. Kosongkan susut masak untuk bahan yang tidak dimasak.', 'Yield = ready weight ÷ weight bought. Weigh the trim and the cooked weight yourself a few times for reliable loss figures. Leave cook loss empty for ingredients that are not cooked.')}</Note>
    </div>
  )
}
