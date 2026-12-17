import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Image as ImageIcon,
  ImageOff,
  Loader2,
  ScanLine,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import { detectImage, type DetectImageResponse } from '../../services/api'
import { useDetectStore } from '../../store/useDetectStore'
import { toast } from '../../store/useToastStore'
import { getErrorMessage } from '../../lib/format'
import { resolveAnnotatedImageSrc, validateImageFile } from '../../lib/validation'
import SeverityBadge from '../SeverityBadge'
import { DetectEmptyState, DetectResultSkeleton } from './DetectStates'
import Dropzone from './Dropzone'

/** Annotated result image with a graceful fallback if the image fails to load. */
function AnnotatedImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div className="flex min-h-[16rem] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center">
        <ImageOff className="size-6 text-slate-500" aria-hidden="true" />
        <p className="font-display text-sm font-medium text-slate-200">
          Annotated preview could not be displayed
        </p>
        <p className="max-w-xs text-xs leading-relaxed text-slate-500">
          The detection finished, but the returned image data is unreadable. See the pothole list
          for the results.
        </p>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="max-h-[34rem] w-full rounded-xl object-contain"
    />
  )
}

/** Result summary: count + pothole list with severity badges. */
function ImageResultSummary({ result }: { result: DetectImageResponse }) {
  const potholes = Array.isArray(result.potholes) ? result.potholes : []

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Image detection result"
      className="glass relative overflow-hidden rounded-3xl p-5 sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 size-56 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-[11px] font-semibold tracking-[0.2em] text-accent uppercase">
            Detection result
          </p>
          <p className="mt-2 font-display text-[26px] leading-none font-semibold tracking-tight text-white">
            Potholes found:{' '}
            <span className="text-gradient-accent tabular-nums">{result.count}</span>
          </p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
          <Sparkles className="size-[18px]" strokeWidth={2} aria-hidden="true" />
        </span>
      </div>

      <div className="relative mt-5">
        {potholes.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-6 text-center">
            <p className="font-display text-sm font-medium text-slate-200">
              No potholes detected
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              This frame looks clear — try another road image.
            </p>
          </div>
        ) : (
          <>
            <p className="mb-2.5 font-display text-[11px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
              Detected potholes
            </p>
            <ul className="flex max-h-[19rem] flex-col gap-2 overflow-y-auto pr-1">
              {potholes.map((pothole, index) => {
                const depth = pothole.depth_cm
                return (
                  <li
                    key={`${String(pothole.id)}-${index}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-[11px] text-slate-400">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="truncate font-display text-[13px] font-medium text-slate-100">
                        ID {String(pothole.id ?? '-')}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      {typeof depth === 'number' && Number.isFinite(depth) && (
                        <span className="hidden font-mono text-[11px] text-slate-500 sm:inline">
                          {depth.toFixed(1)} cm
                        </span>
                      )}
                      <SeverityBadge severity={pothole.severity} />
                    </span>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
    </motion.section>
  )
}

export default function ImagePanel() {
  const imageFile = useDetectStore((state) => state.imageFile)
  const imagePreviewUrl = useDetectStore((state) => state.imagePreviewUrl)
  const imageResult = useDetectStore((state) => state.imageResult)
  const imageProcessing = useDetectStore((state) => state.imageProcessing)
  const setImageFile = useDetectStore((state) => state.setImageFile)
  const setImageProcessing = useDetectStore((state) => state.setImageProcessing)
  const setImageResult = useDetectStore((state) => state.setImageResult)

  const annotatedSrc = useMemo(
    () => resolveAnnotatedImageSrc(imageResult?.annotated_image),
    [imageResult?.annotated_image],
  )

  const showAnnotated = Boolean(imageResult && annotatedSrc)
  const visualSrc = showAnnotated ? annotatedSrc : imagePreviewUrl

  const handleRun = async () => {
    if (!imageFile || imageProcessing) return
    setImageProcessing(true)
    try {
      const result = await detectImage(imageFile)
      setImageResult(result)
      toast.success(
        'Detection complete',
        `${result.count} pothole${result.count === 1 ? '' : 's'} found in ${imageFile.name}.`,
      )
    } catch (error) {
      toast.error('Image detection failed', getErrorMessage(error, 'Could not process the image.'))
    } finally {
      setImageProcessing(false)
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
      {/* Visual area: dropzone, preview and scan overlay */}
      <section className="glass relative overflow-hidden rounded-3xl p-4 sm:p-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.07),transparent_60%)]"
        />
        <div className="relative">
          <Dropzone
            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
            label="Drop a road image here"
            hint="or click to browse — JPG, JPEG or PNG"
            icon={ImageIcon}
            file={imageFile}
            onFile={setImageFile}
            onClear={() => setImageFile(null)}
            validate={validateImageFile}
            onInvalid={(message) => toast.error('Invalid file', message)}
            disabled={imageProcessing}
          >
            {visualSrc && (
              <div className="relative flex min-h-[15rem] items-center justify-center overflow-hidden rounded-xl border border-white/[0.07] bg-black/45 sm:min-h-[20rem]">
                {/* Subtle blueprint backdrop behind contained images */}
                <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-40" />

                {showAnnotated ? (
                  <AnnotatedImage
                    key={annotatedSrc}
                    src={annotatedSrc as string}
                    alt={`Annotated detection result for ${imageFile?.name ?? 'uploaded image'}`}
                  />
                ) : (
                  <img
                    src={visualSrc}
                    alt={`Preview of ${imageFile?.name ?? 'uploaded image'}`}
                    className="relative max-h-[34rem] w-full object-contain"
                  />
                )}

                {showAnnotated && (
                  <span className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-night/80 px-2.5 py-1 font-display text-[10.5px] font-semibold tracking-[0.14em] text-accent-soft uppercase backdrop-blur-md">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-accent shadow-[0_0_8px_rgba(34,211,238,0.9)]"
                    />
                    Annotated
                  </span>
                )}

                {imageResult && !showAnnotated && (
                  <span className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-sev-medium/35 bg-night/85 px-2.5 py-1 font-display text-[10.5px] font-semibold tracking-[0.12em] text-sev-medium uppercase backdrop-blur-md">
                    <TriangleAlert className="size-3" aria-hidden="true" />
                    Annotated image unavailable — showing original
                  </span>
                )}

                {/* Scanning animation while processing */}
                <AnimatePresence>
                  {imageProcessing && (
                    <motion.div
                      key="scan-overlay"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      role="status"
                      aria-live="polite"
                      className="absolute inset-0 overflow-hidden rounded-xl"
                    >
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,13,18,0.55),rgba(11,13,18,0.35)_45%,rgba(34,211,238,0.08))]"
                      />
                      {/* Sweeping scan beam */}
                      <div
                        aria-hidden="true"
                        className="animate-scan-sweep pointer-events-none absolute right-0 left-0"
                      >
                        <div className="h-24 bg-gradient-to-t from-accent/30 via-accent/10 to-transparent" />
                        <div className="relative h-[3px] bg-accent shadow-[0_0_22px_6px_rgba(34,211,238,0.65)]">
                          <div className="absolute inset-x-0 -top-px h-px bg-white/80" />
                        </div>
                      </div>
                      {/* Corner brackets */}
                      <span
                        aria-hidden="true"
                        className="absolute top-3 left-3 size-5 rounded-tl-md border-t-2 border-l-2 border-accent/80"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-3 right-3 size-5 rounded-tr-md border-t-2 border-r-2 border-accent/80"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-3 left-3 size-5 rounded-bl-md border-b-2 border-l-2 border-accent/80"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute right-3 bottom-3 size-5 rounded-br-md border-r-2 border-b-2 border-accent/80"
                      />
                      {/* Spinner chip */}
                      <div className="absolute inset-0 grid place-items-center">
                        <span className="inline-flex items-center gap-2.5 rounded-full border border-accent/35 bg-night/85 px-4 py-2 font-display text-[13px] font-medium text-white shadow-[0_0_36px_-10px_rgba(34,211,238,0.9)] backdrop-blur-md">
                          <Loader2 className="size-4 animate-spin text-accent" aria-hidden="true" />
                          Scanning image…
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </Dropzone>
        </div>
      </section>

      {/* Controls and result summary */}
      <aside className="flex flex-col gap-5">
        <section className="glass relative overflow-hidden rounded-3xl p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-[11px] font-semibold tracking-[0.2em] text-accent uppercase">
                Image detection
              </p>
              <h2 className="mt-2 font-display text-lg font-semibold tracking-tight text-white">
                Run detection
              </h2>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
              <ScanLine className="size-[18px]" strokeWidth={2} aria-hidden="true" />
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            YOLOv8 scans the frame for potholes, grades each one by severity and returns an
            annotated image with a numbered list.
          </p>

          <button
            type="button"
            onClick={handleRun}
            disabled={!imageFile || imageProcessing}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-display text-sm font-semibold text-[#03151b] shadow-[0_0_38px_-10px_rgba(34,211,238,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0"
          >
            {imageProcessing ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Detecting…
              </>
            ) : (
              <>
                <ScanLine className="size-4" strokeWidth={2.2} aria-hidden="true" />
                Run detection
              </>
            )}
          </button>

          {!imageFile && (
            <p className="mt-3 text-center text-xs text-slate-500">
              Select a road image above to enable detection.
            </p>
          )}

          {imageProcessing && (
            <p
              role="status"
              aria-live="polite"
              className="mt-3 flex items-center justify-center gap-2 text-xs text-accent-soft"
            >
              <span
                aria-hidden="true"
                className="size-1.5 animate-pulse rounded-full bg-accent shadow-[0_0_8px_rgba(34,211,238,0.9)]"
              />
              Analysing pixels and grading severity…
            </p>
          )}
        </section>

        {imageProcessing && !imageResult && (
          <DetectResultSkeleton label="Analysing image for potholes…" />
        )}

        {!imageProcessing && !imageResult && (
          <DetectEmptyState
            title="No result yet"
            description="Drop a road image on the left and run detection to see annotated potholes and severity grades here."
          />
        )}

        {imageResult && <ImageResultSummary result={imageResult} />}
      </aside>
    </div>
  )
}
