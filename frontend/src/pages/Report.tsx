import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import ReportForm, { type ReportFormValues } from '../components/report/ReportForm'
import ReportPreview from '../components/report/ReportPreview'
import {
  ReportEmptyState,
  ReportErrorState,
  ReportSkeleton,
} from '../components/report/ReportStates'
import { usePageTitle } from '../lib/usePageTitle'
import { countBySeverity } from '../lib/severity'
import { getErrorMessage } from '../lib/format'
import {
  filterPotholesBySeverity,
  getTodayIsoDate,
  triggerBlobDownload,
} from '../lib/report'
import {
  ApiError,
  generateReport,
  getAnalytics,
  getPotholes,
  type Analytics,
  type Pothole,
  type Severity,
} from '../services/api'
import { toast } from '../store/useToastStore'

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

interface ReportData {
  potholes: Pothole[]
  analytics: Analytics
}

export default function Report() {
  usePageTitle('Report')
  const [data, setData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [downloading, setDownloading] = useState(false)
  const requestIdRef = useRef(0)

  const [values, setValues] = useState<ReportFormValues>(() => ({
    title: 'Road Condition Report',
    preparedBy: '',
    location: '',
    date: getTodayIsoDate(),
    included: { Low: true, Medium: true, High: true },
    email: '',
  }))

  const patchValues = useCallback((patch: Partial<ReportFormValues>) => {
    setValues((current) => ({ ...current, ...patch }))
  }, [])

  const toggleSeverity = useCallback((severity: Severity) => {
    setValues((current) => ({
      ...current,
      included: {
        ...current.included,
        [severity]: !current.included[severity],
      },
    }))
  }, [])

  const fetchReportData = useCallback(async (requestId: number, notify: boolean) => {
    try {
      const [potholes, analytics] = await Promise.all([getPotholes(), getAnalytics()])
      if (requestIdRef.current !== requestId) return
      setData({ potholes, analytics })
      setLoadError(null)
      if (notify) {
        toast.success('Report data refreshed', 'Preview updated with the latest potholes.')
      }
    } catch (error) {
      if (requestIdRef.current !== requestId) return
      const message = getErrorMessage(error, 'Could not load report data.')
      setLoadError(message)
      toast.error('Could not load report data', message)
    } finally {
      if (requestIdRef.current === requestId) setLoading(false)
    }
  }, [])

  /** Manual refresh — keeps existing data on screen if the request fails. */
  const refresh = useCallback(() => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    void fetchReportData(requestId, true)
  }, [fetchReportData])

  // Initial load. `loading` already starts as true, so no state is set
  // synchronously inside the effect.
  useEffect(() => {
    const requestId = ++requestIdRef.current
    void fetchReportData(requestId, false)
    return () => {
      // Ignore any in-flight response after unmount / StrictMode re-mount.
      requestIdRef.current += 1
    }
  }, [fetchReportData])

  const handleDownload = useCallback(async () => {
    if (downloading) return
    setDownloading(true)
    try {
      const blob = await generateReport()
      triggerBlobDownload(blob, 'report.pdf')
      toast.success('Report downloaded', 'Saved as report.pdf.')
    } catch (error) {
      const message =
        error instanceof ApiError && error.status === 400
          ? 'No potholes yet. Run video detection first.'
          : getErrorMessage(error, 'Could not generate the PDF report.')
      toast.error('Could not generate report', message)
    } finally {
      setDownloading(false)
    }
  }, [downloading])

  const severityCounts = useMemo(() => countBySeverity(data?.potholes ?? []), [data])
  const filteredPotholes = useMemo(
    () => filterPotholesBySeverity(data?.potholes ?? [], values.included),
    [data, values.included],
  )
  const includedCounts = useMemo(() => countBySeverity(filteredPotholes), [filteredPotholes])

  const showSkeleton = data === null && loading
  const showError = data === null && !loading && loadError !== null
  const showEmpty = data !== null && data.potholes.length === 0
  const showContent = data !== null && data.potholes.length > 0

  return (
    <>
      <section className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="max-w-2xl"
        >
          <p className="mb-3 flex items-center gap-2 font-display text-[11px] font-semibold tracking-[0.22em] text-accent uppercase">
            <span className="h-px w-6 bg-gradient-to-r from-accent to-transparent" />
            Documentation
          </p>
          <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
            Report
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-400">
            Generate a repair report for your municipal body.
          </p>
        </motion.header>

        <div className="mt-8">
          {showSkeleton && <ReportSkeleton />}

          {showError && (
            <ReportErrorState message={loadError} retrying={loading} onRetry={refresh} />
          )}

          {showEmpty && (
            <ReportEmptyState refreshing={loading} onRefresh={refresh} />
          )}

          {showContent && data !== null && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="grid gap-5 lg:grid-cols-12 lg:items-start"
            >
              <div className="min-w-0 lg:col-span-5">
                <ReportForm
                  values={values}
                  onChange={patchValues}
                  onToggleSeverity={toggleSeverity}
                  severityCounts={severityCounts}
                  includedCount={filteredPotholes.length}
                  includedCounts={includedCounts}
                  estimatedCostInr={data.analytics.estimated_cost_inr}
                  downloading={downloading}
                  refreshing={loading}
                  onDownload={() => void handleDownload()}
                  onRefresh={refresh}
                />
              </div>

              <div className="min-w-0 lg:col-span-7">
                <ReportPreview
                  title={values.title}
                  preparedBy={values.preparedBy}
                  location={values.location}
                  date={values.date}
                  analytics={data.analytics}
                  filteredPotholes={filteredPotholes}
                  totalPotholes={data.potholes.length}
                />
              </div>
            </motion.div>
          )}
        </div>
      </section>
    </>
  )
}
