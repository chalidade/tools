import { useRef } from 'react'
import { Plus, Printer, Trash2 } from 'lucide-react'
import { Field, Note, Stat, Stats, fmt, num, rp } from '@/components/tool/Form'
import { tr, useT } from '@/lib/i18n'
import { printElement } from '@/lib/print'
import { rowId, useSaved } from '@/lib/use-saved'
import { pack, type Part } from './pack'

interface State {
  parts: (Omit<Part, 'w' | 'h' | 'count'> & { w: string; h: string; count: string })[]
  sheetW: string
  sheetH: string
  kerf: string
  rotate: boolean
  price: string
}

const blank = (): State => ({
  parts: [
    { id: rowId(), name: tr('Sisi lemari', 'Cabinet side'), w: '600', h: '1800', count: '2' },
    { id: rowId(), name: tr('Rak', 'Shelf'), w: '564', h: '400', count: '5' },
    { id: rowId(), name: tr('Pintu', 'Door'), w: '300', h: '1790', count: '2' },
  ],
  sheetW: '1220',
  sheetH: '2440',
  kerf: '3',
  rotate: true,
  price: '185000',
})

const HUES = [90, 200, 30, 280, 160, 0, 240, 60, 320, 120]

export default function PotongPlywood() {
  const t = useT()
  const [s, setS] = useSaved<State>('optimasi-potong-plywood', blank)
  const out = useRef<HTMLDivElement>(null)
  const W = num(s.sheetW)
  const H = num(s.sheetH)
  const parts: Part[] = s.parts.map((p) => ({ id: p.id, name: p.name || '?', w: num(p.w), h: num(p.h), count: Math.floor(num(p.count)) }))
  const r = W > 0 && H > 0 ? pack(parts, W, H, num(s.kerf), s.rotate) : { sheets: [], tooBig: [], used: 0 }
  const eff = r.sheets.length ? (r.used / (r.sheets.length * W * H)) * 100 : 0
  const hue = (name: string) => HUES[Math.max(0, s.parts.findIndex((p) => (p.name || '?') === name)) % HUES.length]
  const setP = (id: string, patch: Partial<State['parts'][number]>) => setS({ ...s, parts: s.parts.map((p) => (p.id === id ? { ...p, ...patch } : p)) })

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h3 className="font-semibold">{t('Daftar potongan (mm)', 'Cut list (mm)')}</h3>
        {s.parts.map((p) => (
          <div key={p.id} className="grid grid-cols-[1fr_5rem_5rem_4rem_2rem] items-end gap-2">
            <Field numeric={false} label={t('Nama', 'Name')} value={p.name} onChange={(v) => setP(p.id, { name: v })} />
            <Field label={t('Lebar', 'Width')} value={p.w} onChange={(v) => setP(p.id, { w: v })} />
            <Field label={t('Panjang', 'Length')} value={p.h} onChange={(v) => setP(p.id, { h: v })} />
            <Field label={t('Jml', 'Qty')} value={p.count} onChange={(v) => setP(p.id, { count: v })} />
            <button type="button" onClick={() => setS({ ...s, parts: s.parts.filter((x) => x.id !== p.id) })} className="rounded-lg p-2 pb-3 text-muted-foreground hover:text-foreground" aria-label={t('Hapus', 'Remove')}>
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
        <button type="button" onClick={() => setS({ ...s, parts: [...s.parts, { id: rowId(), name: '', w: '', h: '', count: '1' }] })} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted">
          <Plus className="size-4" /> {t('Potongan', 'Part')}
        </button>
      </section>

      <div className="grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-5">
        <Field label={t('Lebar lembar (mm)', 'Sheet width (mm)')} value={s.sheetW} onChange={(v) => setS({ ...s, sheetW: v })} />
        <Field label={t('Panjang lembar (mm)', 'Sheet length (mm)')} value={s.sheetH} onChange={(v) => setS({ ...s, sheetH: v })} />
        <Field label={t('Tebal mata gergaji (mm)', 'Saw kerf (mm)')} value={s.kerf} onChange={(v) => setS({ ...s, kerf: v })} />
        <Field label={t('Harga per lembar (Rp)', 'Price per sheet (Rp)')} value={s.price} onChange={(v) => setS({ ...s, price: v })} />
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input type="checkbox" checked={s.rotate} onChange={(e) => setS({ ...s, rotate: e.target.checked })} className="size-4" />
          {t('Boleh diputar (abaikan serat)', 'Allow rotation (ignore grain)')}
        </label>
      </div>

      <Stats cols={3}>
        <Stat label={t('Lembar dibutuhkan', 'Sheets needed')} value={r.sheets.length} />
        <Stat label={t('Pemakaian bahan', 'Material used')} value={`${fmt(eff, 1)}%`} sub={t(`sisa ${fmt(100 - eff, 1)}%`, `${fmt(100 - eff, 1)}% offcut`)} />
        <Stat label={t('Perkiraan harga', 'Estimated cost')} value={rp(r.sheets.length * num(s.price))} />
      </Stats>
      {r.tooBig.length > 0 && <p className="text-sm text-red-600 dark:text-red-400">{t('Tidak muat di satu lembar:', 'Larger than a sheet:')} {[...new Set(r.tooBig)].join(', ')}</p>}

      <div ref={out} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {r.sheets.map((placed, i) => (
            <figure key={i} className="space-y-1">
              <figcaption className="text-sm font-medium">
                {t('Lembar', 'Sheet')} {i + 1} · {placed.length} {t('potong', 'parts')}
              </figcaption>
              <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} className="w-full rounded-lg border bg-white" role="img" aria-label={`${t('Lembar', 'Sheet')} ${i + 1}`}>
                <rect width={W} height={H} fill="#f3eee4" stroke="#999" strokeWidth={4} />
                {placed.map((p, j) => {
                  const fs = Math.max(28, Math.min(70, Math.min(p.w, p.h) / 5))
                  return (
                    <g key={j}>
                      <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={`hsl(${hue(p.name)} 60% 80%)`} stroke="#333" strokeWidth={3} />
                      <text x={p.x + p.w / 2} y={p.y + p.h / 2} fontSize={fs} textAnchor="middle" fill="#111" fontFamily="sans-serif">
                        {p.name}
                      </text>
                      <text x={p.x + p.w / 2} y={p.y + p.h / 2 + fs * 1.1} fontSize={fs * 0.8} textAnchor="middle" fill="#333" fontFamily="sans-serif">
                        {p.rotated ? `${p.h}×${p.w}` : `${p.w}×${p.h}`}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </figure>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={!r.sheets.length} onClick={() => out.current && printElement(out.current, 'portrait')} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
          <Printer className="size-4" /> {t('Cetak / PDF', 'Print / PDF')}
        </button>
      </div>

      <Note>
        {t(
          'Tata letak dihitung dengan algoritma MaxRects (bukan jaminan paling hemat, tetapi biasanya dalam satu lembar dari terbaik). Ukuran plywood/multiplek dan HPL umum 1220 × 2440 mm. Matikan "boleh diputar" untuk bahan bermotif serat. Bila dipotong dengan mesin panel saw, potongan harus lurus tembus (guillotine): periksa urutan potong di lembar sebelum mengerjakan.',
          'Layout from the MaxRects algorithm (not guaranteed optimal, usually within a sheet of the best). Standard plywood and laminate sheets are 1220 × 2440 mm. Turn rotation off for grained material. Panel saws need straight through-cuts: check the cutting order on each sheet before you start.',
        )}
      </Note>
    </div>
  )
}
