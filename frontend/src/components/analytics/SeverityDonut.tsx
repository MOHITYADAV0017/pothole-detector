import { ChartPie } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, type TooltipContentProps } from 'recharts'

import { formatCountNumber, sharePercent } from '../../lib/analytics'
import { SEVERITY_COLORS } from '../../lib/severity'
import { SEVERITIES, type Severity, type SeverityCounts } from '../../services/api'
import { useAppReducedMotion } from '../../store/useMotionStore'
import TooltipCard from './ChartTooltip'

interface DonutDatum {
  severity: Severity
  count: number
  share: number
  color: string
}

function DonutTooltip({ active, payload }: Partial<TooltipContentProps<number, string>>) {
  if (!active || !payload?.length) return null
  const datum = payload[0]?.payload as DonutDatum | undefined
  if (!datum) return null
  return (
    <TooltipCard
      color={datum.color}
      title={datum.severity}
      value={`${formatCountNumber(datum.count)} ${datum.count === 1 ? 'pothole' : 'potholes'}`}
      detail={`${datum.share}%`}
    />
  )
}

interface SeverityDonutProps {
  counts: SeverityCounts
  total: number
}

/** Donut chart of severity shares with the overall total in the centre. */
export default function SeverityDonut({ counts, total }: SeverityDonutProps) {
  const reduceMotion = useAppReducedMotion()

  const data: DonutDatum[] = SEVERITIES.map((severity) => {
    const count = counts[severity] ?? 0
    return {
      severity,
      count,
      share: sharePercent(count, total),
      color: SEVERITY_COLORS[severity],
    }
  })

  const nonZero = data.filter((entry) => entry.count > 0).length
  const summary = `Severity distribution: ${data
    .map((entry) => `${entry.severity} ${entry.count} (${entry.share}%)`)
    .join(', ')}. Total ${formatCountNumber(total)}.`

  return (
    <section
      aria-labelledby="severity-donut-heading"
      className="glass relative flex flex-col overflow-hidden rounded-3xl p-5 sm:p-6"
    >
      <header className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent shadow-[0_0_26px_-12px_rgba(34,211,238,0.8)]">
          <ChartPie className="size-4" strokeWidth={2} aria-hidden="true" />
        </span>
        <div>
          <h2
            id="severity-donut-heading"
            className="font-display text-base font-semibold tracking-tight text-white sm:text-[17px]"
          >
            Severity distribution
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Share of potholes at each severity level.
          </p>
        </div>
      </header>

      <div className="relative mt-4 flex flex-1 flex-col justify-center">
        <div role="img" aria-label={summary} className="relative mx-auto h-56 w-full max-w-[19rem]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="count"
                nameKey="severity"
                cx="50%"
                cy="50%"
                innerRadius="68%"
                outerRadius="92%"
                paddingAngle={nonZero > 1 ? 3 : 0}
                cornerRadius={6}
                stroke="none"
                isAnimationActive={!reduceMotion}
                animationDuration={900}
              >
                {data.map((entry) => (
                  <Cell key={entry.severity} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<DonutTooltip />} isAnimationActive={!reduceMotion} />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-[1.7rem] leading-none font-semibold tracking-tight text-white tabular-nums">
              {formatCountNumber(total)}
            </span>
            <span className="mt-1.5 text-[9.5px] font-semibold tracking-[0.2em] text-slate-500 uppercase">
              Total
            </span>
          </div>
        </div>

        <ul aria-label="Severity breakdown" className="mt-4 grid gap-2 sm:grid-cols-3">
          {data.map((entry) => (
            <li
              key={entry.severity}
              className="glass-soft flex items-center justify-between gap-2 rounded-xl px-3 py-2.5"
            >
              <span className="flex items-center gap-2 text-[12.5px] text-slate-300">
                <span
                  aria-hidden="true"
                  className="size-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: entry.color,
                    boxShadow: `0 0 10px ${entry.color}`,
                  }}
                />
                {entry.severity}
              </span>
              <span className="flex items-baseline gap-1.5">
                <span className="font-display text-sm font-semibold text-white tabular-nums">
                  {formatCountNumber(entry.count)}
                </span>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {entry.share}%
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
