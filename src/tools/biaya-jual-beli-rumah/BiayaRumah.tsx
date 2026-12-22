import { useState } from 'react'
import { CopyButton } from '@/components/tool/CopyButton'
import { Field, Note, Stat, Stats, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { costs, type Payer } from './rumah'

const LABEL: Record<string, [string, string]> = {
  bphtb: ['BPHTB (pajak pembeli)', 'BPHTB (buyer tax)'],
  ppn: ['PPN rumah baru', 'VAT on a new house'],
  ppat: ['Akta jual beli (PPAT/notaris)', 'Deed of sale (PPAT/notary)'],
  pnbp: ['Balik nama di BPN (PNBP)', 'Title transfer at the land office'],
  check: ['Cek sertifikat & lain-lain BPN', 'Certificate check & land office'],
  agent: ['Komisi agen', 'Agent commission'],
  other: ['Biaya lain', 'Other costs'],
  pph: ['PPh final penjual', 'Seller final income tax'],
}

export default function BiayaRumah() {
  const t = useT()
  const [v, setV] = useState({ price: '800.000.000', njop: '', npoptkp: '80.000.000', bphtbPct: '5', pphPct: '2,5', ppnPct: '11', ppatPct: '1', landValue: '', checkFee: '50.000', agentPct: '2,5', other: '' })
  const [developer, setDeveloper] = useState(false)
  const [dtp, setDtp] = useState(true)
  const [ppatPayer, setPpatPayer] = useState<Payer>('bagi')
  const [agentPayer, setAgentPayer] = useState<Payer>('penjual')
  const set = (k: keyof typeof v) => (x: string) => setV({ ...v, [k]: x })
  const c = costs({ price: num(v.price), njop: num(v.njop), npoptkp: num(v.npoptkp), bphtbPct: num(v.bphtbPct), pphPct: num(v.pphPct), developer, ppnPct: num(v.ppnPct), ppnDtp: dtp, ppatPct: num(v.ppatPct), ppatPayer, landValue: num(v.landValue), checkFee: num(v.checkFee), agentPct: num(v.agentPct), agentPayer, other: num(v.other) })
  const payers = [{ value: 'pembeli' as Payer, label: t('Pembeli', 'Buyer') }, { value: 'penjual' as Payer, label: t('Penjual', 'Seller') }, { value: 'bagi' as Payer, label: t('Dibagi dua', 'Split') }]
  const items = (list: { key: string; amount: number }[]) => list.filter((x) => Math.round(x.amount))
  const summary = [
    t(`Harga rumah: ${rp(num(v.price))}`, `House price: ${rp(num(v.price))}`),
    t('Biaya pembeli:', 'Buyer costs:'),
    ...items(c.buyerItems).map((x) => `- ${t(...LABEL[x.key])}: ${rp(x.amount)}`),
    t(`Total disiapkan pembeli: ${rp(c.buyerTotal)}`, `Buyer needs in all: ${rp(c.buyerTotal)}`),
    ...(developer ? [] : [t('Biaya penjual:', 'Seller costs:'), ...items(c.sellerItems).map((x) => `- ${t(...LABEL[x.key])}: ${rp(x.amount)}`), t(`Uang bersih penjual: ${rp(c.sellerNet)}`, `Seller nets: ${rp(c.sellerNet)}`)]),
  ].join('\n')

  return (
    <div className="space-y-5">
      <Segmented label={t('Penjual', 'Seller')} value={developer ? 'dev' : 'pribadi'} onChange={(x) => setDeveloper(x === 'dev')} options={[{ value: 'pribadi', label: t('Perorangan (rumah seken)', 'Private (resale)') }, { value: 'dev', label: t('Developer (rumah baru)', 'Developer (new house)') }]} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label={t('Harga transaksi', 'Sale price')} value={v.price} onChange={set('price')} />
        <Field label={t('NJOP (dari SPPT PBB)', 'NJOP (tax value)')} value={v.njop} onChange={set('njop')} hint={t('BPHTB dihitung dari yang lebih tinggi', 'BPHTB uses the higher of the two')} />
        <Field label="NPOPTKP" value={v.npoptkp} onChange={set('npoptkp')} hint={t('minimal Rp80 juta, cek perda daerahmu', 'at least Rp80 million; check your region')} />
        <Field label={t('Tarif BPHTB (%)', 'BPHTB rate (%)')} value={v.bphtbPct} onChange={set('bphtbPct')} />
        {developer ? (
          <Field label={t('Tarif PPN (%)', 'VAT rate (%)')} value={v.ppnPct} onChange={set('ppnPct')} />
        ) : (
          <Field label={t('PPh final penjual (%)', 'Seller income tax (%)')} value={v.pphPct} onChange={set('pphPct')} hint={t('1% untuk rumah sederhana', '1% for simple houses')} />
        )}
        <Field label={t('Honor PPAT (%)', 'PPAT fee (%)')} value={v.ppatPct} onChange={set('ppatPct')} hint={t('maksimal 1% dari harga', 'at most 1% of the price')} />
        <Field label={t('Nilai tanah untuk PNBP', 'Land value for registration fee')} value={v.landValue} onChange={set('landValue')} hint={t('kosong = pakai NJOP/harga', 'empty = NJOP or price')} />
        <Field label={t('Cek sertifikat & lain-lain', 'Certificate check etc.')} value={v.checkFee} onChange={set('checkFee')} />
        <Field label={t('Komisi agen (%)', 'Agent commission (%)')} value={v.agentPct} onChange={set('agentPct')} />
        <Field label={t('Biaya lain pembeli (Rp)', 'Other buyer costs')} value={v.other} onChange={set('other')} hint={t('mis. validasi, roya, KPR', 'e.g. validation, mortgage fees')} />
      </div>
      {developer && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={dtp} onChange={(e) => setDtp(e.target.checked)} />{t('PPN ditanggung pemerintah (DTP) untuk Rp2 miliar pertama, rumah ≤ Rp5 miliar', 'Government-borne VAT (DTP) on the first Rp2 billion, houses up to Rp5 billion')}</label>}
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Honor PPAT ditanggung', 'PPAT fee paid by')} value={ppatPayer} onChange={setPpatPayer} options={payers} />
        <Segmented label={t('Komisi agen ditanggung', 'Commission paid by')} value={agentPayer} onChange={setAgentPayer} options={payers} />
      </div>

      <Stats cols={developer ? 2 : 3}>
        <Stat label={t('Biaya pembeli', 'Buyer costs')} value={rp(c.buyer)} sub={t(`total disiapkan ${rp(c.buyerTotal)}`, `${rp(c.buyerTotal)} in all`)} />
        {!developer && <Stat label={t('Biaya penjual', 'Seller costs')} value={rp(c.seller)} />}
        {developer ? <Stat label={t('Hemat PPN DTP', 'VAT saved (DTP)')} value={rp(c.ppnSaved)} tone={c.ppnSaved ? 'good' : undefined} /> : <Stat label={t('Uang bersih penjual', 'Seller nets')} value={rp(c.sellerNet)} tone="good" />}
      </Stats>
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { title: t('Pembeli', 'Buyer'), list: items(c.buyerItems) },
          ...(developer ? [] : [{ title: t('Penjual', 'Seller'), list: items(c.sellerItems) }]),
        ].map((g) => (
          <div key={g.title}>
            <p className="mb-1 text-xs font-medium text-muted-foreground">{g.title}</p>
            <ul className="divide-y rounded-xl border text-sm">{g.list.map((x) => <li key={x.key} className="flex justify-between gap-2 p-2"><span>{t(...LABEL[x.key])}</span><span className="tabular-nums">{rp(x.amount)}</span></li>)}</ul>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">BPHTB = {v.bphtbPct}% × ({rp(c.npop)} − {rp(num(v.npoptkp))}). PNBP = {t('nilai tanah', 'land value')} ÷ 1000 + Rp50.000.</p>
      <CopyButton text={summary} label={t('Salin rincian', 'Copy breakdown')} variant="outline" />
      <Note>{t('Perkiraan. Tarif dan NPOPTKP berbeda per daerah, PPN DTP berlaku sesuai PMK yang sedang berjalan (cek tanggal berlakunya), dan honor notaris bisa dinegosiasikan. Pastikan angka akhir ke PPAT dan kantor pajak setempat.', 'An estimate. Rates and NPOPTKP differ by region, the VAT relief follows the regulation in force (check its dates), and notary fees can be negotiated. Confirm the final figures with the PPAT and the local tax office.')}</Note>
    </div>
  )
}
