import { useState } from 'react'
import { Field, Note, Stat, Stats, fmt, num } from '@/components/tool/Form'
import { useT } from '@/lib/i18n'
import { CONTAINERS, bestFit } from './load'

export default function KapasitasKontainer() {
  const t = useT()
  const [l, setL] = useState('60')
  const [w, setW] = useState('40')
  const [h, setH] = useState('35')
  const [kg, setKg] = useState('12')
  const [upright, setUpright] = useState(true)
  const box: [number, number, number] = [num(l), num(w), num(h)]
  const ok = box.every((x) => x > 0)
  const cbm = (box[0] * box[1] * box[2]) / 1e6

  return (
    <div className="space-y-6">
      <div className="grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Panjang dus (cm)', 'Carton length (cm)')} value={l} onChange={setL} />
        <Field label={t('Lebar (cm)', 'Width (cm)')} value={w} onChange={setW} />
        <Field label={t('Tinggi (cm)', 'Height (cm)')} value={h} onChange={setH} />
        <Field label={t('Berat per dus (kg)', 'Weight per carton (kg)')} value={kg} onChange={setKg} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={upright} onChange={(e) => setUpright(e.target.checked)} className="size-4" />
        {t('Sisi ini di atas (dus tidak boleh direbahkan)', 'This side up (cartons may not be laid on their side)')}
      </label>
      {ok && (
        <p className="text-sm text-muted-foreground tabular-nums">
          {t('Volume per dus', 'Volume per carton')}: <b className="text-foreground">{fmt(cbm, 4)} m³</b>
        </p>
      )}
      {ok && (
        <div className="grid gap-4 lg:grid-cols-2">
          {CONTAINERS.map((c) => {
            const r = bestFit(c, box, upright)
            const byWeight = num(kg) > 0 ? Math.floor(c.payload / num(kg)) : Infinity
            const count = Math.min(r.count, byWeight)
            const vol = (c.l * c.w * c.h) / 1e6
            return (
              <section key={c.key} className="space-y-2 rounded-xl border p-4">
                <h3 className="font-semibold">
                  {c.name} <span className="text-xs font-normal text-muted-foreground">({c.l}×{c.w}×{c.h} cm, {fmt(vol, 1)} m³)</span>
                </h3>
                <Stats cols={3}>
                  <Stat label={t('Muat', 'Fits')} value={`${count.toLocaleString()} ${t('dus', 'ctn')}`} sub={byWeight < r.count ? t(`dibatasi berat (${fmt(c.payload, 0)} kg)`, `limited by weight (${fmt(c.payload, 0)} kg)`) : undefined} tone={byWeight < r.count ? 'bad' : undefined} />
                  <Stat label={t('Isi volume', 'Volume used')} value={`${fmt(((count * cbm) / vol) * 100, 1)}%`} />
                  <Stat label={t('Berat muatan', 'Cargo weight')} value={`${fmt(count * num(kg), 0)} kg`} />
                </Stats>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {t('Susunan', 'Layout')}: {r.main[0]} × {r.main[1]} × {r.main[2]} ({t('dus menghadap', 'carton as')} {r.o.join('×')} cm){r.extra ? t(` + ${r.extra} dus diputar di sisa panjang`, ` + ${r.extra} turned in the leftover length`) : ''}
                </p>
              </section>
            )
          })}
        </div>
      )}
      <Note>
        {t(
          'Ukuran dalam dan muatan maksimum adalah angka umum kontainer dry ISO; tiap pabrik sedikit berbeda, jadi cek pelat CSC di pintu kontainer. Dalam praktik muatan nyata 85–90% dari hitungan karena celah, palet dan penguat. Batas berat jalan raya di Indonesia bisa lebih kecil dari muatan maksimum kontainer.',
          'Inside sizes and payloads are typical ISO dry containers; makers differ slightly, so check the CSC plate. Real loads are often 85–90% of this count because of gaps, pallets and bracing. Road weight limits may be lower than the container payload.',
        )}
      </Note>
    </div>
  )
}
