import { AnimatePresence, motion } from 'framer-motion'
import { Image as ImageIcon, Loader2, ScanLine, Video } from 'lucide-react'
import ImagePanel from '../components/detect/ImagePanel'
import VideoPanel from '../components/detect/VideoPanel'
import { usePageTitle } from '../lib/usePageTitle'
import { useDetectStore, type DetectTab } from '../store/useDetectStore'

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

interface TabConfig {
  id: DetectTab
  label: string
  icon: typeof ImageIcon
}

const TABS: readonly TabConfig[] = [
  { id: 'image', label: 'Image', icon: ImageIcon },
  { id: 'video', label: 'Video & GPS', icon: Video },
]

export default function Detect() {
  usePageTitle('Detect')
  const activeTab = useDetectStore((state) => state.activeTab)
  const setActiveTab = useDetectStore((state) => state.setActiveTab)
  const imageResult = useDetectStore((state) => state.imageResult)
  const videoResult = useDetectStore((state) => state.videoResult)
  const imageProcessing = useDetectStore((state) => state.imageProcessing)
  const videoProcessing = useDetectStore((state) => state.videoProcessing)

  const badgeFor = (tab: DetectTab): number | null => {
    if (tab === 'image') return imageResult ? imageResult.count : null
    return videoResult ? videoResult.count : null
  }
  const processingFor = (tab: DetectTab): boolean =>
    tab === 'image' ? imageProcessing : videoProcessing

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
              Computer Vision
            </p>
            <h1 className="font-display text-3xl font-semibold text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
              Detect
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-400">
              Upload a road image for instant severity tagging, or run a dashcam video with an
              optional GPS log to extract geo-located potholes.
            </p>
          </div>

          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Detection mode"
            className="glass inline-flex w-full shrink-0 items-center gap-1 self-start rounded-full p-1 sm:w-auto lg:self-auto"
          >
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id
              const badge = badgeFor(id)
              const busy = processingFor(id)
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`detect-tab-${id}`}
                  aria-selected={active}
                  aria-controls={`detect-panel-${id}`}
                  onClick={() => setActiveTab(id)}
                  className={`relative flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 font-display text-[13px] font-semibold tracking-tight whitespace-nowrap transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none sm:flex-none sm:px-5 ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="detect-active-tab"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full border border-accent/30 bg-accent/12 shadow-[0_0_26px_-8px_rgba(34,211,238,0.85)]"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon
                    className={`relative size-4 transition-colors ${
                      active ? 'text-accent' : 'text-slate-500'
                    }`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="relative">{label}</span>
                  {busy && (
                    <Loader2
                      className="relative size-3.5 animate-spin text-accent"
                      aria-label="Processing"
                    />
                  )}
                  {!busy && badge !== null && (
                    <span
                      className={`relative grid min-w-5 place-items-center rounded-full px-1.5 py-0.5 font-mono text-[10.5px] leading-none tabular-nums ${
                        active
                          ? 'bg-accent/20 text-accent-soft'
                          : 'bg-white/[0.07] text-slate-400'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </motion.header>

        {/* Panels */}
        <div className="mt-8 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              id={`detect-panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`detect-tab-${activeTab}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
            >
              {activeTab === 'image' ? <ImagePanel /> : <VideoPanel />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Small footnote */}
        <p className="mt-8 flex items-center gap-2 text-xs text-slate-600">
          <ScanLine className="size-3.5" aria-hidden="true" />
          All processing happens on your local RoadSense backend. Results stay available while you
          browse other pages.
        </p>
      </section>
    </>
  )
}
