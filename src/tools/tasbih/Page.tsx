import { lazy, Suspense } from 'react'
import { useRoute } from '@/lib/route'
import Tasbih from './Tasbih'

const Penghitung = lazy(() => import('./Penghitung'))

/** The site's page: the `penghitung` landing page shows the multi-counter instead of the tasbih. */
export default function TasbihPage() {
  const { slug } = useRoute()
  if (slug === 'penghitung')
    return (
      <Suspense fallback={null}>
        <Penghitung />
      </Suspense>
    )
  return <Tasbih />
}
