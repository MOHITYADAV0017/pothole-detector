import { motion } from 'framer-motion'
import { RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import { AnalyticsSkeleton, EmptyState, ErrorState } from '../components/analytics/AnalyticsStates'
import KpiRow from '../components/analytics/KpiRow'
import ModelMetricsPanel from '../components/analytics/ModelMetricsPanel'
import PriorityTable from '../components/analytics/PriorityTable'
import SeverityBars from '../components/analytics/SeverityBars'
import SeverityDonut from '../components/analytics/SeverityDonut'
import { getErrorMessage } from '../lib/format'
import { usePageTitle } from '../lib/usePageTitle'
import {
  getAnalytics,
  getPriority,
  type Analytics as AnalyticsData,
  type PriorityPothole,
} from '../services/api'
import { toast } from '../store/useToastStore'

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

interface LoadedData {
  analytics: AnalyticsData
  priority: PriorityPothole[]
}

export default function Analytics() {
  usePageTitle('Analytics')
  const [data, setData] = useState<LoadedData | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const requestIdRef = useRef(0)

  const fetchAnalytics = useCallback(async (requestId: number) => {
    try {
      const [analytics, priority] = await Promise.all([getAnalytics(), getPriority()])
      if (requestIdRef.current !== requestId) return
      setData({ analytics, priority })
      setLoadError(null)
    } catch (error) {
      if (requestIdRef.current !== requestId) return
      const message = getErrorMessage(error, 'Could not load analytics.')
      setLoadError(message)
      toast.error('Could not load analytics', message)
    } finally {
      if (requestIdRef.current === requestId) setLoading(false)
    }
  }, [])

  /** Manual refresh (also used by the empty and error states). */
  const refresh = useCallback(() => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    void fetchAnalytics(requestId)
  }, [fetchAnalytics])

  // Initial load. `loading` already starts as true, so no state is set
  // synchronously inside the effect.
  useEffect(() => {
    const requestId = ++requestIdRef.current
    void fetchAnalytics(requestId)
    return () => {
      // Ignore any in-flight response after unmount / StrictMode re-mount.
      requestIdRef.current += 1
    }
  }, [fetchAnalytics])

  const showSkeleton = data === null && loading
  const showError = data === null && !loading && loadError !== null
  const showEmpty = data !== null && data.analytics.total === 0

  return (
    <>
      <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <p className="mb-3 flex items-center gap-2 font-display text-[11px] font-semibold tracking-[0.22em] text-accent uppercase">
              <span className="h-px w-6 bg-gradient-to-r from-accent to-transparent" />
              Insights
            </p>
            <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
              Analytics
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-400">
              Severity distribution, average pothole depth, estimated repair budgets and a
              prioritized worklist ranked by risk.
            </p>
          </div>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            aria-label="Refresh analytics"
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 font-display text-[12.5px] font-semibold text-slate-200 transition-colors duration-200 hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60 lg:self-auto"
          >
            <RefreshCw
              className={`size-3.5 ${loading ? 'animate-spin text-accent' : ''}`}
              strokeWidth={2.2}
              aria-hidden="true"
            />
            Refresh
          </button>
        </motion.header>

        <div className="mt-8">
          {showSkeleton && <AnalyticsSkeleton />}

          {showError && (
            <ErrorState message={loadError} retrying={loading} onRetry={refresh} />
          )}

          {data !== null && !showEmpty && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="space-y-4"
            >
              <KpiRow analytics={data.analytics} />

              <div className="grid gap-4 lg:grid-cols-2">
                <SeverityDonut
                  counts={data.analytics.severity_counts}
                  total={data.analytics.total}
                />
                <SeverityBars
                  counts={data.analytics.severity_counts}
                  total={data.analytics.total}
                />
              </div>

              <PriorityTable priority={data.priority} />

              <ModelMetricsPanel />
            </motion.div>
          )}

          {showEmpty && data !== null && (
            <div className="space-y-4">
              <EmptyState refreshing={loading} onRefresh={refresh} />
              <ModelMetricsPanel />
            </div>
          )}
        </div>
      </section>
    </>
  )
}
