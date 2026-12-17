import { motion } from 'framer-motion'
import { ArrowLeft, BarChart3, Compass, FileText, Map as MapIcon, ScanLine } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePageTitle } from '../lib/usePageTitle'

const QUICK_LINKS = [
  { to: '/detect', label: 'Detect', icon: ScanLine },
  { to: '/map', label: 'Map', icon: MapIcon },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/report', label: 'Report', icon: FileText },
] as const

export default function NotFound() {
  usePageTitle('Page not found')

  return (
    <section
      aria-labelledby="not-found-heading"
      className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="glass relative w-full max-w-md overflow-hidden rounded-3xl px-6 py-10 sm:px-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 size-56 -translate-x-1/2 rounded-full bg-accent/12 blur-3xl"
        />
        <div className="relative flex flex-col items-center gap-4">
          <span className="grid size-12 place-items-center rounded-2xl border border-accent/25 bg-accent/10 text-accent shadow-[0_0_30px_-10px_rgba(34,211,238,0.7)]">
            <Compass className="size-5" strokeWidth={2} aria-hidden="true" />
          </span>
          <p className="font-display text-5xl font-semibold tracking-tight text-gradient-accent">
            404
          </p>
          <h1
            id="not-found-heading"
            className="font-display text-xl font-semibold tracking-tight text-white"
          >
            Off the mapped route
          </h1>
          <p className="max-w-sm text-sm leading-relaxed text-slate-400">
            This road doesn&apos;t exist yet. Head back to familiar ground or jump straight to a
            tool.
          </p>

          <Link
            to="/"
            className="mt-2 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-2 text-sm font-medium text-accent-soft transition-colors hover:bg-accent/15 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Home
          </Link>

          <nav
            aria-label="Helpful pages"
            className="mt-1 flex flex-wrap items-center justify-center gap-2"
          >
            {QUICK_LINKS.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.035] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none"
              >
                <Icon className="size-3.5 text-accent" strokeWidth={2} aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </motion.div>
    </section>
  )
}
