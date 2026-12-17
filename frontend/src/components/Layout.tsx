import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import Footer from './Footer'
import Navbar from './Navbar'
import Toaster from './Toaster'
import { useAppReducedMotion } from '../store/useMotionStore'

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

export default function Layout() {
  const location = useLocation()
  const outlet = useOutlet()
  const reducedMotion = useAppReducedMotion()

  // Start each route at the top of the page.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div className="relative flex min-h-dvh flex-col">
      {/* Skip link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:font-display focus:text-sm focus:font-semibold focus:text-[#03151b] focus:shadow-[0_0_28px_-6px_rgba(34,211,238,0.9)] focus:ring-2 focus:ring-white/70 focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Ambient background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,black,transparent)]" />
        <div className="absolute -top-44 left-1/2 h-[34rem] w-[52rem] -translate-x-1/2 rounded-full bg-accent/[0.13] blur-[140px]" />
        <div className="absolute top-1/3 -right-40 h-[26rem] w-[26rem] rounded-full bg-sky-500/[0.08] blur-[130px]" />
        <div className="absolute -bottom-40 -left-32 h-[24rem] w-[24rem] rounded-full bg-accent/[0.06] blur-[130px]" />
        {/* Vignette toward the base color */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,#0B0D12_100%)]" />
      </div>

      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            transition={{ duration: reducedMotion ? 0 : 0.26, ease: EASE_OUT_EXPO }}
            className="flex flex-1 flex-col"
          >
            {outlet}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />

      <Toaster />
    </div>
  )
}
