import { Plus, Trash2 } from 'lucide-react'
import { Note, Stat, Stats, dec, fmt, inputCls } from '@/components/tool/Form'
import { rowId, useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Noise dose for a work shift under Permenaker 5/2018: each exposure as
// level (dBA) and duration → allowed time at that level (85 dBA for 8 h,
// 3 dB exchange rate), partial doses, total dose, 8-hour TWA, and which
// rows push it over; above 140 dBA no exposure is allowed at all.

interface Row { id: string; name: string; db: string; h: string; m: string }

/** Allowed hours at a level: 8 h at 85 dBA, halved every 3 dB. */
export const allowed = (db: number) => 8 / 2 ** ((db - 85) / 3)
const hm = (h: number) => (h >= 1 ? `${fmt(Math.floor(h), 0)} j ${fmt(Math.round((h % 1) * 60), 0)} m` : h * 60 >= 1 ? `${fmt(h * 60, 1)} m` : `${fmt(h * 3600, 0)} s`)

export default function Bising() {
  const t = useT()
  const [rows, setRows] = useSaved<Row[]>('dosis-kebisingan', () => [
    { id: rowId(), name: 'Mesin press', db: '94', h: '2', m: '0' },
    { id: rowId(), name: 'Area gerinda', db: '88', h: '3', m: '0' },
    { id: rowId(), name: 'Gudang', db: '80', h: '3', m: '0' },
  ])
  const upd = (id: string, p: Partial<Row>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r)))
  const calc = rows.map((r) => {
    const db = dec(r.db), dur = dec(r.h) + dec(r.m) / 60
    const T = allowed(db)
    return { r, db, dur, T, d: db >= 140 ? Infinity : (dur / T) * 100 }
  })
  const dose = calc.reduce((a, c) => a + c.d, 0)
  const total = calc.reduce((a, c) => a + c.dur, 0)
  const twa = dose > 0 && Number.isFinite(dose) ? 85 + 10 * Math.log10(dose / 100) * (3 / (10 * Math.log10(2))) : 0
  const over = dose > 100

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="hidden gap-2 text-xs text-muted-foreground sm:flex"><span className="flex-1">{t('Lokasi / kegiatan', 'Location / task')}</span><span className="w-20 text-right">dBA</span><span className="w-32 text-right">{t('Lama (jam : menit)', 'Time (h : min)')}</span><span className="w-24 text-right">{t('Batas', 'Allowed')}</span><span className="w-16 text-right">{t('Dosis', 'Dose')}</span><span className="w-4" /></div>
        {calc.map(({ r, T, d }) => (
          <div key={r.id} className="flex flex-wrap items-center gap-2">
            <input className={`${inputCls} h-9 min-w-0 flex-1 basis-32 py-1 text-sm`} value={r.name} onChange={(e) => upd(r.id, { name: e.target.value })} aria-label={t('Lokasi', 'Location')} />
            <input className={`${inputCls} h-9 max-w-20 py-1 text-right text-sm`} inputMode="decimal" value={r.db} onChange={(e) => upd(r.id, { db: e.target.value })} aria-label="dBA" />
            <span className="flex w-32 shrink-0 items-center gap-1">
              <input className={`${inputCls} h-9 min-w-0 py-1 text-right text-sm`} inputMode="decimal" value={r.h} onChange={(e) => upd(r.id, { h: e.target.value })} aria-label={t('Jam', 'Hours')} />:
              <input className={`${inputCls} h-9 min-w-0 py-1 text-right text-sm`} inputMode="numeric" value={r.m} onChange={(e) => upd(r.id, { m: e.target.value })} aria-label={t('Menit', 'Minutes')} />
            </span>
            <span className="w-24 text-right text-sm tabular-nums text-muted-foreground">{dec(r.db) >= 140 ? t('dilarang', 'forbidden') : dec(r.db) < 80 ? '–' : hm(T)}</span>
            <span className={`w-16 text-right text-sm font-medium tabular-nums ${d > 100 ? 'text-red-500' : ''}`}>{Number.isFinite(d) ? `${fmt(d, 0)}%` : '∞'}</span>
            <button type="button" onClick={() => setRows(rows.filter((x) => x.id !== r.id))} aria-label={t('Hapus', 'Delete')} className="w-4 text-muted-foreground hover:text-red-500"><Trash2 className="size-4" /></button>
          </div>
        ))}
        <button type="button" onClick={() => setRows([...rows, { id: rowId(), name: '', db: '85', h: '1', m: '0' }])} className="inline-flex items-center gap-1 text-sm"><Plus className="size-4" />{t('Tambah paparan', 'Add exposure')}</button>
      </div>
      <Stats cols={4}>
        <Stat label={t('Dosis total', 'Total dose')} value={Number.isFinite(dose) ? `${fmt(dose, 0)}%` : '∞'} tone={over ? 'bad' : 'good'} sub={over ? t('melebihi NAB', 'over the limit') : t('di bawah NAB', 'within the limit')} />
        <Stat label="TWA 8 jam" value={twa ? `${fmt(twa, 1)} dBA` : '–'} tone={twa > 85 ? 'bad' : undefined} sub={t('NAB 85 dBA', 'limit 85 dBA')} />
        <Stat label={t('Lama kerja', 'Shift length')} value={hm(total)} />
        <Stat label={t('Pelindung telinga', 'Hearing protection')} value={over ? t(`turunkan ≥ ${fmt(twa - 85 + 3, 0)} dB`, `cut ≥ ${fmt(twa - 85 + 3, 0)} dB`) : t('tidak wajib', 'not required')} sub={over ? t('ear plug/muff dengan NRR cukup', 'plugs/muffs with enough NRR') : undefined} />
      </Stats>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm tabular-nums">
          <thead className="bg-muted/50 text-xs"><tr><th className="px-2 py-1.5 text-left">{t('Intensitas', 'Level')}</th>{[85, 88, 91, 94, 97, 100, 103, 106, 109, 112, 115].map((d) => <th key={d} className="px-1 text-right">{d}</th>)}</tr></thead>
          <tbody><tr><td className="px-2 py-1 text-left text-xs text-muted-foreground">{t('Batas per hari', 'Allowed per day')}</td>{[85, 88, 91, 94, 97, 100, 103, 106, 109, 112, 115].map((d) => <td key={d} className="px-1 text-right">{hm(allowed(d))}</td>)}</tr></tbody>
        </table>
      </div>
      <Note>{t('NAB kebisingan Permenaker No. 5 Tahun 2018: 85 dBA untuk 8 jam sehari, setiap kenaikan 3 dBA waktu paparan dibagi dua; paparan di atas 140 dBC (puncak) tidak boleh sama sekali. Ukur dengan sound level meter atau noise dosimeter terkalibrasi; hasil ini untuk perencanaan, bukan pengganti pengukuran.', 'Noise limit under Permenaker No. 5 of 2018: 85 dBA for 8 hours a day, halving the time for every 3 dBA more; no exposure at all above 140 dBC peak. Measure with a calibrated sound level meter or noise dosimeter; this is for planning, not a substitute for measurement.')}</Note>
    </div>
  )
}
