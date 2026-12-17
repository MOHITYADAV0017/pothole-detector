import { motion } from 'framer-motion'
import { AlertTriangle, FileText, RefreshCw, ScanLine } from 'lucide-react'
import { Link } from 'react-router-dom'

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

const PRIMARY_BUTTON =
  'group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 font-display text-[13px] font-semibold text-[#03151b] shadow-[0_0_38px_-10px_rgba(34,211,238,0.95)] transition-all duration-300 motion-safe:hover:-translate-y-0.5 hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none disabled:cursor-wait disabled:opacity-70'

const SECONDARY_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-2.5 font-display text-[13px] font-semibold text-slate-200 transition-colors duration-200 hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60'

/** Empty state shown when there are no stored potholes to report on. */
export function ReportEmptyState({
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
        <FileText className="size-6" strokeWidth={1.9} aria-hidden="true" />
      </span>

      <h2 className="relative mt-4 font-display text-xl font-semibold tracking-tight text-white sm:text-[1.35rem]">
        No potholes to report yet
      </h2>
      <p className="relative mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-slate-400">
        Run a video detection on the Detect page to record potholes. Once detections are stored you
        can preview and download a repair report here.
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
          Refresh data
        </button>
      </div>
    </motion.div>
  )
}

/** Error card shown when report data could not be loaded and nothing is cached. */
export function ReportErrorState({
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
        Couldn&apos;t load report data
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

/** Pulsing two-column placeholder while potholes and analytics are fetched. */
export function ReportSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading report data…</span>
      <div aria-hidden="true" className="grid gap-5 motion-safe:animate-pulse lg:grid-cols-12">
        {/* Options form */}
        <div className="glass rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-start gap-3">
            <div className="size-9 rounded-xl bg-white/[0.07]" />
            <div>
              <div className="h-4 w-32 rounded-md bg-white/[0.08]" />
              <div className="mt-2 h-2.5 w-44 max-w-full rounded-full bg-white/[0.05]" />
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <div className="h-2.5 w-20 rounded-full bg-white/[0.06]" />
              <div className="mt-2 h-10 rounded-xl bg-white/[0.05]" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 2 }, (_, index) => (
                <div key={index}>
                  <div className="h-2.5 w-16 rounded-full bg-white/[0.06]" />
                  <div className="mt-2 h-10 rounded-xl bg-white/[0.05]" />
                </div>
              ))}
            </div>
            <div>
              <div className="h-2.5 w-28 rounded-full bg-white/[0.06]" />
              <div className="mt-2 h-10 rounded-xl bg-white/[0.05]" />
            </div>
            <div>
              <div className="h-2.5 w-32 rounded-full bg-white/[0.06]" />
              <div className="mt-2 grid grid-cols-3 gap-2">
                {Array.from({ length: 3 }, (_, index) => (
                  <div key={index} className="h-10 rounded-xl bg-white/[0.05]" />
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="h-2.5 w-40 rounded-full bg-white/[0.06]" />
              <div className="mt-2.5 h-10 rounded-xl bg-white/[0.05]" />
              <div className="mt-2.5 h-10 rounded-xl bg-accent/[0.07]" />
              <div className="mt-2.5 h-2 w-52 max-w-full rounded-full bg-white/[0.04]" />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <div className="h-10 flex-1 rounded-full bg-accent/15" />
            <div className="h-10 rounded-full bg-white/[0.05] sm:w-36" />
          </div>
        </div>

        {/* A4 preview */}
        <div className="min-w-0 lg:col-span-7">
          <div className="flex min-h-[30rem] flex-col rounded-[10px] border border-white/[0.08] bg-white/[0.045] p-6 sm:p-8 lg:aspect-[210/297]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="h-2.5 w-36 rounded-full bg-white/[0.07]" />
                <div className="mt-3 h-6 w-56 max-w-full rounded-lg bg-white/[0.09]" />
              </div>
              <div className="h-6 w-16 rounded-md bg-white/[0.06]" />
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 rounded-lg bg-white/[0.035] p-4">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index}>
                  <div className="h-2 w-14 rounded-full bg-white/[0.06]" />
                  <div className="mt-2 h-3.5 w-20 max-w-full rounded-md bg-white/[0.08]" />
                </div>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <div className="h-14 rounded-lg bg-white/[0.05]" />
              <div className="h-14 rounded-lg bg-white/[0.05]" />
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="h-9 rounded-lg bg-white/[0.04]" />
              ))}
            </div>
            <div className="mt-5 space-y-2">
              {Array.from({ length: 5 }, (_, index) => (
                <div key={index} className="h-8 rounded-md bg-white/[0.04]" />
              ))}
            </div>
            <div className="mt-auto pt-5">
              <div className="h-px w-full bg-white/[0.07]" />
              <div className="mt-3 h-2 w-32 rounded-full bg-white/[0.05]" />
            </div>
          </div>
          <div className="mt-3 h-2.5 w-72 max-w-full rounded-full bg-white/[0.04]" />
        </div>
      </div>
    </div>
  )
}
