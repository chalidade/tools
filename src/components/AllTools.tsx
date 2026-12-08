import { Hero } from '@/components/Hero'
import { ToolGrid } from '@/components/ToolGrid'
import { HowItWorks } from '@/components/HowItWorks'

/** /all: every tool, by category. Its own file so the home page does not load it. */
export function AllTools() {
  return (
    <div className="page-in">
      <Hero />
      <ToolGrid />
      <HowItWorks />
    </div>
  )
}
