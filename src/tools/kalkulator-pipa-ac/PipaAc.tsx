import { Field, Note, Stat, Stats, dec, fmt, num, rp } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { useSaved } from '@/lib/use-saved'
import { useT } from '@/lib/i18n'

// Split AC piping: capacity, refrigerant and the indoor–outdoor run (plus
// the height difference) → pipe sizes, copper pair length with bends, the
// extra refrigerant beyond the factory charge (grams per metre of liquid
// line over the pre-charged length), insulation, cable, drain hose, the
// usual length/height limits and a materials cost.

const PK: Record<string, { btu: number; liquid: string; gas: string; maxL: number; maxH: number }> = {
  '0.5': { btu: 5000, liquid: '1/4″', gas: '3/8″', maxL: 15, maxH: 10 },
  '0.75': { btu: 7000, liquid: '1/4″', gas: '3/8″', maxL: 15, maxH: 10 },
  '1': { btu: 9000, liquid: '1/4″', gas: '3/8″', maxL: 15, maxH: 12 },
  '1.5': { btu: 12000, liquid: '1/4″', gas: '1/2″', maxL: 20, maxH: 12 },
  '2': { btu: 18000, liquid: '1/4″', gas: '1/2″', maxL: 25, maxH: 15 },
  '2.5': { btu: 24000, liquid: '3/8″', gas: '5/8″', maxL: 30, maxH: 20 },
}

interface S { pk: string; gas: 'R32' | 'R410A' | 'R22'; len: string; height: string; pre: string; gpm: string; bends: string; pricePipe: string; priceGas: string }

export default function PipaAc() {
  const t = useT()
  const [s, setS] = useSaved<S>('kalkulator-pipa-ac', () => ({ pk: '1', gas: 'R32', len: '9', height: '3', pre: '7.5', gpm: '20', bends: '4', pricePipe: '110000', priceGas: '1000' }))
  const set = (k: keyof S) => (v: string) => setS({ ...s, [k]: v })
  const spec = PK[s.pk]
  const L = dec(s.len)
  const pipe = Math.ceil(L + num(s.bends) * 0.3 + 0.5) // bends and flare margin
  const extra = Math.max(0, L - dec(s.pre)) * dec(s.gpm)
  const overL = L > spec.maxL, overH = dec(s.height) > spec.maxH
  const trap = dec(s.height) > 5 ? Math.floor(dec(s.height) / 5) : 0

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <Segmented label={t('Kapasitas', 'Capacity')} value={s.pk} options={Object.keys(PK).map((k) => ({ value: k, label: `${k.replace('.', ',')} PK` }))} onChange={set('pk')} />
        <Segmented label={t('Refrigeran', 'Refrigerant')} value={s.gas} options={[{ value: 'R32', label: 'R32' }, { value: 'R410A', label: 'R410A' }, { value: 'R22', label: 'R22' }]} onChange={set('gas')} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label={t('Jarak pipa indoor–outdoor (m)', 'Indoor–outdoor run (m)')} value={s.len} onChange={set('len')} />
        <Field label={t('Beda tinggi (m)', 'Height difference (m)')} value={s.height} onChange={set('height')} />
        <Field label={t('Panjang tanpa tambah freon (m)', 'Pre-charged length (m)')} value={s.pre} onChange={set('pre')} hint={t('lihat manual unit: 5–10 m', 'see the unit manual: 5–10 m')} />
        <Field label={t('Tambahan freon (g/m)', 'Extra charge (g/m)')} value={s.gpm} onChange={set('gpm')} hint={t('pipa cair 1/4″ umumnya 15–20', '1/4″ liquid line usually 15–20')} />
        <Field label={t('Jumlah belokan', 'Bends')} value={s.bends} onChange={set('bends')} />
        <Field label={t('Harga pipa per m (Rp)', 'Pipe price per m (Rp)')} value={s.pricePipe} onChange={set('pricePipe')} hint={t('sepasang + isolasi', 'pair + insulation')} />
        <Field label={t('Harga freon per gram (Rp)', 'Refrigerant per gram (Rp)')} value={s.priceGas} onChange={set('priceGas')} />
      </div>
      <Stats cols={4}>
        <Stat label={t('Ukuran pipa', 'Pipe sizes')} value={`${spec.liquid} + ${spec.gas}`} sub={t(`cair + gas, ±${fmt(spec.btu, 0)} BTU/h`, `liquid + gas, ≈ ${fmt(spec.btu, 0)} BTU/h`)} />
        <Stat label={t('Pipa tembaga', 'Copper pair')} value={`${pipe} m`} tone="good" sub={t('termasuk belokan & flare', 'incl. bends & flares')} />
        <Stat label={t('Tambahan freon', 'Extra refrigerant')} value={`${fmt(extra, 0)} g ${s.gas}`} sub={L <= dec(s.pre) ? t('tidak perlu tambah', 'none needed') : t(`${fmt(L - dec(s.pre), 1)} m × ${s.gpm} g`, `${fmt(L - dec(s.pre), 1)} m × ${s.gpm} g`)} />
        <Stat label={t('Batas umum', 'Usual limits')} value={`${spec.maxL} m / ${spec.maxH} m`} tone={overL || overH ? 'bad' : 'good'} sub={overL || overH ? t('melebihi, cek manual unit', 'exceeded, check the manual') : t('panjang / beda tinggi', 'length / height')} />
        <Stat label={t('Kabel & selang', 'Cable & hose')} value={`${pipe + 1} m`} sub={t('kabel NYMHY 3×1,5 + selang buang', 'NYMHY 3×1.5 cable + drain hose')} />
        <Stat label={t('Oil trap', 'Oil trap')} value={trap ? t(`${trap} buah`, `${trap}`) : '–'} sub={t('outdoor di atas: tiap ±5 m naik', 'outdoor above: every ≈5 m rise')} />
        <Stat label={t('Biaya bahan', 'Material cost')} value={rp(Math.max(0, L - 3) * num(s.pricePipe) + extra * num(s.priceGas))} sub={t('pipa di luar 3 m paket + freon', 'pipe beyond the 3 m package + gas')} />
      </Stats>
      <Note>{t('Angka ukuran pipa, panjang bawaan dan batas panjang adalah nilai umum split 1 fasa; tiap merek berbeda, jadi ikuti manual instalasi unit. R32 dan R410A wajib vakum minimal 15 menit (di bawah 500 micron) dan isi freon dalam bentuk cair; R22 sudah dihapus bertahap.', 'Pipe sizes, pre-charged length and limits are typical for single-phase splits; brands differ, so follow the unit’s installation manual. R32 and R410A need a vacuum of at least 15 minutes (below 500 microns) and liquid charging; R22 is being phased out.')}</Note>
    </div>
  )
}
