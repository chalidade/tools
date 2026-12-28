import { useRef, useState, type ComponentType } from 'react'
import { FileDown, ImageDown } from 'lucide-react'
import {
  Biohazard, BriefcaseMedical, Camera, Car, Cigarette, DoorOpen, Droplet, Ear, Eye, FireExtinguisher, Flame, Footprints, Forklift, Glasses, Hand, HardHat, Magnet, Phone, Radiation, Shirt, ShowerHead, Siren, Skull, Snowflake, ThermometerSun, TriangleAlert, Utensils, Wind, Wrench, Zap, ArrowBigRight,
  type LucideProps,
} from 'lucide-react'
import { Field, Note } from '@/components/tool/Form'
import { Segmented } from '@/components/tool/Segmented'
import { downloadBlob } from '@/lib/download'
import { canvasBlob } from '@/lib/image'
import { useLang, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { KIND_COLOR, PRESETS, wrapText, type Kind } from './signs'

const ICONS: Record<string, ComponentType<LucideProps>> = {
  HardHat, Glasses, Ear, Hand, Footprints, Shirt, Wind, Zap, Flame, Skull, Biohazard, Radiation, Forklift, Magnet, Snowflake, ThermometerSun, TriangleAlert, Cigarette, Phone, Camera, Utensils, Car, Droplet, Eye, Wrench, BriefcaseMedical, ShowerHead, DoorOpen, ArrowBigRight, FireExtinguisher, Siren,
}

/** One sign, A4 portrait proportions (210 × 297 units). */
function Sign({ kind, icon, head, body, svgRef }: { kind: Kind; icon: string; head: string; body: string; svgRef?: React.Ref<SVGSVGElement> }) {
  const Icon = ICONS[icon] ?? TriangleAlert
  const c = KIND_COLOR[kind]
  const lines = wrapText(body, 18)
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" className="w-full" role="img" aria-label={`${head}: ${body}`}>
      <rect width="210" height="297" fill="#fff" />
      <rect x="4" y="4" width="202" height="289" rx="6" fill="none" stroke="#111" strokeWidth="2" />
      <rect x="10" y="10" width="190" height="44" rx="3" fill={c.bg} />
      <text x="105" y="40" textAnchor="middle" fontFamily="Helvetica, Arial, sans-serif" fontWeight="700" fontSize={head.length > 14 ? 17 : 24} fill={c.fg}>
        {head}
      </text>
      <g transform="translate(105 140)">
        {kind === 'warning' && <path d="M0 -78 L84 66 L-84 66 Z" fill={c.bg} stroke="#111" strokeWidth="7" strokeLinejoin="round" />}
        {kind === 'mandatory' && <circle r="78" fill={c.bg} />}
        {kind === 'prohibition' && <circle r="74" fill="#fff" stroke={c.bg} strokeWidth="14" />}
        {(kind === 'safe' || kind === 'fire') && <rect x="-78" y="-78" width="156" height="156" rx="6" fill={c.bg} />}
        <Icon x={kind === 'warning' ? -36 : -50} y={kind === 'warning' ? -26 : -50} width={kind === 'warning' ? 72 : 100} height={kind === 'warning' ? 72 : 100} color={kind === 'warning' || kind === 'prohibition' ? '#111' : '#fff'} strokeWidth={2} />
        {kind === 'prohibition' && <line x1="-52" y1="-52" x2="52" y2="52" stroke={c.bg} strokeWidth="14" />}
      </g>
      {lines.map((l, i) => (
        <text key={i} x="105" y={250 + i * 17 - (lines.length - 1) * 8} textAnchor="middle" fontFamily="Helvetica, Arial, sans-serif" fontWeight="700" fontSize="15" fill="#111">
          {l}
        </text>
      ))}
    </svg>
  )
}

async function svgPng(svg: SVGSVGElement, w: number) {
  const xml = new XMLSerializer().serializeToString(svg)
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const c = document.createElement('canvas')
    c.width = w
    c.height = Math.round((w * 297) / 210)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return c
  } finally {
    URL.revokeObjectURL(url)
  }
}

export default function RambuK3() {
  const t = useT()
  const lang = useLang()
  const [preset, setPreset] = useState(0)
  const p = PRESETS[preset]
  const [kind, setKind] = useState<Kind>(p.kind)
  const [icon, setIcon] = useState(p.icon)
  const [head, setHead] = useState((lang === 'en' ? p.en : p.id)[0])
  const [body, setBody] = useState((lang === 'en' ? p.en : p.id)[1])
  const ref = useRef<SVGSVGElement>(null)
  const name = body.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'a4'

  const use = (i: number) => {
    const q = PRESETS[i]
    setPreset(i)
    setKind(q.kind)
    setIcon(q.icon)
    setHead((lang === 'en' ? q.en : q.id)[0])
    setBody((lang === 'en' ? q.en : q.id)[1])
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <p className="text-xs font-medium text-muted-foreground">{t('Contoh siap pakai', 'Ready-made')}</p>
        <div className="flex flex-wrap gap-1">
          {PRESETS.map((q, i) => (
            <button key={i} type="button" onClick={() => use(i)} className={cn('rounded-lg border px-2 py-1 text-xs', preset === i ? 'bg-brand-fill text-brand-ink' : 'hover:bg-muted')}>
              {(lang === 'en' ? q.en : q.id)[1] || (lang === 'en' ? q.en : q.id)[0]}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-[1fr_18rem]">
        <div className="space-y-4">
          <Segmented
            label={t('Jenis rambu', 'Sign type')}
            value={kind}
            onChange={setKind}
            options={[
              { value: 'warning', label: t('Peringatan', 'Warning') },
              { value: 'mandatory', label: t('Wajib', 'Mandatory') },
              { value: 'prohibition', label: t('Larangan', 'Prohibition') },
              { value: 'safe', label: t('Kondisi aman', 'Safe condition') },
              { value: 'fire', label: t('Kebakaran', 'Fire') },
            ]}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field numeric={false} label={t('Judul', 'Heading')} value={head} onChange={setHead} />
            <Field numeric={false} label={t('Tulisan', 'Text')} value={body} onChange={setBody} />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{t('Gambar', 'Pictogram')}</p>
            <div className="flex flex-wrap gap-1">
              {Object.entries(ICONS).map(([k, I]) => (
                <button key={k} type="button" onClick={() => setIcon(k)} aria-label={k} aria-pressed={icon === k} className={cn('rounded-lg border p-2', icon === k ? 'bg-brand-fill text-brand-ink' : 'hover:bg-muted')}>
                  <I className="size-5" />
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                if (!ref.current) return
                const { jsPDF } = await import('jspdf')
                const c = await svgPng(ref.current, 2480)
                const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
                pdf.addImage(c.toDataURL('image/png'), 'PNG', 0, 0, 210, 297)
                downloadBlob(pdf.output('blob'), `${t('rambu', 'sign')}-${name}.pdf`)
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              <FileDown className="size-4" /> PDF A4
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!ref.current) return
                downloadBlob(await canvasBlob(await svgPng(ref.current, 1240), 'image/png'), `${t('rambu', 'sign')}-${name}.png`)
              }}
              className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              <ImageDown className="size-4" /> PNG
            </button>
          </div>
        </div>
        <div className="rounded-xl border bg-white p-2 shadow-sm">
          <Sign kind={kind} icon={icon} head={head} body={body} svgRef={ref} />
        </div>
      </div>
      <Note>
        {t(
          'Warna dan bentuk mengikuti ISO 7010 / SNI ISO 7010: segitiga kuning = peringatan, lingkaran biru = wajib, lingkaran merah bergaris = larangan, hijau = kondisi aman, merah persegi = alat kebakaran. Gambarnya ikon umum, bukan piktogram resmi ISO; untuk audit yang mensyaratkan piktogram resmi, beli rambu bersertifikat.',
          'Colours and shapes follow ISO 7010: yellow triangle = warning, blue circle = mandatory, red circle with bar = prohibition, green = safe condition, red square = fire equipment. Pictograms are generic icons, not the official ISO artwork; buy certified signs where an audit requires them.',
        )}
      </Note>
    </div>
  )
}
