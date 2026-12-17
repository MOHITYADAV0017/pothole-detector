import { ChartColumn } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts'

import { formatCountNumber, sharePercent } from '../../lib/analytics'
import { SEVERITY_COLORS } from '../../lib/severity'
import { SEVERITIES, type Severity, type SeverityCounts } from '../../services/api'
import { useAppReducedMotion } from '../../store/useMotionStore'
import TooltipCard from './ChartTooltip'

interface BarDatum {
  severity: Severity
  count: number
  share: number
  color: string
}

function BarTooltip({ active, payload }: Partial<TooltipContentProps<number, string>>) {
  if (!active || !payload?.length) return null
  const datum = payload[0]?.payload as BarDatum | undefined
  if (!datum) return null
  return (
    <TooltipCard
      color={datum.color}
      title={datum.severity}
      value={`${formatCountNumber(datum.count)} ${datum.count === 1 ? 'pothole' : 'potholes'}`}
      detail={`${datum.share}% of total`}
    />
  )
}

interface SeverityBarsProps {
  counts: SeverityCounts
  total: number
}

/** Rounded bar chart of pothole counts per severity, using the severity palette. */
export default function SeverityBars({ counts, total }: SeverityBarsProps) {
  const reduceMotion = useAppReducedMotion()

  const data: BarDatum[] = SEVERITIES.map((severity) => {
    const count = counts[severity] ?? 0
    return {
      severity,
      count,
      share: sharePercent(count, total),
      color: SEVERITY_COLORS[severity],
    }
  })

  const summary = `Severity counts bar chart: ${data
    .map((entry) => `${entry.severity} ${entry.count}`)
    .join(', ')}.`

  return (
    <section
      aria-labelledby="severity-bars-heading"
      className="glass relative flex flex-col overflow-hidden rounded-3xl p-5 sm:p-6"
    >
      <header className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent shadow-[0_0_26px_-12px_rgba(34,211,238,0.8)]">
          <ChartColumn className="size-4" strokeWidth={2} aria-hidden="true" />
        </span>
        <div>
          <h2
            id="severity-bars-heading"
            className="font-display text-base font-semibold tracking-tight text-white sm:text-[17px]"
          >
            Severity counts
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Number of potholes recorded at each severity level.
          </p>
        </div>
      </header>

      <div role="img" aria-label={summary} className="mt-4 h-[16.5rem] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 24, right: 8, bottom: 4, left: -16 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="rgba(255,255,255,0.07)"
            />
            <XAxis
              dataKey="severity"
              tickLine={false}
              axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
              tick={{ fill: '#94a3b8', fontSize: 12 }}
              dy={6}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
              domain={[0, (dataMax: number) => Math.max(5, Math.ceil((dataMax * 1.25) / 5) * 5)]}
            />
            <Tooltip
              cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              isAnimationActive={!reduceMotion}
              content={<BarTooltip />}
            />
            <Bar
              dataKey="count"
              name="Potholes"
              radius={[10, 10, 4, 4]}
              maxBarSize={68}
              isAnimationActive={!reduceMotion}
              animationDuration={900}
            >
              {data.map((entry) => (
                <Cell
                  key={entry.severity}
                  fill={entry.color}
                  fillOpacity={0.9}
                  stroke={entry.color}
                  strokeOpacity={0.55}
                />
              ))}
              <LabelList
                dataKey="count"
                position="top"
                fill="#e2e8f0"
                fontSize={12}
                fontWeight={600}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
        High severity potholes carry the highest priority score and repair cost.
      </p>
    </section>
  )
}
