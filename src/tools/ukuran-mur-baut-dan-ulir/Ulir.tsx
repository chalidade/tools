import { useState } from 'react'
import { Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { fmt } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'

// Bolt and thread reference: ISO metric coarse and fine and UNC/UNF inch
// threads → pitch, tap drill (major diameter minus pitch, the usual ≈75%
// thread), clearance hole (normal fit), hex spanner size (ISO and the
// older DIN where different) and Allen key for socket caps; searchable.

// size, coarse pitch, fine pitch(es), spanner ISO, spanner DIN, Allen (socket cap)
const METRIC: [number, number, number[], number, number | null, number][] = [
  [2, 0.4, [], 4, null, 1.5], [2.5, 0.45, [], 5, null, 2], [3, 0.5, [], 5.5, null, 2.5], [4, 0.7, [0.5], 7, null, 3], [5, 0.8, [0.5], 8, null, 4],
  [6, 1, [0.75], 10, null, 5], [8, 1.25, [1], 13, null, 6], [10, 1.5, [1.25, 1], 16, 17, 8], [12, 1.75, [1.5, 1.25], 18, 19, 10],
  [14, 2, [1.5], 21, 22, 12], [16, 2, [1.5], 24, null, 14], [18, 2.5, [1.5], 27, null, 14], [20, 2.5, [1.5], 30, null, 17],
  [22, 2.5, [1.5], 34, 32, 17], [24, 3, [2], 36, null, 19], [27, 3, [2], 41, null, 19], [30, 3.5, [2], 46, null, 22], [36, 4, [3], 55, null, 27],
]
// size label, major diameter (in), UNC tpi, UNF tpi, hex spanner (in)
const INCH: [string, number, number, number, string][] = [
  ['#6', 0.138, 32, 40, '5/16'], ['#8', 0.164, 32, 36, '11/32'], ['#10', 0.19, 24, 32, '3/8'], ['1/4', 0.25, 20, 28, '7/16'], ['5/16', 0.3125, 18, 24, '1/2'],
  ['3/8', 0.375, 16, 24, '9/16'], ['7/16', 0.4375, 14, 20, '5/8'], ['1/2', 0.5, 13, 20, '3/4'], ['9/16', 0.5625, 12, 18, '13/16'], ['5/8', 0.625, 11, 18, '15/16'],
  ['3/4', 0.75, 10, 16, '1 1/8'], ['7/8', 0.875, 9, 14, '1 5/16'], ['1', 1, 8, 12, '1 1/2'],
]
const STD_DRILLS = Array.from({ length: 400 }, (_, i) => (i + 1) / 10) // 0.1 mm steps
const near = (mm: number) => STD_DRILLS.reduce((a, b) => (Math.abs(b - mm) < Math.abs(a - mm) ? b : a))

export default function Ulir() {
  const t = useT()
  const [sys, setSys] = useState<'m' | 'in'>('m')
  const [q, setQ] = useState('')
  const rowsM = METRIC.filter(([d]) => !q || `m${d}`.includes(q.toLowerCase().replace(/\s/g, '')))
  const rowsI = INCH.filter(([l]) => !q || l.includes(q))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-4">
        <Segmented label={t('Sistem', 'System')} value={sys} options={[{ value: 'm', label: t('Metrik (ISO)', 'Metric (ISO)') }, { value: 'in', label: t('Inci (UNC/UNF)', 'Inch (UNC/UNF)') }]} onChange={(v) => setSys(v as 'm' | 'in')} />
        <input className="h-10 min-w-48 flex-1 rounded-lg border bg-background px-3 text-sm" placeholder={sys === 'm' ? t('Cari, mis. M8', 'Search, e.g. M8') : t('Cari, mis. 3/8', 'Search, e.g. 3/8')} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('Cari ukuran', 'Search size')} />
      </div>
      <div className="overflow-x-auto rounded-lg border">
        {sys === 'm' ? (
          <table className="w-full min-w-[640px] text-sm tabular-nums">
            <thead className="bg-muted/50 text-left text-xs"><tr><th className="px-2 py-1.5">{t('Ukuran', 'Size')}</th><th className="text-right">{t('Kisar kasar', 'Coarse pitch')}</th><th className="text-right">{t('Bor tap', 'Tap drill')}</th><th className="text-right">{t('Kisar halus → bor', 'Fine pitch → drill')}</th><th className="text-right">{t('Lubang lolos', 'Clearance')}</th><th className="text-right">{t('Kunci pas', 'Spanner')}</th><th className="px-2 text-right">{t('Kunci L', 'Allen')}</th></tr></thead>
            <tbody className="divide-y">
              {rowsM.map(([d, p, fine, sp, din, allen]) => (
                <tr key={d}>
                  <td className="px-2 py-1.5 font-medium">M{fmt(d, 1)}</td>
                  <td className="text-right">{fmt(p, 2)}</td>
                  <td className="text-right font-medium">{fmt(near(d - p), 1)} mm</td>
                  <td className="text-right">{fine.length ? fine.map((f) => `${fmt(f, 2)} → ${fmt(near(d - f), 1)}`).join(', ') : '–'}</td>
                  <td className="text-right">{fmt(d <= 6 ? d + 0.5 : d <= 16 ? d + 1 : d + 2, 1)} mm</td>
                  <td className="text-right">{sp}{din ? ` (DIN ${din})` : ''} mm</td>
                  <td className="px-2 text-right">{allen} mm</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full min-w-[640px] text-sm tabular-nums">
            <thead className="bg-muted/50 text-left text-xs"><tr><th className="px-2 py-1.5">{t('Ukuran', 'Size')}</th><th className="text-right">{t('Diameter', 'Diameter')}</th><th className="text-right">UNC (TPI → {t('bor', 'drill')})</th><th className="text-right">UNF (TPI → {t('bor', 'drill')})</th><th className="px-2 text-right">{t('Kunci pas', 'Spanner')}</th></tr></thead>
            <tbody className="divide-y">
              {rowsI.map(([l, d, c, f, sp]) => (
                <tr key={l}>
                  <td className="px-2 py-1.5 font-medium">{l}″</td>
                  <td className="text-right">{fmt(d * 25.4, 2)} mm</td>
                  <td className="text-right">{c} → {fmt(near((d - 1 / c) * 25.4), 1)} mm</td>
                  <td className="text-right">{f} → {fmt(near((d - 1 / f) * 25.4), 1)} mm</td>
                  <td className="px-2 text-right">{sp}″</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Note>{t('Bor tap = diameter luar − kisar (ulir ±75%), dibulatkan ke 0,1 mm terdekat; untuk bahan keras atau stainless boleh naik 0,1–0,2 mm. Lubang lolos memakai kelas sedang. Kunci pas mengikuti ISO; angka DIN dalam kurung masih banyak dipakai di baut lama dan otomotif.', 'Tap drill = major diameter − pitch (≈75% thread), rounded to the nearest 0.1 mm; go 0.1–0.2 mm bigger in hard or stainless material. Clearance holes are the medium fit. Spanner sizes follow ISO; the DIN size in brackets is still common on older and automotive bolts.')}</Note>
    </div>
  )
}
