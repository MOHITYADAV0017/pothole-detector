import { motion } from 'framer-motion'
import {
  AlertCircle,
  AlertTriangle,
  IndianRupee,
  Layers,
  Ruler,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react'

import {
  formatCountNumber,
  formatDepthNumber,
  formatINR,
  sharePercent,
} from '../../lib/analytics'
import type { Analytics } from '../../services/api'
import CountUp from './CountUp'

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

interface KpiCard {
  key: string
  label: string
  value: number | null
  format: (value: number) => string
  fallback?: string
  hint: string
  icon: LucideIcon
  iconClass: string
  glowClass: string
  valueClass: string
}

interface KpiRowProps {
  analytics: Analytics
}

/** Top-level summary cards with animated count-up values. */
export default function KpiRow({ analytics }: KpiRowProps) {
  const { total, severity_counts: counts } = analytics

  const cards: KpiCard[] = [
    {
      key: 'total',
      label: 'Total potholes',
      value: total,
      format: formatCountNumber,
      hint: 'Stored from video detections',
      icon: Layers,
      iconClass: 'border-accent/25 bg-accent/10 text-accent',
      glowClass: 'bg-accent/10',
      valueClass: 'text-white',
    },
    {
      key: 'high',
      label: 'High severity',
      value: counts.High,
      format: formatCountNumber,
      hint: `${sharePercent(counts.High, total)}% of all potholes`,
      icon: AlertTriangle,
      iconClass: 'border-sev-high/25 bg-sev-high/10 text-sev-high',
      glowClass: 'bg-sev-high/10',
      valueClass: 'text-sev-high',
    },
    {
      key: 'medium',
      label: 'Medium severity',
      value: counts.Medium,
      format: formatCountNumber,
      hint: `${sharePercent(counts.Medium, total)}% of all potholes`,
      icon: AlertCircle,
      iconClass: 'border-sev-medium/25 bg-sev-medium/10 text-sev-medium',
      glowClass: 'bg-sev-medium/10',
      valueClass: 'text-sev-medium',
    },
    {
      key: 'low',
      label: 'Low severity',
      value: counts.Low,
      format: formatCountNumber,
      hint: `${sharePercent(counts.Low, total)}% of all potholes`,
      icon: ShieldCheck,
      iconClass: 'border-sev-low/25 bg-sev-low/10 text-sev-low',
      glowClass: 'bg-sev-low/10',
      valueClass: 'text-sev-low',
    },
    {
      key: 'depth',
      label: 'Average depth',
      value: analytics.avg_depth_cm,
      format: formatDepthNumber,
      fallback: '-',
      hint:
        analytics.avg_depth_cm === null
          ? 'No depth readings recorded yet'
          : 'Mean across measured potholes',
      icon: Ruler,
      iconClass: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
      glowClass: 'bg-sky-400/10',
      valueClass: 'text-white',
    },
    {
      key: 'cost',
      label: 'Estimated repair cost',
      value: analytics.estimated_cost_inr,
      format: formatINR,
      fallback: '-',
      hint: 'Total budget in INR at current rates',
      icon: IndianRupee,
      iconClass: 'border-accent/25 bg-accent/10 text-accent',
      glowClass: 'bg-accent/10',
      valueClass: 'text-white',
    },
  ]

  return (
    <section aria-label="Key metrics">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, index) => {
          const Icon = card.icon
          return (
            <motion.article
              key={card.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: index * 0.05, ease: EASE_OUT_EXPO }}
              className="glass relative overflow-hidden rounded-2xl p-4 sm:p-5"
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -top-16 -right-10 size-32 rounded-full blur-3xl ${card.glowClass}`}
              />
              <div className="relative flex items-center justify-between gap-3">
                <p className="text-[11px] font-medium tracking-[0.14em] text-slate-400 uppercase">
                  {card.label}
                </p>
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-xl border ${card.iconClass}`}
                >
                  <Icon className="size-4" strokeWidth={2} aria-hidden="true" />
                </span>
              </div>
              <p
                className={`relative mt-2 font-display text-[1.6rem] leading-tight font-semibold tracking-tight sm:text-[1.7rem] ${card.valueClass}`}
              >
                <CountUp
                  value={card.value}
                  format={card.format}
                  fallback={card.fallback}
                  delay={index * 0.05}
                />
              </p>
              <p className="relative mt-1 text-[11.5px] text-slate-500">{card.hint}</p>
            </motion.article>
          )
        })}
      </div>
    </section>
  )
}
