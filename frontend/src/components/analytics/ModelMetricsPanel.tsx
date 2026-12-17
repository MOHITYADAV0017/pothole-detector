import { motion } from 'framer-motion'
import { Gauge, Info } from 'lucide-react'

import { MODEL_METRICS, type ModelMetricValues } from '../../data/modelMetrics'
import { clamp01, formatPercentNumber } from '../../lib/analytics'
import { useAppReducedMotion } from '../../store/useMotionStore'
import CountUp from './CountUp'

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const
const GAUGE_SIZE = 112
const CENTER = GAUGE_SIZE / 2
const RADIUS = 46
const STROKE_WIDTH = 8
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

interface GaugeConfig {
  key: keyof ModelMetricValues
  label: string
  hint: string
}

const GAUGES: readonly GaugeConfig[] = [
  { key: 'precision', label: 'Precision', hint: 'Correct predictions' },
  { key: 'recall', label: 'Recall', hint: 'Potholes found' },
  { key: 'map50', label: 'mAP@50', hint: 'IoU threshold 0.50' },
  { key: 'map5095', label: 'mAP@50-95', hint: 'IoU 0.50–0.95' },
  { key: 'f1', label: 'F1 score', hint: 'Precision–recall balance' },
]

function MetricGauge({
  metricKey,
  label,
  hint,
  value,
  index,
}: {
  metricKey: keyof ModelMetricValues
  label: string
  hint: string
  value: number
  index: number
}) {
  const reduceMotion = useAppReducedMotion()
  const fraction = clamp01(value)
  const percent = fraction * 100
  const targetOffset = CIRCUMFERENCE * (1 - fraction)
  const gradientId = `metric-grad-${metricKey}`
  const delay = reduceMotion ? 0 : 0.1 + index * 0.08

  return (
    <figure className="glass-soft flex flex-col items-center rounded-2xl px-3 py-4">
      <div role="img" aria-label={`${label}: ${Math.round(percent)}%`} className="relative size-28">
        <svg
          viewBox={`0 0 ${GAUGE_SIZE} ${GAUGE_SIZE}`}
          className="size-full -rotate-90"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="100%" stopColor="#0891B2" />
            </linearGradient>
          </defs>
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth={STROKE_WIDTH}
          />
          <motion.circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            initial={{ strokeDashoffset: reduceMotion ? targetOffset : CIRCUMFERENCE }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{
              duration: reduceMotion ? 0 : 1.15,
              delay,
              ease: EASE_OUT_EXPO,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <CountUp
            value={percent}
            format={formatPercentNumber}
            delay={delay}
            duration={1.15}
            className="font-display text-[22px] font-semibold tracking-tight text-white"
          />
        </div>
      </div>
      <figcaption className="mt-2 text-center">
        <span className="block font-display text-[12.5px] font-semibold text-slate-100">
          {label}
        </span>
        <span className="mt-0.5 block text-[10.5px] leading-snug text-slate-500">{hint}</span>
      </figcaption>
    </figure>
  )
}

/** Validation metrics panel with animated circular gauges. */
export default function ModelMetricsPanel() {
  return (
    <section
      aria-labelledby="metrics-heading"
      className="glass relative overflow-hidden rounded-3xl p-5 sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-10 size-64 rounded-full bg-accent/[0.08] blur-3xl"
      />

      <header className="relative flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent shadow-[0_0_26px_-12px_rgba(34,211,238,0.8)]">
          <Gauge className="size-4" strokeWidth={2} aria-hidden="true" />
        </span>
        <div>
          <h2
            id="metrics-heading"
            className="font-display text-base font-semibold tracking-tight text-white sm:text-[17px]"
          >
            Model performance
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Detection quality across standard object-detection metrics.
          </p>
        </div>
      </header>

      <div className="relative mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {GAUGES.map((gauge, index) => (
          <MetricGauge
            key={gauge.key}
            metricKey={gauge.key}
            label={gauge.label}
            hint={gauge.hint}
            value={MODEL_METRICS[gauge.key]}
            index={index}
          />
        ))}
      </div>

      <p className="relative mt-4 flex items-start gap-2 rounded-2xl border border-accent/15 bg-accent/[0.05] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-slate-400">
        <Info className="mt-0.5 size-3.5 shrink-0 text-accent" aria-hidden="true" />
        <span>
          Update these from your training results — replace the placeholder values in{' '}
          <code className="rounded bg-white/[0.06] px-1 py-0.5 font-mono text-[10.5px] text-slate-300">
            src/data/modelMetrics.ts
          </code>
          .
        </span>
      </p>
    </section>
  )
}
