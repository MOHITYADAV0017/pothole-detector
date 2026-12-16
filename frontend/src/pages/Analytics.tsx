import { BarChart3 } from 'lucide-react'
import PageShell from '../components/PageShell'

export default function Analytics() {
  return (
    <PageShell
      eyebrow="Insights"
      title="Analytics"
      description="Severity distribution, average pothole depth, estimated repair budgets and a prioritized worklist ranked by risk."
      icon={BarChart3}
    />
  )
}
