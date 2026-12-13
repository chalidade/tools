import { useState } from 'react'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { CLOTHES, clothForBody, SHOES, shoeForFoot, type ClothGroup, type ShoeGroup, type ShoeSystem } from './size-charts'

const inputCls =
  'w-full rounded-lg border bg-background px-3 py-2 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'
const num = (s: string) => {
  const v = Number(s.replace(',', '.'))
  return s.trim() && isFinite(v) && v > 0 ? v : null
}

function Shoes() {
  const t = useT()
  const [group, setGroup] = useState<ShoeGroup>('men')
  const [system, setSystem] = useState<ShoeSystem>('eu')
  const [value, setValue] = useState('42')
  const rows = SHOES[group]
  const col = { eu: 0, us: 1, uk: 2, cm: 3 }[system]

  let mark = -1
  if (system === 'cm') {
    const v = num(value)
    if (v !== null) mark = shoeForFoot(group, v)
  } else {
    const v = value.trim().toUpperCase().replace(',', '.')
    mark = rows.findIndex((r) => String(r[col]).toUpperCase() === v)
    if (mark < 0 && num(v) !== null) {
      // Nearest numeric size in that system.
      let best = Infinity
      rows.forEach((r, i) => {
        const d = Math.abs(parseFloat(String(r[col])) - num(v)!)
        if (d < best) [best, mark] = [d, i]
      })
    }
  }
  const row = mark >= 0 ? rows[mark] : null

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <Segmented
          label={t('Untuk', 'For')}
          value={group}
          onChange={(g) => {
            setGroup(g)
            setValue(g === 'kids' ? '28' : g === 'women' ? '38' : '42')
            setSystem('eu')
          }}
          options={[
            { value: 'men', label: t('Pria', 'Men') },
            { value: 'women', label: t('Wanita', 'Women') },
            { value: 'kids', label: t('Anak', 'Kids') },
          ]}
        />
        <Segmented
          label={t('Ukuran yang kamu tahu', 'The size you know')}
          value={system}
          onChange={(s) => {
            setSystem(s)
            if (row) setValue(String(row[{ eu: 0, us: 1, uk: 2, cm: 3 }[s]]))
          }}
          options={[
            { value: 'eu', label: 'EU' },
            { value: 'us', label: 'US' },
            { value: 'uk', label: 'UK' },
            { value: 'cm', label: t('Panjang kaki (cm)', 'Foot length (cm)') },
          ]}
        />
      </div>
      <label className="block max-w-xs space-y-1 text-xs font-medium text-muted-foreground">
        {system === 'cm' ? t('Panjang kaki (tumit ke jari terpanjang), cm', 'Foot length (heel to longest toe), cm') : t('Ukuran', 'Size')}
        <input inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} className={inputCls} />
      </label>
      {row && (
        <div className="grid grid-cols-4 gap-2 rounded-xl border bg-muted/40 p-4 text-center">
          {(['EU', 'US', 'UK', 'cm'] as const).map((h, i) => (
            <div key={h}>
              <p className="font-mono text-xs text-muted-foreground">{h}</p>
              <p className="text-2xl font-semibold tabular-nums">{row[i]}</p>
            </div>
          ))}
        </div>
      )}
      <Chart
        head={['EU', 'US', 'UK', t('Kaki (cm)', 'Foot (cm)')]}
        rows={rows.map((r) => r.map(String))}
        mark={mark}
      />
    </div>
  )
}

function Clothes() {
  const t = useT()
  const [group, setGroup] = useState<ClothGroup>('men')
  const [chest, setChest] = useState('')
  const [waist, setWaist] = useState('')
  const rows = CLOTHES[group]
  const mark = clothForBody(group, num(chest), num(waist)) ?? -1

  return (
    <div className="space-y-4">
      <Segmented
        label={t('Untuk', 'For')}
        value={group}
        onChange={setGroup}
        options={[
          { value: 'men', label: t('Pria', 'Men') },
          { value: 'women', label: t('Wanita', 'Women') },
        ]}
      />
      <div className="grid max-w-md grid-cols-2 gap-3">
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {group === 'men' ? t('Lingkar dada (cm)', 'Chest (cm)') : t('Lingkar dada/bust (cm)', 'Bust (cm)')}
          <input inputMode="decimal" value={chest} onChange={(e) => setChest(e.target.value)} className={inputCls} placeholder="96" />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted-foreground">
          {t('Lingkar pinggang (cm)', 'Waist (cm)')}
          <input inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value)} className={inputCls} placeholder="82" />
        </label>
      </div>
      {mark >= 0 && (
        <p className="rounded-xl border bg-muted/40 p-4 text-lg">
          {t('Ukuranmu kira-kira', 'Your size is about')} <span className="text-2xl font-semibold">{rows[mark].size}</span>
          <span className="text-sm text-muted-foreground">
            {' '}
            · EU {rows[mark].eu} · US {rows[mark].us} · UK {rows[mark].uk}
          </span>
        </p>
      )}
      <Chart
        head={[t('Huruf', 'Letter'), 'EU', 'US', 'UK', t('Dada (cm)', 'Chest (cm)'), t('Pinggang (cm)', 'Waist (cm)')]}
        rows={rows.map((r) => [r.size, r.eu, r.us, r.uk, `${r.chest[0]}–${r.chest[1]}`, `${r.waist[0]}–${r.waist[1]}`])}
        mark={mark}
      />
    </div>
  )
}

function Chart({ head, rows, mark }: { head: string[]; rows: string[][]; mark: number }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-sm tabular-nums">
        <thead className="bg-muted/60 text-xs text-muted-foreground">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-3 py-2 text-left font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r, i) => (
            <tr key={i} className={cn(i === mark && 'bg-brand-2/15 font-semibold')}>
              {r.map((c, j) => (
                <td key={j} className="px-3 py-1.5">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Shoe and clothing size conversion between EU, US, UK and body measurements. */
export default function Sizes({ start = 'shoes' }: { start?: 'shoes' | 'clothes' }) {
  const t = useT()
  const [kind, setKind] = useState(start)
  return (
    <div className="space-y-6">
      <Segmented
        label={t('Ukuran', 'Sizes')}
        value={kind}
        onChange={setKind}
        options={[
          { value: 'shoes', label: t('Sepatu', 'Shoes') },
          { value: 'clothes', label: t('Baju', 'Clothes') },
        ]}
      />
      {kind === 'shoes' ? <Shoes /> : <Clothes />}
      <p className="text-xs text-muted-foreground">
        {t(
          'Tabel ini acuan umum. Setiap merek punya tabel sendiri dan bisa beda setengah sampai satu nomor, jadi cek tabel ukuran merek sebelum membeli. Untuk sepatu, ukur kaki sore hari sambil berdiri.',
          'This is a general reference chart. Every brand has its own chart and can differ by half to one size, so check the brand’s size chart before buying. For shoes, measure your foot in the afternoon while standing.',
        )}
      </p>
    </div>
  )
}
