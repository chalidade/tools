import { useRef } from 'react'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/tool/CopyButton'
import { getLang, locale, useT } from '@/lib/i18n'
import { printElement } from '@/lib/print'
import { useSaved } from '@/lib/use-saved'
import { ITEMS, SOURCE, need, total, type Counts } from './data'

const input = 'w-full rounded-lg border bg-background px-2 py-1.5 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring'
const DEFAULT: Counts = { adult: 20, baby: 3, elder: 4, woman: 10, days: 7 }

/** Shelter supply needs from head counts × days. */
export default function Logistik() {
  const t = useT()
  const id = getLang() === 'id'
  const sheet = useRef<HTMLDivElement>(null)
  const [c, setC] = useSaved<Counts>('logistik-pengungsian:v1', () => DEFAULT, (s) => {
    const o = (s ?? {}) as Partial<Counts>
    const n = (v: unknown, d: number) => (typeof v === 'number' && v >= 0 && v < 1e6 ? Math.floor(v) : d)
    return { adult: n(o.adult, DEFAULT.adult), baby: n(o.baby, DEFAULT.baby), elder: n(o.elder, DEFAULT.elder), woman: n(o.woman, DEFAULT.woman), days: Math.max(1, n(o.days, DEFAULT.days)) }
  })
  const set = (k: keyof Counts) => (e: React.ChangeEvent<HTMLInputElement>) => setC({ ...c, [k]: Math.max(k === 'days' ? 1 : 0, Math.min(999999, Math.floor(Number(e.target.value) || 0))) })

  const fmt = (n: number) => n.toLocaleString(locale())
  const rows = ITEMS.map((it) => ({ it, n: need(it, c) })).filter((r) => r.n > 0)
  const text = [
    t(`Kebutuhan pengungsian — ${total(c)} orang, ${c.days} hari`, `Shelter needs — ${total(c)} people, ${c.days} days`),
    t(`(dewasa ${c.adult}, bayi/balita ${c.baby}, lansia ${c.elder}, perempuan usia subur ${c.woman})`, `(adults ${c.adult}, babies/toddlers ${c.baby}, elderly ${c.elder}, women of childbearing age ${c.woman})`),
    '',
    ...rows.map((r) => `- ${id ? r.it.id_ : r.it.en}: ${fmt(r.n)} ${r.it.unit[id ? 0 : 1]}`),
    '',
    t(`Acuan: ${SOURCE}`, `Basis: ${SOURCE}`),
  ].join('\n')

  const fields: [keyof Counts, string][] = [
    ['adult', t('Dewasa (pria & lainnya)', 'Adults (men & others)')],
    ['woman', t('Perempuan usia subur', 'Women of childbearing age')],
    ['elder', t('Lansia', 'Elderly')],
    ['baby', t('Bayi & balita', 'Babies & toddlers')],
    ['days', t('Lama (hari)', 'Duration (days)')],
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {fields.map(([k, label]) => (
          <label key={k} className="space-y-1 text-xs text-muted-foreground">
            {label}
            <input type="number" inputMode="numeric" min={k === 'days' ? 1 : 0} className={input} value={c[k]} onChange={set(k)} />
          </label>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {t('Hitung tiap orang sekali saja, di kelompok yang paling sesuai. Total:', 'Count each person once, in the best-fitting group. Total:')} <b>{fmt(total(c))}</b> {t('orang', 'people')}.
      </p>

      <div ref={sheet} className="space-y-3">
        <h3 className="text-base font-semibold">
          {t(`Kebutuhan untuk ${fmt(total(c))} orang selama ${c.days} hari`, `Needs for ${fmt(total(c))} people over ${c.days} days`)}
        </h3>
        <ul className="divide-y rounded-xl border text-sm">
          {rows.map(({ it, n }) => (
            <li key={it.id} className="flex items-start justify-between gap-3 px-3 py-2">
              <div>
                <p>{id ? it.id_ : it.en}</p>
                {it.note && <p className="text-xs text-muted-foreground">{it.note[id ? 0 : 1]}</p>}
              </div>
              <p className="shrink-0 font-semibold tabular-nums">{fmt(n)} <span className="font-normal text-muted-foreground">{it.unit[id ? 0 : 1]}</span></p>
            </li>
          ))}
          {rows.length === 0 && <li className="px-3 py-4 text-center text-muted-foreground">{t('Isi jumlah orang di atas.', 'Enter the head counts above.')}</li>}
        </ul>
        <p className="text-xs text-muted-foreground">{t('Acuan', 'Basis')}: {SOURCE}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <CopyButton variant="outline" label={t('Salin daftar kebutuhan', 'Copy needs list')} text={text} disabled={rows.length === 0} />
        <Button variant="outline" onClick={() => sheet.current && printElement(sheet.current)} disabled={rows.length === 0}><Printer /> {t('Cetak', 'Print')}</Button>
      </div>

      <p className="text-xs text-muted-foreground">
        {t(
          'Angka adalah acuan perencanaan (Sphere Handbook, BNPB), bukan pengganti asesmen BNPB/BPBD di lokasi. Ganti sesuai kondisi: cuaca dingin, banyak anak, atau dapur umum. Data tersimpan di perangkat ini saja.',
          'Figures are planning guidance (Sphere Handbook, BNPB), not a replacement for the on-site assessment by BNPB/BPBD. Adjust for cold weather, many children or a public kitchen. Data stays on this device only.',
        )}
      </p>
    </div>
  )
}
