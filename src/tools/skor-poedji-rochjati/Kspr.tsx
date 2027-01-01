import { useState } from 'react'
import { Printer, RotateCcw } from 'lucide-react'
import { MedDisclaimer } from '@/components/tool/MedDisclaimer'
import { escapeHtml, printHtml } from '@/lib/ledger'
import { locale, useT } from '@/lib/i18n'

// Kartu Skor Poedji Rochjati (KSPR): a starting score of 2 plus 4 or 8 per
// risk factor found, in three groups, giving low (2), high (6–10) or very
// high (≥ 12) pregnancy risk and the usual birth attendant and place.

type P = [string, string]
interface Item { id: string; no: string; label: P; score: 4 | 8 }
const GROUPS: { name: P; items: Item[] }[] = [
  { name: ['I · Ada potensi gawat obstetrik (APGO)', 'I · Potential obstetric emergency'], items: [
    { id: '1', no: '1', label: ['Terlalu muda, hamil pertama umur ≤ 16 tahun', 'Too young: first pregnancy at ≤ 16'], score: 4 },
    { id: '2a', no: '2a', label: ['Terlalu lambat hamil pertama, menikah ≥ 4 tahun', 'First pregnancy ≥ 4 years after marriage'], score: 4 },
    { id: '2b', no: '2b', label: ['Terlalu tua, hamil pertama umur ≥ 35 tahun', 'Too old: first pregnancy at ≥ 35'], score: 4 },
    { id: '3', no: '3', label: ['Terlalu cepat hamil lagi (< 2 tahun)', 'Pregnant again too soon (< 2 years)'], score: 4 },
    { id: '4', no: '4', label: ['Terlalu lama hamil lagi (≥ 10 tahun)', 'Pregnant again after ≥ 10 years'], score: 4 },
    { id: '5', no: '5', label: ['Terlalu banyak anak, 4 atau lebih', 'Too many children, 4 or more'], score: 4 },
    { id: '6', no: '6', label: ['Terlalu tua, umur ≥ 35 tahun', 'Too old: age ≥ 35'], score: 4 },
    { id: '7', no: '7', label: ['Terlalu pendek, tinggi ≤ 145 cm', 'Too short: height ≤ 145 cm'], score: 4 },
    { id: '8', no: '8', label: ['Pernah gagal kehamilan', 'Previous pregnancy loss'], score: 4 },
    { id: '9a', no: '9a', label: ['Pernah melahirkan dengan tarikan tang / vakum', 'Previous forceps / vacuum delivery'], score: 4 },
    { id: '9b', no: '9b', label: ['Pernah melahirkan dengan uri dirogoh', 'Previous manual removal of placenta'], score: 4 },
    { id: '9c', no: '9c', label: ['Pernah melahirkan dengan diberi infus / transfusi', 'Previous delivery needing drip / transfusion'], score: 4 },
    { id: '10', no: '10', label: ['Pernah operasi sesar', 'Previous caesarean section'], score: 8 },
  ] },
  { name: ['II · Ada gawat obstetrik (AGO)', 'II · Obstetric emergency present'], items: [
    { id: '11a', no: '11a', label: ['Penyakit ibu: kurang darah (anemia)', 'Maternal illness: anaemia'], score: 4 },
    { id: '11b', no: '11b', label: ['Penyakit ibu: malaria', 'Maternal illness: malaria'], score: 4 },
    { id: '11c', no: '11c', label: ['Penyakit ibu: TBC paru', 'Maternal illness: pulmonary TB'], score: 4 },
    { id: '11d', no: '11d', label: ['Penyakit ibu: payah jantung', 'Maternal illness: heart failure'], score: 4 },
    { id: '11e', no: '11e', label: ['Penyakit ibu: kencing manis (diabetes)', 'Maternal illness: diabetes'], score: 4 },
    { id: '11f', no: '11f', label: ['Penyakit ibu: penyakit menular seksual', 'Maternal illness: sexually transmitted infection'], score: 4 },
    { id: '12', no: '12', label: ['Bengkak pada muka / tungkai dan tekanan darah tinggi', 'Swelling of face / legs and high blood pressure'], score: 4 },
    { id: '13', no: '13', label: ['Hamil kembar 2 atau lebih', 'Twins or more'], score: 4 },
    { id: '14', no: '14', label: ['Hamil kembar air (hidramnion)', 'Polyhydramnios'], score: 4 },
    { id: '15', no: '15', label: ['Bayi mati dalam kandungan', 'Fetal death in utero'], score: 4 },
    { id: '16', no: '16', label: ['Kehamilan lebih bulan', 'Post-term pregnancy'], score: 4 },
    { id: '17', no: '17', label: ['Letak sungsang', 'Breech presentation'], score: 8 },
    { id: '18', no: '18', label: ['Letak lintang', 'Transverse lie'], score: 8 },
  ] },
  { name: ['III · Ada gawat darurat obstetrik (AGDO)', 'III · Obstetric emergency, urgent'], items: [
    { id: '19', no: '19', label: ['Perdarahan dalam kehamilan ini', 'Bleeding in this pregnancy'], score: 8 },
    { id: '20', no: '20', label: ['Preeklampsia berat / kejang-kejang', 'Severe pre-eclampsia / fits'], score: 8 },
  ] },
]
const ALL = GROUPS.flatMap((g) => g.items)
const CATS: { min: number; code: string; name: P; tone: string; who: P; where: P }[] = [
  { min: 12, code: 'KRST', name: ['Kehamilan Risiko Sangat Tinggi', 'Very high-risk pregnancy'], tone: 'border-red-600/60 bg-red-600/10', who: ['Dokter (spesialis)', 'Doctor (specialist)'], where: ['Rumah sakit; rujuk segera bila ada tanda gawat darurat', 'Hospital; refer at once if emergency signs'] },
  { min: 6, code: 'KRT', name: ['Kehamilan Risiko Tinggi', 'High-risk pregnancy'], tone: 'border-amber-500/50 bg-amber-500/10', who: ['Bidan atau dokter', 'Midwife or doctor'], where: ['Puskesmas / polindes dengan kesiapan rujukan, atau rumah sakit', 'Health centre with referral ready, or hospital'] },
  { min: 0, code: 'KRR', name: ['Kehamilan Risiko Rendah', 'Low-risk pregnancy'], tone: 'border-emerald-500/50 bg-emerald-500/10', who: ['Bidan', 'Midwife'], where: ['Polindes / puskesmas / praktik bidan (tidak dianjurkan di rumah)', 'Village maternity post / health centre / midwife practice'] },
]

export default function Kspr() {
  const t = useT()
  const [on, setOn] = useState<Record<string, boolean>>({})
  const [name, setName] = useState('')
  const [ga, setGa] = useState('')
  const picked = ALL.filter((i) => on[i.id])
  const score = 2 + picked.reduce((s, i) => s + i.score, 0)
  const cat = CATS.find((c) => score >= c.min)!
  const print = () => printHtml('KSPR', `<h1>${escapeHtml(t('Kartu Skor Poedji Rochjati', 'Poedji Rochjati Score Card'))}</h1><p>${escapeHtml([name, ga ? `${t('UK', 'GA')} ${ga} ${t('mgg', 'wk')}` : '', new Date().toLocaleDateString(locale())].filter(Boolean).join(' · '))}</p><table><thead><tr><th>No</th><th>${escapeHtml(t('Faktor risiko', 'Risk factor'))}</th><th class="n">${escapeHtml(t('Skor', 'Score'))}</th></tr></thead><tbody><tr><td></td><td>${escapeHtml(t('Skor awal ibu hamil', 'Starting score'))}</td><td class="n">2</td></tr>${picked.map((i) => `<tr><td>${i.no}</td><td>${escapeHtml(t(...i.label))}</td><td class="n">${i.score}</td></tr>`).join('')}</tbody><tfoot><tr><td></td><td>${escapeHtml(t('Jumlah', 'Total'))} · ${cat.code} (${escapeHtml(t(...cat.name))})</td><td class="n">${score}</td></tr></tfoot></table><p>${escapeHtml(t('Penolong', 'Attendant'))}: <b>${escapeHtml(t(...cat.who))}</b> · ${escapeHtml(t('Tempat', 'Place'))}: <b>${escapeHtml(t(...cat.where))}</b></p><p style="margin-top:30px">${escapeHtml(t('Pemeriksa', 'Examiner'))}: ............................</p>`)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <input className="h-10 w-56 rounded-lg border bg-background px-3 text-sm" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('Nama ibu (opsional)', 'Mother’s name (optional)')} aria-label={t('Nama ibu', 'Mother’s name')} />
        <input className="h-10 w-28 rounded-lg border bg-background px-3 text-sm" inputMode="numeric" value={ga} onChange={(e) => setGa(e.target.value)} placeholder={t('UK (mgg)', 'GA (wk)')} aria-label={t('Usia kehamilan', 'Gestational age')} />
        <button type="button" onClick={() => setOn({})} className="inline-flex h-10 items-center gap-1 rounded-lg border px-3 text-sm"><RotateCcw className="size-4" />{t('Ulang', 'Reset')}</button>
      </div>
      <div className={`sticky top-2 z-10 rounded-xl border p-4 backdrop-blur ${cat.tone}`}>
        <div className="flex items-baseline justify-between gap-2"><p className="text-3xl font-bold">{score}</p><p className="text-right text-lg font-semibold">{cat.code} <span className="block text-xs font-normal">{t(...cat.name)}</span></p></div>
        <p className="mt-1 text-sm">{t('Penolong', 'Attendant')}: <b>{t(...cat.who)}</b> · {t(...cat.where)}</p>
      </div>
      {GROUPS.map((g) => (
        <section key={g.name[0]} className="space-y-1.5">
          <p className="text-sm font-medium">{t(...g.name)}</p>
          {g.items.map((i) => <label key={i.id} className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm ${on[i.id] ? 'border-brand-2 bg-muted' : ''}`}><input type="checkbox" className="size-4 accent-[var(--brand-2)]" checked={!!on[i.id]} onChange={(e) => setOn({ ...on, [i.id]: e.target.checked })} /><span className="w-8 text-xs text-muted-foreground">{i.no}</span><span className="flex-1">{t(...i.label)}</span><b className={i.score === 8 ? 'text-red-500' : ''}>{i.score}</b></label>)}
        </section>
      ))}
      <p className="text-xs text-muted-foreground">{t('Skor awal 2 untuk semua ibu hamil. KRR = 2 · KRT = 6–10 · KRST ≥ 12. Skrining diulang tiap kunjungan dan menjelang persalinan; tanda bahaya (perdarahan, kejang, ketuban pecah lama, demam) perlu rujukan segera berapa pun skornya.', 'Every pregnancy starts at 2. Low = 2 · High = 6–10 · Very high ≥ 12. Repeat at each visit and near term; danger signs (bleeding, fits, prolonged rupture of membranes, fever) need urgent referral whatever the score.')}</p>
      <button type="button" onClick={print} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak kartu skor', 'Print score card')}</button>
      <MedDisclaimer source="Rochjati P. Skrining Antenatal pada Ibu Hamil: Pengenalan Faktor Risiko. Surabaya: Airlangga University Press (KSPR yang dipakai di Buku KIA Jawa Timur dan banyak puskesmas). Rekomendasi tempat/penolong mengikuti kartu tersebut; ikuti SPO setempat." />
    </div>
  )
}
