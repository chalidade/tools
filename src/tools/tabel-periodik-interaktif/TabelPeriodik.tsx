import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { CopyButton } from '@/components/tool/CopyButton'
import { fmt, inputCls } from '@/components/tool/Form'
import { elements, type Element, type ElementCategory } from '@/lib/elements'
import { useT } from '@/lib/i18n'

export const CATS: Record<ElementCategory, { label: [string, string]; cls: string }> = {
  alkali: { label: ['Logam alkali', 'Alkali metal'], cls: 'bg-red-500/15 border-red-500/40' },
  alkaline: { label: ['Logam alkali tanah', 'Alkaline earth metal'], cls: 'bg-orange-500/15 border-orange-500/40' },
  transition: { label: ['Logam transisi', 'Transition metal'], cls: 'bg-yellow-500/15 border-yellow-500/40' },
  post: { label: ['Logam pascatransisi', 'Post-transition metal'], cls: 'bg-emerald-500/15 border-emerald-500/40' },
  metalloid: { label: ['Metaloid', 'Metalloid'], cls: 'bg-teal-500/15 border-teal-500/40' },
  nonmetal: { label: ['Nonlogam', 'Nonmetal'], cls: 'bg-sky-500/15 border-sky-500/40' },
  halogen: { label: ['Halogen', 'Halogen'], cls: 'bg-indigo-500/15 border-indigo-500/40' },
  noble: { label: ['Gas mulia', 'Noble gas'], cls: 'bg-violet-500/15 border-violet-500/40' },
  lanthanide: { label: ['Lantanida', 'Lanthanide'], cls: 'bg-pink-500/15 border-pink-500/40' },
  actinide: { label: ['Aktinida', 'Actinide'], cls: 'bg-rose-500/15 border-rose-500/40' },
}

const GROUP_NAMES: Record<number, string> = { 1: 'IA', 2: 'IIA', 3: 'IIIB', 4: 'IVB', 5: 'VB', 6: 'VIB', 7: 'VIIB', 8: 'VIIIB', 9: 'VIIIB', 10: 'VIIIB', 11: 'IB', 12: 'IIB', 13: 'IIIA', 14: 'IVA', 15: 'VA', 16: 'VIA', 17: 'VIIA', 18: 'VIIIA' }

const period = (e: Element) => (e.y === 9 ? 6 : e.y === 10 ? 7 : e.y)
const valence = (e: Element) => e.shells[e.shells.length - 1]

export default function TabelPeriodik() {
  const t = useT()
  const [sel, setSel] = useState<Element>(elements[5])
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<ElementCategory | null>(null)
  const match = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s && !cat) return null
    return new Set(
      elements
        .filter((e) => (!cat || e.category === cat) && (!s || e.symbol.toLowerCase() === s || e.name.some((n) => n.toLowerCase().startsWith(s)) || String(e.z) === s))
        .map((e) => e.z),
    )
  }, [q, cat])

  const pick = (s: string) => {
    setQ(s)
    const v = s.trim().toLowerCase()
    const hit = elements.find((e) => e.symbol.toLowerCase() === v || String(e.z) === v) ?? elements.find((e) => v && e.name.some((n) => n.toLowerCase().startsWith(v)))
    if (hit) setSel(hit)
  }

  const g = sel.y >= 9 ? 3 : sel.x
  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input className={`${inputCls} pl-9`} placeholder={t('Cari simbol, nama atau nomor atom…', 'Search symbol, name or atomic number…')} value={q} onChange={(e) => pick(e.target.value)} />
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[760px] gap-[3px]" style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))', gridTemplateRows: 'repeat(7, auto) 10px repeat(2, auto)' }}>
          {elements.map((e) => (
            <button
              key={e.z}
              type="button"
              onClick={() => setSel(e)}
              style={{ gridColumn: e.x, gridRow: e.y >= 9 ? e.y : e.y }}
              className={`aspect-square rounded-md border p-0.5 text-left leading-none transition ${CATS[e.category].cls} ${sel.z === e.z ? 'ring-2 ring-brand-2' : ''} ${match && !match.has(e.z) ? 'opacity-20' : ''}`}
              title={`${e.z} ${t(...e.name)}`}
            >
              <span className="block text-[9px] text-muted-foreground">{e.z}</span>
              <span className="block text-center text-sm font-semibold sm:text-base">{e.symbol}</span>
            </button>
          ))}
          <div style={{ gridColumn: 3, gridRow: 6 }} className="flex items-center justify-center rounded-md border border-dashed text-[9px] text-muted-foreground">57–71</div>
          <div style={{ gridColumn: 3, gridRow: 7 }} className="flex items-center justify-center rounded-md border border-dashed text-[9px] text-muted-foreground">89–103</div>
          <div style={{ gridColumn: '4 / span 9', gridRow: '1 / span 3' }} className="flex items-start gap-3 rounded-xl border bg-background p-3">
            <div className={`flex size-20 shrink-0 flex-col items-center justify-center rounded-lg border ${CATS[sel.category].cls}`}>
              <span className="text-xs text-muted-foreground">{sel.z}</span>
              <span className="text-3xl font-bold">{sel.symbol}</span>
              <span className="text-[10px]">{fmt(sel.mass, 3)}</span>
            </div>
            <div className="min-w-0 text-sm">
              <p className="text-lg font-semibold">{t(...sel.name)}</p>
              <p className="text-xs text-muted-foreground">{t(...CATS[sel.category].label)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(CATS) as ElementCategory[]).map((c) => (
          <button key={c} type="button" onClick={() => setCat(cat === c ? null : c)} className={`rounded-full border px-2.5 py-1 text-xs ${CATS[c].cls} ${cat === c ? 'ring-2 ring-brand-2' : ''}`}>
            {t(...CATS[c].label)}
          </button>
        ))}
      </div>

      <div className="grid gap-4 rounded-xl border p-4 md:grid-cols-[1fr_auto]">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
          <Item k={t('Nama', 'Name')} v={`${t(...sel.name)} (${sel.symbol})`} />
          <Item k={t('Nomor atom', 'Atomic number')} v={sel.z} />
          <Item k={t('Massa atom relatif (Ar)', 'Relative atomic mass')} v={sel.z > 94 ? `[${sel.mass}]` : fmt(sel.mass, 4)} />
          <Item k={t('Golongan', 'Group')} v={sel.y >= 9 ? `3 (${t(...CATS[sel.category].label)})` : `${g} · ${GROUP_NAMES[g]}`} />
          <Item k={t('Periode', 'Period')} v={period(sel)} />
          <Item k="Blok" v={sel.y >= 9 ? 'f' : g <= 2 || sel.z === 2 ? 's' : g <= 12 ? 'd' : 'p'} />
          <Item k={t('Konfigurasi elektron', 'Electron configuration')} v={<span className="font-mono">{sel.config.replace(/(\d)([spdf])(\d+)/g, '$1$2^$3').split('^').map((p, i) => (i ? <span key={i}><sup>{p.match(/^\d+/)?.[0]}</sup>{p.replace(/^\d+/, '')}</span> : p))}</span>} />
          <Item k={t('Elektron per kulit', 'Electrons per shell')} v={<span className="font-mono">{sel.shells.join(' · ')}</span>} />
          <Item k={t('Elektron valensi (kulit terluar)', 'Outer-shell electrons')} v={valence(sel)} />
          <Item k={t('Proton · neutron (isotop umum)', 'Protons · neutrons (common isotope)')} v={`${sel.z} · ${Math.round(sel.mass) - sel.z}`} />
          <div className="col-span-full flex items-center gap-2 pt-1">
            <CopyButton text={`${t(...sel.name)} (${sel.symbol}), Z = ${sel.z}, Ar = ${sel.mass}, ${sel.config}`} label={t('Salin data', 'Copy data')} />
          </div>
        </dl>
        <Bohr e={sel} />
      </div>
      <p className="text-xs text-muted-foreground">
        {t('Massa atom: berat atom standar IUPAC; dalam kurung [ ] nomor massa isotop paling stabil. Golongan memakai penomoran IUPAC 1–18 dan sistem A/B.', 'Atomic masses are IUPAC standard atomic weights; [ ] is the mass number of the most stable isotope. Groups use IUPAC 1–18 and the A/B system.')}
      </p>
    </div>
  )
}

function Item({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  )
}

function Bohr({ e }: { e: Element }) {
  const R = 100
  const step = Math.min(14, (R - 26) / e.shells.length)
  return (
    <svg viewBox="0 0 200 200" className="mx-auto size-44">
      <circle cx={R} cy={R} r={14} className="fill-brand-fill" />
      <text x={R} y={R + 4} textAnchor="middle" className="fill-brand-ink text-[11px] font-semibold">{e.symbol}</text>
      {e.shells.map((n, i) => {
        const r = 20 + step * (i + 1)
        return (
          <g key={i}>
            <circle cx={R} cy={R} r={r} className="fill-none stroke-border" />
            {Array.from({ length: n }, (_, j) => {
              const a = (j / n) * Math.PI * 2 - Math.PI / 2
              return <circle key={j} cx={R + r * Math.cos(a)} cy={R + r * Math.sin(a)} r={2.4} className="fill-brand-2" />
            })}
          </g>
        )
      })}
    </svg>
  )
}
