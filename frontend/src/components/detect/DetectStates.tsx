import { motion } from 'framer-motion'
import { Radar } from 'lucide-react'

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

/** Pulsing skeleton shown while an image or video detection is running. */
export function DetectResultSkeleton({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className="glass relative overflow-hidden rounded-3xl p-5 sm:p-6"
    >
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="h-2.5 w-28 rounded-full bg-accent/20" />
            <div className="mt-3 h-5 w-44 max-w-full rounded-lg bg-white/[0.08]" />
          </div>
          <div className="size-10 shrink-0 rounded-xl bg-white/[0.06]" />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="rounded-2xl bg-white/[0.045] p-3">
              <div className="h-2 w-14 rounded-full bg-white/[0.06]" />
              <div className="mt-2.5 h-5 w-10 rounded-md bg-white/[0.09]" />
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-9 rounded-xl bg-white/[0.04]" />
          ))}
        </div>
      </div>
    </div>
  )
}

/** Empty placeholder shown before any detection result exists. */
export function DetectEmptyState({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
      className="glass-soft flex flex-col items-center gap-2 rounded-3xl border-dashed px-6 py-8 text-center"
    >
      <span className="grid size-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-500">
        <Radar className="size-5" strokeWidth={1.9} aria-hidden="true" />
      </span>
      <p className="font-display text-sm font-medium text-slate-200">{title}</p>
      <p className="max-w-xs text-xs leading-relaxed text-slate-500">{description}</p>
    </motion.div>
  )
}
