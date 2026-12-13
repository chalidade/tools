import { useState } from 'react'
import { Segmented } from '@/components/tool/Segmented'
import { Field, Note, fmt, num } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'
import { floorArea, paint, plaster, tiles, wall, wallArea } from './calc'
import { DEFAULT_RESERVE, PAINT_M2_PER_L } from './data'

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 rounded-xl border p-4">
      <h3 className="font-semibold">{title}</h3>
      {children}
    </section>
  )
}

function Lines({ rows }: { rows: [string, string][] }) {
  return (
    <ul className="space-y-1 rounded-lg bg-muted/40 p-3 text-sm tabular-nums">
      {rows.map(([k, v]) => (
        <li key={k} className="flex justify-between gap-4">
          <span className="text-muted-foreground">{k}</span>
          <span className="font-semibold">{v}</span>
        </li>
      ))}
    </ul>
  )
}

export default function BahanBangunan() {
  const t = useT()
  const [len, setLen] = useState('4')
  const [wid, setWid] = useState('3')
  const [hgt, setHgt] = useState('3')
  const [open, setOpen] = useState('2,5')
  const [reserve, setReserve] = useState(String(DEFAULT_RESERVE))
  const [bag, setBag] = useState<40 | 50>(50)

  const [tileA, setTileA] = useState('40')
  const [tileB, setTileB] = useState('40')
  const [perBox, setPerBox] = useState('6')

  const [coats, setCoats] = useState('2')
  const [cover, setCover] = useState(String(PAINT_M2_PER_L))
  const [can, setCan] = useState('5')
  const [ceiling, setCeiling] = useState(false)

  const [kind, setKind] = useState<'bata' | 'hebel'>('bata')
  const [sides, setSides] = useState<1 | 2>(2)
  const [skim, setSkim] = useState(true)

  const room = { length: num(len), width: num(wid), height: num(hgt), openings: num(open) }
  const floor = floorArea(room)
  const walls = wallArea(room)
  const r = num(reserve)
  const m3 = (n: number) => `${fmt(n, 2)} m³`

  const tl = tiles(floor, num(tileA), num(tileB), num(perBox), r, bag)
  const pt = paint(walls + (ceiling ? floor : 0), num(coats), num(cover), num(can), r)
  const wl = wall(walls, kind, r, bag)
  const pl = plaster(walls * sides, skim, r, bag)

  return (
    <div className="space-y-6">
      <div className="grid max-w-2xl gap-4 sm:grid-cols-4">
        <Field label={t('Panjang (m)', 'Length (m)')} value={len} onChange={setLen} />
        <Field label={t('Lebar (m)', 'Width (m)')} value={wid} onChange={setWid} />
        <Field label={t('Tinggi dinding (m)', 'Wall height (m)')} value={hgt} onChange={setHgt} />
        <Field label={t('Pintu & jendela (m²)', 'Doors & windows (m²)')} value={open} onChange={setOpen} hint={t('Pintu ±1,7 m², jendela ±1 m²', 'Door ≈1.7 m², window ≈1 m²')} />
        <Field label={t('Cadangan (%)', 'Reserve (%)')} value={reserve} onChange={setReserve} hint={t('Untuk potongan & pecah', 'For cuts and breakage')} />
        <div className="sm:col-span-3">
          <Segmented
            label={t('Semen per sak', 'Cement bag')}
            value={bag}
            onChange={setBag}
            options={[
              { value: 40, label: '40 kg' },
              { value: 50, label: '50 kg' },
            ]}
          />
        </div>
      </div>
      <p className="text-sm text-muted-foreground tabular-nums">
        {t('Luas lantai', 'Floor area')} <b className="text-foreground">{fmt(floor)} m²</b> · {t('luas dinding (tanpa bukaan)', 'wall area (minus openings)')}{' '}
        <b className="text-foreground">{fmt(walls)} m²</b>
      </p>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={t('Keramik lantai', 'Floor tiles')}>
          <div className="grid grid-cols-3 gap-3">
            <Field label={t('Ukuran (cm)', 'Size (cm)')} value={tileA} onChange={setTileA} />
            <Field label="×" value={tileB} onChange={setTileB} />
            <Field label={t('Isi per dus', 'Per box')} value={perBox} onChange={setPerBox} />
          </div>
          {tl && (
            <Lines
              rows={[
                [t('Keramik', 'Tiles'), `${tl.tiles} ${t('keping', 'pcs')}`],
                [t('Dus', 'Boxes'), `${tl.boxes} ${t('dus', 'boxes')}`],
                [t('Semen', 'Cement'), `${tl.cementBags} ${t('sak', 'bags')}`],
                [t('Pasir', 'Sand'), m3(tl.sandM3)],
              ]}
            />
          )}
        </Card>

        <Card title={t('Cat tembok', 'Wall paint')}>
          <div className="grid grid-cols-3 gap-3">
            <Field label={t('Lapis', 'Coats')} value={coats} onChange={setCoats} />
            <Field label={t('m² per liter', 'm² per litre')} value={cover} onChange={setCover} />
            <Field label={t('Liter per kaleng', 'Litres per can')} value={can} onChange={setCan} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={ceiling} onChange={(e) => setCeiling(e.target.checked)} className="size-4" />
            {t('Plafon ikut dicat', 'Paint the ceiling too')}
          </label>
          {pt && (
            <Lines
              rows={[
                [t('Luas dicat', 'Area'), `${fmt(pt.area)} m²`],
                [t('Cat', 'Paint'), `${fmt(pt.litres, 1)} L`],
                [t('Kaleng', 'Cans'), `${pt.cans} × ${can} L`],
              ]}
            />
          )}
        </Card>

        <Card title={t('Dinding bata', 'Wall blocks')}>
          <Segmented
            label={t('Bahan', 'Material')}
            value={kind}
            onChange={setKind}
            options={[
              { value: 'bata', label: t('Bata merah (½ bata)', 'Clay brick (half-brick)') },
              { value: 'hebel', label: t('Bata ringan/hebel 10 cm', 'AAC block 10 cm') },
            ]}
          />
          {wl && (
            <Lines
              rows={
                kind === 'bata'
                  ? [
                      [t('Bata merah', 'Bricks'), `${wl.blocks.toLocaleString('id-ID')} ${t('buah', 'pcs')}`],
                      [t('Semen', 'Cement'), `${wl.cementBags} ${t('sak', 'bags')}`],
                      [t('Pasir', 'Sand'), m3(wl.sandM3)],
                    ]
                  : [
                      [t('Hebel 60×20', 'AAC 60×20'), `${wl.blocks} ${t('buah', 'pcs')}`],
                      [t('Mortar perekat', 'Thin-bed mortar'), `${wl.mortarBags} ${t('sak 40 kg', 'bags of 40 kg')}`],
                    ]
              }
            />
          )}
        </Card>

        <Card title={t('Plesteran & acian', 'Plaster & skim coat')}>
          <div className="flex flex-wrap items-end gap-4">
            <Segmented
              label={t('Sisi dinding', 'Wall faces')}
              value={sides}
              onChange={setSides}
              options={[
                { value: 1, label: t('1 sisi', '1 side') },
                { value: 2, label: t('2 sisi', '2 sides') },
              ]}
            />
            <label className="flex items-center gap-2 pb-2 text-sm">
              <input type="checkbox" checked={skim} onChange={(e) => setSkim(e.target.checked)} className="size-4" />
              {t('Dengan acian', 'With skim coat')}
            </label>
          </div>
          {pl && (
            <Lines
              rows={[
                [t('Luas', 'Area'), `${fmt(pl.area)} m²`],
                [t('Semen', 'Cement'), `${pl.cementBags} ${t('sak', 'bags')}`],
                [t('Pasir', 'Sand'), m3(pl.sandM3)],
              ]}
            />
          )}
        </Card>
      </div>

      <Note>
        {t(
          'Perkiraan untuk belanja awal. Koefisien dari Analisis Harga Satuan Pekerjaan (Permen PUPR 8/2023, berdasar SNI): ½ bata campuran 1:4 = 70 bata, 11,5 kg semen, 0,043 m³ pasir per m²; plester 1:4 tebal 15 mm = 6,24 kg semen dan 0,024 m³ pasir; acian 3,25 kg semen; pasang keramik 10 kg semen dan 0,045 m³ pasir per m². Hebel 8,33 buah per m² dan mortar ±3,5 kg per m² (data pabrik). Daya sebar cat 9–12 m² per liter tergantung merek dan permukaan. Satu truk engkel biasanya 2–4 m³ pasir; tanyakan ke toko bangunan.',
          'An estimate for a first shopping list. Coefficients from the Indonesian unit-price analysis (Permen PUPR 8/2023, based on SNI): half-brick wall in 1:4 mortar = 70 bricks, 11.5 kg cement, 0.043 m³ sand per m²; 15 mm 1:4 plaster = 6.24 kg cement and 0.024 m³ sand; skim coat 3.25 kg cement; tile bed 10 kg cement and 0.045 m³ sand per m². AAC 8.33 blocks per m² and about 3.5 kg thin-bed mortar per m² (maker data). Paint covers 9–12 m² per litre depending on brand and surface.',
        )}
      </Note>
    </div>
  )
}
