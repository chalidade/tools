import { useState } from 'react'
import { Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useLang, useT } from '@/lib/i18n'

// Wire colour reference: phases, neutral and earth under the current
// Indonesian code (PUIL 2011, same as IEC 60445), the older PUIL colours
// still found in buildings, the US NEC, and DC; a map from old to new
// colours for rewiring; and what the common cable types (NYA, NYM, NYY,
// NYAF, NYMHY) are for.

type C = [string, string, string] // id, en, css
const COL: Record<string, C> = {
  brown: ['Cokelat', 'Brown', '#7b4a24'], black: ['Hitam', 'Black', '#111'], grey: ['Abu-abu', 'Grey', '#8a8a8a'], blue: ['Biru', 'Blue', '#1f5fd1'],
  gy: ['Hijau-kuning', 'Green-yellow', 'repeating-linear-gradient(135deg,#16a34a 0 8px,#facc15 8px 16px)'], red: ['Merah', 'Red', '#dc2626'], yellow: ['Kuning', 'Yellow', '#facc15'],
  white: ['Putih', 'White', '#f5f5f5'], green: ['Hijau', 'Green', '#16a34a'], orange: ['Oranye', 'Orange', '#f97316'],
}
type Row = [string, string, string[]] // role id, role en, colours
const STD: Record<string, { name: [string, string]; rows: Row[] }> = {
  puil: { name: ['PUIL 2011 / IEC (baru)', 'PUIL 2011 / IEC (current)'], rows: [['Fasa L1 (R)', 'Phase L1', ['brown']], ['Fasa L2 (S)', 'Phase L2', ['black']], ['Fasa L3 (T)', 'Phase L3', ['grey']], ['Netral (N)', 'Neutral (N)', ['blue']], ['Arde / pembumian (PE)', 'Protective earth (PE)', ['gy']], ['Fasa 1 fasa rumah', 'Phase, single-phase house', ['brown', 'black']]] },
  lama: { name: ['PUIL lama (sebelum 2000-an)', 'Older PUIL (pre-2000s)'], rows: [['Fasa R', 'Phase R', ['red']], ['Fasa S', 'Phase S', ['yellow']], ['Fasa T', 'Phase T', ['black']], ['Netral', 'Neutral', ['blue']], ['Arde', 'Earth', ['gy']]] },
  nec: { name: ['NEC (Amerika)', 'NEC (USA)'], rows: [['Fasa A (120/208 V)', 'Phase A (120/208 V)', ['black']], ['Fasa B', 'Phase B', ['red']], ['Fasa C', 'Phase C', ['blue']], ['Fasa 277/480 V', 'Phases 277/480 V', ['brown', 'orange', 'yellow']], ['Netral', 'Neutral', ['white', 'grey']], ['Arde', 'Ground', ['green', 'gy']]] },
  dc: { name: ['Arus searah (DC)', 'Direct current (DC)'], rows: [['Positif (IEC)', 'Positive (IEC)', ['brown']], ['Negatif (IEC)', 'Negative (IEC)', ['grey']], ['Titik tengah (IEC)', 'Midpoint (IEC)', ['blue']], ['Positif (otomotif/panel surya umum)', 'Positive (automotive/solar, common)', ['red']], ['Negatif (otomotif/panel surya umum)', 'Negative (automotive/solar, common)', ['black']]] },
}
const CABLES: [string, string, string][] = [
  ['NYA', 'Inti tunggal kaku berisolasi PVC; wajib dalam pipa, untuk instalasi gedung.', 'Single solid core, PVC insulated; must run in conduit, for building wiring.'],
  ['NYM', 'Berselubung PVC 2–5 inti; instalasi dalam ruang kering, boleh tanpa pipa di dalam plafon.', 'PVC sheathed, 2–5 cores; indoor dry wiring, may run without conduit above ceilings.'],
  ['NYY', 'Selubung PVC tebal hitam; luar ruang dan tanam langsung di tanah.', 'Thick black PVC sheath; outdoors and direct burial.'],
  ['NYAF', 'Inti serabut fleksibel; pengawatan panel dan sambungan yang bergerak.', 'Flexible stranded core; panel wiring and moving connections.'],
  ['NYMHY', 'Kabel serabut berselubung; kabel alat elektronik dan perpanjangan.', 'Sheathed flexible cable; appliance cords and extension leads.'],
  ['BC', 'Tembaga telanjang; penghantar pembumian dan penangkal petir.', 'Bare copper; earthing and lightning conductors.'],
]

function Swatch({ c }: { c: string }) {
  const [, , css] = COL[c]
  return <span className="inline-block h-5 w-10 rounded border" style={{ background: css }} />
}

export default function WarnaKabel() {
  const t = useT()
  const en = useLang() === 'en'
  const [std, setStd] = useState('puil')
  const name = (c: string) => COL[c][en ? 1 : 0]
  return (
    <div className="space-y-5">
      <Segmented label={t('Standar', 'Standard')} value={std} options={Object.entries(STD).map(([k, v]) => ({ value: k, label: en ? v.name[1] : v.name[0] }))} onChange={setStd} />
      <div className="divide-y rounded-lg border">
        {STD[std].rows.map(([id, e, cs]) => (
          <div key={id} className="flex items-center gap-3 px-3 py-2 text-sm">
            <span className="flex gap-1">{cs.map((c) => <Swatch key={c} c={c} />)}</span>
            <span className="font-medium">{en ? e : id}</span>
            <span className="ml-auto text-muted-foreground">{cs.map(name).join(t(' atau ', ' or '))}</span>
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Ganti warna lama ke baru (3 fasa)', 'Old to new colours (3 phase)')}</p>
        <div className="grid gap-2 sm:grid-cols-5">
          {([['red', 'brown', 'L1'], ['yellow', 'black', 'L2'], ['black', 'grey', 'L3'], ['blue', 'blue', 'N'], ['gy', 'gy', 'PE']] as const).map(([o, n, l]) => (
            <div key={l} className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm"><Swatch c={o} /><span className="text-xs text-muted-foreground">{l} →</span><Swatch c={n} /></div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">{t('Hati-hati: hitam dulu fasa T, sekarang fasa L2. Pada instalasi campuran, beri label fasa di kedua ujung kabel.', 'Careful: black used to be phase T and is now L2. In mixed installations, label the phases at both cable ends.')}</p>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">{t('Jenis kabel yang umum', 'Common cable types')}</p>
        <div className="divide-y rounded-lg border text-sm">{CABLES.map(([k, id, e]) => <div key={k} className="flex gap-3 px-3 py-2"><span className="w-16 shrink-0 font-mono font-medium">{k}</span><span>{en ? e : id}</span></div>)}</div>
      </div>
      <Note>{t('Hijau-kuning hanya untuk arde, tidak boleh untuk fasa atau netral; biru hanya untuk netral bila ada netral. Jangan menebak dari warna di instalasi lama: selalu ukur dengan test pen atau multimeter sebelum menyentuh.', 'Green-yellow is only for earth, never a phase or neutral; blue is for neutral where there is one. Never trust colours in old wiring: always check with a voltage tester or multimeter before touching.')}</Note>
    </div>
  )
}
