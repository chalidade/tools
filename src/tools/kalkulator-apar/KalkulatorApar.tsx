import { useState } from 'react'
import { Field, Note, Stat, Stats, num } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { NFPA_AREA, NFPA_RATING, count, type Hazard } from './apar'

type FireClass = 'A' | 'B' | 'C' | 'D' | 'K'

export default function KalkulatorApar() {
  const t = useT()
  const [len, setLen] = useState('40')
  const [wid, setWid] = useState('25')
  const [floors, setFloors] = useState('1')
  const [hazard, setHazard] = useState<Hazard>('ordinary')
  const [classes, setClasses] = useState<FireClass[]>(['A', 'C'])
  const area = num(len) * num(wid)
  const r = count(area, hazard, Math.floor(num(floors)))

  const CLASS: Record<FireClass, [string, string]> = {
    A: [t('A — kertas, kayu, kain, plastik', 'A — paper, wood, cloth, plastic'), t('Powder ABC, foam AFFF, air', 'ABC powder, AFFF foam, water')],
    B: [t('B — bensin, solar, cat, gas', 'B — petrol, diesel, paint, gas'), t('Foam AFFF, powder ABC/BC, CO₂', 'AFFF foam, ABC/BC powder, CO₂')],
    C: [t('C — listrik bertegangan, panel, server', 'C — live electrical, panels, servers'), t('CO₂, clean agent (HFC-236fa/FM-200), powder', 'CO₂, clean agent, powder')],
    D: [t('D — logam (magnesium, aluminium serbuk)', 'D — metals (magnesium, aluminium powder)'), t('Powder khusus kelas D', 'Class D powder')],
    K: [t('K — minyak goreng dapur', 'K — cooking oil'), t('Wet chemical', 'Wet chemical')],
  }
  const toggle = (c: FireClass) => setClasses((cs) => (cs.includes(c) ? cs.filter((x) => x !== c) : [...cs, c]))
  const types = [...new Set(classes.map((c) => CLASS[c][1]))]

  return (
    <div className="space-y-6">
      <div className="grid max-w-xl grid-cols-3 gap-3">
        <Field label={t('Panjang (m)', 'Length (m)')} value={len} onChange={setLen} />
        <Field label={t('Lebar (m)', 'Width (m)')} value={wid} onChange={setWid} />
        <Field label={t('Jumlah lantai', 'Floors')} value={floors} onChange={setFloors} />
      </div>
      <Segmented
        label={t('Tingkat bahaya kebakaran', 'Fire hazard')}
        value={hazard}
        onChange={setHazard}
        options={[
          { value: 'light', label: t('Ringan (kantor, sekolah, ibadah)', 'Light (office, school)') },
          { value: 'ordinary', label: t('Sedang (toko, gudang ringan, parkir, bengkel)', 'Ordinary (shop, warehouse, workshop)') },
          { value: 'extra', label: t('Berat (pabrik kimia, gudang bahan mudah terbakar)', 'Extra (chemicals, flammables storage)') },
        ]}
      />
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">{t('Kelas kebakaran yang mungkin terjadi', 'Possible fire classes')}</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CLASS) as FireClass[]).map((c) => (
            <button key={c} type="button" onClick={() => toggle(c)} aria-pressed={classes.includes(c)} className={cn('rounded-lg border px-3 py-1.5 text-sm', classes.includes(c) ? 'bg-brand-fill text-brand-ink' : 'hover:bg-muted')}>
              {CLASS[c][0]}
            </button>
          ))}
        </div>
      </div>

      {r ? (
        <Stats cols={3}>
          <Stat label={t('APAR per lantai', 'Extinguishers per floor')} value={r.perFloor} sub={t(`aturan 15 m: ${r.bySpacing} · NFPA 10: ${r.byNfpa}`, `15 m rule: ${r.bySpacing} · NFPA 10: ${r.byNfpa}`)} />
          <Stat label={t('Total APAR', 'Total')} value={r.total} sub={t(`luas ${area.toLocaleString('id-ID')} m² × ${Math.floor(num(floors))} lantai`, `${area.toLocaleString('en-US')} m² × ${Math.floor(num(floors))} floors`)} />
          <Stat label={t('Rating minimum (NFPA)', 'Minimum rating (NFPA)')} value={NFPA_RATING[hazard]} sub={t(`maks ${NFPA_AREA[hazard]} m² per unit`, `max ${NFPA_AREA[hazard]} m² each`)} />
        </Stats>
      ) : (
        <p className="text-sm text-muted-foreground">{t('Isi ukuran ruang.', 'Fill in the size.')}</p>
      )}

      {types.length > 0 && (
        <section className="space-y-1 rounded-xl border p-4">
          <h3 className="font-semibold">{t('Jenis APAR yang cocok', 'Suitable types')}</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {classes.map((c) => (
              <li key={c}>
                <b>{c}:</b> {CLASS[c][1]}
              </li>
            ))}
          </ul>
          {classes.includes('A') && classes.includes('C') && <p className="text-sm text-muted-foreground">{t('Campuran A dan C (kantor, toko): powder ABC 3–6 kg serba guna; tambah CO₂ di dekat panel listrik dan ruang server.', 'Mixed A and C (offices, shops): 3–6 kg ABC powder covers both; add CO₂ near panels and server rooms.')}</p>}
        </section>
      )}

      <section className="space-y-1 text-sm">
        <h3 className="font-semibold">{t('Cara pasang (PER.04/MEN/1980)', 'Mounting (Indonesian rule PER.04/MEN/1980)')}</h3>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          <li>{t('Jarak antar APAR paling jauh 15 m, mudah dilihat dan dijangkau, dekat pintu keluar.', 'At most 15 m apart, visible and reachable, near exits.')}</li>
          <li>{t('Puncak tabung paling tinggi 1,2 m dari lantai; dasar minimal 15 cm dari lantai.', 'Top no higher than 1.2 m; bottom at least 15 cm above the floor.')}</li>
          <li>{t('Diberi tanda segitiga merah di atasnya; diperiksa tiap 6 bulan dan diisi ulang sesuai jenisnya.', 'Marked with a red triangle sign above; checked every 6 months and refilled as required.')}</li>
        </ul>
      </section>

      <Note>
        {t(
          'Jumlah diambil yang terbesar dari aturan jarak 15 m (setiap APAR mencakup ±225 m²) dan luas maksimum per APAR NFPA 10 untuk kelas A. Untuk bahaya kelas B yang besar, gedung tinggi, atau syarat asuransi/SLF, rujuk ahli K3 kebakaran dan SNI 03-3987.',
          'Count is the larger of the 15 m spacing rule (about 225 m² each) and NFPA 10 maximum class A area per unit. For large class B hazards, high-rise buildings or insurer requirements, consult a fire safety professional.',
        )}
      </Note>
    </div>
  )
}
