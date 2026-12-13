import { lazy, Suspense, useState } from 'react'
import { useRoute } from '@/lib/route'
import { Segmented } from '@/components/tool/Segmented'
import { useT } from '@/lib/i18n'
import UndianPage from './Undian'

const Wheel = lazy(() => import('./Wheel'))
const Groups = lazy(() => import('./Groups'))

type Tab = 'draw' | 'wheel' | 'groups'
const START: Record<string, Tab> = { 'roda-putar': 'wheel', 'bagi-kelompok': 'groups' }

/** The site's page: plain draw / arisan, spin wheel and team splitter (the package keeps the draw alone). */
export default function DrawPage() {
  const t = useT()
  const { slug } = useRoute()
  const [tab, setTab] = useState<Tab>(START[slug] ?? 'draw')
  if (slug === 'pemilih-pemenang-giveaway') return <UndianPage />
  return (
    <div className="space-y-6">
      <Segmented
        label={t('Alat', 'Tool')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'draw', label: t('Undian & arisan', 'Draw & arisan') },
          { value: 'wheel', label: t('Roda putar', 'Spin wheel') },
          { value: 'groups', label: t('Bagi kelompok', 'Make groups') },
        ]}
      />
      <Suspense fallback={null}>{tab === 'wheel' ? <Wheel /> : tab === 'groups' ? <Groups /> : <UndianPage />}</Suspense>
    </div>
  )
}
