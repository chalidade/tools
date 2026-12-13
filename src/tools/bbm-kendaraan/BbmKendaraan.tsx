import { useState } from 'react'
import { Segmented } from '@/components/tool/Segmented'
import { Field, Note, Stat, Stats, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { locale, useT } from '@/lib/i18n'
import { tripCost, vehicleTax } from './calc'
import { FUELS, FUEL_AS_OF, PRESETS, STNK_NEW, TAX_AS_OF, TNKB_NEW, type VehicleKind } from './rates'

const date = (iso: string) => new Date(iso).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })

export default function BbmKendaraan() {
  const t = useT()
  const [tab, setTab] = useState<'bbm' | 'pajak'>('bbm')
  return (
    <div className="space-y-6">
      <Segmented
        label={t('Hitung', 'Calculate')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'bbm', label: t('Biaya bensin', 'Fuel cost') },
          { value: 'pajak', label: t('Pajak kendaraan', 'Vehicle tax') },
        ]}
      />
      {tab === 'bbm' ? <Fuel /> : <VehicleTax />}
    </div>
  )
}

function Fuel() {
  const t = useT()
  const [fuel, setFuel] = useState(FUELS[0].id)
  const [prices, setPrices] = useState<Record<string, string>>({})
  const [km, setKm] = useState('')
  const [kmPerL, setKmPerL] = useState('')
  const [people, setPeople] = useState('1')
  const [round, setRound] = useState(false)
  const [toll, setToll] = useState('')

  const base = FUELS.find((f) => f.id === fuel) ?? FUELS[0]
  const priceText = prices[fuel] ?? String(base.price)
  const trip = tripCost(num(km), num(kmPerL), num(priceText), num(people), round, num(toll))

  return (
    <div className="space-y-6">
      <div className="grid max-w-xl gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Jenis BBM', 'Fuel')}
          <select value={fuel} onChange={(e) => setFuel(e.target.value)} className={inputCls}>
            {FUELS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
        <Field
          label={t('Harga per liter (Rp)', 'Price per litre (Rp)')}
          value={priceText}
          onChange={(v) => setPrices((p) => ({ ...p, [fuel]: v }))}
          hint={t(`Harga Jabodetabek per ${date(FUEL_AS_OF)}, bisa diubah.`, `Jakarta-area price as of ${date(FUEL_AS_OF)}; edit it if yours differs.`)}
        />
        <Field label={t('Jarak (km)', 'Distance (km)')} value={km} onChange={setKm} placeholder="150" />
        <Field label={t('Konsumsi (km per liter)', 'Economy (km per litre)')} value={kmPerL} onChange={setKmPerL} placeholder="12" hint={t('Motor matik ±40, mobil kecil ±12–15.', 'Scooter about 40, small car about 12–15.')} />
        <Field label={t('Dibagi berapa orang', 'Split between')} value={people} onChange={setPeople} />
        <Field label={t('Tol & parkir (Rp, opsional)', 'Tolls & parking (Rp, optional)')} value={toll} onChange={setToll} placeholder="0" />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={round} onChange={(e) => setRound(e.target.checked)} className="size-4" />
        {t('Pulang-pergi (jarak dikali 2)', 'Round trip (distance × 2)')}
      </label>

      {trip ? (
        <Stats cols={4}>
          <Stat label={t('Bensin', 'Fuel')} value={`${fmt(trip.litres, 1)} L`} />
          <Stat label={t('Total biaya', 'Total cost')} value={rp(trip.cost)} />
          <Stat label={t('Per orang', 'Per person')} value={rp(trip.perPerson)} />
          <Stat label={t('Per km', 'Per km')} value={rp(trip.perKm)} />
        </Stats>
      ) : (
        <p className="text-sm text-muted-foreground">{t('Isi jarak dan konsumsi bensin.', 'Enter the distance and fuel economy.')}</p>
      )}
    </div>
  )
}

function VehicleTax() {
  const t = useT()
  const [kind, setKind] = useState<VehicleKind>('motor')
  const [preset, setPreset] = useState(PRESETS[0].id)
  const [njkb, setNjkb] = useState('')
  const [order, setOrder] = useState(1)
  const [rateText, setRateText] = useState<string | null>(null)
  const [opsenText, setOpsenText] = useState<string | null>(null)

  const p = PRESETS.find((x) => x.id === preset) ?? PRESETS[0]
  const rates = p.rates.slice()
  if (rateText !== null) rates[order - 1] = num(rateText)
  const opsen = opsenText !== null ? num(opsenText) : p.opsen
  const tax = vehicleTax(num(njkb), kind, order, rates, opsen)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-6">
        <Segmented
          label={t('Kendaraan', 'Vehicle')}
          value={kind}
          onChange={setKind}
          options={[
            { value: 'motor', label: t('Motor', 'Motorbike') },
            { value: 'mobil', label: t('Mobil', 'Car') },
          ]}
        />
        <Segmented
          label={t('Kepemilikan ke-', 'Ownership no.')}
          value={order}
          onChange={(v) => {
            setOrder(v)
            setRateText(null)
          }}
          options={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: n === 5 ? '5+' : String(n) }))}
        />
      </div>
      <div className="grid max-w-xl gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-xs font-medium text-muted-foreground sm:col-span-2">
          {t('Provinsi', 'Province')}
          <select
            value={preset}
            onChange={(e) => {
              setPreset(e.target.value)
              setRateText(null)
              setOpsenText(null)
            }}
            className={inputCls}
          >
            {PRESETS.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <Field
          label={t('NJKB (Rp)', 'NJKB, sale value for tax (Rp)')}
          value={njkb}
          onChange={setNjkb}
          placeholder="18.000.000"
          hint={t('Tertulis di STNK/notice pajak, bukan harga beli.', 'Printed on the STNK / tax notice, not the price you paid.')}
        />
        <Field label={t('Tarif PKB (%)', 'PKB rate (%)')} value={rateText ?? String(p.rates[order - 1])} onChange={setRateText} />
        <Field label={t('Opsen PKB (% dari PKB)', 'Opsen PKB (% of PKB)')} value={opsenText ?? String(p.opsen)} onChange={setOpsenText} />
      </div>

      {tax ? (
        <>
          <Stats cols={3}>
            <Stat label={t('Pajak tahunan', 'Yearly tax')} value={rp(tax.yearly)} />
            <Stat label={t('Ganti pelat 5 tahunan', '5-yearly renewal')} value={rp(tax.fiveYear)} sub={t('Pajak tahunan + STNK & pelat baru', 'Yearly tax + new STNK & plates')} />
            <Stat label={t('Tarif dipakai', 'Rate used')} value={`${fmt(tax.rate)}%`} />
          </Stats>
          <table className="w-full max-w-xl text-sm tabular-nums">
            <tbody className="[&_td]:py-1 [&_td:last-child]:text-right">
              <tr>
                <td>{t('Dasar pengenaan (NJKB × bobot)', 'Tax base (NJKB × weight)')}</td>
                <td>{rp(tax.base)}</td>
              </tr>
              <tr>
                <td>PKB</td>
                <td>{rp(tax.pkb)}</td>
              </tr>
              {tax.opsen > 0 && (
                <tr>
                  <td>{t('Opsen PKB (kabupaten/kota)', 'Opsen PKB (city/regency)')}</td>
                  <td>{rp(tax.opsen)}</td>
                </tr>
              )}
              <tr>
                <td>SWDKLLJ (Jasa Raharja)</td>
                <td>{rp(tax.swdkllj)}</td>
              </tr>
              <tr className="border-t">
                <td>{t('Lima tahunan: STNK baru + TNKB', '5-yearly: new STNK + plates')}</td>
                <td>{rp(STNK_NEW[kind] + TNKB_NEW[kind])}</td>
              </tr>
            </tbody>
          </table>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{t('Isi NJKB dari STNK.', 'Enter the NJKB from the STNK.')}</p>
      )}
      <Note>
        {t(
          `Ini perkiraan. Tarif PKB berbeda per provinsi: DKI Jakarta 2–6% (Perda DKI 1/2024); provinsi lain paling tinggi 1,2% untuk kepemilikan pertama ditambah opsen 66% (UU 1/2022 HKPD), tiap provinsi menetapkan angkanya sendiri. Bobot mobil penumpang 1,05, motor 1. SWDKLLJ dan biaya STNK/TNKB (PP 76/2020) per ${date(TAX_AS_OF)}. Denda, pemutihan, dan diskon daerah tidak dihitung. Angka pasti ada di notice pajak atau aplikasi Samsat daerahmu.`,
          `This is an estimate. PKB rates differ by province: DKI Jakarta 2–6% (Perda DKI 1/2024); elsewhere at most 1.2% for the first vehicle plus a 66% opsen (UU 1/2022 HKPD), with each province setting its own numbers. Passenger cars weigh 1.05, motorbikes 1. SWDKLLJ and STNK/plate fees (PP 76/2020) as of ${date(TAX_AS_OF)}. Fines, amnesties and local discounts are not included. The exact amount is on your tax notice or your region's Samsat app.`,
        )}
      </Note>
    </div>
  )
}
