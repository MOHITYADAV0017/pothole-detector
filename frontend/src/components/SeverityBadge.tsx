import type { Severity } from '../services/api'

const BADGE_STYLES: Record<Severity, string> = {
  Low: 'border-sev-low/35 bg-sev-low/12 text-sev-low',
  Medium: 'border-sev-medium/35 bg-sev-medium/12 text-sev-medium',
  High: 'border-sev-high/35 bg-sev-high/12 text-sev-high',
}

interface SeverityBadgeProps {
  severity: Severity
  className?: string
}

/** Colour-coded severity pill: Low #22C55E · Medium #F59E0B · High #EF4444. */
export default function SeverityBadge({ severity, className = '' }: SeverityBadgeProps) {
  const style = BADGE_STYLES[severity] ?? BADGE_STYLES.Low
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-display text-[11px] font-semibold tracking-wide ${style} ${className}`}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor]"
      />
      {severity}
    </span>
  )
}
