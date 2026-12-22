import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, inputCls, num } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'
import { OVERSIZES, PRESETS, clearance, compression, displacement, headFor, pistonSpeed } from './engine'

export default function KalkulatorCc() {
  const t = useT()
  const [v, setV] = useState({ bore: '52.4', stroke: '57.9', cyl: '1', newBore: '58', newStroke: '', head: '10.8', gBore: '', gThick: '0.5', deck: '0.3', dome: '0', rpm: '9000', target: '' })
  const set = (k: keyof typeof v) => (x: string) => setV({ ...v, [k]: x })
  const bore = num(v.bore)
  const stroke = num(v.stroke)
  const cyl = Math.max(1, Math.round(num(v.cyl)) || 1)
  const nb = num(v.newBore) || bore
  const ns = num(v.newStroke) || stroke
  const chamber = { head: num(v.head), gasketBore: num(v.gBore), gasketThick: num(v.gThick), deck: num(v.deck, true), dome: num(v.dome, true) }
  const chamberNew = { ...chamber, gasketBore: num(v.gBore) && num(v.gBore) >= nb ? num(v.gBore) : 0 }
  const cc = displacement(bore, stroke, cyl)
  const ccNew = displacement(nb, ns, cyl)
  const cr = compression(bore, stroke, chamber)
  const crNew = compression(nb, ns, chamberNew)
  const ok = bore > 0 && stroke > 0
  const target = num(v.target)
  const headNeeded = target > 1 ? headFor(nb, ns, target, chamberNew) : NaN
  const ratio = (x: number) => (Number.isFinite(x) && x > 0 ? `${fmt(x, 1)} : 1` : '—')

  return (
    <div className="space-y-5">
      <label className="block space-y-1 text-xs font-medium text-muted-foreground">
        {t('Contoh ukuran standar (cek buku manual)', 'Stock examples (check the manual)')}
        <select className={inputCls} defaultValue="" onChange={(e) => { const p = PRESETS[Number(e.target.value)]; if (p) setV({ ...v, bore: String(p.bore), stroke: String(p.stroke), cyl: String(p.cyl) }) }}>
          <option value="">{t('Pilih motor…', 'Pick a bike…')}</option>
          {PRESETS.map((p, i) => <option key={p.name} value={i}>{p.name} ({p.bore} × {p.stroke}{p.cyl > 1 ? ` × ${p.cyl}` : ''})</option>)}
        </select>
      </label>
      <div className="grid grid-cols-3 gap-3">
        <Field label={t('Diameter piston/bore (mm)', 'Bore (mm)')} value={v.bore} onChange={set('bore')} />
        <Field label={t('Langkah/stroke (mm)', 'Stroke (mm)')} value={v.stroke} onChange={set('stroke')} />
        <Field label={t('Jumlah silinder', 'Cylinders')} value={v.cyl} onChange={set('cyl')} />
      </div>
      <Stats cols={3}>
        <Stat label={t('Isi silinder', 'Displacement')} value={ok ? `${fmt(cc, 1)} cc` : '—'} />
        <Stat label={t('Rasio kompresi', 'Compression ratio')} value={ok ? ratio(cr) : '—'} sub={ok ? t(`ruang bakar total ${fmt(clearance(bore, chamber), 2)} cc`, `clearance volume ${fmt(clearance(bore, chamber), 2)} cc`) : undefined} />
        <Stat label={t(`Kecepatan piston @ ${fmt(num(v.rpm), 0)} rpm`, `Piston speed @ ${fmt(num(v.rpm), 0)} rpm`)} value={ok ? `${fmt(pistonSpeed(stroke, num(v.rpm)), 1)} m/s` : '—'} sub={t('di atas ±20 m/s mulai berat untuk mesin harian', 'above ~20 m/s is hard on a daily engine')} />
      </Stats>

      <details className="rounded-xl border p-4" open>
        <summary className="cursor-pointer text-sm font-medium">{t('Ruang bakar (untuk rasio kompresi)', 'Combustion chamber (for compression ratio)')}</summary>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label={t('Volume ruang bakar kepala (cc)', 'Head chamber (cc)')} value={v.head} onChange={set('head')} hint={t('diukur dengan buret/spuit', 'measured with a burette')} />
          <Field label={t('Diameter gasket (mm)', 'Gasket bore (mm)')} value={v.gBore} onChange={set('gBore')} hint={t('kosong = sama dengan bore', 'empty = same as bore')} />
          <Field label={t('Tebal gasket (mm)', 'Gasket thickness (mm)')} value={v.gThick} onChange={set('gThick')} />
          <Field label={t('Jarak piston ke deck saat TMA (mm)', 'Deck clearance at TDC (mm)')} value={v.deck} onChange={set('deck')} hint={t('minus jika piston menonjol', 'negative if the piston sticks out')} />
          <Field label={t('Dome piston (cc)', 'Piston dome (cc)')} value={v.dome} onChange={set('dome')} hint={t('minus untuk piston cekung/coakan klep', 'negative for a dish/valve reliefs')} />
          <Field label="RPM" value={v.rpm} onChange={set('rpm')} />
        </div>
      </details>

      <div className="space-y-3 rounded-xl border p-4">
        <p className="text-sm font-medium">{t('Bore up / stroke up', 'Big bore / stroker')}</p>
        <div className="grid grid-cols-3 gap-3">
          <Field label={t('Bore baru (mm)', 'New bore (mm)')} value={v.newBore} onChange={set('newBore')} />
          <Field label={t('Stroke baru (mm)', 'New stroke (mm)')} value={v.newStroke} onChange={set('newStroke')} placeholder={v.stroke} />
          <Field label={t('Target kompresi', 'Target ratio')} value={v.target} onChange={set('target')} placeholder="11" />
        </div>
        <Stats cols={3}>
          <Stat label={t('Isi silinder baru', 'New displacement')} value={ok ? `${fmt(ccNew, 1)} cc` : '—'} sub={ok ? `${ccNew >= cc ? '+' : ''}${fmt(ccNew - cc, 1)} cc (${fmt(((ccNew - cc) / cc) * 100, 1)}%)` : undefined} />
          <Stat label={t('Kompresi dengan head sama', 'Ratio with the same head')} value={ok ? ratio(crNew) : '—'} tone={crNew > 12.5 ? 'bad' : undefined} sub={crNew > 12.5 ? t('tinggi: rawan knocking, perlu BBM oktan tinggi', 'high: knock risk, needs high-octane fuel') : undefined} />
          <Stat label={t('Volume kepala untuk target', 'Head volume for target')} value={Number.isFinite(headNeeded) ? `${fmt(headNeeded, 2)} cc` : '—'} sub={Number.isFinite(headNeeded) ? t(`${headNeeded < chamber.head ? 'pangkas' : 'tambah'} ${fmt(Math.abs(headNeeded - chamber.head), 2)} cc`, `${headNeeded < chamber.head ? 'remove' : 'add'} ${fmt(Math.abs(headNeeded - chamber.head), 2)} cc`) : undefined} />
        </Stats>
      </div>

      {ok && (
        <div className="overflow-x-auto">
          <p className="mb-2 text-xs font-medium text-muted-foreground">{t('Piston oversize (korter)', 'Piston oversizes (rebore)')}</p>
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">{t('Ukuran', 'Size')}</th><th>Bore</th><th className="text-right">cc</th><th className="text-right">{t('Kompresi', 'Ratio')}</th></tr></thead>
            <tbody>
              {OVERSIZES.map((o) => {
                const b = bore + o
                return <tr key={o} className="border-t"><td className="py-1">{o ? `OS ${fmt(o * 100, 0)}` : 'STD'}</td><td className="tabular-nums">{fmt(b, 2)} mm</td><td className="text-right tabular-nums">{fmt(displacement(b, stroke, cyl), 1)}</td><td className="text-right tabular-nums">{ratio(compression(b, stroke, { ...chamber, gasketBore: chamber.gasketBore >= b ? chamber.gasketBore : 0 }))}</td></tr>
              })}
            </tbody>
          </table>
        </div>
      )}
      <Note>{t('Rasio kompresi statis, per silinder. Untuk akurat, ukur volume ruang bakar kepala dan tebal gasket terpasang; angka contoh motor diambil dari spesifikasi pabrikan dan bisa berbeda per tahun produksi.', 'Static compression ratio, per cylinder. For accuracy, measure the head chamber volume and the compressed gasket thickness; the bike examples come from maker specs and may differ by model year.')}</Note>
    </div>
  )
}
