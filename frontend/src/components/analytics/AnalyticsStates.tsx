import { motion } from 'framer-motion'
import { AlertTriangle, Radar, RefreshCw, ScanLine } from 'lucide-react'
import { Link } from 'react-router-dom'

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

const PRIMARY_BUTTON =
  'group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 font-display text-[13px] font-semibold text-[#03151b] shadow-[0_0_38px_-10px_rgba(34,211,238,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none disabled:cursor-wait disabled:opacity-70'

const SECONDARY_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-2.5 font-display text-[13px] font-semibold text-slate-200 transition-colors duration-200 hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60'

/** Empty state shown when there are no stored potholes to analyse. */
export function EmptyState({
  refreshing,
  onRefresh,
}: {
  refreshing: boolean
  onRefresh: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
      className="glass relative overflow-hidden rounded-3xl p-6 text-center sm:p-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 size-56 -translate-x-1/2 rounded-full bg-accent/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent"
      />

      <span className="relative mx-auto grid size-14 place-items-center rounded-2xl border border-accent/25 bg-accent/10 text-accent shadow-[0_0_36px_-12px_rgba(34,211,238,0.85)]">
        <Radar className="size-6" strokeWidth={1.9} aria-hidden="true" />
      </span>

      <h2 className="relative mt-4 font-display text-xl font-semibold tracking-tight text-white sm:text-[1.35rem]">
        No potholes to analyse yet
      </h2>
      <p className="relative mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-slate-400">
        Run an image or video detection on the Detect page and the severity breakdown, repair
        budget and priority worklist will appear here.
      </p>

      <div className="relative mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        <Link to="/detect" className={PRIMARY_BUTTON}>
          <ScanLine className="size-4" strokeWidth={2.2} aria-hidden="true" />
          Go to Detect
        </Link>
        <button type="button" onClick={onRefresh} disabled={refreshing} className={SECONDARY_BUTTON}>
          <RefreshCw
            className={`size-3.5 ${refreshing ? 'animate-spin text-accent' : ''}`}
            strokeWidth={2.2}
            aria-hidden="true"
          />
          Refresh
        </button>
      </div>
    </motion.div>
  )
}

/** Error card shown when analytics could not be loaded and no data is cached. */
export function ErrorState({
  message,
  retrying,
  onRetry,
}: {
  message: string
  retrying: boolean
  onRetry: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
      role="alert"
      className="glass relative overflow-hidden rounded-3xl p-6 text-center sm:p-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 size-56 -translate-x-1/2 rounded-full bg-sev-high/15 blur-3xl"
      />

      <span className="relative mx-auto grid size-14 place-items-center rounded-2xl border border-sev-high/30 bg-sev-high/10 text-sev-high shadow-[0_0_36px_-12px_rgba(239,68,68,0.8)]">
        <AlertTriangle className="size-6" strokeWidth={1.9} aria-hidden="true" />
      </span>

      <h2 className="relative mt-4 font-display text-xl font-semibold tracking-tight text-white sm:text-[1.35rem]">
        Couldn&apos;t load analytics
      </h2>
      <p className="relative mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-slate-400">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`relative mt-6 ${PRIMARY_BUTTON}`}
      >
        <RefreshCw className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
        Try again
      </button>
    </motion.div>
  )
}

/** Pulsing placeholder layout while analytics and priority data are fetched. */
export function AnalyticsSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading analytics…</span>
      <div aria-hidden="true" className="space-y-4 motion-safe:animate-pulse">
        {/* KPI cards */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="glass rounded-2xl p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="h-2.5 w-24 rounded-full bg-white/[0.07]" />
                <div className="size-8 rounded-xl bg-white/[0.06]" />
              </div>
              <div className="mt-3 h-7 w-24 rounded-lg bg-white/[0.09]" />
              <div className="mt-2 h-2 w-32 rounded-full bg-white/[0.05]" />
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index} className="glass rounded-3xl p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="size-9 rounded-xl bg-white/[0.07]" />
                <div>
                  <div className="h-4 w-36 rounded-md bg-white/[0.08]" />
                  <div className="mt-2 h-2.5 w-48 max-w-full rounded-full bg-white/[0.05]" />
                </div>
              </div>
              <div className="mt-5 h-56 rounded-2xl bg-white/[0.035]" />
              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                {Array.from({ length: 3 }, (_, chip) => (
                  <div key={chip} className="h-10 rounded-xl bg-white/[0.04]" />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Priority table */}
        <div className="glass overflow-hidden rounded-3xl">
          <div className="flex flex-col gap-3 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="size-9 rounded-xl bg-white/[0.07]" />
              <div>
                <div className="h-4 w-40 rounded-md bg-white/[0.08]" />
                <div className="mt-2 h-2.5 w-56 max-w-full rounded-full bg-white/[0.05]" />
              </div>
            </div>
            <div className="h-9 w-64 max-w-full rounded-full bg-white/[0.05]" />
          </div>
          <div className="border-t border-white/[0.06]">
            <div className="h-10 bg-white/[0.025]" />
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="flex items-center gap-6 border-t border-white/[0.05] px-5 py-4"
              >
                <div className="h-4 w-7 rounded-md bg-white/[0.07]" />
                <div className="h-4 w-10 rounded-md bg-white/[0.07]" />
                <div className="h-5 w-16 rounded-full bg-white/[0.07]" />
                <div className="ml-auto h-4 w-8 rounded-md bg-white/[0.06]" />
                <div className="h-4 w-16 rounded-md bg-white/[0.06]" />
                <div className="hidden h-4 w-28 rounded-md bg-white/[0.05] sm:block" />
              </div>
            ))}
          </div>
        </div>

        {/* Model metrics */}
        <div className="glass rounded-3xl p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="size-9 rounded-xl bg-white/[0.07]" />
            <div>
              <div className="h-4 w-40 rounded-md bg-white/[0.08]" />
              <div className="mt-2 h-2.5 w-56 max-w-full rounded-full bg-white/[0.05]" />
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="glass-soft flex flex-col items-center rounded-2xl px-3 py-4">
                <div className="size-28 rounded-full bg-white/[0.045]" />
                <div className="mt-3 h-3 w-16 rounded-full bg-white/[0.07]" />
                <div className="mt-2 h-2 w-20 rounded-full bg-white/[0.04]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
