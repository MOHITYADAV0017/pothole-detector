import { FileText } from 'lucide-react'
import PageShell from '../components/PageShell'

export default function Report() {
  return (
    <PageShell
      eyebrow="Documentation"
      title="Report"
      description="Generate a print-ready PDF summary of every recorded pothole, its severity and the associated repair cost estimate."
      icon={FileText}
    />
  )
}
