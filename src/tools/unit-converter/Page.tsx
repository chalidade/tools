import { lazy, Suspense, useState } from 'react'
import { useRoute } from '@/lib/route'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import UnitConverter from './UnitConverter'

const Roman = lazy(() => import('./Roman'))
const Sizes = lazy(() => import('./Sizes'))

type Tab = 'units' | 'roman' | 'sizes'
const START: Record<string, Tab> = { 'angka-romawi': 'roman', 'ukuran-sepatu': 'sizes', 'ukuran-baju': 'sizes' }

/** The site's page: units, Roman numerals, and shoe/clothing sizes (the package keeps the units alone). */
export default function ConverterPage() {
  const t = useT()
  const { slug } = useRoute()
  const [tab, setTab] = useState<Tab>(START[slug] ?? 'units')
  return (
    <div className="space-y-6">
      <Segmented
        label={t('Konversi', 'Convert')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'units', label: t('Satuan', 'Units') },
          { value: 'roman', label: t('Angka Romawi', 'Roman numerals') },
          { value: 'sizes', label: t('Ukuran sepatu & baju', 'Shoe & clothing sizes') },
        ]}
      />
      <Suspense fallback={null}>
        {tab === 'roman' ? <Roman /> : tab === 'sizes' ? <Sizes start={slug === 'ukuran-baju' ? 'clothes' : 'shoes'} /> : <UnitConverter />}
      </Suspense>
    </div>
  )
}
