import { motion } from 'framer-motion'
import { ArrowRight, Map as MapIcon, MousePointer2, Upload } from 'lucide-react'
import { Component, Suspense, lazy, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAppReducedMotion } from '../../store/useMotionStore'
import { toast } from '../../store/useToastStore'

// Heavy Three.js scene is only fetched when the hero actually needs it.
const RoadScene = lazy(() => import('./RoadScene'))

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

/** Lightweight dark gradient shown while the 3D bundle loads. */
function GradientFallback() {
  return (
    <div role="status" aria-live="polite" className="absolute inset-0 bg-night">
      <span className="sr-only">Loading interactive 3D road scene…</span>
      <div
        aria-hidden="true"
        className="absolute inset-0 motion-safe:animate-pulse"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 70% 42%, rgba(34,211,238,0.18), transparent 55%), radial-gradient(ellipse at 60% 78%, rgba(239,68,68,0.09), transparent 48%), linear-gradient(180deg, #0B0D12 0%, #0d1320 55%, #0B0D12 100%)',
        }}
      >
        <div className="bg-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_60%_at_65%_40%,black,transparent)]" />
        {/* Soft skeleton silhouettes hinting at the road and scanner */}
        <div className="absolute right-[14%] bottom-[24%] hidden h-24 w-40 rounded-3xl border border-accent/10 bg-accent/[0.04] sm:block" />
        <div className="absolute right-[20%] bottom-[34%] hidden h-3 w-48 rounded-full bg-white/[0.06] sm:block" />
      </div>
    </div>
  )
}

/** Static gradient hero used when reduced motion is enabled. */
function StaticHeroBackdrop() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-night">
      {/* Ambient colour washes */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 68% 42%, rgba(34,211,238,0.22), transparent 52%), radial-gradient(ellipse at 66% 62%, rgba(239,68,68,0.16), transparent 38%), linear-gradient(180deg, #0B0D12 0%, #0d1422 50%, #0B0D12 100%)',
        }}
      />
      <div className="bg-grid absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_80%_65%_at_60%_40%,black,transparent)]" />

      {/* Static road wedge receding to the horizon */}
      <div
        className="absolute inset-x-0 bottom-0 h-[64%] opacity-90"
        style={{
          clipPath: 'polygon(60% 0, 67% 0, 100% 100%, 22% 100%)',
          background: 'linear-gradient(180deg, rgba(26,34,50,0.55) 0%, #151c2b 32%, #0b0d12 100%)',
        }}
      >
        {/* Yellow centre line */}
        <div
          className="absolute inset-y-0 left-[49%] w-[3px] opacity-85"
          style={{
            backgroundImage:
              'repeating-linear-gradient(180deg, rgba(244,193,79,0.9) 0 30px, transparent 30px 74px)',
          }}
        />
        {/* White lane divider */}
        <div
          className="absolute inset-y-0 left-[79%] w-[4px] opacity-70"
          style={{
            backgroundImage:
              'repeating-linear-gradient(180deg, rgba(238,243,251,0.9) 0 36px, transparent 36px 80px)',
          }}
        />
      </div>

      {/* Static glow where the crater would be */}
      <div
        className="absolute right-[16%] bottom-[27%] size-32 rounded-full blur-[2px] sm:right-[24%]"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(239,68,68,0.8) 0%, rgba(34,211,238,0.5) 45%, transparent 72%)',
        }}
      />
    </div>
  )
}

/** Keeps the hero usable if WebGL / the 3D chunk fails, and reports a toast. */
class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    toast.error(
      '3D scene unavailable',
      'Showing a static hero instead. Your browser may not support WebGL.',
    )
  }

  render() {
    if (this.state.failed) return <StaticHeroBackdrop />
    return this.props.children
  }
}

export default function Hero() {
  const reducedMotion = useAppReducedMotion()

  return (
    <section className="relative isolate flex min-h-[calc(100svh-4rem)] w-full items-end overflow-hidden md:items-center">
      {/* Backdrop: 3D scene (lazy) or static gradient when motion is reduced */}
      <div className="absolute inset-0">
        {reducedMotion ? (
          <StaticHeroBackdrop />
        ) : (
          <SceneErrorBoundary>
            <Suspense fallback={<GradientFallback />}>
              <RoadScene />
            </Suspense>
          </SceneErrorBoundary>
        )}
      </div>

      {/* Readability scrims */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night via-night/45 to-transparent md:bg-gradient-to-r md:from-night md:via-night/60 md:to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-night/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-night to-transparent md:h-20"
      />

      {/* Hero copy */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-24 pb-12 sm:px-6 sm:pb-14 md:py-12 lg:px-8 lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className="glass relative w-full max-w-xl overflow-hidden rounded-[28px] p-6 sm:p-7 md:max-w-[30rem] lg:max-w-xl lg:p-9 xl:max-w-2xl xl:p-10"
        >
          {/* Darkening layer behind the glass for contrast over the scene */}
          <div aria-hidden="true" className="absolute inset-0 rounded-[inherit] bg-night/60" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-16 size-64 rounded-full bg-accent/15 blur-3xl"
          />

          <div className="relative">
            <p className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-[10.5px] font-semibold tracking-[0.2em] text-accent-soft uppercase">
              <span className="relative flex size-1.5" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-70" />
                <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
              </span>
              AI Road Monitoring
            </p>

            <h1 className="mt-5 font-display text-[2.15rem] leading-[1.06] font-semibold tracking-tight text-white sm:text-[2.75rem] lg:text-5xl xl:text-[3.35rem]">
              Every Pothole.{' '}
              <span className="block text-gradient-accent">Detected. Measured. Fixed.</span>
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-300 sm:text-base lg:text-[17px]">
              AI-powered road monitoring: detect potholes, estimate severity, map them with GPS and
              generate repair reports.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/detect"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 font-display text-sm font-semibold text-[#03151b] shadow-[0_0_38px_-8px_rgba(34,211,238,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-soft focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none"
              >
                <Upload className="size-4" strokeWidth={2.4} aria-hidden="true" />
                Upload &amp; Detect
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={2.4}
                  aria-hidden="true"
                />
              </Link>
              <Link
                to="/map"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 font-display text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent/10 hover:text-accent-soft focus-visible:ring-2 focus-visible:ring-accent/70 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none"
              >
                <MapIcon
                  className="size-4 transition-colors group-hover:text-accent"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                View Map
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Tiny interaction hint on large screens */}
      {!reducedMotion && (
        <div className="glass-soft pointer-events-none absolute right-6 bottom-6 z-10 hidden items-center gap-2 rounded-full px-3.5 py-2 text-[10.5px] font-medium tracking-[0.16em] text-slate-400 uppercase xl:flex">
          <MousePointer2 className="size-3.5 text-accent" aria-hidden="true" />
          Move cursor to look around
        </div>
      )}
    </section>
  )
}
