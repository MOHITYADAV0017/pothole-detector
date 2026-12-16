import { AnimatePresence, motion } from 'framer-motion'
import {
  BarChart3,
  FileText,
  Home,
  Map as MapIcon,
  Menu,
  Route,
  ScanLine,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/detect', label: 'Detect', icon: ScanLine },
  { to: '/map', label: 'Map', icon: MapIcon },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/report', label: 'Report', icon: FileText },
]

function isRouteActive(pathname: string, to: string): boolean {
  return to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)
}

export default function Navbar() {
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  // Lock body scroll while the mobile drawer is open.
  useEffect(() => {
    if (!mobileOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [mobileOpen])

  return (
    <header className="sticky top-0 z-50">
      <div className="border-b border-white/[0.07] bg-night/70 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-night/55">
        {/* Thin cyan light-leak along the bottom edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent"
        />

        <nav
          aria-label="Primary"
          className="relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
        >
          {/* Brand */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="group flex shrink-0 items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
            aria-label="RoadSense AI — home"
          >
            <span className="relative grid size-9 place-items-center rounded-xl border border-accent/30 bg-gradient-to-br from-accent/25 via-accent/10 to-transparent shadow-[0_0_24px_-6px_rgba(34,211,238,0.65)] transition-transform duration-300 group-hover:scale-105">
              <Route className="size-[18px] text-accent" strokeWidth={2.2} />
            </span>
            <span className="font-display text-[17px] font-semibold tracking-tight text-white">
              RoadSense<span className="text-gradient-accent"> AI</span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <ul className="hidden items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.035] p-1 backdrop-blur-md md:flex">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = isRouteActive(pathname, to)
              return (
                <li key={to} className="relative">
                  <NavLink
                    to={to}
                    end={to === '/'}
                    aria-current={active ? 'page' : undefined}
                    className={`relative flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-accent/60 lg:px-4 ${
                      active ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="absolute inset-0 rounded-full border border-accent/25 bg-accent/12 shadow-[0_0_22px_-8px_rgba(34,211,238,0.8)]"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <Icon
                      className={`relative size-4 transition-colors ${
                        active ? 'text-accent' : 'text-slate-500'
                      }`}
                      strokeWidth={2}
                    />
                    <span className="relative">{label}</span>
                  </NavLink>
                </li>
              )
            })}
          </ul>

          {/* Right side status chip */}
          <div className="hidden items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 md:flex">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            <span className="font-display text-[11px] font-medium tracking-[0.14em] text-slate-300 uppercase">
              Live
            </span>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="grid size-10 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-slate-200 transition-colors hover:border-accent/40 hover:text-white focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:outline-none md:hidden"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </nav>

        {/* Mobile navigation drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="mobile-nav"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-t border-white/[0.06] md:hidden"
            >
              <ul className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6">
                {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
                  const active = isRouteActive(pathname, to)
                  return (
                    <li key={to}>
                      <NavLink
                        to={to}
                        end={to === '/'}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                          active
                            ? 'border-accent/25 bg-accent/12 text-white'
                            : 'border-transparent text-slate-300 hover:bg-white/[0.04] hover:text-white'
                        }`}
                      >
                        <Icon
                          className={`size-4 ${active ? 'text-accent' : 'text-slate-500'}`}
                          strokeWidth={2}
                        />
                        {label}
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
