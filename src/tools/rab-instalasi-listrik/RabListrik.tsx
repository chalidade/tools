import { FileSpreadsheet, Printer } from 'lucide-react'
import { Field, Note, Stat, Stats, num, rp } from '@/components/tool/Form'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'
import { exportXlsx, printDoc, sectionTotal, totals, type LineItem, type Section } from '@/lib/line-items'

// House wiring estimate: counts of light points, switches, sockets and AC
// points, average cable run per point and the meter power → materials
// (NYM cable by size, conduit, boxes, MCBs and panel, earthing) and labour
// per point, as a priced bill that prints or goes to Excel. Every quantity
// and price stays editable in the summary.

interface S {
  owner: string; lamp: string; sw: string; sock: string; ac: string; run: string; acRun: string; va: string
  pNym15: string; pNym25: string; pNym4: string; pPipe: string; pBox: string; pFit: string; pSw: string; pSock: string; pMcb: string; pPanel: string; pEarth: string; labour: string; vat: string
}

export default function RabListrik() {
  const t = useT()
  const [s, setS] = useSaved<S>('rab-instalasi-listrik', () => ({
    owner: '', lamp: '14', sw: '9', sock: '12', ac: '2', run: '8', acRun: '12', va: '3500',
    pNym15: '9500', pNym25: '14500', pNym4: '22000', pPipe: '12000', pBox: '3500', pFit: '18000', pSw: '28000', pSock: '30000', pMcb: '65000', pPanel: '350000', pEarth: '450000', labour: '75000', vat: '0',
  }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const lamp = Math.round(num(s.lamp)), sw = Math.round(num(s.sw)), sock = Math.round(num(s.sock)), ac = Math.round(num(s.ac))
  const run = num(s.run), acRun = num(s.acRun)
  // Lights and switches share NYM 2×1.5 (switch drops ≈ half a run); sockets NYM 3×2.5; AC on its own 3×2.5 (or 3×4 above 2 units).
  const m15 = Math.ceil(lamp * run + sw * run * 0.5)
  const m25 = Math.ceil(sock * run + (ac <= 2 ? ac * acRun : 0))
  const m4 = ac > 2 ? Math.ceil(ac * acRun) : 0
  const pipes = Math.ceil(((m15 + m25 + m4) * 0.85) / 3)
  const boxes = lamp + sw + sock + ac
  const groups = Math.ceil(lamp / 10) + Math.ceil(sock / 8) + ac
  const ways = [4, 6, 8, 12, 16, 24].find((w) => w >= groups + 1) ?? 24
  const mainA = Math.round(num(s.va) / 220)
  const it = (name: string, unit: string, qty: number, price: string): LineItem => ({ id: name, name, unit, qty: String(qty), price })
  const sections: Section[] = [
    { id: 'kabel', name: 'Kabel & pipa', items: [it('Kabel NYM 2×1,5 mm²', 'm', m15, s.pNym15), it('Kabel NYM 3×2,5 mm²', 'm', m25, s.pNym25), ...(m4 ? [it('Kabel NYM 3×4 mm² (AC)', 'm', m4, s.pNym4)] : []), it('Pipa conduit 20 mm (3 m) + klem', 'btg', pipes, s.pPipe), it('Inbow dus / T-dus', 'bh', boxes, s.pBox)] },
    { id: 'alat', name: 'Fitting & sakelar', items: [it('Fitting lampu / downlight', 'bh', lamp, s.pFit), it('Sakelar', 'bh', sw, s.pSw), it('Stop kontak (dengan arde)', 'bh', sock, s.pSock)] },
    { id: 'panel', name: 'Panel & pengaman', items: [it(`Box MCB ${ways} grup`, 'unit', 1, s.pPanel), it('MCB grup', 'bh', groups, s.pMcb), it('Grounding (batang arde 1,5 m + kabel BC)', 'set', 1, s.pEarth)] },
    { id: 'jasa', name: 'Jasa pemasangan', items: [it('Jasa per titik (lampu, stop kontak, AC)', 'titik', lamp + sock + ac, s.labour)] },
  ]
  const adj = { overhead: 0, vat: num(s.vat) }
  const sum = totals(sections, adj)
  const info = { title: 'RAB Instalasi Listrik', lines: [s.owner && `Pemilik: ${s.owner}`, `Daya ${s.va} VA · ${lamp} titik lampu, ${sock} stop kontak, ${ac} titik AC`].filter(Boolean) as string[], fileBase: 'rab-instalasi-listrik' }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Titik lampu', 'Light points')} value={s.lamp} onChange={set('lamp')} />
        <Field label={t('Sakelar', 'Switches')} value={s.sw} onChange={set('sw')} />
        <Field label={t('Stop kontak', 'Sockets')} value={s.sock} onChange={set('sock')} />
        <Field label={t('Titik AC', 'AC points')} value={s.ac} onChange={set('ac')} />
        <Field label={t('Rata-rata kabel per titik (m)', 'Average cable per point (m)')} value={s.run} onChange={set('run')} hint={t('rumah 1 lantai 6–10 m', 'single storey 6–10 m')} />
        <Field label={t('Kabel per titik AC (m)', 'Cable per AC point (m)')} value={s.acRun} onChange={set('acRun')} />
        <Field label={t('Daya PLN (VA)', 'Meter power (VA)')} value={s.va} onChange={set('va')} hint={t(`MCB utama ±${mainA} A`, `main breaker ≈ ${mainA} A`)} />
        <Field label={t('Pemilik / lokasi', 'Owner / site')} numeric={false} value={s.owner} onChange={set('owner')} />
      </div>
      <details className="rounded-lg border p-3">
        <summary className="cursor-pointer text-sm font-medium">{t('Harga satuan', 'Unit prices')}</summary>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([['pNym15', 'NYM 2×1,5 /m'], ['pNym25', 'NYM 3×2,5 /m'], ['pNym4', 'NYM 3×4 /m'], ['pPipe', t('Pipa /batang', 'Conduit /length')], ['pBox', t('Inbow dus', 'Wall box')], ['pFit', t('Fitting', 'Lamp holder')], ['pSw', t('Sakelar', 'Switch')], ['pSock', t('Stop kontak', 'Socket')], ['pMcb', 'MCB'], ['pPanel', t('Box MCB', 'Consumer unit')], ['pEarth', t('Grounding /set', 'Earthing /set')], ['labour', t('Jasa /titik', 'Labour /point')], ['vat', t('PPN (%)', 'VAT (%)')]] as [keyof S, string][]).map(([k, l]) => <Field key={k} label={l} value={s[k]} onChange={set(k)} />)}
        </div>
      </details>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm tabular-nums">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="py-1">{t('Uraian', 'Item')}</th><th className="text-right">{t('Volume', 'Qty')}</th><th>{t('Sat.', 'Unit')}</th><th className="text-right">{t('Harga', 'Price')}</th><th className="text-right">{t('Jumlah', 'Amount')}</th></tr></thead>
          <tbody className="divide-y">
            {sections.map((sec) => [
              <tr key={sec.id} className="bg-muted/40 font-medium"><td className="py-1" colSpan={4}>{sec.name}</td><td className="text-right">{rp(sectionTotal(sec))}</td></tr>,
              ...sec.items.map((i) => <tr key={i.id}><td className="py-1 pl-3">{i.name}</td><td className="text-right">{i.qty}</td><td className="pl-2">{i.unit}</td><td className="text-right">{rp(num(i.price))}</td><td className="text-right">{rp(num(i.qty) * num(i.price))}</td></tr>),
            ])}
          </tbody>
        </table>
      </div>
      <Stats cols={4}>
        <Stat label={t('Bahan', 'Materials')} value={rp(sum.subtotal - sectionTotal(sections[3]))} />
        <Stat label={t('Jasa', 'Labour')} value={rp(sectionTotal(sections[3]))} />
        <Stat label={t('Grup MCB', 'MCB circuits')} value={String(groups)} sub={t(`box ${ways} grup`, `${ways}-way unit`)} />
        <Stat label={t('Total (dibulatkan)', 'Total (rounded)')} value={rp(sum.rounded)} tone="good" />
      </Stats>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => printDoc(info, sections, adj)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-fill px-4 text-sm font-medium text-brand-ink"><Printer className="size-4" />{t('Cetak RAB', 'Print estimate')}</button>
        <button type="button" onClick={() => exportXlsx(info, sections, adj)} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm"><FileSpreadsheet className="size-4" />Excel</button>
      </div>
      <Note>{t('Pembagian grup memakai kebiasaan umum: maksimal ±10 titik lampu dan ±8 stop kontak per MCB, satu MCB khusus tiap AC. Instalasi baru wajib mengikuti PUIL 2011 dan diperiksa lembaga inspeksi (SLO) sebelum disambung PLN. Harga contoh; sesuaikan dengan toko setempat.', 'Circuits follow common practice: about 10 lights and 8 sockets per breaker, one dedicated breaker per AC. A new installation must follow the Indonesian wiring code (PUIL 2011) and pass inspection (SLO) before the utility connects it. Prices are examples; adjust to local shops.')}</Note>
    </div>
  )
}
