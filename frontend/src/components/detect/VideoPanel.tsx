import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Clock,
  Download,
  FileDown,
  FileSpreadsheet,
  Film,
  Hash,
  Loader2,
  MapPin,
  Play,
  Video,
} from 'lucide-react'
import {
  detectVideo,
  generateReport,
  SEVERITIES,
  type DetectVideoResponse,
  type Severity,
} from '../../services/api'
import { useDetectStore } from '../../store/useDetectStore'
import { toast } from '../../store/useToastStore'
import { downloadBlob } from '../../lib/download'
import { formatCoordinate, getErrorMessage } from '../../lib/format'
import { SEVERITY_COLORS, SEVERITY_ORDER, countBySeverity } from '../../lib/severity'
import { validateCsvFile, validateVideoFile } from '../../lib/validation'
import SeverityBadge from '../SeverityBadge'
import { DetectEmptyState, DetectResultSkeleton } from './DetectStates'
import Dropzone from './Dropzone'
import SeverityChart from './SeverityChart'

/** Shows the first frame of the selected video with native controls. */
function VideoPreview({ file }: { file: File }) {
  const url = useMemo(() => URL.createObjectURL(file), [file])

  useEffect(() => {
    return () => URL.revokeObjectURL(url)
  }, [url])

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/[0.07] bg-black/60">
      <video
        key={url}
        src={url}
        controls
        muted
        playsInline
        preload="metadata"
        className="max-h-[22rem] w-full bg-black object-contain"
      />
      <span className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-night/80 px-2.5 py-1 font-display text-[10.5px] font-semibold tracking-[0.14em] text-accent-soft uppercase backdrop-blur-md">
        <Video className="size-3" aria-hidden="true" />
        Preview
      </span>
    </div>
  )
}

function KpiCard({
  label,
  value,
  color,
  delay,
}: {
  label: string
  value: number
  color?: string
  delay: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] }}
      className="glass-soft relative overflow-hidden rounded-2xl px-4 py-4 sm:px-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-8 size-24 rounded-full opacity-20 blur-2xl"
        style={{ backgroundColor: color ?? '#22d3ee' }}
      />
      <p className="flex items-center gap-2 font-display text-[11px] font-semibold tracking-[0.16em] text-slate-400 uppercase">
        {color ? (
          <span
            aria-hidden="true"
            className="size-2 rounded-full"
            style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}` }}
          />
        ) : (
          <Hash className="size-3.5 text-accent" aria-hidden="true" />
        )}
        {label}
      </p>
      <p
        className="mt-2 font-display text-3xl leading-none font-semibold tracking-tight tabular-nums"
        style={{ color: color ?? '#ffffff' }}
      >
        {value}
      </p>
    </motion.div>
  )
}

/** Result block: KPI row, pothole table, severity chart and report actions. */
function VideoResult({ result }: { result: DetectVideoResponse }) {
  const [downloading, setDownloading] = useState(false)
  const potholes = useMemo(
    () => (Array.isArray(result.potholes) ? result.potholes : []),
    [result.potholes],
  )
  const counts = useMemo(() => countBySeverity(potholes), [potholes])
  const uniqueCount = Number.isFinite(result.count) ? result.count : potholes.length

  const handleDownloadReport = async () => {
    if (downloading) return
    setDownloading(true)
    try {
      const blob = await generateReport()
      downloadBlob(blob, 'report.pdf')
      toast.success('Report downloaded', 'Saved the repair report as report.pdf.')
    } catch (error) {
      toast.error(
        'Could not generate report',
        getErrorMessage(error, 'The PDF report could not be generated.'),
      )
    } finally {
      setDownloading(false)
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Video detection result"
      className="flex flex-col gap-5"
    >
      {/* Result header + actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-[11px] font-semibold tracking-[0.2em] text-accent uppercase">
            Detection result
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white">
            Tracked potholes
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/map"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 font-display text-[13px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent/10 hover:text-accent-soft focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none"
          >
            <MapPin className="size-4" strokeWidth={2.1} aria-hidden="true" />
            View on map
          </Link>
          <button
            type="button"
            onClick={handleDownloadReport}
            disabled={downloading}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 font-display text-[13px] font-semibold text-[#03151b] shadow-[0_0_32px_-10px_rgba(34,211,238,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0"
          >
            {downloading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <FileDown className="size-4" strokeWidth={2.2} aria-hidden="true" />
            )}
            {downloading ? 'Generating…' : 'Download PDF report'}
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4 lg:gap-4">
        <KpiCard label="Unique potholes" value={uniqueCount} delay={0} />
        {SEVERITIES.map((severity: Severity, index: number) => (
          <KpiCard
            key={severity}
            label={severity}
            value={counts[severity]}
            color={SEVERITY_COLORS[severity]}
            delay={0.06 * (index + 1)}
          />
        ))}
      </div>

      {/* Table + chart */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-stretch">
        <section className="glass flex min-w-0 flex-col overflow-hidden rounded-3xl">
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
            <div>
              <p className="font-display text-sm font-semibold tracking-tight text-white">
                Detected potholes
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Unique IDs tracked across the video with GPS coordinates when available.
              </p>
            </div>
            <span className="hidden shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-slate-300 sm:inline">
              {potholes.length} rows
            </span>
          </div>

          {potholes.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-14 text-center">
              <span className="grid size-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.03] text-slate-500">
                <Film className="size-5" aria-hidden="true" />
              </span>
              <p className="font-display text-sm font-medium text-slate-200">
                No potholes tracked
              </p>
              <p className="max-w-xs text-xs leading-relaxed text-slate-500">
                The footage came back clean. Try a different clip or check that the road is
                visible.
              </p>
            </div>
          ) : (
            <div className="max-h-[24rem] overflow-auto">
              <table className="w-full min-w-[30rem] border-collapse text-left">
                <thead className="sticky top-0 z-10 bg-[#10131b]/95 backdrop-blur-md">
                  <tr className="border-b border-white/[0.07]">
                    <th
                      scope="col"
                      className="px-5 py-3 font-display text-[10.5px] font-semibold tracking-[0.16em] text-slate-500 uppercase"
                    >
                      ID
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 font-display text-[10.5px] font-semibold tracking-[0.16em] text-slate-500 uppercase"
                    >
                      Severity
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 font-display text-[10.5px] font-semibold tracking-[0.16em] text-slate-500 uppercase"
                    >
                      Latitude
                    </th>
                    <th
                      scope="col"
                      className="px-5 py-3 font-display text-[10.5px] font-semibold tracking-[0.16em] text-slate-500 uppercase"
                    >
                      Longitude
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {potholes.map((pothole, index) => (
                    <tr
                      key={`${String(pothole.id)}-${index}`}
                      className="border-b border-white/[0.045] transition-colors last:border-b-0 hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-3 font-mono text-[13px] whitespace-nowrap text-slate-100">
                        {String(pothole.id ?? '-')}
                      </td>
                      <td className="px-5 py-3">
                        <SeverityBadge severity={pothole.severity} />
                      </td>
                      <td className="px-5 py-3 font-mono text-[13px] whitespace-nowrap text-slate-300">
                        {formatCoordinate(pothole.lat)}
                      </td>
                      <td className="px-5 py-3 font-mono text-[13px] whitespace-nowrap text-slate-300">
                        {formatCoordinate(pothole.lon)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="glass relative flex min-w-0 flex-col overflow-hidden rounded-3xl p-5 sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-52 rounded-full bg-accent/10 blur-3xl"
          />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-sm font-semibold tracking-tight text-white">
                Severity breakdown
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Unique potholes counted by severity grade.
              </p>
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
              <Clock className="size-4" aria-hidden="true" />
            </span>
          </div>

          <div className="relative mt-4 flex-1">
            <SeverityChart counts={counts} />
          </div>

          <div className="relative mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/[0.06] pt-3.5">
            {SEVERITY_ORDER.map((severity) => (
              <span
                key={severity}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400"
              >
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full"
                  style={{
                    backgroundColor: SEVERITY_COLORS[severity],
                    boxShadow: `0 0 8px ${SEVERITY_COLORS[severity]}`,
                  }}
                />
                {severity}
                <span className="font-mono text-slate-500">{counts[severity]}</span>
              </span>
            ))}
          </div>
        </section>
      </div>
    </motion.section>
  )
}

export default function VideoPanel() {
  const videoFile = useDetectStore((state) => state.videoFile)
  const gpsFile = useDetectStore((state) => state.gpsFile)
  const videoResult = useDetectStore((state) => state.videoResult)
  const videoProcessing = useDetectStore((state) => state.videoProcessing)
  const setVideoFile = useDetectStore((state) => state.setVideoFile)
  const setGpsFile = useDetectStore((state) => state.setGpsFile)
  const setVideoProcessing = useDetectStore((state) => state.setVideoProcessing)
  const setVideoResult = useDetectStore((state) => state.setVideoResult)

  const handleRun = async () => {
    if (!videoFile || videoProcessing) return
    setVideoProcessing(true)
    try {
      // No client-side timeout — long videos can take several minutes on the backend.
      const result = await detectVideo(videoFile, gpsFile)
      setVideoResult(result)
      toast.success(
        'Video detection complete',
        `${result.count} unique pothole${result.count === 1 ? '' : 's'} tracked.`,
      )
    } catch (error) {
      toast.error('Video detection failed', getErrorMessage(error, 'Could not process the video.'))
    } finally {
      setVideoProcessing(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
        {/* Inputs */}
        <section className="glass relative overflow-hidden rounded-3xl p-4 sm:p-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.07),transparent_60%)]"
          />
          <div className="relative flex flex-col gap-3">
            <Dropzone
              accept=".mp4,.mov,video/mp4,video/quicktime"
              label="Drop a road video here"
              hint="or click to browse — MP4 or MOV"
              icon={Film}
              file={videoFile}
              onFile={setVideoFile}
              onClear={() => setVideoFile(null)}
              validate={validateVideoFile}
              onInvalid={(message) => toast.error('Invalid video', message)}
              disabled={videoProcessing}
            >
              {videoFile && <VideoPreview file={videoFile} />}
            </Dropzone>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2 px-1">
                <p className="font-display text-[11px] font-semibold tracking-[0.18em] text-slate-400 uppercase">
                  GPS log <span className="font-sans font-normal text-slate-500 normal-case">(optional)</span>
                </p>
                <span className="font-mono text-[10.5px] text-slate-500">time_sec, lat, lon</span>
              </div>
              <Dropzone
                accept=".csv,text/csv"
                label="Add GPS CSV"
                hint="Drop a CSV or click to browse — pairs each detection with coordinates"
                icon={FileSpreadsheet}
                file={gpsFile}
                onFile={setGpsFile}
                onClear={() => setGpsFile(null)}
                validate={validateCsvFile}
                onInvalid={(message) => toast.error('Invalid GPS log', message)}
                disabled={videoProcessing}
                compact
              />
            </div>
          </div>
        </section>

        {/* Run + progress */}
        <aside className="flex flex-col gap-5">
          <section className="glass relative overflow-hidden rounded-3xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-display text-[11px] font-semibold tracking-[0.2em] text-accent uppercase">
                  Video detection
                </p>
                <h2 className="mt-2 font-display text-lg font-semibold tracking-tight text-white">
                  Run detection
                </h2>
              </div>
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                <Play className="size-[18px]" fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              YOLOv8 detects potholes frame by frame, ByteTrack assigns one ID per pothole and the
              optional GPS log pins each detection to a coordinate.
            </p>

            <button
              type="button"
              onClick={handleRun}
              disabled={!videoFile || videoProcessing}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-display text-sm font-semibold text-[#03151b] shadow-[0_0_38px_-10px_rgba(34,211,238,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
            >
              {videoProcessing ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Processing…
                </>
              ) : (
                <>
                  <Play className="size-4" fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
                  Run detection
                </>
              )}
            </button>

            {!videoFile && !videoProcessing && (
              <p className="mt-3 text-center text-xs text-slate-500">
                Select a video above to enable detection.
              </p>
            )}

            <p className="mt-4 flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-2.5 text-xs leading-relaxed text-slate-400">
              <Download className="mt-0.5 size-3.5 shrink-0 text-slate-500" aria-hidden="true" />
              Runs finish on the server without a request timeout, so long clips are safe to
              submit.
            </p>
          </section>

          <AnimatePresence>
            {videoProcessing && (
              <motion.section
                key="video-progress"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                role="status"
                aria-live="polite"
                className="glass relative overflow-hidden rounded-3xl border-accent/25 p-5 sm:p-6"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-12 size-48 rounded-full bg-accent/15 blur-3xl"
                />
                <div className="relative flex items-start gap-3.5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-accent/30 bg-accent/10 text-accent shadow-[0_0_28px_-10px_rgba(34,211,238,0.9)]">
                    <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold tracking-tight text-white">
                      Processing video... this can take a few minutes
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      Keep this tab open. {videoFile ? videoFile.name : 'Your video'} is being
                      analysed frame by frame.
                    </p>
                  </div>
                </div>

                {/* Indeterminate progress bar */}
                <div
                  role="progressbar"
                  aria-label="Processing video"
                  className="relative mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]"
                >
                  <span className="animate-indeterminate absolute top-0 bottom-0 left-[-55%] w-[55%] rounded-full bg-gradient-to-r from-accent-deep via-accent to-accent-soft shadow-[0_0_18px_rgba(34,211,238,0.7)] motion-reduce:animate-none" />
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </aside>
      </div>

      {videoProcessing && !videoResult && (
        <DetectResultSkeleton label="Processing video and tracking potholes…" />
      )}

      {!videoProcessing && !videoResult && (
        <DetectEmptyState
          title="No tracked potholes yet"
          description="Upload a dashcam clip (with an optional GPS log) and run detection. Tracked potholes will appear here with their coordinates."
        />
      )}

      {videoResult && <VideoResult result={videoResult} />}
    </div>
  )
}
