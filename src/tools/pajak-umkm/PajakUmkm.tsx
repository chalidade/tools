import { useState } from 'react'
import { Download } from 'lucide-react'
import { Segmented } from '@/components/tool/Segmented'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, Warn, fmt, inputCls, num, rp } from '@/components/tool/Form'
import { downloadBlob } from '@/lib/download'
import { useLang, useT } from '@/lib/i18n'
import { UMKM_CEILING, UMKM_FREE_INDIVIDUAL, UMKM_RATE, VAT_PRESETS, addVat, splitVat, umkmYear, type Payer } from './tax'

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const KEY = 'pajak-umkm:omzet'

export default function PajakUmkm() {
  const t = useT()
  const [tab, setTab] = useState<'ppn' | 'umkm'>('ppn')
  return (
    <div className="space-y-6">
      <Segmented
        label={t('Hitung', 'Calculate')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'ppn', label: 'PPN' },
          { value: 'umkm', label: t('PPh final UMKM 0,5%', 'Small-business tax 0.5%') },
        ]}
      />
      {tab === 'ppn' ? <Vat /> : <Umkm />}
      <Note>{t('Hitungan bantu, bukan konsultasi pajak. Untuk kasus khusus tanyakan ke Kring Pajak 1500200 atau konsultan pajak.', 'A helper calculation, not tax advice. For special cases ask Kring Pajak (1500200) or a tax adviser.')}</Note>
    </div>
  )
}

function Vat() {
  const t = useT()
  const [mode, setMode] = useState<'add' | 'split'>('add')
  const [preset, setPreset] = useState<string>(VAT_PRESETS[0].id)
  const [custom, setCustom] = useState('')
  const [price, setPrice] = useState('')
  const rate = preset === 'custom' ? num(custom) : (VAT_PRESETS.find((p) => p.id === preset)?.rate ?? 11)
  const r = num(price) > 0 ? (mode === 'add' ? addVat(num(price), rate) : splitVat(num(price), rate)) : null

  return (
    <div className="space-y-6">
      <Segmented
        label={t('Harga yang kamu punya', 'The price you have')}
        value={mode}
        onChange={setMode}
        options={[
          { value: 'add', label: t('Belum termasuk PPN → tambah', 'Before VAT → add') },
          { value: 'split', label: t('Sudah termasuk PPN → pisahkan', 'Includes VAT → split out') },
        ]}
      />
      <div className="grid max-w-xl gap-4 sm:grid-cols-2">
        <Field label={mode === 'add' ? t('Harga sebelum PPN (Rp)', 'Price before VAT (Rp)') : t('Harga termasuk PPN (Rp)', 'Price including VAT (Rp)')} value={price} onChange={setPrice} placeholder="1.000.000" />
        <label className="block space-y-1 text-xs font-medium text-muted-foreground">
          {t('Tarif', 'Rate')}
          <select value={preset} onChange={(e) => setPreset(e.target.value)} className={inputCls}>
            {VAT_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {t(p.label[0], p.label[1])}
              </option>
            ))}
            <option value="custom">{t('Tarif lain…', 'Other rate…')}</option>
          </select>
        </label>
        {preset === 'custom' && <Field label={t('Tarif (%)', 'Rate (%)')} value={custom} onChange={setCustom} placeholder="11" />}
      </div>
      {r && (
        <Stats cols={3}>
          <Stat label={t('Harga sebelum PPN (DPP)', 'Price before VAT')} value={rp(r.base)} />
          <Stat label={`PPN ${fmt(rate)}%`} value={rp(r.vat)} />
          <Stat label={t('Total termasuk PPN', 'Total with VAT')} value={rp(r.total)} />
        </Stats>
      )}
      <Note>
        {t(
          'Sejak 1 Januari 2025 tarif PPN 12%, tetapi untuk barang dan jasa umum dasar pengenaannya 11/12 dari harga (PMK 131/2024), jadi yang dibayar tetap 11%. Tarif penuh 12% hanya untuk barang mewah kena PPnBM.',
          'Since 1 January 2025 the VAT rate is 12%, but for ordinary goods and services the base is 11/12 of the price (PMK 131/2024), so the amount paid stays 11%. The full 12% applies only to luxury goods subject to PPnBM.',
        )}
      </Note>
    </div>
  )
}

function loadOmzet(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    if (Array.isArray(v) && v.length === 12) return v.map(String)
  } catch {
    // ignore
  }
  return Array(12).fill('')
}

function Umkm() {
  const t = useT()
  const [payer, setPayer] = useState<Payer>('individual')
  const [omzet, setOmzet] = useState<string[]>(loadOmzet)
  const year = umkmYear(omzet.map((s) => num(s)), payer)
  const months = useLang() === 'id' ? MONTHS_ID : MONTHS_EN

  function set(i: number, v: string) {
    const next = omzet.slice()
    next[i] = v
    setOmzet(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // storage blocked
    }
  }

  const csv = ['bulan,omzet,omzet_kumulatif,omzet_kena_pajak,pph_final', ...year.rows.map((r) => [r.month, r.omzet, r.cumulative, r.taxable, r.tax].join(','))].join('\n') + '\n'
  const text = [
    t('Rekap PPh final UMKM 0,5%', 'Small-business final tax 0.5% summary'),
    ...year.rows.filter((r) => r.omzet > 0).map((r) => `${months[r.month - 1]}: ${t('omzet', 'turnover')} ${rp(r.omzet)}, PPh ${rp(r.tax)}`),
    `${t('Total omzet', 'Total turnover')}: ${rp(year.omzet)}`,
    `${t('Total PPh', 'Total tax')}: ${rp(year.tax)}`,
  ].join('\n')

  return (
    <div className="space-y-6">
      <Segmented
        label={t('Wajib pajak', 'Taxpayer')}
        value={payer}
        onChange={setPayer}
        options={[
          { value: 'individual', label: t('Orang pribadi', 'Individual') },
          { value: 'company', label: t('PT perorangan / koperasi', 'Single-founder PT / cooperative') },
        ]}
      />
      <div className="grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
        {months.map((m, i) => (
          <Field key={m} label={`${t('Omzet', 'Turnover')} ${m}`} value={omzet[i]} onChange={(v) => set(i, v)} placeholder="0" />
        ))}
      </div>
      <Stats cols={3}>
        <Stat label={t('Omzet setahun', 'Turnover this year')} value={rp(year.omzet)} />
        <Stat label={t('PPh final setahun', 'Tax this year')} value={rp(year.tax)} />
        <Stat
          label={payer === 'individual' ? t('Sisa omzet bebas pajak', 'Tax-free turnover left') : t('Tarif', 'Rate')}
          value={payer === 'individual' ? rp(Math.max(0, UMKM_FREE_INDIVIDUAL - year.omzet)) : `${fmt(UMKM_RATE)}%`}
        />
      </Stats>
      {year.overCeiling && (
        <Warn>
          {t(
            `Omzet setahun melewati ${rp(UMKM_CEILING)}. Tarif 0,5% tidak berlaku lagi mulai tahun pajak berikutnya, dan kamu perlu menghitung pajak dengan tarif umum (dan kemungkinan wajib jadi PKP untuk PPN).`,
            `Turnover is above ${rp(UMKM_CEILING)} this year. The 0.5% rate no longer applies from the next tax year; tax is then worked out at normal rates (and you may have to register for VAT).`,
          )}
        </Warn>
      )}
      <div className="max-h-96 overflow-auto rounded-xl border">
        <table className="w-full text-right text-sm tabular-nums">
          <thead className="sticky top-0 bg-muted text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 text-left font-medium">{t('Bulan', 'Month')}</th>
              <th className="px-3 py-2 font-medium">{t('Omzet', 'Turnover')}</th>
              <th className="px-3 py-2 font-medium">{t('Kena pajak', 'Taxable')}</th>
              <th className="px-3 py-2 font-medium">{t('PPh 0,5%', 'Tax 0.5%')}</th>
            </tr>
          </thead>
          <tbody>
            {year.rows.map((r) => (
              <tr key={r.month} className="border-t">
                <td className="px-3 py-1.5 text-left">{months[r.month - 1]}</td>
                <td className="px-3 py-1.5">{rp(r.omzet)}</td>
                <td className="px-3 py-1.5">{rp(r.taxable)}</td>
                <td className="px-3 py-1.5 font-medium">{rp(r.tax)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={text} label={t('Salin rekap', 'Copy summary')} variant="outline" />
        <button
          type="button"
          onClick={() => downloadBlob(new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' }), t('rekap-pph-umkm.csv', 'small-business-tax.csv'))}
          className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
        >
          <Download className="size-4" />
          CSV
        </button>
      </div>
      <Note>
        {t(
          `PPh final UMKM 0,5% dari omzet bruto (PP 55/2022 yang diubah PP 20/2026): berlaku untuk orang pribadi, PT perorangan, dan koperasi dengan omzet sampai ${rp(UMKM_CEILING)} setahun; untuk orang pribadi tanpa batas waktu. Orang pribadi tidak membayar pajak atas ${rp(UMKM_FREE_INDIVIDUAL)} omzet pertama tiap tahun. Pajak disetor paling lambat tanggal 15 bulan berikutnya. Omzet tersimpan di perangkat ini saja.`,
          `Final 0.5% tax on gross turnover (PP 55/2022 as amended by PP 20/2026): for individuals, single-founder companies and cooperatives with turnover up to ${rp(UMKM_CEILING)} a year; for individuals with no time limit. Individuals pay nothing on the first ${rp(UMKM_FREE_INDIVIDUAL)} of turnover each year. Pay by the 15th of the following month. Turnover is kept on this device only.`,
        )}
      </Note>
    </div>
  )
}
