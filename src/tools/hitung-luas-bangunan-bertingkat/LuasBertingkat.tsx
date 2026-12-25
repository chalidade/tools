import { Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Floor area of a multi-storey building as it is usually counted for a
// building approval (PBG) and for pricing: per floor the enclosed area at
// 100%, roofed but open areas (terrace, balcony, carport) at 50%, and voids
// and open roofs not counted; area can be typed or built from rectangles
// (p × l, comma separated). Totals per floor, KLB/KDB on the land, and a
// cost at a price per m².

interface Floor { id: string; name: string; closed: string; half: string; voids: string }
interface S { land: string; price: string; floors: Floor[] }

/** "8x10, 3x4" or "80" → m². Negative parts subtract. */
function area(s: string) {
  return s.split(/[,;+]/).reduce((a, part) => {
    const p = part.trim().replace(/,/g, '.')
    if (!p) return a
    const m = /^(-?)\s*([\d.]+)\s*[x×*]\s*([\d.]+)$/i.exec(p)
    if (m) return a + (m[1] ? -1 : 1) * parseFloat(m[2]) * parseFloat(m[3])
    const v = parseFloat(p)
    return Number.isFinite(v) ? a + v : a
  }, 0)
}

export default function LuasBertingkat() {
  const t = useT()
  const [s, setS] = useSaved<S>('hitung-luas-bangunan-bertingkat', () => ({
    land: '150', price: '4500000',
    floors: [
      { id: rowId(), name: 'Lantai 1', closed: '8x12', half: '3x5; 2x8', voids: '' },
      { id: rowId(), name: 'Lantai 2', closed: '8x10', half: '1.5x4', voids: '3x3' },
      { id: rowId(), name: 'Dak atap / ruang jemur', closed: '3x3', half: '', voids: '' },
    ],
  }))
  const rows = s.floors.map((f) => {
    const closed = Math.max(0, area(f.closed) - area(f.voids))
    const half = Math.max(0, area(f.half))
    return { f, closed, half, counted: closed + half / 2 }
  })
  const totalClosed = rows.reduce((a, r) => a + r.closed, 0)
  const totalHalf = rows.reduce((a, r) => a + r.half, 0)
  const total = rows.reduce((a, r) => a + r.counted, 0)
  const land = num(s.land)
  const ground = rows[0] ? rows[0].closed + rows[0].half : 0
  const upd = (id: string, p: Partial<Floor>) => setS({ ...s, floors: s.floors.map((f) => (f.id === id ? { ...f, ...p } : f)) })
  const print = () =>
    printHtml(t('Luas bangunan', 'Floor area'), `<h1>${t('Perhitungan Luas Bangunan', 'Floor Area Schedule')}</h1><table><thead><tr><th>${t('Lantai', 'Floor')}</th><th class="n">${t('Tertutup 100%', 'Enclosed 100%')}</th><th class="n">${t('Terbuka beratap 50%', 'Roofed open 50%')}</th><th class="n">${t('Luas dihitung', 'Counted area')}</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${escapeHtml(r.f.name)}</td><td class="n">${fmt(r.closed, 2)}</td><td class="n">${fmt(r.half, 2)}</td><td class="n">${fmt(r.counted, 2)}</td></tr>`).join('')}<tr><td><b>${t('Jumlah', 'Total')}</b></td><td class="n">${fmt(totalClosed, 2)}</td><td class="n">${fmt(totalHalf, 2)}</td><td class="n"><b>${fmt(total, 2)} m²</b></td></tr></tbody></table>${land ? `<p>${t('Luas tanah', 'Land area')} ${fmt(land, 2)} m² · KDB ${fmt((ground / land) * 100, 1)}% · KLB ${fmt(total / land, 2)}</p>` : ''}${num(s.price) ? `<p>${t('Perkiraan biaya', 'Estimated cost')}: ${rp(total * num(s.price))}</p>` : ''}`)

  return (
    <div className="space-y-5">
      {rows.map((r, i) => (
        <fieldset key={r.f.id} className="space-y-3 rounded-lg border p-3">
          <div className="flex items-center gap-2">
            <input className={`${inputCls} max-w-xs font-medium`} value={r.f.name} onChange={(e) => upd(r.f.id, { name: e.target.value })} aria-label={t('Nama lantai', 'Floor name')} />
            <span className="ml-auto text-sm tabular-nums">{fmt(r.counted, 2)} m²</span>
            {s.floors.length > 1 && <button type="button" onClick={() => setS({ ...s, floors: s.floors.filter((f) => f.id !== r.f.id) })} aria-label={t('Hapus lantai', 'Delete floor')} className="text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label={t('Ruang tertutup (dihitung 100%)', 'Enclosed (counted 100%)')} numeric={false} value={r.f.closed} onChange={(v) => upd(r.f.id, { closed: v })} hint={`= ${fmt(area(r.f.closed), 2)} m²`} placeholder="8x12, 2x3" />
            <Field label={t('Teras/balkon/carport beratap (50%)', 'Roofed terrace/balcony/carport (50%)')} numeric={false} value={r.f.half} onChange={(v) => upd(r.f.id, { half: v })} hint={`= ${fmt(area(r.f.half), 2)} m²`} />
            <Field label={t('Void / lubang tangga (dikurangi)', 'Void / stair opening (deducted)')} numeric={false} value={r.f.voids} onChange={(v) => upd(r.f.id, { voids: v })} hint={i === 0 ? t('lantai dasar biasanya kosong', 'usually none on the ground floor') : `= ${fmt(area(r.f.voids), 2)} m²`} />
          </div>
        </fieldset>
      ))}
      <button type="button" onClick={() => setS({ ...s, floors: [...s.floors, { id: rowId(), name: t(`Lantai ${s.floors.length + 1}`, `Floor ${s.floors.length + 1}`), closed: '', half: '', voids: '' }] })} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah lantai', 'Add floor')}</button>
      <div className="grid grid-cols-2 gap-3">
        <Field label={t('Luas tanah (m²)', 'Land area (m²)')} value={s.land} onChange={(v) => setS({ ...s, land: v })} />
        <Field label={t('Biaya bangun per m² (Rp)', 'Build cost per m² (Rp)')} value={s.price} onChange={(v) => setS({ ...s, price: v })} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Total luas bangunan', 'Total floor area')} value={`${fmt(total, 2)} m²`} tone="good" sub={t(`${s.floors.length} lantai`, `${s.floors.length} floors`)} />
        <Stat label={t('Tertutup / terbuka beratap', 'Enclosed / roofed open')} value={`${fmt(totalClosed, 1)} / ${fmt(totalHalf, 1)}`} sub="m²" />
        <Stat label={t('KDB / KLB', 'Coverage / FAR')} value={land ? `${fmt((ground / land) * 100, 1)}% / ${fmt(total / land, 2)}` : '–'} sub={t('dari lantai pertama', 'from the first floor')} />
        <Stat label={t('Perkiraan biaya', 'Estimated cost')} value={rp(total * num(s.price))} />
      </Stats>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak rincian', 'Print schedule')}</button>
      <Note>{t('Isi luas langsung (80) atau ukuran persegi panjang (8x10), pisahkan dengan koma, dan tulis minus untuk mengurangi (-2x3). Hitungan 100% untuk ruang tertutup dan 50% untuk ruang terbuka beratap mengikuti kebiasaan perhitungan luas bangunan gedung di Indonesia; cara hitung retribusi PBG dan bagian yang dikecualikan diatur perda masing-masing, jadi cocokkan dengan dinas setempat.', 'Type an area (80) or rectangles (8x10), separated by commas, with a minus to subtract (-2x3). Counting enclosed space at 100% and roofed open space at 50% follows the usual Indonesian practice for building floor area; how the building-approval (PBG) levy is computed and what is excluded is set by each region, so check with the local office.')}</Note>
    </div>
  )
}
