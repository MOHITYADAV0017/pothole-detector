import { motion } from 'framer-motion'
import {
  AlertTriangle,
  Loader2,
  MapPinOff,
  RefreshCw,
  ScanLine,
  SlidersHorizontal,
} from 'lucide-react'
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import MapSidebar from '../components/map/MapSidebar'
import { getErrorMessage } from '../lib/format'
import { usePageTitle } from '../lib/usePageTitle'
import {
  toMappedPotholes,
  type MapFocusRequest,
  type MappedPothole,
} from '../lib/map'
import { SEVERITY_COLORS, SEVERITY_ORDER, countBySeverity } from '../lib/severity'
import { getPotholes, SEVERITIES, type Pothole, type Severity } from '../services/api'
import { toast } from '../store/useToastStore'

// Leaflet + plugins are only fetched when the Map page is opened.
const MapCanvas = lazy(() => import('../components/map/MapCanvas'))

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

const SEVERITY_RANK: Record<Severity, number> = { Low: 0, Medium: 1, High: 2 }

/* -------------------------------------------------------------------------- */
/* Loading / fallback / empty / error states                                  */
/* -------------------------------------------------------------------------- */

function MapFallback() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-night">
      <div className="flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-4 py-2 text-xs text-slate-400">
        <Loader2 className="size-3.5 animate-spin text-accent" aria-hidden="true" />
        Loading map…
      </div>
    </div>
  )
}

function MapSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className="glass absolute top-3 bottom-3 left-3 z-30 flex w-[min(22rem,calc(100%-1.5rem))] flex-col overflow-hidden rounded-3xl p-5 lg:top-4 lg:bottom-4 lg:left-4 lg:w-[23rem]"
    >
      <span className="sr-only">Loading potholes…</span>
      <div aria-hidden="true" className="flex h-full flex-col motion-safe:animate-pulse">
        <div className="h-2 w-28 rounded-full bg-accent/20" />
        <div className="mt-4 h-6 w-40 rounded-lg bg-white/[0.08]" />
        <div className="mt-2.5 h-2.5 w-52 max-w-full rounded-full bg-white/[0.05]" />

        <div className="mt-6 grid grid-cols-2 gap-2">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="glass-soft h-[68px] rounded-2xl p-3">
              <div className="h-2 w-14 rounded-full bg-white/[0.07]" />
              <div className="mt-3 h-5 w-10 rounded-md bg-white/[0.09]" />
            </div>
          ))}
        </div>

        <div className="mt-5 flex gap-1.5">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="h-8 w-[84px] rounded-full bg-white/[0.06]" />
          ))}
        </div>

        <div className="mt-5 space-y-1.5">
          <div className="h-[52px] rounded-2xl bg-white/[0.045]" />
          <div className="h-[52px] rounded-2xl bg-white/[0.045]" />
        </div>

        <div className="mt-5 h-px w-full bg-white/[0.06]" />

        <div className="mt-4 space-y-1.5">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex items-center gap-2.5 rounded-xl bg-white/[0.035] px-2.5 py-2.5">
              <div className="size-2.5 rounded-full bg-white/[0.12]" />
              <div className="min-w-0 flex-1">
                <div className="h-2.5 w-24 rounded-full bg-white/[0.09]" />
                <div className="mt-1.5 h-2 w-32 rounded-full bg-white/[0.05]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function EmptyState({ storedCount, refreshing, onRefresh }: {
  storedCount: number
  refreshing: boolean
  onRefresh: () => void
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        className="glass pointer-events-auto relative w-full max-w-md overflow-hidden rounded-3xl p-6 text-center sm:p-8"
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
          <MapPinOff className="size-6" strokeWidth={1.9} aria-hidden="true" />
        </span>

        <h2 className="relative mt-4 font-display text-xl font-semibold tracking-tight text-white sm:text-[1.35rem]">
          No coordinates to plot yet
        </h2>
        <p className="relative mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-slate-400">
          No GPS-tagged potholes yet. Run video detection with a GPS CSV on the Detect page.
        </p>

        {storedCount > 0 && (
          <p className="relative mx-auto mt-3 inline-flex items-center rounded-full border border-white/[0.07] bg-white/[0.035] px-3 py-1 text-[11px] text-slate-400">
            {storedCount} stored {storedCount === 1 ? 'detection has' : 'detections have'} no GPS
            coordinates
          </p>
        )}

        <div className="relative mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            to="/detect"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 font-display text-[13px] font-semibold text-[#03151b] shadow-[0_0_38px_-10px_rgba(34,211,238,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none"
          >
            <ScanLine className="size-4" strokeWidth={2.2} aria-hidden="true" />
            Go to Detect
          </Link>
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-2.5 font-display text-[13px] font-semibold text-slate-200 transition-colors duration-200 hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw
              className={`size-3.5 ${refreshing ? 'animate-spin text-accent' : ''}`}
              strokeWidth={2.2}
              aria-hidden="true"
            />
            Refresh
          </button>
        </div>

        <p className="relative mt-4 text-[10.5px] text-slate-500">
          The map stays centered on India until a detection with valid coordinates arrives.
        </p>
      </motion.div>
    </div>
  )
}

function ErrorState({ message, retrying, onRetry }: {
  message: string
  retrying: boolean
  onRetry: () => void
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        role="alert"
        className="glass pointer-events-auto relative w-full max-w-md overflow-hidden rounded-3xl p-6 text-center sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 size-56 -translate-x-1/2 rounded-full bg-sev-high/15 blur-3xl"
        />

        <span className="relative mx-auto grid size-14 place-items-center rounded-2xl border border-sev-high/30 bg-sev-high/10 text-sev-high shadow-[0_0_36px_-12px_rgba(239,68,68,0.8)]">
          <AlertTriangle className="size-6" strokeWidth={1.9} aria-hidden="true" />
        </span>

        <h2 className="relative mt-4 font-display text-xl font-semibold tracking-tight text-white sm:text-[1.35rem]">
          Couldn&apos;t load potholes
        </h2>
        <p className="relative mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-slate-400">
          {message}
        </p>

        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="relative mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 font-display text-[13px] font-semibold text-[#03151b] shadow-[0_0_38px_-10px_rgba(34,211,238,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none disabled:cursor-wait disabled:opacity-70"
        >
          <RefreshCw className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
          Try again
        </button>
      </motion.div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function Map() {
  usePageTitle('Map')
  const [potholes, setPotholes] = useState<Pothole[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [activeSeverities, setActiveSeverities] = useState<Severity[]>(() => [...SEVERITIES])
  const [clustersOn, setClustersOn] = useState(true)
  const [heatmapOn, setHeatmapOn] = useState(false)

  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [focusRequest, setFocusRequest] = useState<MapFocusRequest | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)

  const requestIdRef = useRef(0)
  const focusNonceRef = useRef(0)

  const fetchPotholes = useCallback(async (requestId: number) => {
    try {
      const data = await getPotholes()
      if (requestIdRef.current !== requestId) return
      setPotholes(data)
      setLoadError(null)
    } catch (error) {
      if (requestIdRef.current !== requestId) return
      const message = getErrorMessage(error, 'Could not load potholes.')
      setLoadError(message)
      toast.error('Could not load potholes', message)
    } finally {
      if (requestIdRef.current === requestId) setLoading(false)
    }
  }, [])

  /** Manual refresh (also used by the error and empty-state cards). */
  const refreshPotholes = useCallback(() => {
    const requestId = ++requestIdRef.current
    setLoading(true)
    void fetchPotholes(requestId)
  }, [fetchPotholes])

  // Initial load. `loading` already starts as true, so no state is set
  // synchronously inside the effect.
  useEffect(() => {
    const requestId = ++requestIdRef.current
    void fetchPotholes(requestId)
    return () => {
      // Ignore any in-flight response after unmount / StrictMode re-mount.
      requestIdRef.current += 1
    }
  }, [fetchPotholes])

  const mapped = useMemo(() => toMappedPotholes(potholes ?? []), [potholes])
  const counts = useMemo(() => countBySeverity(mapped), [mapped])
  const activeSet = useMemo(() => new Set(activeSeverities), [activeSeverities])

  const filtered = useMemo(
    () =>
      mapped
        .filter((pothole) => activeSet.has(pothole.severity))
        .sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]),
    [activeSet, mapped],
  )

  const selectedPothole = useMemo(
    () => filtered.find((pothole) => pothole.key === selectedKey) ?? null,
    [filtered, selectedKey],
  )

  const toggleSeverity = useCallback((severity: Severity) => {
    setActiveSeverities((current) =>
      current.includes(severity)
        ? current.filter((item) => item !== severity)
        : [...current, severity],
    )
  }, [])

  const resetSeverities = useCallback(() => setActiveSeverities([...SEVERITIES]), [])

  const handleSelect = useCallback((pothole: MappedPothole) => {
    setSelectedKey(pothole.key)
    focusNonceRef.current += 1
    setFocusRequest({
      key: pothole.key,
      lat: pothole.lat,
      lon: pothole.lon,
      nonce: focusNonceRef.current,
    })
    // On mobile this collapses the overlay panel so the flight is visible.
    setPanelOpen(false)
  }, [])

  const handleMarkerSelect = useCallback((key: string) => {
    setSelectedKey(key)
  }, [])

  const showSkeleton = potholes === null && loading
  const showError = potholes === null && !loading && loadError !== null
  const showEmpty = potholes !== null && mapped.length === 0
  const showMapUi = potholes !== null && mapped.length > 0

  return (
    <>
      <section
        aria-label="Pothole map"
        className="relative h-[calc(100dvh-4rem)] min-h-[560px] w-full overflow-hidden bg-night"
      >
        <h1 className="sr-only">Pothole Map</h1>

        {/* Base map is always rendered — India by default, fitted once data arrives. */}
        <div className="absolute inset-0 z-0">
          <Suspense fallback={<MapFallback />}>
            <MapCanvas
              potholes={filtered}
              clustersOn={clustersOn}
              heatmapOn={heatmapOn}
              focusRequest={focusRequest}
              onMarkerSelect={handleMarkerSelect}
            />
          </Suspense>
        </div>

        {showSkeleton && <MapSkeleton />}

        {showError && (
          <ErrorState
            message={loadError}
            retrying={loading}
            onRetry={refreshPotholes}
          />
        )}

        {showEmpty && (
          <EmptyState
            storedCount={potholes?.length ?? 0}
            refreshing={loading}
            onRefresh={refreshPotholes}
          />
        )}

        {showMapUi && (
          <>
            {/* Mobile: floating button that reveals the left glass panel */}
            <button
              type="button"
              onClick={() => setPanelOpen(true)}
              aria-label="Open filters and pothole list"
              aria-expanded={panelOpen}
              aria-controls="map-sidebar"
              className={`glass absolute top-3 left-3 z-20 flex items-center gap-2 rounded-full px-3.5 py-2.5 font-display text-xs font-semibold text-slate-200 transition-[opacity,visibility] duration-200 hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none lg:hidden ${
                panelOpen ? 'invisible opacity-0' : 'visible opacity-100'
              }`}
            >
              <SlidersHorizontal className="size-3.5 text-accent" strokeWidth={2.2} aria-hidden="true" />
              Filters &amp; list
              <span className="rounded-full bg-accent/15 px-1.5 py-0.5 font-mono text-[10px] text-accent-soft tabular-nums">
                {filtered.length}
              </span>
            </button>

            {/* Severity legend */}
            <div className="pointer-events-none absolute bottom-4 left-3 z-10 hidden items-center gap-3 rounded-full border border-white/[0.08] bg-night/75 px-3.5 py-2 text-[10px] font-medium text-slate-300 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.9)] backdrop-blur-md sm:flex lg:left-[24.5rem]">
              {SEVERITY_ORDER.map((severity) => (
                <span key={severity} className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full"
                    style={{
                      backgroundColor: SEVERITY_COLORS[severity],
                      boxShadow: `0 0 8px ${SEVERITY_COLORS[severity]}`,
                    }}
                  />
                  {severity}
                </span>
              ))}
            </div>

            <MapSidebar
              open={panelOpen}
              onClose={() => setPanelOpen(false)}
              mappedCount={mapped.length}
              counts={counts}
              activeSeverities={activeSeverities}
              onToggleSeverity={toggleSeverity}
              onResetSeverities={resetSeverities}
              clustersOn={clustersOn}
              onToggleClusters={() => setClustersOn((value) => !value)}
              heatmapOn={heatmapOn}
              onToggleHeatmap={() => setHeatmapOn((value) => !value)}
              potholes={filtered}
              selectedKey={selectedPothole?.key ?? null}
              onSelect={handleSelect}
              onRefresh={refreshPotholes}
              refreshing={loading}
            />
          </>
        )}
      </section>
    </>
  )
}
