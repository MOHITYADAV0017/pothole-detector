import { Route } from 'lucide-react'
import { Link } from 'react-router-dom'

const FOOTER_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/detect', label: 'Detect' },
  { to: '/map', label: 'Map' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/report', label: 'Report' },
] as const

const LINK_CLASS =
  'rounded-md transition-colors duration-200 hover:text-slate-200 focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none'

/** Site footer rendered on every page (including the 404 route). */
export default function Footer() {
  return (
    <footer className="relative mt-auto border-t border-white/[0.05]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/25 to-transparent"
      />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-4 py-7 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-8">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-lg border border-accent/25 bg-accent/10 text-accent"
          >
            <Route className="size-4" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <p className="text-xs leading-relaxed text-slate-400">
              <span className="font-display font-semibold text-slate-200">RoadSense AI</span>
              {' · '}
              Pothole intelligence for safer roads
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
              Local vision pipeline · v1.0 · edge vision
            </p>
          </div>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          {FOOTER_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className={`text-slate-500 ${LINK_CLASS}`}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
